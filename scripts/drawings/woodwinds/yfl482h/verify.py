# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "embreex==4.4.0.post1", "pillow>=12,<13", "rtree>=1.4,<2"]
# ///
"""Check the playing openings, pad faces and key clearances of the exported flute."""

import json
import struct
from itertools import combinations
from pathlib import Path

import numpy as np
import trimesh
from dimensions import (
    BODY_KEYS,
    EMBOUCHURE,
    FOOT,
    FOOT_KEYS,
    G_SHARP,
    MAIN,
    THUMB_AXIS,
    THUMB_ORIGIN,
    TRILL,
    TRILL_ANGLE,
    TRILL_VENTS,
    VENT_MM,
    station,
)
from scipy.sparse.csgraph import connected_components
from surfaces import BODY_RADIUS, X, at, normal, unit
from trimesh.ray.ray_pyembree import RayMeshIntersector


def tube_openings(parts):
    wall = trimesh.util.concatenate(
        [
            part
            for name, part in parts.items()
            if name.endswith((" wall", " bore", " chimney"))
            or name.startswith(
                ("Curved lip plate", "Embouchure cutting edge", "Embouchure undercut")
            )
        ]
    )
    rays = RayMeshIntersector(wall)
    holes = [(name, px, angle) for name, px, _, _, angle, _ in BODY_KEYS + FOOT_KEYS]
    holes.extend((name, px, TRILL_ANGLE) for name, px in TRILL_VENTS)
    holes += [
        ("Thumb B", 1348, -137),
        ("Closed G-sharp", 1685, -132),
        ("Embouchure", 302, EMBOUCHURE.angle),
    ]
    for name, px, angle in holes:
        origins = at(station(px), angle, 21) + np.array([-1, 0, 1])[:, None] * X
        directions = np.tile(-normal(angle), (3, 1))
        locations, indices, _ = rays.intersects_location(
            origins, directions, multiple_hits=False
        )
        # A hole opposite a second open tone hole can see through both walls.
        assert np.all(np.linalg.norm(locations - origins[indices], axis=1) > 19), name
    origin = at(station(1345), 23, 21)
    hit, _, _ = rays.intersects_location([origin], [-normal(23)], multiple_hits=False)
    assert (
        len(hit) == 1
        and abs(np.linalg.norm(hit[0] - origin) - (21 - BODY_RADIUS)) < 0.04
    ), "Left index touch"


def pad_faces(parts):
    rings = {name for name, _, _, kind, _, _ in BODY_KEYS if kind == "ring"}
    assert rings == {"A", "G", "F", "E", "D"}
    for name in (k.removesuffix(" key cup") for k in parts if k.endswith(" key cup")):
        cup = parts[name + " key cup"]
        center = cup.vertices.mean(axis=0)
        axis = np.linalg.svd(cup.vertices - center, full_matrices=False)[2][-1]
        axis *= np.sign(axis @ (center - center[0] * X))
        pad = parts[name + " pad"]
        stack = [cup, pad]
        if name not in rings:
            stack.append(parts[name + " pad washer"])
        rays = RayMeshIntersector(trimesh.util.concatenate(stack))
        across = unit(np.cross(axis, X))
        along = np.cross(across, axis)
        offsets = (
            np.array([-1.2, 0, 1.2]) if name in rings else np.linspace(-2.8, 2.8, 7)
        )
        starts = [
            center + axis * 15 + u * along + v * across
            for u in offsets
            for v in offsets
        ]
        first = rays.intersects_first(starts, np.tile(-axis, (len(starts), 1)))
        if name in rings:
            assert np.all(first == -1), f"{name}: blocked French key"
            for layer, diameter in [(cup, 7.6), (pad, 8.9)]:
                # Cast along the key's own axis. Just inside the aperture a
                # probe must pass through; just outside it must hit the lip.
                probe = RayMeshIntersector(layer)
                circle = np.linspace(0, 2 * np.pi, 16, endpoint=False)
                radial = np.outer(np.cos(circle), along) + np.outer(
                    np.sin(circle), across
                )
                for margin in (-0.02, 0.02):
                    starts = center + 15 * axis + (diameter / 2 + margin) * radial
                    hit = probe.intersects_first(
                        starts, np.tile(-axis, (len(starts), 1))
                    )
                    assert np.all((hit >= 0) == (margin > 0)), (
                        f"{name}: {diameter} mm aperture"
                    )
        else:
            assert np.all((0 <= first) & (first < len(cup.faces))), (
                f"{name}: exposed pad through silver"
            )


