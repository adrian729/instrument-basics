"""YBH-301. The main slide after valve three feeds a second, deeper return.
The photographed arch behind the first slide belongs to this inner branch."""

import numpy as np
from workshop import (
    Horn,
    Y,
    Z,
    ellipse,
    plane,
    receiver_wall,
    unit,
    water_key_blade,
)


def mouthpipe_stay(w, bell):
    # The rear quadrant of the rotation reveals one oval solder plate
    # wrapping the stack. Its opposite foot runs along the back of the receiver sleeve.
    sleeve = w.joint_hosts["Tapered leadpipe receiver"].rings
    centers = sleeve.mean(axis=1)
    axis = unit(centers[-1] - centers[0])
    stations = (centers - centers[0]) @ axis
    radii = np.linalg.norm(sleeve[:, 0] - centers, axis=1)
    center, radius, vertical = w.locate(bell, (511, 582))
    facing = unit(np.cross(Y, axis))
    up = unit(np.cross(axis, facing))
    wall = receiver_wall(w.paths[bell][2], center)
    theta = np.linspace(0, 2 * np.pi, 144, endpoint=False)
    along, across = np.cos(theta), np.sin(theta)

    def pipe_foot(position, length, width, height):
        at = (position + length * along) * w.scale
        outer = np.interp(at, stations, radii)
        angle = width * w.scale * across / outer
        normal = np.cos(angle)[:, None] * facing + np.sin(angle)[:, None] * up
        return (
            centers[0]
            + at[:, None] * axis
            + (outer + height * w.scale)[:, None] * normal
        )

    def bell_foot(azimuth, sweep, width, height):
        angle = np.deg2rad(azimuth - sweep * along)
        normal = np.column_stack([np.cos(angle), np.zeros_like(angle), np.sin(angle)])
        p = center + width * across[:, None] * w.scale * vertical + radius * normal
        distance, outward = wall(p)
        return p + (height * w.scale - distance)[:, None] * outward

    # The wide oval on the bell is a thin plate. The rotation shows the
    # sides of a short solid bar above it, including where it turns into
    # the receiver foot. Keep the two tube curvatures out of the free span.
    lip = 1.65
    near_pos, far_azimuth = 52, -8
    near_outer, far_outer = np.array([69, 63, 18]), np.array([-24, 43, 23])
    near_root = np.array([near_pos, 16, 11.6])
    far_root = np.array([far_azimuth, np.rad2deg(17.5 * w.scale / radius), 12.5])

    def plate(foot, outer, root):
        rows = [foot(*outer, -0.30), foot(*outer, 0.22)]
        for t in np.linspace(0, 1, 23):
            # A rolled edge catches light at grazing angles. The plate
            # inside it stays at a constant offset from the tapered tube.
            height = (
                lip
                - (lip - 0.22) * np.exp(-t / 0.021)
                + 0.45 * np.exp(-(((t - 0.07) / 0.045) ** 2))
            )
            rows.append(foot(*(outer + t * (root - outer)), height))
        return rows

    near = plate(pipe_foot, near_outer, near_root)
    far = plate(bell_foot, far_outer, far_root)
    a = pipe_foot(near_pos, 0, 0, lip)[0]
    b = bell_foot(far_azimuth, 0, 0, lip)[0]
    _, normal_b = wall(b)
    length = np.linalg.norm(b - a)
    near_horizontal = unit(np.cross(facing, Y))
    far_horizontal = unit(np.cross(-normal_b, Y))

    def bar_section(t):
        # The short oblique span surfaces at different angles on the two
        # saddles. Rotate its transverse sections smoothly between the feet.
        center = (1 - t) * a + t * b + 4 * w.scale * np.sin(np.pi * t) * normal_b
        horizontal = unit((1 - t) * near_horizontal + t * far_horizontal)
        # Constant rounded faces through the span, with a small solder
        # fillet as each face turns tangent to its foot.
        distance = min(t, 1 - t) * length / w.scale
        fillet = 1 - np.sqrt(1 - max(0, 1 - distance / 4.5) ** 2)
        h = (12 + 1.5 * t + 4 * fillet) * w.scale
        v = (8.5 + 0.9 * t + 3.1 * fillet) * w.scale
        power = 2 + np.sin(np.pi * t) ** 0.6
        corners = (abs(along) ** power + abs(across) ** power) ** (-1 / power)
        return center + corners[:, None] * (
            h * along[:, None] * horizontal + v * across[:, None] * Y
        )

    # At the two roots only, drape the section onto its real mounting
    # surface. The rest of the bar follows its own centreline and frames.
    offset_a, offset_b = near[-1] - bar_section(0), far[-1] - bar_section(1)
    stem = [
        bar_section(t) + (1 - t) ** 7 * offset_a + t**7 * offset_b
        for t in np.linspace(0, 1, 71)[1:-1]
    ]
    rings = np.array(near + stem + far[::-1])
    mid = len(rings) // 2
    normal = np.cross(rings[mid, 1] - rings[mid, 0], rings[mid + 1, 0] - rings[mid, 0])
    if normal @ (rings[mid, 0] - rings[mid].mean(axis=0)) < 0:
        rings = rings[:, ::-1]
    w.surface("Leadpipe to stack stay", rings, "brass")


