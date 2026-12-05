"""Silver-plated, noncompensating YEP-621S: three upright pistons, an independent side
piston, and two distinct braced slide bows below its valve bank."""

import numpy as np
from scipy.interpolate import BSpline
from workshop import Horn, Y, ellipse, plane, unit


def mouthpipe_brace(w, bell, receiver, axis):
    """One bent strip, with a rounded tongue soldered to each instrument wall."""
    name = "Leadpipe to stack stay"
    stack, radius, _ = w.paths[bell]
    # The last ascending branch is the bell. Interpolate the actual flare
    # here so even the narrow edges of the upper tongue lie against the wall.
    i = np.argmin(stack[:, 1])
    stack, radius = stack[i:], radius[i:]
    sleeve = w.joint_hosts["Tapered leadpipe receiver"].rings
    centers = sleeve.mean(axis=1)
    stations = (centers - receiver) @ axis
    radii = np.linalg.norm(sleeve[:, 0] - centers, axis=1)
    facing = unit(np.cross(Y, axis))
    up = unit(np.cross(axis, facing))
    scale = w.scale
    # A lenticular section gives the strip a rounded, visible edge in profile.
    angle = np.linspace(0, 2 * np.pi, 64, endpoint=False)
    lateral = np.cos(angle)
    thickness = 1.15 * np.sin(angle)
    crown = 0.35 * (1 - lateral**2)
    # Keep a visible rim above the host wall, with the underside inside the solder land.
    relief = 0.60 + crown + thickness

    def bell_section(t, width, tip=1.0):
        # Looking along the mouthpiece, the back of the foot follows the
        # circumference of the stack, level with the receiver.
        height = w.point((646, 650.5, -76))[1]
        y = height - width * lateral * scale
        az = np.full_like(y, np.deg2rad(-48 + 43 * t))
        wall = np.column_stack([np.interp(y, stack[:, 1], stack[:, k]) for k in range(3)])
        normal = np.column_stack((np.cos(az), np.zeros_like(az), np.sin(az)))
        r = np.interp(y, stack[:, 1], radius)
        return wall + (r + scale * tip * relief)[:, None] * normal

    def sleeve_section(at, width, tip=1.0):
        r = np.interp(at * scale, stations, radii)
        az = np.deg2rad(-4) - lateral * width * scale / r
        normal = np.cos(az)[:, None] * facing + np.sin(az)[:, None] * up
        return receiver + at * scale * axis + (
            r + scale * tip * relief
        )[:, None] * normal

    # Both tongues have rounded tips. The free strip turns in plan between
    # the side of the stack and the bell-facing side of the receiver.
    def rounded_end(t):
        return np.sqrt(t * (2 - t))

    rings = []
    for t in np.linspace(0, 1, 61):
        end = rounded_end(min(1, t / 0.45))
        width = 20 * end if t <= 0.45 else 12 + 8 * np.cos((t - 0.45) * np.pi / 1.1) ** 2
        rings.append(bell_section(t, width, end))
    first = rings[-1]
    last = sleeve_section(44, 13.5)
    ctrl1 = first + 13 * (bell_section(1.02, 12) - first)
    ctrl2 = last - 26 * (last - sleeve_section(43, 13.5))
    for t in np.linspace(0, 1, 57)[1:-1]:
        u = 1 - t
        rings.append(u**3 * first + 3 * t * u**2 * ctrl1
                     + 3 * t**2 * u * ctrl2 + t**3 * last)
    for t in np.linspace(0, 1, 43):
        end = rounded_end(min(1, (1 - t) / 0.4))
        rings.append(sleeve_section(44 + 45 * t, 13.5 * end, end))

    rings = np.array(rings)
    # Ring longitude and path direction set the winding in the GLB and ink plate.
    j = len(rings) // 2
    n = np.cross(rings[j, 1] - rings[j, 0], rings[j + 1, 0] - rings[j, 0])
    if n @ (rings[j, 0] - rings[j].mean(axis=0)) < 0:
        rings = rings[:, ::-1]
    w.surface(name, rings, "brass")


