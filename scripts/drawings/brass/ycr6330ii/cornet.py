"""Yamaha YCR-6330II B-flat cornet. Locations surveyed in the studio view.

X points down the bell, Y up through the pistons, Z toward the player's right.
Workshop units are 0.4 mm. The reverse, stripped and bell-end views of the
silver-plated 6330II establish the routing hidden in the gold studio view.
"""

import numpy as np
from scipy.interpolate import PchipInterpolator
from geometry import Workshop, X, Y, Z, arc, unit
from joints import fit_joint, receiver_wall
from model import mounted_water_key, mounting_foot

# Fit to the 119 mm bead and the convergence of the three vertical piston axes.
FOCAL = 8420
SCALE = 0.6172
PRINCIPAL = np.array([228, 350])
ELEVATION = np.deg2rad(22.8)
SIGHT = np.array([0, np.sin(ELEVATION), np.cos(ELEVATION)])
UP = np.array([0, np.cos(ELEVATION), -np.sin(ELEVATION)])
CAMERA = (PRINCIPAL[0] - 710) * SCALE * X + FOCAL * SCALE * SIGHT
BORE = 11.73 / 0.8
PIPE = BORE + 0.78
LEAD = 56
BELL = -66
VALVES = (550, 646, 743)


def point(u, v, z=0):
    ray = (u - PRINCIPAL[0]) / FOCAL * X + (PRINCIPAL[1] - v) / FOCAL * UP - SIGHT
    return CAMERA + ray * ((z - CAMERA[2]) / ray[2])


def project(vertices):
    rel = vertices - CAMERA
    return (
        PRINCIPAL
        + FOCAL * np.column_stack((rel[:, 0], -rel @ UP)) / (-rel @ SIGHT)[:, None]
    )


def survey(stations, count=60):
    return arc([point(*p) for p in stations], count)


def hollow(
    w, name, inside, centers, radii, material="brass", lining="deep bore", sides=72
):
    w.sweep(name, centers, radii, material, sides, across=Z)
    w.sweep(inside, centers, radii - 0.78, lining, sides, across=Z)
    w.parts[-1].rings = w.parts[-1].rings[:, ::-1]