def edge_crossing(moving, rays):
    """Test complete triangle edges for a crossing, including between sampled vertices."""
    edges = moving.vertices[moving.edges_unique]
    delta = edges[:, 1] - edges[:, 0]
    valid = np.linalg.norm(delta, axis=1) > 1e-5
    starts = edges[valid, 0]
    lengths = np.linalg.norm(delta[valid], axis=1)
    hits, indices, _ = rays.intersects_location(
        starts, delta[valid], multiple_hits=False
    )
    distances = np.linalg.norm(hits - starts[indices], axis=1)
    return np.any(distances < lengths[indices] - 1e-4)


def check_edges(moving, rays, label):
    assert not edge_crossing(moving, rays), label


def bearing_heads(parts):
    """Measure the curved faces between the two machined ends, including facet error."""
    axes = {"Main": MAIN, "Trill": TRILL, "Foot": FOOT, "G-sharp": G_SHARP}
    checked = 0
    for name, mesh in parts.items():
        if " bearing " not in name:
            continue
        rail, _, px = name.split()
        center = [station(int(px)), *axes[rail]]
        radius = 1.63 if rail == "G-sharp" else 2.05
        points = mesh.triangles_center - center
        distance = np.linalg.norm(points, axis=1)
        # Exclude the flat lands and the drilled interior.
        curved = (abs(points[:, 0]) < 0.68 * radius) & (distance > 0.8 * radius)
        assert curved.any() and np.max(abs(distance[curved] - radius)) < 0.005, name
        checked += 1
    assert checked == 13