def offset_leg(upper, lower):
    """Two parallel straight sockets joined by the shallow S in the side view."""
    a, b = np.array(upper), np.array(lower)
    points = []
    for t in np.linspace(0, 1, 13):
        lateral = (1 - np.cos(np.pi * t)) / 2
        points.append(a + (b - a) * [lateral, t, lateral, t])
    return points


def return_bow(left, right, rise, shoulder=0.56):
    """Two tangent quadrants between straight legs in the plane of the bend."""
    left, right = np.array(left), np.array(right)
    pts = []
    for t in np.linspace(0, 2, 33):
        # Width and depth travel together across the bend. The diameter
        # increases with distance along the tube, including on the verticals.
        u = t if t <= 1 else 2 - t
        across = u * u * (3 * (1 - shoulder) * (1 - u) + u) / 2
        if t > 1:
            across = 1 - across
        p = left + across * (right - left)
        p[1] += rise * (3 * (1 - u) ** 2 * u * shoulder + 3 * (1 - u) * u * u + u**3)
        p[3] = left[3] + t * (right[3] - left[3]) / 2
        pts.append(p)
    return pts


def first_valve_inlet(w, lead):
    # The rear-quarter view shows a short socket above the elbow and a
    # second collar against the casing. All three follow the same bore.
    spine, _, tube = w.paths[lead]
    shell = tube.rings
    uv = w.project(spine)
    socket, elbow, collar = (
        np.argmin(np.linalg.norm(uv - landmark, axis=1))
        for landmark in [(406, 720), (398, 745), (357, 780)]
    )
    radial = unit(shell - spine[:, None])
    raised = shell + 1.15 * w.scale * radial
    # The returned rims cover the thickness of each socket. The open
    # interior is the continuous swept leadpipe bore.
    def lip(i, neighbor):
        return raised[i] + 0.18 * (shell[neighbor] - shell[i])

    # Each tube extends under its socket. The rim seats within the tube
    # wall while leaving the inner bore clear.
    seat = shell - 0.20 * radial
    tube.rings = shell[: socket + 2]
    tube.material = "gold brass"
    w.surface(
        "Leadpipe inlet socket",
        np.concatenate((
            seat[socket : socket + 1], [lip(socket, socket + 1)],
            raised[socket + 1 : elbow], [lip(elbow, elbow - 1), seat[elbow]],
        )),
        "brass",
    )
    w.surface("First valve inlet elbow", shell[elbow - 1 : collar + 2], "brass")
    w.surface(
        "First valve inlet ferrule",
        np.concatenate(([seat[collar], lip(collar, collar + 1)], raised[collar + 1 :])),
        "brass",
    )
    w.ports.append(("First valve inlet ferrule", None, "Valve 1 casing"))