def lyre_holder(w, tube):
    """A square-bored socket on a curved solder saddle, with a transverse screw."""
    host, radius, up = w.locate(tube, (230, 877))
    if up @ Y < 0:
        up = -up
    angle = np.deg2rad(34)
    facing = np.array([-np.cos(angle), 0, np.sin(angle)])
    facing = unit(facing - (facing @ up) * up)
    side = unit(np.cross(up, facing))
    scale = w.scale
    w.flange(
        "Lyre socket saddle", tube, host + radius * facing, (21.5, 17.5),
        radial_steps=6, outline_exponent=4.5,
    )

    center = host + (radius + 9.0 * scale) * facing
    angle = np.linspace(0, 2 * np.pi, 96, endpoint=False)
    co, si = np.cos(angle), np.sin(angle)
    # Flat sides on the shank passage and on the screw face. The back of
    # the stock is coped to the saddle along both of its longitudinal edges.
    rings = []
    for height, depth, width, passage in [
        (-22.4, 6.05, 6.05, True),
        (-22.4, 9.9, 8.00, False),
        (-21.9, 10.4, 8.55, False),
        (-20.9, 10.5, 8.70, False),
        (20.9, 10.5, 8.70, False),
        (21.9, 10.4, 8.55, False),
        (22.4, 9.9, 8.00, False),
        (22.4, 6.05, 6.05, True),
        (21.7, 5.55, 5.55, True),
        (-21.7, 5.55, 5.55, True),
        (-22.4, 6.05, 6.05, True),
    ]:
        exponent = 10 if passage else 7
        norm = (abs(co)**exponent + abs(si)**exponent)**(1 / exponent)
        across = width * scale * si / norm
        radial = depth * scale * co / norm
        if not passage:
            wall = np.sqrt((radius + 0.22 * scale)**2 - across**2)
            radial = np.maximum(radial, wall - radius - 9.0 * scale)
        rings.append(center + height * scale * up + radial[:, None] * facing + across[:, None] * side)
    w.surface("Lyre socket", np.array(rings), "brass")

    # The small nose enters one side of the square passage. The knurled
    # head overhangs the narrow screw face, as seen head-on on the 621.
    profile = [
        (4.8, 0), (4.8, 2.45), (5.4, 3.05), (11.7, 3.05),
        (12.0, 11.4), (12.7, 12.35), (17.1, 12.35), (17.9, 11.55),
        (18.2, 0),
    ]
    w.turned("Lyre clamping screw", center, facing, np.asarray(profile) * scale, "brass")
    w.knurl(w.parts[-1], 5, 7, 52, 0.24)