def clearances(parts):
    def joined(prefixes):
        return trimesh.util.concatenate(
            [m for name, m in parts.items() if name.startswith(prefixes)]
        )

    main = RayMeshIntersector(joined("Main hinge "))
    for key in ("D trill", "D-sharp trill"):
        check_edges(
            parts[key + " touch and stem"], main, key + " crossing the main hinge"
        )
    # F, E or D can close F-sharp while the other two finger rings stay up.
    # B-flat can also close independently of F-sharp via the thumb or A key.
    for arm, neighbor, last_angle in [
        ("F-sharp connection plate 1868", "F forged shoulder", 0),
        ("F-sharp connection plate 1972", "E forged shoulder", 0),
        ("F-sharp connection plate 2070", "D forged shoulder", 0),
        ("Side B-flat touch", "F-sharp pointed arm", 9.7),
        ("Side B-flat touch", "F-sharp key cup", 9.7),
        ("Side B-flat touch", "F to B-flat connector", 0),
        ("B-flat back connector lug", "F to B-flat connector", 0),
        ("B-flat and A connector", "Clutch arm 1461", 0),
        ("B-flat and A connector", "Body wall", 0),
    ]:
        solid = RayMeshIntersector(parts[neighbor])
        for angle in np.linspace(-9.7, last_angle, 15):
            rotation = trimesh.transformations.rotation_matrix(
                np.deg2rad(angle), X, [0, *MAIN]
            )
            check_edges(
                parts[arm].copy().apply_transform(rotation),
                solid,
                f"{arm} crossing {neighbor} at {angle:g} degrees",
            )

    # B natural may close on its own; depressing the B-flat thumb touch
    # picks it up and maintains the same relative separation as at rest.
    # The G-sharp shoulder passes between the body and the round trill hinge.
    for arm, neighbor, axis, pivot, travel in [
        (
            "Thumb B key cup",
            "Briccialdi B-flat thumb touch",
            THUMB_AXIS,
            THUMB_ORIGIN,
            -5.4,
        ),
        ("Closed G-sharp pointed arm", "Trill hinge 1129–1945", X, [0, *G_SHARP], -13),
        ("Closed G-sharp pointed arm", "Body wall", X, [0, *G_SHARP], -13),
    ]:
        solid = RayMeshIntersector(parts[neighbor])
        for angle in np.linspace(0, travel, 21):
            rotation = trimesh.transformations.rotation_matrix(
                np.deg2rad(angle), axis, pivot
            )
            check_edges(
                parts[arm].copy().apply_transform(rotation),
                solid,
                f"{arm} crossing {neighbor} at {angle:g} degrees",
            )

    for post, sleeve in [
        ("Inner thumb post", "B-flat thumb hinge 2.78"),
        ("Outer thumb post", "B thumb hinge -6.7"),
    ]:
        for neighbor in (sleeve, "Trill hinge 1129–1945", "Transverse thumb screw"):
            check_edges(
                parts[post],
                RayMeshIntersector(parts[neighbor]),
                f"{post} crosses {neighbor}",
            )

    for name in ("Briccialdi B-flat thumb touch", "Body wall", "Inner thumb post"):
        neighbor = RayMeshIntersector(parts[name])
        for angle in np.linspace(0, -5.4, 17):
            rotation = trimesh.transformations.rotation_matrix(
                np.deg2rad(angle), THUMB_AXIS, THUMB_ORIGIN
            )
            check_edges(
                parts["B natural thumb touch"].copy().apply_transform(rotation),
                neighbor,
                "B thumb blade crosses " + name,
            )

    b = joined(("Low B", "Gizmo"))
    neighbors = RayMeshIntersector(
        joined(("Low C", "C-sharp spatula", "C-sharp paddle", "C-sharp pickup"))
    )
    for angle in np.linspace(0, 9.7, 11):
        rotation = trimesh.transformations.rotation_matrix(
            np.deg2rad(angle), X, [0, *FOOT]
        )
        moving = b.copy().apply_transform(rotation)
        check_edges(moving, neighbors, f"B mechanism at {angle:g} degrees")


