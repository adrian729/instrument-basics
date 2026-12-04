"""YMP-204MS. Right-side studio stations, checked against the reverse, underside
and end-on views in the YMP-204MS gallery on the comparison page."""

import numpy as np
from scipy.interpolate import CubicSpline, PchipInterpolator
from workshop import Horn, Y, Z, arc, ellipse, plane, unit


def main_depth(v):
    # The upper run sits closer to the pistons than the lower receiver.
    # Both legs of the removable tuning slide lie in this slightly tilted plane.
    return 76 + (v - 386) * (12 / 265)


def second_slide(w):
    # Both sockets receive the same removable U. Make the two legs and the
    # tangent semicircle in a single plane in space. Their studio projection
    # is foreshortened and slopes towards the player.
    top = w.point((578, 527.5, 1))
    direction = unit(w.point((528, 545, 96)) - top)
    across = w.point((578, 577, -8)) - top
    across -= (across @ direction) * direction
    bottom = top + across
    reach = np.linalg.norm(w.point((528, 545, 96)) - top)
    radius = np.linalg.norm(across) / 2
    middle = (top + bottom) / 2 + reach * direction
    a = np.linspace(0, np.pi, 25)
    bow = (
        middle
        - np.cos(a)[:, None] * across / 2
        + radius * np.sin(a)[:, None] * direction
    )
    centres = np.vstack(
        (
            top,
            top + 0.62 * reach * direction,
            bow,
            bottom + 0.62 * reach * direction,
            bottom,
        )
    )
    uv = w.project(centres)
    z = centres[:, 2] / w.scale
    slide = w.pipe(
        "Second valve slide",
        np.column_stack((uv, z, 15.65 / (1 - z / w.focal))),
        start="Valve 2 casing",
        end="Valve 2 casing",
    )
    # Each straight receiver seats against the piston casing. Its rolled lip
    # is at the pull joint just short of the tangent of the crook.
    for n, root in enumerate((top, bottom), 1):
        r = 15.65 * w.scale
        end = reach - 5.3 * w.scale
        sleeve = f"Second slide socket {n}"
        w.turned(
            sleeve,
            root,
            direction,
            [
                (0, r + 1.4),
                (0.49 * end, r + 1.4),
                (0.89 * end, r + 1.4),
                (end - 2.7, r + 1.6),
                (end - 1.6, r + 2.25),
                (end - 0.6, r + 2.25),
                (end, r + 1.65),
                (end, r - 0.18),
            ],
        )
        w.ports.append((sleeve, "Valve 2 casing", None))
    # The studio view shows the button inside the U in projection. From
    # above its head stands out on the near face of the removable crook.
    p, r, tangent = w.locate(slide, (515, 581.5))
    radial = np.array([0.70, -0.19, 0.69])
    axis = unit(radial - np.dot(radial, tangent) * tangent)
    stud = "Second slide pull stud"
    w.turned(
        stud,
        p,
        axis,
        [
            (r - 4.0, 4.0),
            (r + 0.7, 4.0),
            (r + 2.3, 3.8),
            (r + 3.2, 3.4),
            (r + 7.0, 3.2),
            (r + 7.6, 4.6),
            (r + 8.6, 5.0),
            (r + 10.1, 5.1),
            (r + 11.6, 4.6),
            (r + 12.4, 3.4),
            (r + 12.8, 0),
        ],
    )
    w.ports.append((stud, slide, None))


