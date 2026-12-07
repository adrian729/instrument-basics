"""Articulate the existing brass workshop parts. Distances are in workshop units until GLB export."""

from dataclasses import replace
import numpy as np
from geometry import METRES, Surface, Workshop, X, Y, Z, unit


def centers(part):
    return part.rings.mean(axis=1)


def tube(name, start, end, radius, material="bare slide brass"):
    """Open, thin-walled telescoping leg, with a returned lip at each end."""
    w = Workshop()
    length = np.linalg.norm(end - start)
    r = radius
    w.turned(
        name,
        start,
        unit(end - start),
        [
            (0, r - 1),
            (0, r - 0.2),
            (0.3, r),
            (length - 0.3, r),
            (length, r - 0.2),
            (length, r - 1),
            (0, r - 1),
        ],
        material,
    )
    return w.parts[0]


def pistons(parts, groups):
    for number in range(1, 5):
        prefix = f"Valve {number} "
        if prefix + "stem" not in parts:
            break

        def piece(*names):
            return next(parts[prefix + n] for n in names if prefix + n in parts)

        stem = piece("stem")
        cap = piece("top cap", "upper cap")
        button = piece("button", "finger button")
        inlay = piece("inlay", "pearl", "pearl inlay")
        casing = piece("casing")
        # Use the axis of the machined stem, including the oblique side piston on the euphonium.
        axis = unit(centers(stem)[-1] - centers(stem)[0])
        if (centers(button).mean(axis=0) - centers(casing).mean(axis=0)) @ axis < 0:
            axis = -axis
        cushion = parts.get(prefix + "button felt")
        stops = [
            cap,
            *(
                p
                for k in ("felt washer", "stem washer", "stem guide")
                if (p := parts.get(prefix + k))
            ),
        ]
        travel = min((p.rings @ axis).min() for p in (button, cushion) if p is not None)
        travel -= max((p.rings @ axis).max() for p in stops)
        assert 6 < travel * METRES * 1000 < 28, (stem.name, travel)
        moving = [stem.name, button.name, inlay.name]
        if cushion:
            moving.append(cushion.name)
        spring = parts.get(prefix + "return spring")
        bottom = parts.get(prefix + "piston underside")
        if bottom:
            if not spring:
                # The static mesh showed this face just behind the bottom vent. Give it its full
                # travel above that position. At full pressure it still clears the bottom cap.
                parts[bottom.name] = replace(bottom, rings=bottom.rings + travel * axis)
            moving.append(bottom.name)
        else:
            vent = piece("cap vent")
            # The last two rings of this chamber closed it with a stationary disc. Make the
            # chamber wall deep enough and put that disc on the piston.
            seat = vent.rings[-2]
            parts[vent.name] = replace(
                vent,
                rings=np.concatenate((vent.rings[:-1], [seat + (travel + 2) * axis])),
            )
            face = Surface(
                prefix + "piston underside", "recess", vent.rings[-2:] + travel * axis
            )
            parts[face.name] = face
            moving.append(face.name)
        if spring:
            # Six dome rings at each tip surround a seven-turn helix. Compress
            # its pitch, leaving the round wire and its two closed end turns intact.
            phase = np.pad(np.linspace(0, 1, len(spring.rings) - 12), 6, mode="edge")
            heights = centers(spring)[6:-6] @ axis
            height = heights[-1] - heights[0]
            close_pitch = 7 * (1.56 + 0.1)  # wire diameter and a little clearance
            extra = max(0, travel + close_pitch + 2 - height)
            parts[bottom.name] = replace(bottom, rings=bottom.rings + extra * axis)
            # Keep the fixed bore around the piston skirt at its raised stop.
            chamber = piece("spring chamber")
            wall = chamber.rings.copy()
            wall[-1] += extra * axis
            parts[chamber.name] = replace(chamber, rings=wall)
            rest = spring.rings + (phase * extra)[:, None, None] * axis
            height += extra
            rise = np.pad(heights - heights[0], 6, mode="edge") + phase * extra
            active = ((rise - phase * close_pitch) / (height - close_pitch)).clip(0, 1)
            closed = rest - (travel * active)[:, None, None] * axis
            parts[spring.name] = replace(spring, rings=rest, open_rings=closed)
            groups.append(([spring.name], dict(spring=number)))
        groups.append(
            (
                moving,
                dict(
                    input=f"v{number}",
                    travel=(-travel * axis * METRES).tolist(),
                    touch=[button.name, inlay.name],
                ),
            )
        )


def slide(parts, groups, number, names, touch, direction, mm):
    assert set(names) <= parts.keys(), set(names) - parts.keys()
    groups.append(
        (
            names,
            dict(
                input=f"s{number}", touch=touch, travel=(direction * mm / 1000).tolist()
            ),
        )
    )


def drain(parts):
    # The hinge, lever, pin, spring and pad are all mounted on the third bow.
    return [
        n
        for n in parts
        if n.startswith(
            (
                "Third drain ",
                "Third water ",
                "Third curved hinge",
                "Third hinge pin",
                "Third lever bearing",
                "Third torsion",
            )
        )
    ]