def calipers(parts):
    """Measure the exported tubing and the two perpendicular diameters of each throat."""
    for name in ("Body", "B footjoint"):
        for suffix, diameter in [(" bore", 19.0), (" wall", 19.76)]:
            radial = np.linalg.norm(parts[name + suffix].vertices[:, 1:], axis=1)
            assert np.allclose(2 * radial, diameter, atol=0.002), (
                name,
                suffix,
                radial.min() * 2,
            )
    # Probe the opposite side of the headjoint along its taper, including the
    # station of the blowing hole. Compare the inner and outer metal surfaces.
    stations = np.linspace(station(28), station(748), 60)
    starts = np.outer(np.r_[stations, EMBOUCHURE.x], X)
    directions = np.tile(-normal(EMBOUCHURE.angle), (len(starts), 1))
    depths = []
    for surface in ("bore", "wall"):
        rays = RayMeshIntersector(parts["Tapered headjoint " + surface])
        hits, idx, _ = rays.intersects_location(starts, directions, multiple_hits=False)
        assert len(idx) == len(starts), surface
        depths.append(np.linalg.norm(hits[np.argsort(idx)] - starts, axis=1))
    assert np.allclose(depths[1] - depths[0], 0.38, atol=0.003), "Headjoint wall"
    assert np.all(np.diff(depths[0][:-1]) > 0), "Headjoint bore taper"
    assert np.isclose(2 * depths[0][-1], 17.48, atol=0.06), "Bore at embouchure"
    edge = parts["Embouchure cutting edge"].vertices
    assert np.allclose(
        [np.ptp(edge @ X), np.ptp(edge @ normal(EMBOUCHURE.angle + 90))],
        [12.66, 10.42],
        atol=0.02,
    ), "Embouchure aperture"
    for name, diameter in VENT_MM.items():
        mesh = parts[name + " chimney"]
        # Measure in a plane just below the rolled top. The four rays must
        # reach the interior wall of the chimney at the specified radius.
        spec = next((v for v in BODY_KEYS + FOOT_KEYS if v[0] == name), None)
        if spec:
            px, angle = spec[1], spec[4]
        elif name in dict(TRILL_VENTS):
            px, angle = dict(TRILL_VENTS)[name], TRILL_ANGLE
        else:
            px, angle = (1348, -137) if name == "Thumb B" else (1685, -132)
        axis = normal(angle)
        depth = np.max(mesh.vertices @ axis) - 0.25
        center = at(station(px), angle, depth)
        sight = np.array([X, -X, normal(angle + 90), -normal(angle + 90)])
        hits, idx, _ = RayMeshIntersector(mesh).intersects_location(
            np.tile(center, (4, 1)), sight, multiple_hits=False
        )
        assert len(idx) == 4 and np.allclose(
            2 * np.linalg.norm(hits - center, axis=1), diameter, atol=0.01
        ), name

    # All boundaries around the blowing hole must pair, including the underside
    # of the plate that is hidden from the front. Only the two tube ends are open.
    head = trimesh.util.concatenate(
        [
            m
            for name, m in parts.items()
            if name.startswith(
                (
                    "Tapered headjoint",
                    "Embouchure riser",
                    "Curved lip plate",
                    "Embouchure cutting edge",
                    "Embouchure undercut",
                )
            )
        ]
    )
    head.merge_vertices(merge_tex=True, merge_norm=True, digits_vertex=4)
    unique, count = np.unique(head.edges_sorted, axis=0, return_counts=True)
    assert count.max() == 2, "Overlapping headjoint seam"
    seam = head.vertices[unique[count == 1]][:, :, 0]
    assert np.all(
        np.isclose(seam, station(26), atol=0.002)
        | np.isclose(seam, station(750), atol=0.002)
    ), "Open lip plate seam"
    # From the bore towards the plate, a ray outside the air passage meets
    # only the inside and outside of the metal. Sample both ends, both wings
    # and both sides of their perimeter, where the previous lip plate floated.
    rays = RayMeshIntersector(head)
    samples = [
        (dx, angle)
        for dx in np.linspace(-25.8, 25.8, 43)
        for angle in np.linspace(-102.4, 97.6, 51)
        if abs(dx) > 8.0 or abs(angle - EMBOUCHURE.angle) > 49
    ]
    starts = [(EMBOUCHURE.x + dx) * X for dx, _ in samples]
    directions = [normal(angle) for _, angle in samples]
    _, idx, _ = rays.intersects_location(starts, directions)
    count = np.bincount(idx, minlength=len(samples))
    assert np.all(count == 2), (
        "Unseated lip plate",
        np.asarray(samples)[count != 2][:4],
    )

    # The unbroken highlight in Yamaha's front view runs along a cylindrical
    # face. Fit one cylinder to *all* face vertices, including the two ends.
    face = parts["Curved lip plate and blown edge"].vertices
    yz = face[:, 1:]
    design = np.column_stack((2 * yz, np.ones(len(yz))))
    center = np.linalg.lstsq(design, np.sum(yz**2, axis=1), rcond=None)[0][:2]
    radial = np.linalg.norm(yz - center, axis=1)
    assert np.ptp(radial) < 0.02, "Axial bow in the playing face"
    assert 47 < np.ptp(face[:, 0]) < 50 and 24.5 < np.ptp(face[:, 1]) < 26.5, (
        "Lip plate silhouette"
    )