def receiver_brace(w, bell):
    # In the overhead photograph only the heel turns. The rod and the short
    # socket soldered to the bell share one straight axis across the air gap.
    name = "Bell to leadpipe stay"
    receiver = "Tapered leadpipe receiver"
    heel_tip = w.point((226, 378, main_depth(386) - 20))
    knee = w.point((299, 377.4, main_depth(386) - 19))
    end = w.point((444, 352.9, -64))
    along_heel = unit(knee - heel_tip)
    shaft = unit(end - knee)
    blend = 10 * w.scale
    first, last = knee - blend * along_heel, knee + blend * shaft
    t = np.linspace(0, 1, 21)[:, None]
    elbow = (1 - t) ** 2 * first + 2 * (1 - t) * t * knee + t**2 * last

    # Start below the receiver wall so the solder joint can follow both
    # sides of the short heel lying against it.
    buried = w.point((221, 383, main_depth(386) - 10))
    shaft_length = np.linalg.norm(end - last)
    socket = (w.point((401, 360.3, -25)) - last) @ shaft
    shoulder = socket + w.scale * np.array([-0.8, 0, 0.6, 1.15, 2.45, 3.2])
    lengths = np.unique(np.r_[np.linspace(0, shaft_length, 80), shoulder])
    path = np.vstack(
        (
            np.linspace(buried, heel_tip, 7, endpoint=False),
            np.linspace(heel_tip, first, 20, endpoint=False),
            elbow[:-1],
            last + lengths[:, None] * shaft,
        )
    )
    shaft_radius = np.interp(lengths, shoulder, [4.1, 4.1, 6.45, 6.8, 6.8, 6.4])
    radii = np.r_[np.full(len(path) - len(lengths), shaft_radius[0]), shaft_radius]
    w.sweep(name, path, w.scale * radii, sides=56)
    w.ports.append((name, receiver, bell))
    w.flange(
        "Receiver brace bell flange",
        bell,
        w.point((424, 355, -40)),
        (32, 29),
        radial_steps=8,
    )


def slide_stay(w, name, upper, lower, profile):
    # Both slides lie in planes parallel to the studio photograph. Each row
    # follows the outline of the turned brace, including its socket shoulders.
    top, bottom = (w.point(location) for _, location in (upper, lower))
    length = np.linalg.norm(bottom - top)
    y0, y1 = upper[1][1], lower[1][1]
    units = length / (y1 - y0)
    w.turned(
        name,
        top,
        bottom - top,
        [((y - y0) * units, r * units) for y, r in profile],
    )
    w.ports.append((name, upper[0], lower[0]))


def finger_rest(w, name, stations, depths, thickness, widths):
    # The side photograph sees the thin edge. Looking along the instrument
    # reveals the broad rolled face of the contact under the player's finger.
    path = arc([w.point((*xy, z)) for xy, z in zip(stations, depths, strict=True)], 84)
    t = np.linspace(0, 1, len(path))
    h = thickness * w.scale
    w.sweep(name, path, h, across=Z, sides=48, capped=True)
    part = w.parts[-1]
    center = part.rings.mean(axis=1)
    tangent = unit(np.gradient(path, axis=0))
    side = unit(Z - (tangent @ Z)[:, None] * tangent)
    count = (len(center) - len(path)) // 2
    side = np.pad(side, ((count, count), (0, 0)), mode="edge")
    wide = np.pad(
        np.interp(t, np.linspace(0, 1, len(widths)), widths), count, mode="edge"
    )
    distance = np.sum((part.rings - center[:, None]) * side[:, None], axis=2)
    part.rings += (
        (wide / thickness - 1)[:, None, None] * distance[:, :, None] * side[:, None]
    )


