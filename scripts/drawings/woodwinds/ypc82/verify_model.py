# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "embreex==4.4.0.post1", "pillow>=12,<13", "rtree>=1.4,<2"]
# ///
"""Measure the completed piccolo mesh in millimetres, including physical linkage travel."""

import json
import struct
import numpy as np
import trimesh
from build import ASSETS, HINGES, KEYS, X, at, body_radius, bore_radius, normal, x
from verify import attached_parts, edge_crossing, finger_access, mating_faces
from trimesh.ray.ray_pyembree import RayMeshIntersector


def bore_and_vents(parts):
    shell = trimesh.util.concatenate(
        [
            mesh
            for name, mesh in parts.items()
            if name.endswith((" wall", " bore", " seat", " chimney"))
            or name.startswith(("Embouchure", "Curved lip plate", "Outlet ferrule"))
        ]
    )
    probe = RayMeshIntersector(shell)
    for station in (1325, 1705, 2320, 2915, 3142):
        origin = X * x(station)
        across = normal(27)
        hits, _, _ = probe.intersects_location([origin], [across], multiple_hits=False)
        assert (
            len(hits) == 1
            and abs(np.linalg.norm(hits[0] - origin) - bore_radius(x(station))) < 0.025
        ), station
    for px, angle, radius in [(k.station, k.angle, k.vent) for k in KEYS] + [
        (512, 0, 4.5)
    ]:
        starts = (
            at(x(px), angle, 21) + np.array([-1, 0, 1])[:, None] * X * radius * 0.55
        )
        hits, indices, _ = probe.intersects_location(
            starts, np.tile(-normal(angle), (3, 1)), multiple_hits=False
        )
        # A probe must enter the opening and hit the opposite bore wall.
        assert len(indices) == len(starts) and np.all(
            np.linalg.norm(hits - starts[indices], axis=1) > 21
        ), f"Blocked vent at {px}"
    # A probe enters the outlet axially and sees through to the headjoint stopper.
    air = RayMeshIntersector(
        trimesh.util.concatenate([shell, parts["Head stopper plate"]])
    )
    pos, _, _ = air.intersects_location(
        [[x(3211) + 2, 0, 0]], [-X], multiple_hits=False
    )
    assert len(pos) == 1 and abs(pos[0, 0] - x(367)) < 0.5, "Obstruction in the bore"


def finger_plates(parts):
    """The button is integral to its own cup and can lift free of the other."""

    def mesh_at(name, owner, fraction):
        hinge = HINGES[owner]
        motion = trimesh.transformations.rotation_matrix(
            fraction * np.deg2rad(hinge.degrees), X, hinge.origin
        )
        return parts[name].copy().apply_transform(motion)

    for owner, own, other, follower in [
        ("a", "A", "B♭", "bb"),
        ("g", "Upper G", "Lower G", "lower"),
        ("f", "F", "F♯", "fs"),
    ]:
        button = owner + " finger plateau"
        assert edge_crossing(
            parts[button], RayMeshIntersector(parts[own + " forged back"])
        ), (button, own)
        for fraction in np.linspace(0, 1, 5):
            moved = RayMeshIntersector(
                mesh_at(other + " forged back", follower, fraction)
            )
            for finger in (0, fraction):
                assert not edge_crossing(mesh_at(button, owner, finger), moved), (
                    button,
                    other,
                    finger,
                    fraction,
                )


def pad_dimensions(parts, nodes):
    """Use Yamaha's service convention: open pad face to the free edge of its seat."""
    book = {"index": 1.8, "thumb": 1.6, "td": 2.0, "tds": 2.0, "eb": 2.0}
    assert (
        sorted(round(2 * k.pad_radius, 1) for k in KEYS)
        == [7.7] * 6 + [8.7] * 5 + [10.2] * 4
    )
    for k in KEYS:
        mesh = parts[k.label + " pad"].copy()
        assert abs(np.ptp(mesh.vertices[:, 0]) - 2 * k.pad_radius) < 0.02, k.label
        if not k.open:
            h = HINGES[k.owner]
            mesh.apply_transform(
                trimesh.transformations.rotation_matrix(
                    np.deg2rad(h.degrees), X, h.origin
                )
            )
        seat = k.hole
        center = at(seat.x, k.angle, seat.top)
        n = normal(k.angle)
        # Probe both edges across the hinge, including the side away from the axle.
        tangent = normal(k.angle + 90)
        origins = np.array(
            [center + sign * (k.vent + 0.20) * tangent for sign in (-1, 1)]
        )
        hits, idx, _ = RayMeshIntersector(mesh).intersects_location(
            origins, np.tile(n, (2, 1)), multiple_hits=False
        )
        assert len(idx) == 2, (k.label, "pad overhang")
        lift = max((hits - origins[idx]) @ n)
        expected = book.get(k.owner, 1.9)
        assert expected - 0.1 <= lift <= expected + 0.8, (k.label, lift, expected)
    seats = [
        seat["id"] for node in nodes for seat in node.get("extras", {}).get("seat", [])
    ]
    assert len(set(seats)) == len(seats) == 15