def mating_faces(parts, nodes, expected_contacts=8):
    """Witnesses must lie on exported metal, cork, pads and seats, including under motion."""
    names = {node["name"]: node for node in nodes}
    hinges = {
        nodes[i]["name"]: h
        for h in nodes
        if "hinge" in h.get("extras", {})
        for i in h["children"]
    }

    def pose(name, f):
        h = hinges[name]
        data = h["extras"]["hinge"]
        return trimesh.transformations.rotation_matrix(
            f * data["travel"], data["axis"], np.array(h["translation"]) * 1000
        )

    def distances(name, points):
        return trimesh.proximity.closest_point(parts[name], np.atleast_2d(points))[1]

    seat_names = {
        face["id"]: node["name"]
        for node in nodes
        for face in node.get("extras", {}).get("seat", [])
    }
    contacts = 0
    for name, node in names.items():
        data = node.get("extras", {})
        for pad in data.get("padSeat", []):
            pts = np.array(pad["points"]) * 1000
            seat_name = seat_names[pad["id"]]
            seat = np.array(names[seat_name]["extras"]["seat"][0]["points"]) * 1000
            assert np.max(distances(name, pts)) < 0.035, name + " misses pad face"
            assert np.max(distances(seat_name, seat)) < 0.006, (
                seat_name + " misses rolled rim"
            )
            end = trimesh.transform_points(pts, pose(name, 1))
            for a, b in [(pts, seat), (end, seat)]:
                if np.max(np.linalg.norm(a - b, axis=1)) < 0.01:
                    break
            else:
                raise AssertionError(name + " never seats")
            assert max(np.linalg.norm(end - pts, axis=1)) > 1, (
                name + " insufficient lift"
            )
            # Read the felt itself from 32 positions around the fixed rim.
            # A pad tilted through the tube can look "open" to an unsigned
            # distance check. In opening order every ray must gain clearance.
            center = seat.mean(axis=0)
            across = (seat[2] - seat[3]) / 2
            along = (seat[0] - seat[1]) / 2
            outward = unit(np.cross(along, across))
            if outward @ (center - center[0] * X) < 0:
                outward = -outward
            arc = np.linspace(0, 2 * np.pi, 32, endpoint=False)
            rim = center + np.outer(np.cos(arc), along) + np.outer(np.sin(arc), across)
            probe = RayMeshIntersector(parts[name])
            normally_closed = np.max(np.linalg.norm(pts - seat, axis=1)) < 0.01
            last = np.zeros(len(rim))
            for step in np.linspace(0, 1, 21):
                position = pose(name, step if normally_closed else 1 - step)
                inverse = np.linalg.inv(position)
                origins = trimesh.transform_points(rim - outward * 0.5, inverse)
                direction = inverse[:3, :3] @ outward
                hits, idx, _ = probe.intersects_location(
                    origins, np.tile(direction, (len(rim), 1)), multiple_hits=False
                )
                gap = np.full(len(rim), np.inf)
                gap[idx] = (hits - origins[idx]) @ direction - 0.5
                if step == 0:
                    assert np.max(np.abs(gap)) < 0.04, name + " leaks at the rim"
                assert np.all(gap + 0.005 >= last), (name, step, "pad swings inward")
                last = gap
            assert last.min() > 0.05, name + " still touches the rim at full lift"

        for push in data.get("pushes", []):
            contacts += 1
            other = push["to"]
            face = next(
                s for s in names[other]["extras"]["bearingFace"] if s["from"] == name
            )
            center = np.array(push["point"]) * 1000
            landing = np.array(face["point"]) * 1000
            axis = np.array(face["normal"])
            radius = push["radius"] * 1000
            assert distances(name, center - radius * axis)[0] < 0.025, (
                name + " misses contact"
            )
            for f in np.linspace(0, 1, 11):
                relative = np.linalg.inv(pose(other, f)) @ pose(name, f)
                tip = trimesh.transform_points([center], relative)[0] - radius * axis
                delta = tip - landing
                assert (
                    np.linalg.norm(delta - axis * (delta @ axis))
                    < 1000 * face["radius"]
                ), name + " slipped off cork"
                assert distances(other, tip)[0] < 0.045, (
                    name,
                    other,
                    f,
                    "missed physical face",
                )
    assert contacts == expected_contacts