def valve_block(w, joints):
    for i, x in enumerate(VALVES, 1):
        origin = point(x, 148)

        def turn(name, profile, material="brass", grip=None):
            w.turned(
                f"Valve {i} {name}",
                origin,
                -Y,
                [(origin[1] - point(x, v)[1], r) for v, r in profile],
                material,
                288 if grip else 72,
            )
            if grip:
                theta = np.arange(288) * 2 * np.pi / 288
                for (v, _), ring in zip(profile, w.parts[-1].rings):
                    if grip[0] <= v <= grip[1]:
                        ring -= (
                            unit(ring - ring.mean(axis=0))
                            * (0.12 * (1 - np.cos(theta * 72)))[:, None]
                        )

        turn(
            "casing",
            [
                (235, 24),
                (241, 25.2),
                (249, 25.3),
                (253, 24.3),
                (256, 24.5),
                (263, 24.1),
                (365, 24.2),
                (371, 24.6),
                (373, 25.3),
                (378, 25.3),
                (380, 24.1),
                (383, 23.8),
                (675, 23.8),
                (679, 24.1),
                (683, 24),
            ],
        )
        turn(
            "bottom cap and vent",
            [
                (679, 23.6),
                (680, 25.1),
                (683, 26.1),
                (686, 26.5),
                (693, 26.5),
                (695, 25.5),
                (697, 24.2),
                (698, 19),
                (698, 5.6),
                (697.6, 3.8),
                (690, 3.5),
            ],
            grip=(686, 693),
        )
        turn(
            "piston underside",
            [(668, 0), (668, 21), (674, 21), (675, 19), (675, 0)],
            "recess",
        )
        turn(
            "upper cap",
            [
                (217, 8),
                (217, 21.5),
                (218, 24),
                (222, 26.4),
                (225, 27.7),
                (229, 28),
                (237, 28),
                (239, 27.2),
                (242, 25.8),
                (246, 25.0),
                (249, 24.7),
            ],
            grip=(229, 237),
        )
        turn(
            "felt washer", [(215.5, 8), (215.5, 21.8), (217.6, 22.0), (218, 7)], "felt"
        )
        turn(
            "stem guide",
            [(215.0, 6.6), (214.7, 9.3), (215.4, 11.0), (218.2, 11), (219.2, 6.6)],
            "nickel",
        )
        turn("stem", [(164, 6.9), (214, 7.0), (219.5, 7.0)], "nickel")
        turn(
            "finger button",
            [
                (148.5, 0),
                (148.5, 15),
                (146.5, 17.4),
                (147, 18.3),
                (151, 19.5),
                (154, 20.2),
                (159, 20.2),
                (162, 19.6),
                (164, 17.5),
                (165, 8),
                (166, 6.8),
                (166, 0),
            ],
            grip=(154, 159),
        )
        turn(
            "pearl inlay",
            [
                (145, 0),
                (145.4, 12.0),
                (146.1, 16.9),
                (147.2, 17.6),
                (148.8, 16.8),
                (149, 0),
            ],
            "pearl",
        )

    # The rear view separates the short open spans between adjacent casings:
    # beaded upper/lower balusters, and the two staggered full-bore air ports.
    for i, v in enumerate([477, 561], 1):
        for kind, h, r in [
            ("upper stay", 399, 5.9),
            ("port", v, PIPE),
            ("lower stay", 631, 5.8),
        ]:
            a = point(VALVES[i - 1], h)
            b = point(VALVES[i], h)
            a[0], b[0] = (point(x, 148)[0] for x in VALVES[i - 1 : i + 1])
            center = (a + b) / 2
            name = f"{i} to {i + 1} {kind}"
            w.sweep(name, np.linspace(a, b, 32), r)
            joints.append((name, f"Valve {i} casing", f"Valve {i + 1} casing", 1.0))
            if kind != "port":
                w.turned(
                    name + " bead",
                    center,
                    X,
                    [
                        (-3, r - 0.3),
                        (-2.2, r + 1.1),
                        (0, r + 1.7),
                        (2.2, r + 1.1),
                        (3, r - 0.3),
                    ],
                )


def bell(w, joints):
    back = survey(
        [
            (549, 551, -2),
            (549, 552, -27),
            (539, 557, -45),
            (519, 565, -59),
            (492, 572, BELL),
            (455, 574, BELL),
            (400, 579, BELL),
            (340, 597, BELL),
            (270, 619, BELL),
            (212, 625, BELL),
            (153, 617, BELL),
            (104, 590, BELL),
            (68, 547, BELL),
            (48, 494, BELL),
            (43, 439, BELL),
            (48, 378, BELL),
            (67, 321, BELL),
            (98, 274, BELL),
            (143, 242, BELL),
            (198, 227, BELL),
            (260, 223.2, BELL),
        ],
        130,
    )
    rim = point(1388.3, 223.7, BELL + 1.4)
    axis = unit(rim - back[-1])
    # The near half of the lip projects beyond the axial station in the side
    # photograph. Increase the section in radius up to the rolled wire.
    stations = [
        (260, 20.8),
        (420, 23.1),
        (600, 26.5),
        (800, 30.5),
        (950, 35.0),
        (1050, 39.6),
        (1130, 45.2),
        (1200, 53.0),
        (1250, 61.1),
        (1290, 71.8),
        (1323, 86.2),
        (1350, 104.0),
        (1370, 123.0),
        (1382, 139.0),
        (1388.3, 147.55),
    ]
    xs, rs = np.array(stations).T
    r = np.linspace(rs[0], rs[-1], 128)
    t = (PchipInterpolator(rs, xs)(r) - xs[0]) / (xs[-1] - xs[0])
    c = np.vstack(
        (back[:-1], back[-1] + t[:, None] * axis * np.linalg.norm(rim - back[-1]))
    )
    radius = np.r_[np.linspace(PIPE, r[0], len(back))[:-1], r]
    hollow(
        w,
        "Bell branch and flare",
        "Bell bore through return",
        c,
        radius,
        lining="bell interior",
        sides=128,
    )
    w.turned(
        "Rolled bell bead",
        rim,
        axis,
        [
            (1.2 * np.sin(t), 147.55 + 1.2 * np.cos(t))
            for t in np.linspace(np.pi, 3 * np.pi, 33)
        ],
        sides=144,
    )
    joints.append(("Bell branch and flare", "Valve 1 casing", None, 1.05))