def little_finger_hook(w, tube):
    # The Yamaha side photograph gives the curl. The view above the valves
    # shows the lower shank widening into a tongue laid along the leadpipe bend.
    pipe, radii, _ = w.paths[tube]
    image = w.project(pipe)
    start, stop = [
        np.argmin(np.linalg.norm(image - xy, axis=1))
        for xy in ((681.1, 403.4), (712.1, 434.2))
    ]
    bow = pipe[start : stop + 1]
    length = np.r_[0, np.cumsum(np.linalg.norm(np.diff(bow, axis=0), axis=1))]
    curve = CubicSpline(length, bow)
    along = np.linspace(0, length[-1], 101)
    t = along / along[-1]
    radius = np.interp(along, length, radii[start : stop + 1])
    normal = unit(np.cross(Z, curve(along, 1)))
    crown = curve(along) + radius[:, None] * normal
    # Height of the underside above the tube. Once seated, the tongue follows
    # the curvature both along the bow and across its cylindrical surface.
    blend = np.clip(t / 0.40, 0, 1)
    blend = blend**2 * (3 - 2 * blend)
    gap = w.scale * (4.3 - 4.66 * blend)
    width = w.scale * PchipInterpolator([0, 0.45, 0.78, 1], [6.2, 6.7, 6.6, 6.3])(t)
    top = w.scale * PchipInterpolator(
        [0, 0.24, 0.65, 0.90, 1], [10.3, 8.3, 6.5, 4.4, 3.0]
    )(t)
    thick = (top - gap) / 2
    # Round off the end of the solder land in plan as well as in elevation.
    toe = np.sqrt(1 - np.clip((t - 0.88) / 0.12, 0, 1) ** 2)
    width *= toe
    thick *= toe
    bed = crown + (gap + thick)[:, None] * normal

    free = np.array(
        [
            w.point((x, y, main_depth(y) + offset))
            for x, y, offset in [
                (735.6, 343.4, 5),
                (731, 344.6, 5),
                (724, 344.9, 4.5),
                (714, 343.7, 3.5),
                (705, 344.4, 2),
                (696.5, 348.4, 1),
                (689.9, 356, 0),
                (686.9, 366.2, 0),
                (687.5, 376.1, 0),
            ]
        ]
    )
    controls = np.vstack((free, bed[:2]))
    distances = np.r_[0, np.cumsum(np.linalg.norm(np.diff(controls, axis=0), axis=1))]
    s = np.linspace(0, distances[-2], 100, endpoint=False)
    curl = CubicSpline(
        distances,
        controls,
        bc_type=((1, unit(free[1] - free[0])), (1, unit(bed[1] - bed[0]))),
    )(s)
    path = np.vstack((curl, bed))
    tangent = unit(np.gradient(path, axis=0))
    across = unit(Z - (tangent @ Z)[:, None] * tangent)
    a = np.linspace(0, 2 * np.pi, 64, endpoint=False)
    # Looking down on the hook, the free end is a broad, softly rounded rest.
    head_width = w.scale * PchipInterpolator([0, 0.32, 0.7, 1], [7, 8, 6.5, 6.2])(
        s / distances[-2]
    )
    r = 3.0 * w.scale
    delta = (
        head_width[:, None, None] * np.cos(a)[None, :, None] * across[: len(s), None]
        + r * np.sin(a)[None, :, None] * np.cross(tangent, across)[: len(s), None]
    )
    curl_rings = curl[:, None] + delta
    cap = [
        curl[0] + np.cos(u) * delta[0] - 3.5 * w.scale * np.sin(u) * tangent[0]
        for u in np.linspace(np.pi / 2, 0, 9)[:-1]
    ]

    # Change continuously from the oval shank to a convex upper face with a
    # shallow solder edge. The underside wraps to the measured pipe radius.
    side = width[:, None] * np.cos(a)
    camber = side**2 / (radius[:, None] + np.sqrt(radius[:, None] ** 2 - side**2))
    edge = (1 - blend) * thick + blend * np.minimum(thick, 0.2 * w.scale)
    up = -np.sin(a)
    relief = (
        edge[:, None]
        + np.maximum(up, 0) * (2 * thick - edge)[:, None]
        + np.minimum(up, 0) * edge[:, None]
    )
    bed_rings = (
        crown[:, None]
        + side[:, :, None] * Z
        + (gap[:, None] + relief - blend[:, None] * camber)[:, :, None]
        * normal[:, None]
    )
    # At the heel the free shank still slopes towards the leadpipe. Rotate its
    # first sections onto the tube normal before the tongue makes contact.
    shank = (
        bed[:, None]
        + side[:, :, None] * across[len(s) :, None]
        + (up * thick[:, None])[:, :, None] * np.cross(across, tangent)[len(s) :, None]
    )
    rings = shank + blend[:, None, None] * (bed_rings - shank)
    w.surface("Little finger hook", np.concatenate((cap, curl_rings, rings)), "brass")