def lever_clearances(parts):
    """Measure the playable lever sweep against the exported body and barrels."""
    # Each boot is soldered to a short E sleeve between independently
    # rotating keys. Its broad outer end must clear F's adjacent cup arm.
    for station, sleeve in [(2404, 2396), (2530, 2522)]:
        heel = parts[f"E transfer arm heel {station}"]
        assert edge_crossing(heel, RayMeshIntersector(parts[f"stack sleeve {sleeve}"]))
        for owner, neighbor in [
            ("f", "stack sleeve 2411"),
            ("fs", "stack sleeve 2340"),
            ("f", "F forged back"),
        ]:
            for e, other in [(0, 0), (1, 0), (0, 1), (1, 1)]:
                # All three hinges are coaxial, so only the relative turn matters.
                degrees = e * HINGES["e"].degrees - other * HINGES[owner].degrees
                turn = trimesh.transformations.rotation_matrix(
                    np.deg2rad(degrees), X, HINGES["e"].origin
                )
                assert not edge_crossing(
                    heel.copy().apply_transform(turn),
                    RayMeshIntersector(parts[neighbor]),
                ), (station, neighbor, e, other)

    for key, label, sleeve in [
        ("td", "D trill", "stack sleeve 2522"),
        ("tds", "D♯ trill", "stack sleeve 2707"),
    ]:
        h = HINGES[key]
        barrel = parts[sleeve]
        barrel_rays = RayMeshIntersector(barrel)
        metal = parts[label + " touch"]
        cork = parts[label + " stop cork"]
        gaps = []
        for stroke in np.linspace(0, 1, 11):
            turn = trimesh.transformations.rotation_matrix(
                np.deg2rad(h.degrees) * stroke, X, h.origin
            )
            points = trimesh.transform_points(cork.vertices, turn)
            gaps.append(trimesh.proximity.closest_point(barrel, points)[1].min())
            assert not edge_crossing(metal.copy().apply_transform(turn), barrel_rays), (
                label
            )
        assert gaps[0] > 0.5 and np.all(np.diff(gaps) < 0) and gaps[-1] < 0.02, (
            label,
            gaps,
        )

    h = HINGES["gs"]
    for stroke in np.linspace(0, 1, 11):
        turn = trimesh.transformations.rotation_matrix(
            np.deg2rad(h.degrees) * stroke, X, h.origin
        )
        points = trimesh.transform_points(
            parts["G♯ · left little touch"].vertices, turn
        )
        gap = np.linalg.norm(points[:, 1:], axis=1) - body_radius(points[:, 0])
        assert gap.min() > 0.10, ("G-sharp shank reaches the wood", stroke, gap.min())


if __name__ == "__main__":
    path = ASSETS / "piccolo.glb"
    glb = path.read_bytes()
    nodes = json.loads(glb[20 : 20 + struct.unpack_from("<I", glb, 12)[0]])["nodes"]
    parts = trimesh.load_scene(path).geometry
    for mesh in parts.values():
        mesh.apply_scale(1000)
    bore_and_vents(parts)
    pad_dimensions(parts, nodes)
    finger_plates(parts)
    lever_clearances(parts)
    mating_faces(parts, nodes, expected_contacts=10)
    finger_access(parts, nodes, expected_touches=13)
    attached_parts(parts, nodes)
    print(
        "Verified 15 perforations and pad seats, the bore and blowing hole, 13 finger surfaces, 10 contact pairs, 16 connected key assemblies, manufacturer pad lifts and independently moving follower cups."
    )