def instrument():
    w = Horn(
        "Yamaha YEP-621S",
        (1062, 1798),
        4450,
        280,
        354.7,
        -76,
        silver=True,
        pipe_step=3.0,
    )
    for surface in ("brass", "lining", "plate"):
        w.finishes[surface] = ([235, 234, 232], 0.98, 0.155)
    w.valve_bank(
        [406, 324, 244],
        580,
        886,
        509,
        34.8,
        28,
        752,
        655,
        18.3,
        pearl=True,
        vent_ratio=0.25,
    )
    v4 = w.valve(
        4,
        (85, 997, 7),
        (321, 1135, -12),
        (31, 965, 11.4),
        32.2,
        27.7,
        pearl=True,
        vent_ratio=0.25,
    )
    # The smaller transfer tube passes ahead of the fourth-valve loop as it
    # drops to the side casing. Its two sleeves sit on straight runs.
    inlet = w.pipe(
        "Third to fourth valve inlet",
        [
            (244, 775, -4, 19),
            (219, 775, -31, 19),
            (200, 778, -52, 19),
            (186, 786, -67, 19),
            (177, 799, -76, 19),
            (173, 820, -79, 19),
            (173, 868, -79, 19),
            (175, 889, -74, 19),
            (181, 909, -59, 19),
            (195, 926, -35, 19),
            (215, 942, -7, 19),
            (231, 959, 16, 19),
            (239, 979, 28, 19),
            (240, 994, 30, 19),
            (240, 1031, 30, 19),
            (241, 1046, 27, 19),
            (246, 1059, 19, 19),
            (254, 1072, 7, 19),
            (264, 1086, -6, 19),
        ],
        start="Valve 3 casing",
        end=v4,
    )
    w.band("Upper transfer ferrule", inlet, (173, 830, -79), 36)
    w.band("Lower transfer ferrule", inlet, (240, 1014, 30), 22)
    receiver, rim = (811, 649.5, -23), (1022, 661, -218)
    a, b = map(w.point, (receiver, rim))
    inward = unit(a - b) * w.scale
    # In profile this is a shallow S. End-on, the same tube wraps around the
    # stack. Three collinear controls carry the receiver axis into that bend.
    controls = np.array([
        a - 10 * inward, a + 6 * inward, a + 23 * inward,
        *[w.point(p) for p in [
            # The quadrant opposite the receiver follows the tapered stack
            # closely before peeling away toward the first valve.
            (766, 646, 20), (726, 648.5, 45.6), (677, 671.7, 69.1),
            (603, 724.8, 58.2), (543, 748.3, 22.9), (492.5, 750.6, 0.3),
            (457, 751, -12), (430, 751, -14), (406, 751, -11),
        ]],
    ])
    spans = len(controls) - 3
    knots = np.r_[[0] * 4, np.arange(1, spans), [spans] * 4]
    spine = BSpline(knots, controls, 3)(np.linspace(0, spans, 85))
    distance = np.r_[0, np.cumsum(np.linalg.norm(np.diff(spine, axis=0), axis=1))]
    radius = np.interp(distance / distance[-1], [0, 0.44, 0.7, 1], [18, 19.3, 20, 18.8])
    w.pipe(
        "Leadpipe",
        np.column_stack((w.project(spine), spine[:, 2] / w.scale, radius)),
        end="Valve 1 casing",
        hollow=True,
    )
    w.mouthpiece(receiver, rim, 0.51 * np.linalg.norm(b - a) / w.scale, 49, 20)
    bell = w.pipe(
        "Main tuning slide and bell flare",
        [
            (226, 1083, -4, 23.5),
            (221, 1104, 12, 24.3),
            (216, 1135, 31, 25.5),
            (215, 1295, 31, 26.8),
            (212, 1381, 31, 25),
            (219, 1418, 31, 23),
            (241, 1450, 31, 21.5),
            (281, 1476, 31, 20),
            (332, 1487, 31, 19.8),
            (381, 1485, 31, 20.4),
            (424, 1473, 31, 22.2),
            (459, 1443, 31, 24),
            (476, 1406, 31, 26.2),
            (479, 1361, 31, 27.6),
            (481, 1110, 31, 28.5),
            (491, 1068, 20, 29),
            (506, 1027, -8, 29),
            (513, 1003, -48, 29),
            (512, 981, -91, 29),
            (503, 943, -128, 29),
            (493, 896, -151, 29.3),
            (496, 798, -181, 29.7),
            (502, 739, -192, 30),
            (502, 647, -193, 30),
            (499, 528, -192, 30),
            (493, 456, -186, 30.5),
            (480, 396, -180, 31.5),
            (451, 347, -167, 32.5),
            (410, 310, -147, 33.6),
            (356, 283, -131, 34),
            (299, 276, -122, 34.5),
            (246, 284, -119, 35.8),
            (199, 307, -113, 36.8),
            (157, 341, -111, 38.1),
            (128, 385, -110, 39.3),
            (108, 447, -110, 41),
            (107, 600, -110, 42.6),
            (107, 800, -110, 44.5),
            (108, 1100, -110, 46.6),
            (109, 1395, -110, 51),
            (109, 1490, -110, 51),
            (129, 1561, -109, 54),
            (165, 1620, -107, 58),
            (224, 1669, -103, 62),
            (296, 1701, -99, 65),
            (373, 1717, -94, 67),
            (448, 1709, -88, 69),
            (523, 1684, -83, 70),
            (580, 1641, -79, 71),
            (622, 1585, -77, 72),
            (643, 1516, -76, 74),
            (645, 1444, -76, 78),
            (645, 1300, -76, 81),
            (645, 1100, -76, 89.5),
            (646, 900, -76, 99),
            (646, 700, -76, 115),
            (646, 500, -76, 137),
            (646, 360, -76, 160),
            (646, 280, -76, 180),
            (646, 220, -76, 205),
            (646, 180, -76, 232),
            (646, 149, -76, 264),
            (646, 128, -76, 294),
            (646, 105, -76, 327),
            (646, 83, -76, 354.7),
        ],
        start=v4,
        bell=True,
    )
    mouthpipe_brace(w, bell, a, -inward / w.scale)
    for i, (p, l) in enumerate(
        [
            ((215, 1238), 194),
            ((479, 1223), 220),
            ((479, 1351), 38),
            ((109, 1419), 76),
            ((645, 1423), 76),
            ((502, 679), 25),
        ]
    ):
        w.band(f"Bell branch ferrule {i + 1}", bell, p, l, 1.55)
    w.guard("Upper return guard", bell, (107, 1062), (492, 464), half_angle=0.44)
    w.guard(
        "Bottom bow guard",
        bell,
        (151, 1601),
        (627, 1585),
        half_angle=0.56,
        ridged=True,
        bow_normal=unit(
            np.cross(w.point((645, 1490, -76)) - w.point((109, 1490, -110)), Y)
        ),
    )
    fourth = w.pipe(
        "Fourth valve slide",
        [
            (249, 1097, -2, 21),
            (249, 1097, -61, 21.6),
            (250, 1091, -90, 21.8),
            (252, 1074, -115, 22),
            (252, 1050, -130, 22),
            (252, 1034, -133, 22),
            (252, 993, -133, 22),
            (249, 970, -134, 22),
            (235, 946, -135, 22),
            (213, 922, -137, 22),
            (198, 896, -138, 22),
            (193, 870, -138, 22),
            (193, 701, -134, 22),
            (198, 670, -133, 22),
            (216, 644, -132, 22),
            (251, 624, -131, 22),
            (321, 614, -129, 22),
            (386, 616, -127, 22),
            (447, 629, -125, 22),
            (479, 652, -124, 22),
            (491, 687, -124, 22),
            (491, 744, -124, 22),
            (480, 777, -118, 22),
            (456, 806, -118, 22),
            (439, 842, -123, 22),
            (437, 884, -125, 22),
            (438, 932, -126, 22.2),
            (441, 974, -138, 22.3),
            (442, 1017, -159, 22.3),
            (445, 1064, -176, 22.3),
            (449, 1106, -181, 22.3),
            (449, 1352, -181, 22.5),
            (447, 1420, -181, 22.5),
            (437, 1460, -181, 22),
            (416, 1495, -181, 22),
            (378, 1518, -181, 23),
            (330, 1529, -181, 26.1),
            (284, 1520, -181, 24.8),
            (250, 1502, -181, 23),
            (224, 1465, -181, 22.8),
            (212, 1419, -181, 22.6),
            # The slide receiver stays vertical up to the shoulder. The
            # compact elbow turns across the instrument into the side valve.
            (211, 1156, -181, 22.4),
            (210.5, 1120, -175.5, 22.3),
            (209.3, 1094.5, -163.2, 22.2),
            (207.7, 1075, -145.5, 22.1),
            (205.7, 1062.6, -123.8, 22),
            (203.5, 1058.6, -100, 21.8),
            (198.2, 1059.3, -43.6, 21.6),
            (194.7, 1060, -5, 21.5),
        ],
        start=v4,
        end=v4,
    )
    for i, (p, l) in enumerate(
        [
            ((252, 1012, -133), 25),
            ((193, 702, -134), 25),
            ((491, 694, -124), 28),
            ((449, 1237, -181), 240),
            ((211, 1253, -181), 194),
        ]
    ):
        w.band(f"Fourth slide sleeve {i + 1}", fourth, p, l)
    first = w.pipe(
        "First valve slide",
        [
            (406, 716, 4, 19.6),
            (440, 718, 36, 19.9),
            (472, 729, 56, 20.2),
            (495, 755, 70, 20.4),
            (505, 790, 76, 20.6),
        ]
        + plane(ellipse(449.5, 1040, 57, 46.5, 0, 180), 76, 20.8)
        + [
            (394, 803, 76, 20.7),
            (394, 780, 68, 20),
            (398, 766, 43, 20),
            (406, 765, 2, 19.3),
        ],
        start="Valve 1 casing",
        end="Valve 1 casing",
    )
    second = w.pipe(
        "Second valve slide",
        [
            (324, 715, 0, 19),
            (337, 715, 15, 19.6),
            (344, 724, 57, 20),
            (344, 751, 76, 20.4),
        ]
        + plane(ellipse(312.5, 854, 31.5, 34, 0, 180), 76, 20.2)
        + [
            (281, 793, 76, 20),
            (285, 776, 68, 19.5),
            (299, 765, 48, 19.2),
            (324, 765, 1, 18.8),
        ],
        start="Valve 2 casing",
        end="Valve 2 casing",
    )
    third = w.pipe(
        "Third valve slide",
        [
            (244, 716, 0, 19.5),
            (199, 716, 40, 20),
            (169, 721, 63, 20),
            (144, 733, 77, 20.1),
            (126, 758, 80, 20.4),
            (120, 790, 80, 20.7),
        ]
        + plane(ellipse(169.25, 1310, 55.25, 56, 180, 0), 80, 20.6)
        + [
            (230.5, 804, 80, 20.7),
            (230, 779, 71, 20.5),
            (234, 764, 47, 19.9),
            (244, 764, 3, 19.5),
        ],
        start="Valve 3 casing",
        end="Valve 3 casing",
    )
    for tube, pairs in [
        (first, [(506, 810), (394, 810), (506, 1040), (393, 1040)]),
        (second, [(344, 751), (281, 809), (344, 849), (281, 849)]),
        (third, [(120, 810), (230, 810), (114, 1309), (224, 1309)]),
    ]:
        for i, p in enumerate(pairs):
            w.band(f"{tube} ferrule {i + 1}", tube, p, 8, 1.35)
    for name, t, a, u, b, d in [
        ("First slide stay", first, (393, 906), first, (506, 906), 9),
        ("Third slide stay", third, (117, 1060), third, (227, 1060), 9),
        ("Second slide left stay", second, (281, 841), third, (230, 841), 7),
        ("Second slide right stay", second, (344, 841), first, (394, 841), 7),
    ]:
        w.stay(
            name, t, a, u, b, d, barrel=name in ("First slide stay", "Third slide stay")
        )
    # The oval foot beside the lyre is on the descending outer branch.
    # The third-valve slide passes in front of it in the studio photograph.
    w.stay(
        "Transfer to outer branch stay", bell, (107, 860), inlet, (173, 860), 10,
        feet=((22, 12), None), flange_steps=6,
    )
    # Each pull bar has two parallel-sided sockets separated by a narrower
    # straight length. Both shoulders are visible on the studio photograph.
    for name, tube, left, right in [
        ("Fourth slide cross stay", fourth, (211, 1394), (448, 1396)),
        ("Main tuning slide cross stay", bell, (214, 1346), (479, 1348)),
    ]:
        w.stay(
            name,
            tube,
            left,
            tube,
            right,
            19,
            profile=[
                (0, 1.18),
                (0.03, 1.17),
                (0.20, 1.15),
                (0.208, 1.17),
                (0.216, 0.94),
                (0.78, 0.94),
                (0.788, 1.17),
                (0.80, 1.15),
                (0.97, 1.17),
                (1, 1.18),
            ],
        )
    w.stay(
        "First slide to stack stay",
        first,
        (506, 955),
        bell,
        (645, 955),
        12,
        feet=((15, 7), (35, 28)),
        flange_steps=6,
    )
    # Seen end-on in the studio view, this post spans the depth between the
    # third-slide receiver and the large descending branch of the bell bow.
    w.stay(
        "Third slide to outer branch stay",
        third,
        (117, 1252),
        bell,
        (108, 1234),
        17,
        feet=((22, 11), (25, 18)),
        flange_steps=6,
    )
    # The two lower posts land on the fourth-slide sockets behind the main
    # tuning slide. Their stamped feet follow the outside of each socket.
    for name, sleeve, socket, branch in [
        ("Lower left branch stay", "Fourth slide sleeve 5", (211, 1271), (108, 1276)),
        ("Lower branch stay", "Fourth slide sleeve 4", (449, 1277), (645, 1277)),
    ]:
        w.stay(
            name, sleeve, socket, bell, branch, 15,
            feet=((18, 8), (24, 17)), flange_steps=6,
        )
    w.stay(
        "Main slide to stack stay",
        bell,
        (479, 1236),
        bell,
        (645, 1236),
        13,
        feet=((22, 7), (28, 22)),
    )
    lyre_holder(w, third)
    w.pull_ring("Second slide pull ring", second, (312, 888), (312, 940, 76), 28.2, 4.7)
    w.drain(
        "Main tuning slide",
        bell,
        (230, 1488, 31),
        (266, 1520, 31),
        [(301, 1540, 31), (336, 1554, 31)],
        1.05,
    )
    return w