def lyre_holder(w, tube):
    from geometry import Drilling

    # The long axis of the Yamaha casting follows the slide receiver. Its
    # underside is a saddle, integral with the rectangular socket (BYA1027S).
    p, radius, axis = w.locate(tube, (813, 521))
    # Estimate the clocking from the screw silhouette in the side and reverse
    # three-quarter photos, using the adjacent slide ferrules to align the views.
    tilt = np.deg2rad(22)
    up = Y * np.cos(tilt) + Z * np.sin(tilt)
    up = unit(up - (up @ axis) * axis)
    side = unit(np.cross(up, axis))
    opening = radius + 8.5
    half_length = 20 * w.scale
    corner = np.linspace(0, np.pi / 2, 9)
    shoulder = np.column_stack(
        (4.8 + 3.3 * np.cos(corner), radius + 14 + 3.3 * np.sin(corner))
    )
    crown = np.column_stack((np.linspace(4.8, -4.8, 15), np.full(15, radius + 17.3)))
    roof = np.vstack((shoulder[:-1], crown, shoulder[-2::-1] * [-1, 1]))

    def section(x):
        # A low saddle flares at the foot of the straight side walls. Its
        # corners round off lengthwise where the soldered edges meet the ends.
        end = np.clip((abs(x) - 0.62 * half_length) / (0.38 * half_length), 0, 1)
        wing = 9.0 + 4.0 * np.sqrt(1 - end**2)
        b = np.linspace(-wing, wing, 33)
        lower = np.sqrt((radius - 0.20) ** 2 - b**2)
        left = [
            (-8.1, radius + 5),
            (-8.1, radius + 2.2),
            (-8.4, radius + 0.9),
            (-wing, lower[0] + 1.2),
        ]
        outline = np.vstack(
            (
                roof,
                left,
                np.column_stack((b, lower)),
                [(-s, h) for s, h in reversed(left)],
            )
        )
        return outline

    def ring(x, outline):
        return p + x * axis + outline[:, :1] * side + outline[:, 1:] * up

    edge = section(half_length)
    # Map the perimeter onto a square bore, with a small chamfer on both lips.
    angle = np.unwrap(np.arctan2(edge[:, 1] - opening, edge[:, 0]))
    ray = np.column_stack((np.cos(angle), np.sin(angle)))
    square = ray / np.linalg.norm(ray, ord=14, axis=1, keepdims=True)

    mouth = square * 5.35 + (0, opening)
    channel = square * 4.9 + (0, opening)

    def end_face(sign):
        x = sign * half_length
        # The supporting rings keep the cut face planar right up to its two
        # small bevels. Otherwise the polished end reflects like a bent sheet.
        return [
            ring(x, edge + blend * (mouth - edge)) for blend in (0.04, 0.13, 0.92, 1)
        ] + [ring(x - sign * inset, channel) for inset in (0.50, 1.0)]

    x = np.linspace(-half_length + 0.4, half_length - 0.4, 41)
    rings = [ring(station, section(station)) for station in x]
    w.surface(
        "Lyre socket",
        [
            *rings,
            *end_face(1),
            *reversed(end_face(-1)),
            rings[0],
        ],
        "brass",
    )
    # Tap the roof only. The screw is shown backed out just clear of the stem.
    body = w.parts[-1]
    thread = 3.4
    body.drilling = Drilling(p + (radius + 15.6) * up, up, thread, 3.8)
    w.turned(
        "Lyre clamping screw",
        p + radius * up,
        up,
        [
            (13.45, 0),
            (13.45, 3.16),
            (13.7, 3.4),
            (18.7, 3.4),
            (19.2, 10.75),
            (20.0, 11.75),
            (22.5, 12.2),
            (23.9, 11.5),
            (24.6, 10.2),
            (25.2, 5.9),
            (25.4, 0),
        ],
        "nickel",
        sides=120,
    )
    w.knurl(w.parts[-1], 5, 7, 44, 0.23)