def mouthpipe(w, joints):
    # The short deep cornet cup enters the gold receiver on the rose-coloured
    # front pipe. The inner profile returns from the shank to the rounded lip.
    def at(u):
        return point(u, 315.2 + 0.0068 * (u - 4), LEAD)

    axis = unit(at(310) - at(4))
    profile = [
        (0, 27.9),
        (0.6, 30),
        (2.6, 31.8),
        (5.3, 32.4),
        (11.4, 32.3),
        (13.8, 31.8),
        (14.9, 30.3),
        (15.1, 25.8),
        (16.4, 25.8),
        (17.4, 27.1),
        (18.7, 26.9),
        (20.1, 25.1),
        (23.5, 24.6),
        (25, 23.6),
        (26.5, 23.9),
        (31.4, 23.6),
        (36.2, 21.6),
        (39.7, 18.8),
        (41.8, 15.6),
        (42.5, 12.7),
        (44, 12.1),
        (46.4, 12.0),
        (48.0, 13.4),
        (50.5, 13.4),
        (52.5, 11.5),
        (57, 10.5),
        (66.5, 10.4),
        (72.3, 11.7),
        (74.2, 11.8),
        (85, 10.8),
        (85, 7.9),
        (64, 5.25),
        (39, 4.35),
        (31, 4.25),
        (22, 7.7),
        (15, 13.3),
        (9, 17.6),
        (4, 20.4),
        (1.2, 22.5),
        (-0.4, 24.8),
        (-0.4, 26.5),
        (0, 27.9),
    ]
    w.turned("Mouthpiece cup and backbore", at(2.4), axis, profile, "silver", 96)
    a, b = at(123), at(311)
    length = np.linalg.norm(b - a)
    w.turned(
        "Mouthpiece receiver",
        a,
        axis,
        [
            (0, 11.4),
            (0, 14.4),
            (0.7, 15.6),
            (2.6, 16.0),
            (4.1, 15.9),
            (4.5, 14.8),
            (length - 1, 15.1),
            (length, 14.8),
            (length, 12.9),
        ],
    )
    # This entire outer return is forward of the block. The removable main
    # slide continues left under the casings, then folds back into valve three.
    right = survey(
        [
            (903, 320.8, LEAD),
            (947, 322.5, LEAD),
            (987, 331, LEAD),
            (1029, 351, LEAD),
            (1065, 389, LEAD),
            (1088, 443, LEAD),
            (1097, 497, LEAD),
            (1096, 550, LEAD),
            (1084, 595, LEAD),
            (1061, 636, LEAD),
            (1032, 667, LEAD),
            (987, 693, LEAD),
            (936, 707, LEAD),
            (882, 709.5, LEAD),
            (824, 709.5, LEAD),
        ],
        100,
    )
    centers = np.vstack((at(135), at(215), at(311), at(647), right))
    r = np.r_[
        [11.1, 12.1, 12.8, 13.4],
        np.interp(
            np.linspace(0, 1, len(right)), [0, 0.28, 0.62, 1], [14, 14.7, PIPE, PIPE]
        ),
    ]
    hollow(w, "Leadpipe and main return", "Leadpipe bore", centers, r, "rose brass")
    # The bore meets the inserted shank inside the receiver.
    loop = survey(
        [
            (846, 709.5, LEAD),
            (810, 709.5, LEAD),
            (610, 709.5, LEAD),
            (413, 709.5, LEAD),
            (363, 707.8, LEAD),
            (329, 691, LEAD),
            (303.5, 662, LEAD),
            (290.8, 618, LEAD),
            (289.7, 574, LEAD),
            (299, 536, LEAD),
            (319, 501, LEAD),
            (352, 480, LEAD),
            (384, 475, LEAD),
            (438, 475, LEAD),
            (625, 475, LEAD),
            (684, 475, LEAD),
            (711, 479, LEAD),
            (737, 495, LEAD),
            (749.8, 520.5, LEAD),
            (751.4, 543, LEAD),
            (751, 558, 53),
            (749.6, 569, 43),
            (745.8, 572, 28),
            (738, 568, 13),
            (731, 559, 0),
        ],
        145,
    )
    w.sweep("Main tuning slide and inlet elbow", loop, PIPE, sides=72)
    joints.append(("Main tuning slide and inlet elbow", None, "Valve 3 casing", 1.1))
    for label, v, start, end in [("upper", 475, 382, 692), ("lower", 709.5, 382, 838)]:
        a, b = point(start, v, LEAD), point(end, v, LEAD)
        w.sleeve("Main " + label + " outer tube", a, b, 16.75, lip=0.5)
        for endname, center in [("lip", a), ("shoulder", b - 4 * X)]:
            w.sleeve(
                "Main " + label + " " + endname,
                center,
                center + 2.7 * X,
                17.0,
                lip=0.45,
            )
    w.sleeve(
        "Inlet elbow ferrule",
        point(751, 535, LEAD),
        point(751, 549, LEAD),
        16.1,
        lip=0.5,
    )