def trumpet_slides(parts, groups):
    from geometry import point

    for v, sign, cuts, z, levels in [
        (1, -1, (492, 397), 9, (321.5, 371)),
        (3, 1, (708, 837), -8, (305, 351)),
    ]:
        moving = [f"Slide {v} crook and legs"]
        bow = parts[moving[0]]
        rings = bow.rings.copy()
        for endpoint, leg, cut, level in zip((0, -1), ("upper", "lower"), cuts, levels):
            name = f"Slide {v} {leg} sleeve"
            original = parts[name]
            start, end = centers(original)[[0, -1]]
            seam = point(cut, level, z)
            # Each outside tube used to cover its whole leg. Divide it at the receiver,
            # keeping the bell stay and transverse stop on the fixed lengths.
            body = tube(name + " receiver", start, seam, 16.8, "brass")
            outer = tube(name, seam + 0.65 * sign * X, end, 16.8, "brass")
            parts[body.name], parts[name] = body, outer
            # The upper legs have short receivers. The stocking stays on their
            # knuckle. On the lower legs it telescopes back into the longer receiver.
            rings[endpoint] += seam + sign * X - centers(bow)[endpoint]
            insertion = sign * X if leg == "upper" else -sign * X
            inner = tube(
                name + " inner leg", seam - insertion * 3, seam + insertion * 64, 15.1
            )
            parts[inner.name] = inner
            if leg == "lower":
                moving.append(inner.name)
            moving.append(name)
            if v == 3:
                bore = parts["Third slide bore"]
                lining = bore.rings.copy()
                lining[endpoint] += seam + sign * X - centers(bore)[endpoint]
                parts[bore.name] = replace(bore, rings=lining, vertex_normals=None)
        parts[bow.name] = replace(bow, rings=rings, vertex_normals=None)
        if v == 1:
            touches = ["Left thumb saddle"]
            moving += touches + ["First saddle foot", "First slide pull button"]
        else:
            touches = ["Left ring finger ring"]
            moving += (
                touches
                + [
                    "Third ring foot",
                    "Third slide bore",
                    "Third slide stay 884.5",
                    "Third slide stay 921.5",
                ]
                + drain(parts)
            )
        slide(parts, groups, v, moving, touches, sign * X, 10 if v == 1 else 18)


def cornet_slides(parts, groups):
    for v, direction, touches in [
        (1, -X, ["Thumb saddle"]),
        (3, X, ["Third finger ring"]),
    ]:
        bow = parts[f"Slide {v} bow"]
        moving = [bow.name, touches[0], touches[0] + " shoe"]
        for idx, leg in [(0, "upper"), (-1, "lower")]:
            ferrule = parts[f"Slide {v} {leg} bow ferrule"]
            if v == 1 and leg == "lower":
                # The long lower receiver is visible on the stripped instrument.
                # The seam on the intact horn is near the bow, beyond the thumb hook.
                start = centers(ferrule)[0]
                seam = centers(ferrule)[-1]
                direction_to_socket = -direction
                foot = tube(
                    "First lower receiver joint",
                    seam - direction_to_socket * 2,
                    seam + direction_to_socket * 5,
                    14.8,
                    "brass",
                )
                parts[foot.name] = foot
                contour = bow.rings.copy()
                contour[idx] += start - centers(bow)[idx]
                parts[bow.name] = replace(bow, rings=contour, vertex_normals=None)
            else:
                moving.append(ferrule.name)
                start = centers(bow)[idx]
            if v == 3 and leg == "upper":
                stocking = parts["Third upper inner stocking"]
                parts[stocking.name] = replace(stocking, material="bare slide brass")
                continue
            # Bench photos show reversed upper legs on both slides, with plain
            # yellow-brass running surfaces even on the silver-plated instrument.
            insertion = direction if leg == "upper" else -direction
            tenon = tube(
                f"Slide {v} {leg} inner leg",
                start - insertion * 2,
                start + insertion * (60 if v == 1 else 75),
                14.65,
            )
            parts[tenon.name] = tenon
            if leg == "lower":
                moving.append(tenon.name)
        if v == 3:
            moving += [
                "Third slide cross stay",
                "Third slide stop collar",
                "Third slide bore",
            ] + drain(parts)
        slide(parts, groups, v, moving, touches, direction, 10 if v == 1 else 18)