def instrument():
    w = Horn("Yamaha YMP-204MS", (1280, 731), 3690, 268.5, 331, -66, silver=True)
    w.valve_bank(
        [516.5, 578, 639], 325, 674, 274, 26, 21, 479, 441, 14, True, vent_ratio=0.20
    )
    for left, right, x1, x2 in [(1, 2, 516.5, 578), (2, 3, 578, 639)]:
        w.stay(
            f"Lower casing brace {left}–{right}",
            f"Valve {left} casing",
            (x1, 612),
            f"Valve {right} casing",
            (x2, 612),
            12,
        )
    # The branch coming off valve one goes back *up* behind the bank before
    # descending around the right shoulder and returning to the broad outer bow.
    branch = [
        (516, 581, -7, 15),
        (494, 581, -28, 15),
        (432, 581, -49, 15.2),
        (399, 578, -67, 15.4),
        (369, 554, -84, 15.6),
        (345, 520, -103, 15.8),
        (335, 487, -119, 16),
        (341, 452, -127, 16),
        (360, 423, -131, 16.3),
        (393, 400, -132, 16.4),
        (440, 392, -133, 16.6),
        (664, 392, -133, 17),
        (710, 398, -130, 17.4),
        (758, 430, -119, 17.9),
        (789, 476, -99, 18.3),
        (800, 534, -78, 18.8),
        (790, 591, -67, 19),
        (762, 638, -64, 19.5),
        (710, 670, -64, 20),
        (646, 682, -64, 20),
        *[
            (x, y, -69 - 7 * i / 20, 22.4 + 5.6 * i / 20)
            for i, (x, y) in enumerate(ellipse(307.5, 512.75, 171, 171.25, 90, 270, 21))
        ],
        (333, 341.5, -76, 28),
        (500, 345, -75, 37.5),
        (700, 348, -73, 49.5),
        (900, 348, -69, 67.5),
        (1000, 348, -67, 84),
        (1050, 348, -66, 96),
        (1100, 348, -66, 117),
        (1140, 348, -66, 151),
        (1164, 348, -66, 186),
        (1181, 348, -66, 232),
        (1196, 348, -66, 286),
        (1208, 348, -66, 331),
    ]
    bell = w.pipe("Bell branch and flare", branch, start="Valve 1 casing", bell=True)
    for i, (p, l) in enumerate([((312, 342), 37), ((632, 682), 26)]):
        w.band(f"Bell branch ferrule {i + 1}", bell, p, l, 1.3)
    main = w.pipe(
        "Leadpipe and main tuning slide",
        [
            (u, v, main_depth(v), 15.1)
            for u, v in [
                (169, 386),
                (310, 386),
                (627, 386),
                (661, 392),
                (695, 415),
                (724, 453),
                (737, 493),
                (738, 526),
                (731, 572),
                (710, 613),
                (683, 638),
                (646, 651),
                (496, 651),
                (480, 651),
            ]
        ]
        + [
            (u, v, main_depth(v), 15.4)
            for u, v in ellipse(464, 571, 67, 80, 90, 270, 21)
        ]
        + [
            (491, 491, main_depth(491), 15.4),
            (610, 491, main_depth(491) - 2, 15.5),
            (626, 491, 77, 15.5),
            (642, 499, 76, 15.5),
            (648, 521, 75.5, 15.5),
            (648, 551, 75, 15.5),
            (647, 569, 68, 15.5),
            (644, 582, 51, 15.5),
            (639, 586, 16, 15.5),
        ],
        end="Valve 3 casing",
        hollow=True,
    )
    w.mouthpiece(
        (312, 386, main_depth(386)), (14, 386, main_depth(386) - 5), 136, 33, 16.3
    )
    # Match the backbore inside the receiver and open gradually to the full
    # bore. Its first bend is deep inside the instrument, shielded from light.
    cup = w.parts[-1]
    outlet = cup.rings[-2]
    lip = outlet.mean(axis=0)
    bore = next(p for p in w.parts if p.name == main + " bore")
    path, radii, outside = w.paths[main]
    # The first part of the receiver houses the mouthpiece alone. Start the
    # drawn tube where it receives the tip, retaining the fitted bow stations.
    start = np.argmax(path[:, 0] > lip[0]) - 1
    outside.rings = outside.rings[start:]
    bore.rings = bore.rings[start:]
    w.paths[main] = (path[start:], radii[start:], outside)
    centers = bore.rings.mean(axis=1)
    run = centers[:, 0] - lip[0]
    opening = np.linalg.norm(outlet[0] - lip)
    # Only the inlet lies on this straight. The return passes it in projection.
    inlet = slice(0, np.argmax(centers[:, 0]) + 1)
    weight = np.clip(1 - run[inlet] / (150 * w.scale), 0, 1)
    radial = bore.rings[inlet] - centers[inlet, None]
    nominal = np.linalg.norm(radial[:, 0], axis=1)
    center_shift = lip - centers[0]
    center_shift[0] = 0
    bore.rings[inlet] = (
        centers[inlet, None]
        + weight[:, None, None] * center_shift
        + unit(radial) * (nominal + weight * (opening - nominal))[:, None, None]
    )
    w.occluded.add(bore.name)
    w.shadows[bore.name] = np.full(bore.rings.shape[:2], 0.025).ravel()
    for y in (490, 651):
        w.band(f"Main slide outer leg {y}", main, (544, y), 124, 1)
        for x in (471, 606):
            w.band(
                f"Main slide ferrule {x} {y}", main, (x, y), 28 if x == 471 else 12, 2
            )
    slide_stay(
        w,
        "Main tuning slide stay",
        ("Main slide ferrule 471 490", (472.4, 491, main_depth(491))),
        ("Main slide ferrule 471 651", (473, 651, main_depth(651))),
        [
            (499, 10.1),
            (506, 10.5),
            (508, 10.4),
            (509.5, 8),
            (510.5, 7.4),
            (529, 7.4),
            (530.3, 7.2),
            (531.5, 5.85),
            (612, 5.85),
            (613.5, 7.4),
            (615.5, 7.6),
            (631, 7.6),
            (632.5, 8.3),
            (634, 10.4),
            (636, 10.5),
            (641, 10.1),
        ],
    )
    first = w.pipe(
        "First valve slide",
        [(516, 537, 1, 15), (492, 537, 16, 16), (470, 537, 25, 16)]
        + plane(ellipse(278, 561.75, 24.75, 24.75, -90, -270, 17), 25, 16)
        + [(470, 586.5, 25, 16), (491, 586, 17, 16), (516, 586.5, 4, 15)],
        start="Valve 1 casing",
        end="Valve 1 casing",
    )
    for y in (537, 586):
        w.band(f"First slide ferrule {y}", first, (321, y), 84, 1.15)
    third = w.pipe(
        "Folded third valve slide",
        [(639, 521, 0, 16), (695, 521, -1, 16)]
        + plane(ellipse(880, 592.75, 71.5, 71.75, -90, 90, 23), -1, 15.5)
        + plane(ellipse(839, 641.3, 23.25, 23.25, 90, 270, 17), -1, 15.5)
        + plane(ellipse(876, 594, 24, 24, 90, -90, 17), -1, 15.5)
        + [
            (717, 570, -1, 16),
            (694, 568, -1, 16),
            (679, 562, -2, 16),
            (667, 558, -2, 16),
            (655, 558, -1, 16),
            (639, 558, 0, 16),
        ],
        start="Valve 3 casing",
        end="Valve 3 casing",
        hollow=True,
    )
    for y in (521, 570):
        w.band(f"Third slide fixed receiver {y}", third, (759, y), 164, 0.9)
    for y in (521, 570, 618, 664.5):
        w.band(f"Third slide ferrule {y}", third, (858, y), 32, 1.55)
    slide_stay(
        w,
        "Third slide stay",
        ("Third slide ferrule 521", (857, 521, -1)),
        ("Third slide ferrule 570", (857, 570, -1)),
        [
            (531, 11.5),
            (536.5, 12.5),
            (538.5, 10.6),
            (540, 8.1),
            (541.5, 7.5),
            (543.7, 7.5),
            (544.5, 7.1),
            (546.5, 7.1),
            (548, 8),
            (550, 10.5),
            (552.5, 12.5),
            (560, 11.5),
        ],
    )
    lyre_holder(w, "Third slide fixed receiver 521")
    second_slide(w)
    finger_rest(
        w,
        "First slide thumb saddle",
        [
            (424, 448),
            (424, 478),
            (429, 497),
            (440, 511),
            (452, 515.5),
            (466, 511),
            (478, 493),
            (481, 448),
        ],
        [32, 29, 25, 24, 24, 25, 30, 35],
        2.7,
        [6.8, 7.8, 6.6, 7.8, 6.8],
    )
    w.turned(
        "Thumb saddle foot",
        w.point((452, 515.5, 24)),
        -Y,
        [(0, 5), (1.6, 6), (3.4, 5.2), (5, 5.4), (21.5, 6.6)],
    )
    w.ports.append(("Thumb saddle foot", None, first))
    little_finger_hook(w, main)
    receiver_brace(w, bell)
    # Both casing stays are on the leadpipe side. In the overhead view
    # the upper one has a stepped, substantial socket. From underneath the
    # longer lower stay can be followed to the fixed tuning-slide receiver.
    w.stay(
        "Leadpipe to second valve brace",
        "Valve 2 casing",
        (578, 369),
        main,
        (577, 386),
        14,
        profile=[
            (0, 1.48),
            (0.035, 1.46),
            (0.08, 1.17),
            (0.13, 1.06),
            (0.31, 1.06),
            (0.35, 0.96),
            (0.38, 0.89),
            (0.56, 0.89),
            (0.59, 0.98),
            (0.63, 1.13),
            (0.87, 1.13),
            (0.94, 1.28),
            (0.97, 1.53),
            (1, 1.53),
        ],
    )
    w.stay(
        "Third slide receiver to main bow brace",
        "Third slide fixed receiver 521",
        (738, 521),
        main,
        (738, 521),
        10.1,
    )
    w.stay(
        "Rear branch to bell brace",
        bell,
        (478, 392),
        bell,
        (478, 345),
        8.6,
        feet=(None, (11, 10)),
    )
    w.stay(
        "Lower tuning slide receiver to second valve brace",
        "Valve 2 casing",
        (578, 630),
        "Main slide outer leg 651",
        (574, 651),
        10.2,
        profile=[
            (0, 1.57),
            (0.045, 1.56),
            (0.12, 1.23),
            (0.22, 0.93),
            (0.30, 0.78),
            (0.71, 0.78),
            (0.77, 0.81),
            (0.795, 1.03),
            (0.88, 1.06),
            (0.94, 1.21),
            (0.975, 1.53),
            (1, 1.53),
        ],
    )
    w.drain(
        "Main slide",
        main,
        (670, 675, main_depth(651)),
        (709, 649, main_depth(649)),
        [(733, 631, main_depth(631)), (749, 615, main_depth(615))],
        0.85,
    )
    w.drain(
        "Bell branch",
        bell,
        (716, 697, -64),
        (760, 678, -64),
        [(786, 657, -64), (806, 637, -64)],
        0.86,
    )
    w.drain(
        "Third slide",
        third,
        (907, 687, -1),
        (949, 664, -1),
        [(970, 638, -1), (983, 614, -1)],
        0.88,
    )
    return w