def slides(w, joints):
    # The upper and lower legs are parallel. Only their short knuckles turn
    # inward to meet the casing. Slide two comes forward and to the player's left
    # in the picture, with a pull stud on its lower outer corner.
    for i, depth, top, bottom, heel, tip, socket in [
        (1, -5, 523, 599, 286, 246, 499),
        (3, -8, 495.5, 564.5, 1218, 1254, 1040),
        (2, 65, 557, 617, 596, 571, 605),
    ]:
        if i == 2:
            shoulders = [point(593, v, 59) for v in [552, 613]]
            ends = [point(606, v, 48) for v in [543, 605]]
            crown = point(574, 584, 72)
        else:
            shoulders = [point(heel, v, depth) for v in [top, bottom]]
            ends = [
                point(socket + (-5 if i == 3 else 3), v, depth) for v in [top, bottom]
            ]
            crown = point(tip, (top + bottom) / 2, depth)
        a, b = shoulders
        mid = (a + b) / 2
        t = np.linspace(0, np.pi, 65)
        bend = mid + np.cos(t)[:, None] * (a - mid) + np.sin(t)[:, None] * (crown - mid)
        run = np.vstack((ends[0], bend, ends[1]))
        if i == 3:
            hollow(w, "Slide 3 bow", "Third slide bore", run, PIPE)
        else:
            w.sweep(f"Slide {i} bow", run, PIPE, sides=72)
        for leg, v, shoulder in zip(("upper", "lower"), (top, bottom), shoulders):
            if i == 2:
                high = leg == "upper"
                pts = survey(
                    [
                        (603, 545 if high else 606, 50),
                        (616, 536 if high else 597, 38),
                        (630, 527 if high else 585, 24),
                        (640, 522 if high else 579, 10),
                        (641, 518 if high else 573, 0),
                    ],
                    32,
                )
            else:
                x = VALVES[i - 1]
                start = socket if i == 1 or leg == "lower" else 819
                pts = np.linspace(point(start, v, depth), point(x - 7, v, depth), 38)
            name = f"Slide {i} {leg} receiver"
            w.sweep(name, pts, PIPE + 0.9, sides=72)
            joints.append((name, None, f"Valve {i} casing", 1.05))
            d = unit(pts[1] - pts[0])
            w.sleeve(
                f"Slide {i} {leg} socket lip",
                pts[0] - 0.2 * d,
                pts[0] + 2.5 * d,
                PIPE + 1.35,
                lip=0.4,
            )
            if i != 2:
                inner = point(383 if i == 1 else 1218, v, depth)
                stop = point(
                    498 if i == 1 else (819 if leg == "upper" else 1040), v, depth
                )
                if i == 3 and leg == "upper":
                    # The moving upper leg extends past the ring into the short receiver.
                    w.sweep(
                        "Third upper slide extension",
                        np.linspace(point(1048, v, depth), stop - 6 * X, 36),
                        PIPE,
                    )
                w.sleeve(
                    f"Slide {i} {leg} bow ferrule", inner, stop, PIPE + 0.65, lip=0.45
                )
        if i == 2:
            w.turned(
                "Second slide pull stud",
                point(600, 609, 61),
                unit(Z + 0.25 * X),
                [
                    (0, 3.3),
                    (6, 3.3),
                    (9, 2.7),
                    (10, 4.7),
                    (11.7, 5.8),
                    (15, 5.8),
                    (16, 5.0),
                    (16.2, 0),
                ],
            )
    # Flat mounting shoes are wrapped to the tube. The two sides of the
    # first saddle are a continuous horseshoe, visible in the rear photograph.
    for name, x, v, z, half, breadth, r in [
        ("Thumb saddle", 448, 523, -5, 13, 6.2, PIPE + 0.65),
        ("Third finger ring", 912, 495.5, -8, 29, 8.4, PIPE + 0.65),
        ("Little finger hook", 863, 320.4, LEAD, 29, 6.8, 13.8),
    ]:
        axis = point(x, v, z)
        foot, _ = mounting_foot(
            w,
            name + " shoe",
            np.linspace(axis - 70 * X, axis + 70 * X, 41),
            axis + 30 * Y,
            [
                (0.1, 0.1, -0.8, 0),
                (half, breadth, -0.4, 0),
                (half, breadth, 0.3, 0),
                (half * 0.83, breadth * 0.86, 1.2, 0),
                (0.1, 0.1, 1.7, 0),
            ],
            pointed=True,
            pipe_radius=r,
        )
        if name == "Third finger ring":
            # A rolled flat band. Its depth shows inside the upper arc when
            # viewed from above; only the narrow wall shows at either side.
            radius = 29.5
            w.turned(
                name,
                foot + Y * (radius - 0.55),
                Z,
                [
                    (-3.9, 27.0),
                    (-4.3, 27.5),
                    (-4.2, 28.7),
                    (-3.6, radius),
                    (3.5, radius),
                    (4.1, 28.9),
                    (4.25, 27.9),
                    (4.0, 27.15),
                    (3.4, 26.8),
                    (-3.3, 26.8),
                    (-3.9, 27.0),
                ],
                sides=112,
            )
        elif name == "Thumb saddle":
            p = survey(
                [
                    (403, 392, -5),
                    (406, 414, -5),
                    (404, 441, -5),
                    (408, 465, -5),
                    (425, 484, -5),
                    (448, 494, -5),
                    (472, 485, -5),
                    (488, 466, -5),
                    (495, 445, -5),
                    (492, 418, -5),
                    (495, 392, -5),
                ],
                74,
            )
            p[:, 1] += foot[1] + 2 - p[:, 1].min()
            w.sweep(name, p, 3.15, sides=36, capped=True)
        else:
            # One curled wire, with its bottom length seated in the shoe.
            p = survey(
                [
                    (858, 301, LEAD),
                    (843, 301, LEAD),
                    (827, 296, LEAD),
                    (816, 285, LEAD),
                    (811.5, 270, LEAD),
                    (812, 249, LEAD),
                    (819, 232, LEAD),
                    (835, 220, LEAD),
                    (856, 211, LEAD + 1),
                    (875, 205, LEAD + 2),
                ],
                60,
            )
            p[:, 1:] += (foot + Y * 3.2 - p[0])[1:]
            p[:, 1] -= np.linspace(0, 3.8, len(p))
            width = np.interp(
                np.linspace(0, 1, len(p)),
                [0, 0.35, 0.89, 0.96, 1],
                [3.2, 2.9, 2.9, 3.65, 3.6],
            )
            w.sweep(name, p, width, sides=36, capped=True)