def instrument():
    w = Horn("Yamaha YBH-301", (900, 1772), 3980, 211, 303.9, -13, pipe_step=3.45)
    w.valve_bank(
        [312.3, 234.3, 156.2], 581, 898, 514, 34, 27.5, 756, 659, 18.1, pearl=True
    )
    receiver, rim = (596, 567.4, 62), (871, 577, -136)
    a, b = map(w.point, (receiver, rim))
    shaft = unit(b - a) * w.scale
    straight = np.array([a + 9 * shaft, a, a - 9 * shaft])
    # The studio view locates the bend in elevation. The two end views
    # constrain its sweep around the stack and the return to valve one.
    lead = w.pipe(
        "Gold brass leadpipe",
        list(zip(*w.project(straight).T, straight[:, 2] / w.scale, [17.4] * 3))
        + [
            (567, 567, 84.5, 17.4),
            (546, 571, 93.7, 17.5),
            (521, 580.2, 96.6, 17.6),
            (495, 594, 94.2, 17.7),
            (471.1, 611.5, 87.6, 17.9),
            (452.2, 631.7, 76.9, 18.0),
            (438.3, 652.8, 63.9, 18.1),
            (427.7, 672.8, 50.5, 18.2),
            (419.9, 690.2, 37, 18.3),
            (414.4, 706.3, 23.1, 18.4),
            (409.6, 722.2, 10.4, 18.5),
            (403, 739.6, 0.6, 18.6),
            (392.5, 757.6, -5.3, 18.7),
            (377, 772.1, -8.4, 18.8),
            (357, 779.6, -8.5, 18.8),
            (334, 781, -6.8, 18.8),
            (312, 781, -6, 18.8),
        ],
        hollow=True,
    )
    w.finishes["gold brass"] = ([225, 166, 112], 0.93, 0.245)
    first_valve_inlet(w, lead)
    w.mouthpiece(receiver, rim, 0.53 * np.linalg.norm(b - a) / w.scale, 53, 19.6)
    # The outgoing and returning legs nearly hide each other in the end
    # photographs. The water key identifies the outgoing leg on either side.
    def tuning_point(u, v):
        return (u, v, 36 + (u - 136.75) * 9 / 220)

    # Front drain bow, inner arch, recessed bow and outer bell branch share one air path.
    bell = w.pipe(
        "Tuning bow and bell branch",
        [
            (156, 766, 0, 20),
            (125, 766, -34, 20),
            (103, 779, -50, 20.2),
            (91, 806, -54, 20.5),
        ]
        + offset_leg((91, 895, -54, 20.5), (*tuning_point(136.75, 1158), 20.8))
        + [(*tuning_point(u, v), 20.8) for u, v in ellipse(246.75, 1503, 110, 86, 180, 0, 17)]
        + return_bow((*tuning_point(356.75, 1182), 21), (118, 1182, -110, 23.6), -115)
        + return_bow((118, 1438, -110, 24), (425, 1438, -54, 24.8), 153, 0.60)
        + offset_leg((425, 1182, -54, 24.9), (445, 912, -97.5, 26.4))
        + return_bow((445, 834, -97.5, 27), (44, 834, -107, 31.7), -190, 0.60)
        + [
            (44, 1207, -107, 34.0),
        ]
        + return_bow((44, 1491, -107, 37), (513, 1491, -18, 49.4), 232, 0.59)
        + [
            (512, 1200, -16.3, 59.7),
            (511, 900, -14.6, 70.1),
            (511, 700, -14, 82.1),
            (511, 500, -13, 97),
            (511, 400, -13, 107),
            (510, 300, -13, 123),
            (510, 230, -13, 145),
            (510, 180, -13, 173),
            (510, 140, -13, 209),
            (510, 108, -13.3, 250),
            (510, 84, -13.15, 283),
            (510, 68, -13, 303.9),
        ],
        start="Valve 3 casing",
        bell=True,
    )
    for i, (p, l) in enumerate(
        [
            ((137, 1360), 275),
            ((357, 1381), 243),
            ((425, 1206), 46),
            ((451, 896), 50),
            ((44, 1205), 79),
            ((512, 1211), 80),
        ]
    ):
        w.band(f"Branch ferrule {i + 1}", bell, p, l, 1.4)
    # The short reinforced mouths appear as a second seam above each
    # slide bow. They follow the longer fixed sleeves on both legs.
    for i, uv in enumerate([(137, 1484), (357, 1488)], 1):
        w.band(f"Tuning slide socket rim {i}", f"Branch ferrule {i}", uv, 30, 0.55)
    w.guard("Upper return guard", bell, (45, 831), (442, 769))
    # The reinforcing rib runs around the outer radius of this oblique bend.
    bow_normal = unit(
        np.cross(w.point((513, 1491, -18)) - w.point((44, 1491, -107)), Y)
    )
    w.guard(
        "Bottom bow guard",
        bell,
        (59, 1575),
        (501, 1570),
        half_angle=0.34,
        bow_normal=bow_normal,
    )
    first = w.pipe(
        "First valve slide",
        [
            (312, 714, 5, 19),
            (338, 716, 46, 19.4),
            (366, 732, 79, 20),
            (380, 760, 96, 20),
            (383, 805, 99, 21),
        ]
        + plane(ellipse(330, 1102, 50.5, 42, 0, 180), 99, 20.6)
        + [
            (283, 822, 99, 20.6),
            (285, 798, 90, 19.8),
            (294, 785, 66, 19),
            (312, 780, 4, 19),
        ],
        start="Valve 1 casing",
        end="Valve 1 casing",
    )
    second = w.pipe(
        "Second valve slide",
        [
            (234, 710, 0, 19),
            (234, 715, 42, 19.6),
            (234, 732, 70, 20.2),
            (234, 753, 81, 20.4),
            (234, 775, 85, 20.4),
        ]
        + plane(ellipse(203, 878, 30.6, 30.6, 0, 180), 85, 20.2)
        + [
            (173, 817, 85, 20),
            (178, 794, 75, 19.5),
            (196, 782, 53, 19),
            (234, 781, 0, 18.6),
        ],
        start="Valve 2 casing",
        end="Valve 2 casing",
    )
    third = w.pipe(
        "Third valve slide",
        [
            (156, 719, 0, 19),
            (114, 719, 37, 19.8),
            (81, 730, 60, 20),
            (50, 754, 75, 20.2),
            (33, 787, 81, 20.3),
            (27, 825, 82, 20.7),
        ]
        + plane(ellipse(70, 1428, 48.5, 38.6, 180, 0), 82, 20.8)
        + [
            (124, 820, 82, 20.6),
            (126, 792, 73, 20.2),
            (138, 779, 48, 20),
            (156, 779, 7, 19.5),
        ],
        start="Valve 3 casing",
        end="Valve 3 casing",
    )
    for tube, points in [
        (first, [(383, 820), (283, 819), (380, 1077), (280, 1077)]),
        (second, [(234, 751), (173, 818), (234, 872), (173, 872)]),
        (third, [(27, 820), (124, 819), (22, 1412), (119, 1413)]),
    ]:
        for i, p in enumerate(points):
            # The two collars immediately above the third-slide bow are
            # longer than the narrow ferrules at its valve end.
            length = 30 if tube == third and i >= 2 else 8
            w.band(f"{tube} ferrule {i + 1}", tube, p, length, 1.15)
    for name, t, a, u, b, d in [
        ("First slide stay", first, (281, 945), first, (382, 945), 9),
        ("Second slide stay", second, (173, 842), second, (234, 842), 7),
        ("Third slide stay", third, (24, 1085), third, (122, 1085), 9),
    ]:
        w.stay(
            name, t, a, u, b, d, barrel=name in ("First slide stay", "Third slide stay")
        )
    # From the front the two long cross braces disappear behind the legs.
    # The upper connects the third slide to the outer bow. Tracing the
    # lower foot around the rotation leads to the smaller recessed return.
    for name, near, far, width in [
        (
            "Third slide to outer bow stay",
            (third, (23, 1236)),
            ("Branch ferrule 5", (44, 1219)),
            12,
        ),
        (
            "Main slide to recessed bow stay",
            ("Branch ferrule 1", (137, 1370)),
            (bell, (118, 1361)),
            11,
        ),
        (
            "Main slide to inner return stay",
            ("Branch ferrule 2", (357, 1360)),
            (bell, (425, 1352)),
            12,
        ),
        ("Outer bow to recessed bow stay", (bell, (44, 1406)), (bell, (118, 1406)), 11),
        ("Inner return to stack stay", (bell, (424, 1407)), (bell, (511, 1407)), 12),
    ]:
        # On the two long braces a drawn barrel ends at a distinct shoulder,
        # followed by a short round neck at each solder plate.
        long_stay = name in (
            "Third slide to outer bow stay",
            "Main slide to recessed bow stay",
        )
        w.stay(
            name,
            *near,
            *far,
            width,
            perpendicular=long_stay or name == "Main slide to inner return stay",
            flange_steps=5 if long_stay else 1,
            feet=((26, 22), (26, 23)) if long_stay else ((22, 10.5), (24, 11)),
            profile=[
                (0, 1.50),
                (0.025, 1.04),
                (0.045, 0.81),
                (0.067, 0.72),
                (0.083, 0.80),
                (0.088, 0.98),
                (0.095, 1.23),
                (0.110, 1.30),
                (0.24, 1.44),
                (0.50, 1.49),
                (0.76, 1.44),
                (0.890, 1.30),
                (0.905, 1.23),
                (0.912, 0.98),
                (0.917, 0.80),
                (0.933, 0.72),
                (0.955, 0.81),
                (0.975, 1.04),
                (1, 1.50),
            ]
            if long_stay
            else [
                (0, 1.58),
                (0.06, 1.23),
                (0.12, 0.88),
                (0.19, 0.85),
                (0.32, 1.05),
                (0.5, 1.13),
                (0.68, 1.05),
                (0.81, 0.85),
                (0.88, 0.88),
                (0.94, 1.23),
                (1, 1.58),
            ],
        )
    w.stay(
        "First slide to stack stay",
        first,
        (382, 985),
        bell,
        (511, 985),
        10,
        feet=((13, 7), (26, 16)),
        barrel=True,
    )
    mouthpipe_stay(w, bell)
    w.lyre(third, (123, 932), (-24.7, 0, 12), 14.0, screw_angle=16, flush=True)
    p, r, _ = w.locate(second, (196, 906))

    w.turned(
        "Second slide pull stud",
        p,
        Z,
        [(r * 0.88, 6), (r + 2, 7), (r + 7, 5), (r + 9, 8), (r + 12, 8), (r + 13, 0)],
    )
    w.drain(
        "Main tuning slide",
        bell,
        tuning_point(160, 1597),
        tuning_point(121, 1572),
        [tuning_point(108, 1550), tuning_point(96, 1520), tuning_point(89, 1500)],
        1.12,
        cup_arm=[tuning_point(148, 1600), tuning_point(131, 1588)],
        tip_width=2.1,
    )
    water_key_blade(
        w,
        "Main tuning slide",
        [
            (92, 1517),
            (101, 1547),
            (112, 1571),
            (123, 1585),
            (136, 1596),
            (148, 1604),
            (158, 1606),
            (167, 1603),
        ],
    )
    # The underside of this solder plate follows the thin bow sheet.
    # Limit its inset around the whole footprint, including the tight bend.
    wall = w.paths[bell][2].rings
    centers = wall.mean(axis=1)
    radii = np.linalg.norm(wall[:, 0] - centers, axis=1)
    shoe = next(p for p in w.parts if p.name.endswith("curved hinge mounting foot"))
    # Subdivide the back face so its triangles follow the crook between the rim and center.
    shoe.rings = np.concatenate(
        [np.linspace(shoe.rings[0], shoe.rings[1], 7), shoe.rings[2:]]
    )
    nearby = np.linalg.norm(centers - shoe.rings.mean(axis=(0, 1)), axis=1) < 70
    spine, radius = centers[nearby], radii[nearby]
    steps = np.diff(spine, axis=0)
    for ring in shoe.rings:
        fractions = np.clip(
            np.einsum("ijk,jk->ij", ring[:, None] - spine[:-1], steps)
            / np.sum(steps**2, axis=1),
            0,
            1,
        )
        closest = spine[:-1] + fractions[:, :, None] * steps
        j = np.argmin(np.linalg.norm(ring[:, None] - closest, axis=2), axis=1)
        ii = np.arange(len(ring))
        c = closest[ii, j]
        skin = radius[j] + fractions[ii, j] * (radius[j + 1] - radius[j])
        ring[:] = (
            c
            + unit(ring - c)
            * np.maximum(np.linalg.norm(ring - c, axis=1), skin - 0.27)[:, None]
        )
    return w
