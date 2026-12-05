"""Assemble the manufactured parts on their bearings and record the actual contact faces.

All moving pieces are children of physical hinge nodes in the exported GLB. A driver
acts on a touch; a different shaft can receive motion only at a named pair of faces.
Needle springs stay in their posts at one end and flex with their sleeve at the other.
"""

import json
import struct

import numpy as np
from dimensions import (
    BODY_KEYS,
    CLUTCHES,
    FOOT,
    FOOT_KEYS,
    G_SHARP,
    MAIN,
    RING_APERTURE_MM,
    THUMB_AXIS,
    THUMB_BB_CONTACT,
    THUMB_ORIGIN,
    TRILL,
    TRILL_ANGLE,
    TRILL_VENTS,
    VENT_MM,
    station,
)
from scipy.spatial.transform import Rotation
from surfaces import X, at, normal, unit
from trimesh.ray.ray_pyembree import RayMeshIntersector


def attach_action(glb, geometry):
    size = struct.unpack_from("<I", glb, 12)[0]
    doc = json.loads(glb[20 : 20 + size])
    binary = bytearray(glb[28 + size : 28 + size + doc["buffers"][0]["byteLength"]])
    nodes = doc["nodes"]
    by_name = {v["name"]: i for i, v in enumerate(nodes)}
    root_children = doc["scenes"][0]["nodes"]
    frame = len(nodes)
    nodes.append({"name": "Flute frame", "children": root_children.copy()})
    doc["scenes"][0]["nodes"] = [frame]
    children = nodes[frame]["children"]
    owners, joints = {}, {}

    def array(a, component, kind, target=None):
        a = np.ascontiguousarray(a)
        binary.extend(bytes((-len(binary)) % 4))
        view = {"buffer": 0, "byteOffset": len(binary), "byteLength": a.nbytes}
        if target:
            view["target"] = target
        doc["bufferViews"].append(view)
        binary.extend(a.tobytes())
        doc["accessors"].append(
            {
                "bufferView": len(doc["bufferViews"]) - 1,
                "componentType": component,
                "count": len(a),
                "type": kind,
            }
        )
        return len(doc["accessors"]) - 1

    def hinge(id, title, axle, degrees, axis=X):
        pivot = np.r_[0.0, axle] if len(axle) == 2 else np.asarray(axle)
        j = len(nodes)
        nodes.append(
            {
                "name": title,
                "translation": (pivot * 0.001).tolist(),
                "children": [],
                "extras": {
                    "hinge": {
                        "id": id,
                        "axis": axis.tolist(),
                        "travel": float(np.deg2rad(degrees)),
                    }
                },
            }
        )
        children.append(j)
        joints[id] = (j, pivot, np.asarray(axis), np.deg2rad(degrees))

    def mount(id, *names):
        j, pivot, *_ = joints[id]
        for name in names:
            i = by_name[name]
            assert name not in owners, name
            children.remove(i)
            owners[name] = id
            nodes[j]["children"].append(i)
            nodes[i]["translation"] = (-pivot * 0.001).tolist()

    def touch(id, group, title, *members):
        for name in members:
            nodes[by_name[name]].setdefault("extras", {})["touch"] = {
                "id": id,
                "section": group,
                "label": title,
            }

    def member_data(name, key, value):
        nodes[by_name[name]].setdefault("extras", {}).setdefault(key, []).append(value)

    for id, title in [
        ("index", "Left index sleeve"),
        ("a", "A sleeve"),
        ("g", "Paired inline G sleeve"),
        ("bb", "Left-hand B-flat steel"),
        ("f", "F sleeve"),
        ("e", "E sleeve"),
        ("d", "D sleeve"),
        ("fs", "Right-hand F-sharp steel"),
    ]:
        hinge(id, title, MAIN, -9.7)
    hinge("gs", "G-sharp rear sleeve", G_SHARP, -13)
    hinge("td", "D trill sleeve", TRILL, -12)
    hinge("tds", "D-sharp trill steel", TRILL, -12)
    hinge("tb", "B thumb sleeve", THUMB_ORIGIN, -5.4, THUMB_AXIS)
    hinge("tbb", "B-flat thumb sleeve", THUMB_ORIGIN, -5.4, THUMB_AXIS)
    for id, title, angle in [
        ("eb", "E-flat foot sleeve", 11),
        ("cs", "C-sharp foot sleeve", 9.7),
        ("c", "Low C bridge and sleeve", 9.7),
        ("b", "Low B bridge and sleeve", 9.7),
    ]:
        hinge(id, title, FOOT, angle)

    def cup(id, name, label, px, angle, raised, top, ring=False):
        suffixes = ["key cup", "pad", "forged shoulder" if ring else "pointed arm"]
        if not ring:
            suffixes.append("pad washer")
        if id == "tb":
            suffixes.remove("pointed arm")
        mount(id, *(name + " " + k for k in suffixes))
        # Sample four points ON the annular pad seat. Store them once on the
        # chimney and once on the pad, transformed into the as-built open pose.
        center = at(station(px), angle, top)
        radius = VENT_MM[name] / 2 + 0.19
        ring_points = center + radius * np.array(
            [X, -X, normal(angle + 90), -normal(angle + 90)]
        )
        _, pivot, axis, travel = joints[id]
        rest = (
            (Rotation.from_rotvec(-axis * travel).apply(ring_points - pivot) + pivot)
            if raised
            else ring_points
        )
        if ring:
            face = Rotation.from_rotvec(-axis * travel).apply(normal(angle))
            nodes[by_name[name + " key cup"]].setdefault("extras", {})[
                "fingerOpening"
            ] = {
                "center": ((rest.mean(axis=0) + 2.07 * face) * 0.001).tolist(),
                "normal": face.tolist(),
                "radius": RING_APERTURE_MM * 0.0005,
            }
        member_data(
            name + " pad",
            "padSeat",
            {
                "id": name,
                "label": label,
                "points": (rest * 0.001).tolist(),
                "ring": ring,
            },
        )
        member_data(
            name + " chimney",
            "seat",
            {"id": name, "points": (ring_points * 0.001).tolist()},
        )

    for (name, px, _, kind, angle, raised), id, label in zip(
        BODY_KEYS,
        ["index", "bb", "a", "g", "g", "fs", "f", "e", "d"],
        ["Upper C♯", "B♭", "A", "Upper G", "Lower G", "F♯", "F", "E", "D"],
    ):
        cup(id, name, label, px, angle, raised, 11.02, kind == "ring")
    for args, id, label in zip(
        FOOT_KEYS, ["eb", "cs", "c", "b"], ["Foot E♭", "Foot C♯", "Foot C", "Foot B"]
    ):
        name, px, _, _, angle, raised = args
        cup(id, name, label, px, angle, raised, 11.12)
    for (name, px), id, label in zip(
        TRILL_VENTS, ["tds", "td"], ["D♯ trill", "D trill"]
    ):
        cup(id, name, label, px, TRILL_ANGLE, False, 10.94)
    cup("gs", "Closed G-sharp", "Rear G♯", 1685, -132, False, 10.94)
    cup("tb", "Thumb B", "Thumb B", 1348, -137, True, 10.94)

    # Every break below is an actual end of a sleeve. The long steels run
    # inside them; pins couple only the listed sleeves to their steel.
    rail_owners = {
        "Main": {
            1170: "index",
            1363: "bb",
            1449: "a",
            1539: "bb",
            1562: "g",
            1714: "bb",
            1752: "fs",
            1801: "f",
            1905: "fs",
            1918: "e",
            2006: "fs",
            2061: "d",
        },
        "Trill": {1038: "tds", 1129: "td", 1945: "tds"},
        "G-sharp": {1601: "gs"},
        "Foot": {2177: "eb", 2266: "cs", 2401: "c", 2517: "b"},
    }
    for rail, stations in rail_owners.items():
        for name in by_name:
            if name.startswith(rail + " hinge "):
                mount(stations[int(name.split()[-1].split("–")[0])], name)
            elif name.startswith(rail + " taper pin "):
                px = int(name.split()[-1])
                mount(stations[max(p for p in stations if p <= px)], name)
    mount(
        "bb",
        "B-flat pinned steel",
        "Side B-flat touch",
        "B-flat back connector lug",
        "F to B-flat cushion",
        "B-flat bridge",
        "B-flat bridge cushion",
        "B-flat and A connector",
    )
    mount("fs", "F-sharp pinned steel")
    mount("f", "F to B-flat connector")
    mount(
        "index",
        "Left index C touch",
        "Left index C forged shoulder",
        "C-sharp key stop foot",
        "C-sharp stop cork",
    )
    mount("gs", "G-sharp lever root", "G-sharp spoon and shank")
    mount("td", "D trill touch and stem")
    mount("tds", "D-sharp trill touch and stem", "Trill pivot")
    mount(
        "tb",
        "B thumb cup arm",
        "B natural thumb touch",
        "Thumb spring screw",
        "B thumb hinge -6.7",
        "Thumb B pickup shoe",
        "Thumb B pickup cork",
    )
    mount(
        "tbb",
        "B-flat thumb hinge 2.78",
        "Briccialdi B-flat thumb touch",
    )
    mount(
        "eb", "E-flat spatula and arm", "E-flat return foot", "E-flat lever stop cork"
    )
    mount(
        "cs", "C-sharp spatula", "C-sharp pickup under C roller", "C-sharp pickup cork"
    )
    for id, name in [("b", "Low B"), ("c", "Low C")]:
        mount(id, *(n for n in by_name if n.startswith(name + " ")))
    for px, id in [(1461, "a"), (1868, "f"), (1972, "e"), (2070, "d")]:
        mount(
            id,
            f"Clutch arm {px}",
            f"Clutch cushion {px}",
            *(n for n in by_name if n.startswith(f"Regulating screw {px} ")),
        )
        if id != "a":
            mount("fs", f"F-sharp connection plate {px}")

    for id, group, title, members in [
        ("thumb", "Left hand", "Thumb B", ["B natural thumb touch"]),
        ("thumbBb", "Left hand", "Thumb B♭", ["Briccialdi B-flat thumb touch"]),
        ("index", "Left hand", "Index C", ["Left index C touch"]),
        ("a", "Left hand", "Middle A", ["A key cup"]),
        ("g", "Left hand", "Ring G", ["G key cup"]),
        ("gs", "Left hand", "G♯ lever", ["G-sharp spoon and shank"]),
        ("f", "Right hand", "Index F", ["F key cup"]),
        ("e", "Right hand", "Middle E", ["E key cup"]),
        ("d", "Right hand", "Ring D", ["D key cup"]),
        ("side", "Right hand", "Side B♭", ["Side B-flat touch"]),
        ("td", "Right hand", "D trill", ["D trill touch and stem"]),
        ("tds", "Right hand", "D♯ trill", ["D-sharp trill touch and stem"]),
        ("eb", "Footjoint", "E♭ paddle", ["E-flat spatula and arm"]),
        ("cs", "Footjoint", "C♯ paddle", ["C-sharp spatula"]),
        ("c", "Footjoint", "C roller", ["Low C revolving roller", "Low C roller boss"]),
        (
            "b",
            "Footjoint",
            "Low B (both rollers)",
            ["Low B revolving roller", "Low B roller boss"],
        ),
        ("gizmo", "Footjoint", "Gizmo", ["Low B roller crank"]),
    ]:
        touch(id, group, title, *members)

    # Sample the playing faces themselves. A chart supplies a fingertip to
    # these contacts; the same metal may also move without a finger on it.
    def playing_face(name, near, direction):
        direction = unit(direction)
        origin = np.asarray(near) * 0.001 + 0.04 * direction
        hits, _, _ = RayMeshIntersector(geometry[name]).intersects_location(
            [origin], [-direction], multiple_hits=False
        )
        assert len(hits) == 1, name + " has no finger surface here"
        return hits[0]

    def footprint(name, center, outward, radii, witnesses):
        nodes[by_name[name]]["extras"]["fingerPad"] = {
            "center": center.tolist(),
            "normal": outward.tolist(),
            "radii": (np.array(radii) * 0.001).tolist(),
            "contacts": [
                {"part": part, "point": point.tolist()} for part, point in witnesses
            ],
        }

    # The covered index dish, thumb plates, pinky spatulas and trill paddles.
    for name, near, direction, size in [
        (
            "B natural thumb touch",
            at(station(1386), -137, 19, -2.49),
            normal(-137),
            (5.5, 3.8),
        ),
        (
            "Briccialdi B-flat thumb touch",
            THUMB_BB_CONTACT + 1.72 * normal(-137),
            normal(-137),
            (5, 4.7),
        ),
        ("Left index C touch", at(station(1345), 23, 14), normal(32.7), (5.7, 5.2)),
        ("G-sharp spoon and shank", [station(1597), 22, 12], normal(25), (4.8, 4.3)),
        ("Side B-flat touch", [station(1820), -3, 19], normal(0), (3.4, 3.6)),
        ("D trill touch and stem", [station(1937), 2, 16], normal(0), (2.2, 3.7)),
        ("D-sharp trill touch and stem", [station(2049), 2, 16], normal(0), (2.2, 3.7)),
        ("E-flat spatula and arm", [station(2181), -13, 18], normal(0), (4.5, 4.9)),
        ("C-sharp spatula", [station(2232), -15, 19], normal(0), (5.6, 3.4)),
        ("Low B roller crank", [station(2280), -9.75, 28.5], normal(0), (2.5, 2.5)),
    ]:
        point = playing_face(name, near, direction)
        footprint(name, point, direction, size, [(name, point)])

    # These touches share a mesh with a long lever. Only the raised ends
    # receive the finger when picking a touch directly on the model.
    for name, radius in [
        ("Briccialdi B-flat thumb touch", 0.010),
        ("Low B roller crank", 0.005),
    ]:
        nodes[by_name[name]]["extras"]["fingerPad"]["pickRadius"] = radius

    for name, *_ in BODY_KEYS:
        part = name + " key cup"
        opening = nodes[by_name[part]].get("extras", {}).get("fingerOpening")
        if opening:
            face = np.array(opening["normal"])
            center = np.array(opening["center"])
            # Pressure lands on the lip. The same fingertip spans the open center.
            lip = playing_face(part, center * 1000 + X * 4.02, face)
            center += face * ((lip - center) @ face)
            footprint(part, center, face, (5.8, 5.5), [(part, lip)])

    # A little finger laid across the two parallel roller crowns has one
    # tangent plane. The separate raised gizmo contacts the low-B arm alone.
    b_roller, c_roller = "Low B revolving roller", "Low C revolving roller"
    b_axis = np.array([station(2201.6) + 7.3, -2.18, 24.44])
    c_axis = np.array([b_axis[0], -7.48, 21.76])
    face = unit(np.cross(X, b_axis - c_axis))
    b_crown = playing_face(b_roller, b_axis, face)
    c_crown = playing_face(c_roller, c_axis, face)
    footprint(
        b_roller,
        (b_crown + c_crown) / 2,
        face,
        (5.8, 5.45),
        [(b_roller, b_crown), (c_roller, c_crown)],
    )
    c_top = playing_face(c_roller, c_axis, normal(0))
    footprint(c_roller, c_top, normal(0), (4.9, 2.3), [(c_roller, c_top)])

    def contact(push, receive, point, n, face_radius, center=None, tip_radius=0.0):
        assert owners[push] != owners[receive], (push, receive)
        # Both witnesses belong to the manufactured parts. The viewer finds
        # their hinges by walking their parents, not by reading a note or key ID.
        member_data(
            push,
            "pushes",
            {
                "to": receive,
                "point": ((point + tip_radius * n) * 0.001).tolist(),
                "radius": tip_radius * 0.001,
            },
        )
        member_data(
            receive,
            "bearingFace",
            {
                "from": push,
                "point": ((point if center is None else center) * 0.001).tolist(),
                "normal": unit(n).tolist(),
                "radius": face_radius * 0.001,
            },
        )

    for px, length, _ in CLUTCHES:
        target = (
            "B-flat and A connector" if px == 1461 else f"F-sharp connection plate {px}"
        )
        tip = np.array([station(px), MAIN[0] + length, MAIN[1] + 4.2]) - 1.10 * normal(
            18
        )
        contact(f"Clutch cushion {px}", target, tip, normal(18), 0.78)
    contact(
        "F to B-flat connector",
        "F to B-flat cushion",
        np.array([station(1819), -6.30, 13.74]),
        normal(0),
        0.75,
    )
    contact(
        "Low C roller crank",
        "C-sharp pickup cork",
        np.array([station(2299), -7.48, 20.77]),
        normal(0),
        0.77,
    )
    contact(
        "Briccialdi B-flat thumb touch",
        "Thumb B pickup cork",
        THUMB_BB_CONTACT,
        normal(-137),
        0.98,
    )
    contact(
        "Briccialdi B-flat thumb touch",
        "B-flat bridge cushion",
        THUMB_FACE,
        THUMB_NORMAL,
        1.63,
        THUMB_LANDING,
        THUMB_TIP_RADIUS,
    )

    # Two-bone skinning approximates elastic bending under load. A wire is
    # clamped in a post. The thumb leaf is screwed to the moving thumb key.
    def skin(name, id, root_x, tip_x):
        i = by_name[name]
        primitive = doc["meshes"][nodes[i]["mesh"]]["primitives"][0]
        acc = doc["accessors"][primitive["attributes"]["POSITION"]]
        offset = doc["bufferViews"][acc["bufferView"]].get("byteOffset", 0) + acc.get(
            "byteOffset", 0
        )
        x = (
            np.frombuffer(binary, dtype="<f4", count=3 * acc["count"], offset=offset)
            .reshape(-1, 3)[:, 0]
            .copy()
        )
        t = np.clip((x - 0.001 * root_x) / (0.001 * (tip_x - root_x)), 0, 1)
        alpha = t * t * (1.5 - 0.5 * t)  # deflection of a cantilever with a tip load
        if name == "Thumb flat spring":
            alpha = 1 - alpha
        weights = np.zeros((len(x), 4), dtype="<f4")
        weights[:, 0], weights[:, 1] = 1 - alpha, alpha
        indices = np.zeros((len(x), 4), dtype="u1")
        indices[:, 1] = (alpha > 0).astype("u1")
        primitive["attributes"]["JOINTS_0"] = array(indices, 5121, "VEC4", 34962)
        primitive["attributes"]["WEIGHTS_0"] = array(weights, 5126, "VEC4", 34962)
        j, pivot, *_ = joints[id]
        matrices = np.tile(np.eye(4, dtype="<f4"), (2, 1, 1))
        matrices[1, 3, :3] = -0.001 * pivot  # glTF stores matrices column first
        skins = doc.setdefault("skins", [])
        nodes[i]["skin"] = len(skins)
        skins.append(
            {"joints": [frame, j], "inverseBindMatrices": array(matrices, 5126, "MAT4")}
        )
        # glTF evaluates a skinned mesh in the world frame of its joint matrices.
        children.remove(i)
        doc["scenes"][0]["nodes"].append(i)

    for name in by_name:
        if name.startswith("Needle spring "):
            a, _, b = name.split()[-3:]
            start, end = int(a), int(b)
            rail = next(
                rail
                for rail, stations in rail_owners.items()
                if any(n.startswith(f"{rail} bearing {start}") for n in by_name)
            )
            stations = rail_owners[rail]
            id = stations[max(px for px in stations if px <= end)]
            mount(id, f"Spring catch {a} to {b}")
            skin(name, id, station(start), station(end))
    skin("Thumb flat spring", "tb", station(1431), station(1388))
    # Fail the build rather than leaving the next new lever loose in the scene.
    for name in by_name:
        if name in owners or "spring" in name.lower():
            continue
        assert (
            name.endswith(
                (" bore", " wall", " chimney", " post", " rib", " pivot", " steel")
            )
            or name.startswith(
                (
                    "Head",
                    "Embouchure cutting edge",
                    "Embouchure undercut",
                    "Curved lip",
                    "Milled crown",
                    "Barrel",
                    "Footjoint bead",
                    "Rolled outlet",
                    "Transverse thumb screw",
                )
            )
            or any(k in name for k in (" pillar ", " bearing ", " pivot screw "))
        ), name

    doc["buffers"][0]["byteLength"] = len(binary)
    js = json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode()
    js += b" " * ((-len(js)) % 4)
    binary.extend(bytes((-len(binary)) % 4))
    return (
        struct.pack("<4sII", b"glTF", 2, 28 + len(js) + len(binary))
        + struct.pack("<I4s", len(js), b"JSON")
        + js
        + struct.pack("<I4s", len(binary), b"BIN\0")
        + binary
    )


# Orient the end of the kicker in the plane swept by the transverse thumb
# lever. Its cork slides on the tail while the two *different* axes rock.
THUMB_FACE = at(station(1553), -137, 13.42, 3.61)
THUMB_TIP_RADIUS = 0.82


def thumb_landing():
    # A rounded lever tip slides on the flat kicker cork. In the rest and
    # seated positions its centre is one tip radius above that same plane.
    thumb = Rotation.from_rotvec(THUMB_AXIS * np.deg2rad(-5.4))
    body = Rotation.from_rotvec(X * np.deg2rad(-9.7))
    pivot = np.r_[0.0, MAIN]
    nominal = -normal(-137)
    n = nominal
    for _ in range(8):
        center = THUMB_FACE + THUMB_TIP_RADIUS * n
        slip = (
            body.inv().apply(thumb.apply(center - THUMB_ORIGIN) + THUMB_ORIGIN - pivot)
            + pivot
            - center
        )
        along = unit(slip)
        n = unit(nominal - along * np.dot(along, nominal))
    return n, THUMB_FACE + 0.5 * slip


THUMB_NORMAL, THUMB_LANDING = thumb_landing()