def braces(w, joints):
    def stay(name, a, b, r, host1, host2):
        centers = np.linspace(a, b, 85)
        hosts = {p.name: p for p in w.parts}
        clearance = np.minimum(
            receiver_wall(hosts[host1], a)(centers)[0],
            receiver_wall(hosts[host2], b)(centers)[0],
        )
        # These stays have flared feet. The narrow round shank clears the
        # two tubes until the last few millimetres on either side.
        spread = 1.1 if "bell" in name.lower() else 1.8
        profile = r * (1 + spread * np.exp(-np.maximum(clearance, 0) / 3.2))
        w.sweep(name, centers, profile)
        joints.append((name, host1, host2, 0.85))

    # The receiver-to-bell stay slants both lengthwise and in depth.
    stay(
        "Receiver to bell stay",
        point(251, 315, LEAD),
        point(489, 225, BELL),
        3.7,
        "Mouthpiece receiver",
        "Bell branch and flare",
    )
    stay(
        "Third slide cross stay",
        point(1095, 495.5, -8),
        point(1095, 564.5, -8),
        4.4,
        "Slide 3 upper bow ferrule",
        "Slide 3 lower bow ferrule",
    )
    stay(
        "Third slide to main return stay",
        point(899, 564.5, -8),
        point(904, 709.5, LEAD),
        4.15,
        "Slide 3 lower receiver",
        "Leadpipe and main return",
    )
    stay(
        "Second casing to tuning tube stay",
        point(637, 657, 0),
        point(637, 709.5, LEAD),
        4.8,
        "Valve 2 casing",
        "Main lower outer tube",
    )
    # On the repair bench the lower stop lug stays with the casing while
    # the cross stay comes off with the long bow. Its screw faces the player.
    base = point(1014, 564.5, -8)
    axis = unit(Y - 0.29 * Z)
    w.turned(
        "Third slide stop lug",
        base,
        axis,
        [
            (0, 8.5),
            (13, 8.5),
            (17.2, 8.3),
            (18.7, 7.8),
            (20, 6),
            (26, 5.7),
            (27.5, 4.7),
            (27.5, 0),
        ],
    )
    joints.append(("Third slide stop lug", "Slide 3 lower receiver", None, 0.75))
    head = base + 22.9 * axis
    w.turned(
        "Third slide stop screw",
        head,
        -Z,
        [(-3, 2.4), (4.9, 2.4), (5.2, 4.1), (6.2, 4.8), (8, 4.7), (8.8, 3.9), (8.8, 0)],
    )
    for x, i in [(550, 1), (743, 3)]:
        stay(
            f"Bell to valve {i} stay",
            point(x, 226, BELL),
            point(x - 4, 278, 0),
            4.4,
            "Bell branch and flare",
            f"Valve {i} casing",
        )
    stay(
        "First casing to tuning tube stay",
        point(542, 439, 0),
        point(542, 475, LEAD),
        5,
        "Valve 1 casing",
        "Main upper outer tube",
    )