def finger_access(parts, nodes, expected_touches=17):
    """Probe the assembled instrument from the player's side of each touch."""
    names = list(parts)
    boundaries = np.cumsum([len(parts[name].faces) for name in names])
    whole = RayMeshIntersector(trimesh.util.concatenate(list(parts.values())))
    touches = 0
    for node in nodes:
        pad = node.get("extras", {}).get("fingerPad")
        if not pad:
            continue
        touches += 1
        face = np.asarray(pad["normal"])
        for site in pad["contacts"]:
            point = np.asarray(site["point"]) * 1000
            hit, _, tri = whole.intersects_location(
                [point + 12 * face], [-face], multiple_hits=False
            )
            assert (
                len(hit)
                and names[np.searchsorted(boundaries, tri[0], side="right")]
                == site["part"]
            ), site
            assert np.linalg.norm(hit[0] - point) < 0.02, site
            assert abs((point - np.asarray(pad["center"]) * 1000) @ face) < 0.02, site
    assert touches == expected_touches


def attached_parts(parts, nodes):
    """Check that the members of each rigid key really meet in the manufactured geometry."""
    for hinge in nodes:
        if "hinge" not in hinge.get("extras", {}):
            continue
        names = [nodes[i]["name"] for i in hinge["children"]]
        bonds = np.eye(len(names))
        for (i, n), (j, k) in combinations(enumerate(names), 2):
            a, b = parts[n], parts[k]
            if (
                np.maximum(a.bounds[0] - b.bounds[1], b.bounds[0] - a.bounds[1]).max()
                > 0.09
            ):
                continue
            for first, second in ((a, b), (b, a)):
                pts = first.vertices
                pts = pts[
                    (
                        (pts >= second.bounds[0] - 0.09)
                        & (pts <= second.bounds[1] + 0.09)
                    ).all(axis=1)
                ]
                if (
                    len(pts)
                    and trimesh.proximity.closest_point(
                        second, pts[:: max(1, len(pts) // 500)]
                    )[1].min()
                    < 0.09
                ):
                    bonds[i, j] = bonds[j, i] = 1
                    break
            if not bonds[i, j] and edge_crossing(a, RayMeshIntersector(b)):
                bonds[i, j] = bonds[j, i] = 1
        nc, idx = connected_components(bonds)
        assert nc == 1, (
            hinge["name"],
            [[n for n, gr in zip(names, idx) if gr == i] for i in range(nc)],
        )


if __name__ == "__main__":
    path = (
        Path(__file__).resolve().parents[4]
        / "public/reviews/instruments/assets/flute.glb"
    )
    parts = trimesh.load_scene(path).geometry
    for mesh in parts.values():
        mesh.apply_scale(1000)
    glb = path.read_bytes()
    nodes = json.loads(glb[20 : 20 + struct.unpack_from("<I", glb, 12)[0]])["nodes"]
    calipers(parts)
    bearing_heads(parts)
    mating_faces(parts, nodes)
    attached_parts(parts, nodes)
    finger_access(parts, nodes)
    tube_openings(parts)
    pad_faces(parts)
    clearances(parts)
    print(
        "Verified the tapered headjoint, wall thickness, blowing hole, five finger apertures and pad cutouts, "
        "17 tone holes and pad seats, lip-plate seams, rigid assemblies, eight contact pairs, B-flat lever clearance and B-foot travel."
    )