def mellophone_slide(parts, groups):
    bow = parts["First valve slide"]
    c = centers(bow)
    seam = centers(parts["Thumb saddle foot"]).mean(axis=0)[0] + 8.0
    # The original sweep included both soldered casing knuckles. Cut each straight leg in
    # front of its knuckle, keeping the thumb saddle and crook on one rigid assembly.
    inside = np.where(c[:, 0] <= seam)[0]
    a, b = inside[0], inside[-1]

    def crossing(i, j):
        amount = (seam - c[i, 0]) / (c[j, 0] - c[i, 0])
        return bow.rings[i] + amount * (bow.rings[j] - bow.rings[i])

    upper, lower = crossing(a - 1, a), crossing(b, b + 1)
    parts[bow.name] = replace(
        bow,
        rings=np.concatenate(([upper], bow.rings[a : b + 1], [lower])),
        vertex_normals=None,
    )
    moving = [
        bow.name,
        "First slide ferrule 537",
        "First slide ferrule 586",
        "First slide thumb saddle",
        "Thumb saddle foot",
    ]
    for leg, ring, fixed in [
        ("upper", upper, np.concatenate((bow.rings[:a], [upper]))),
        ("lower", lower, np.concatenate(([lower], bow.rings[b + 1 :]))),
    ]:
        name = f"First slide {leg} receiver"
        parts[name] = Surface(name, "brass", fixed)
        pos = ring.mean(axis=0)
        radius = np.linalg.norm(ring - pos, axis=1).mean() - 1
        # The short casing elbows remain fixed. The inner tube stays with each elbow
        # and slides inside the straight movable leg as the saddle is drawn toward the player.
        tenon = tube(
            f"First slide {leg} inner leg", pos + X * 1.1, pos - X * 41, radius
        )
        parts[tenon.name] = tenon
    slide(parts, groups, 1, moving, ["First slide thumb saddle"], -X, 9)


def flugel_trigger(parts, groups):
    bow = parts["Slide 3 bow"]
    moving = [bow.name, "Slide 3 bore", "Trigger bow lug", "Pushrod lower pin"] + drain(
        parts
    )
    for idx, leg in [(0, "outer"), (-1, "inner")]:
        buffer = f"Third slide {leg} buffer"
        seat = parts[buffer].rings[..., 1].min()
        end = centers(bow)[idx].copy()
        end[1] = seat
        # The old sweep extended inside the receiver. End the outer bow at the
        # ferrule and carry its bore through the smaller telescoping tube.
        for name in (bow.name, "Slide 3 bore"):
            part = parts[name]
            rings = part.rings if idx == 0 else part.rings[::-1]
            y = rings.mean(axis=1)[:, 1]
            k = np.flatnonzero(y <= seat)[0]
            weight = (seat - y[k - 1]) / (y[k] - y[k - 1])
            cut = rings[k - 1] + weight * (rings[k] - rings[k - 1])
            shortened = np.concatenate(([cut], rings[k:]))
            parts[name] = replace(
                part,
                rings=shortened if idx == 0 else shortened[::-1],
                vertex_normals=None,
            )
        tenon = tube(f"Slide 3 {leg} inner leg", end - 2 * Y, end + 65 * Y, 13.25)
        parts[tenon.name] = tenon
        moving += [
            tenon.name,
            f"Slide 3 {leg} crook ferrule",
            buffer,
        ]
    slide(parts, groups, 3, moving, [], -Y, 13)

    # Parallel hinge pins. Only their positions in the linkage plane matter for the
    # slider-crank, whose lower pin is constrained to travel along the two slide legs.
    def pin(name):
        return centers(parts[name])[0] * METRES

    pivot, upper, lower = (
        pin(n).tolist()
        for n in ("Trigger pivot screw", "Pushrod upper pin", "Pushrod lower pin")
    )
    groups.append(
        (
            ["Trigger pivot bearing", "Third-slide trigger lever", "Pushrod upper pin"],
            dict(
                lever="s3",
                pivot=pivot,
                upper=upper,
                lower=lower,
                touch=["Third-slide trigger lever"],
            ),
        )
    )
    groups.append(
        (
            ["Trigger pushrod", "Upper link socket", "Lower adjusting socket"],
            dict(link="s3"),
        )
    )
    # The spring's fixed tail, coil and free arm are ordered along the swept wire.
    # Encode the winding along the coil; the bearing end follows the operating lever.
    spring = parts["Trigger return spring"]
    weights = np.interp(
        np.arange(len(spring.rings)),
        [0, 6 + 31, 6 + 31 + 189, len(spring.rings) - 1],
        [0, 0, 1, 1],
    )
    groups.append(
        (
            [spring.name],
            dict(
                triggerSpring=True,
                pivot=pivot,
                sides=spring.rings.shape[1],
                winding=[
                    int(np.flatnonzero(weights > 0)[0] - 1),
                    int(np.flatnonzero(weights == 1)[0]),
                ],
            ),
        )
    )


def playing_parts(original, instrument):
    parts, groups = dict(original), []
    pistons(parts, groups)
    slides = {
        "trumpet": trumpet_slides,
        "cornet": cornet_slides,
        "mellophone": mellophone_slide,
        "flugelhorn": flugel_trigger,
    }
    if instrument in slides:
        slides[instrument](parts, groups)
    return parts, groups


def attach_actions(tree, groups):
    nodes = tree["nodes"]
    by_name = {n["name"]: i for i, n in enumerate(nodes)}
    roots = tree["scenes"][0]["nodes"]
    for children, action in groups:
        for name in action.pop("touch", []):
            nodes[by_name[name]].setdefault("extras", {})["brassTouch"] = (
                action.get("input") or action["lever"]
            )
        indices = [by_name[name] for name in children]
        for i in indices:
            roots.remove(i)
        roots.append(len(nodes))
        nodes.append(
            dict(
                name="Action " + children[0],
                children=indices,
                extras={"brassAction": action},
            )
        )