def drains(w):
    parts = {p.name: p for p in w.parts}
    for name, wall, bore, z, seat, pivot, before, after, scale in [
        (
            "Main",
            "Leadpipe and main return",
            "Leadpipe bore",
            LEAD,
            (990, 736),
            (1061, 717),
            [(1015, 741), (1035, 736)],
            [(1081, 704), (1104, 681), (1122, 657), (1136, 635)],
            1.00,
        ),
        (
            "Third",
            "Slide 3 bow",
            "Third slide bore",
            -8,
            (1250, 595),
            (1298, 565),
            [(1267, 600), (1280, 590)],
            [(1306, 546), (1313, 522), (1317, 500), (1315, 480)],
            0.91,
        ),
    ]:
        mounted_water_key(
            w,
            name,
            parts[wall],
            parts[bore],
            point(*seat, z),
            point(*pivot, z),
            [point(*p, z) for p in before],
            [point(*p, z) for p in after],
            scale,
            PIPE,
            11,
            tip_width=2.65,
        )
        for part in w.parts:
            if (
                part.name.startswith(name + " ")
                and part.material == "nickel"
                and "spring" not in part.name
            ):
                part.material = "brass"


def instrument():
    w = Workshop()
    joints = []
    valve_block(w, joints)
    bell(w, joints)
    mouthpipe(w, joints)
    slides(w, joints)
    braces(w, joints)
    drains(w)
    parts = {p.name: p for p in w.parts}
    for name, start, end, r in joints:
        fit_joint(parts, name, start, end, r)
    return parts
