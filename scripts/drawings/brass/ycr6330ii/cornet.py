"""Yamaha YCR-6330II B-flat cornet. Locations surveyed in the studio view.

X points down the bell, Y up through the pistons, Z toward the player's right.
Workshop units are 0.4 mm. Gamonbrass photographs 10, 14 and 17 (listing
63650009) show the middle casing stays, bell socket and stopper. The underside
views in 39903844 and the extended slides in 93958533 constrain their depths.
Coordinates are estimated from the photographs; this is a visual model.
"""

import numpy as np
from scipy.interpolate import PchipInterpolator
from geometry import Drilling, Workshop, X, Y, Z, arc, unit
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
LEAD = 63
MAIN_UPPER = 64
MAIN_LOWER = 86
FIRST = 33
THIRD = -12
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


def bend_depth(v, start, end, near, far):
    t = np.clip((v - start) / (end - start), 0, 1)
    return near + (far - near) * t * t * (3 - 2 * t)


def main_depth(v):
    return bend_depth(v, 333, 630, LEAD, MAIN_LOWER)


def tuning_depth(v):
    return bend_depth(v, 475, 709.5, MAIN_UPPER, MAIN_LOWER)


def hollow(
    w, name, inside, centers, radii, material="brass", lining="deep bore", sides=72
):
    w.sweep(name, centers, radii, material, sides, across=Z)
    w.sweep(inside, centers, radii - 0.78, lining, sides, across=Z)
    w.parts[-1].rings = w.parts[-1].rings[:, ::-1]


def valve_block(w, joints):
    for i, x in enumerate(VALVES, 1):
        origin = point(x, 148)

        def turn(name, profile, material="brass", grip=None, sides=72):
            w.turned(
                f"Valve {i} {name}",
                origin,
                -Y,
                [(origin[1] - point(x, v)[1], r) for v, r in profile],
                material,
                288 if grip else sides,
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
            "lower casing interior",
            [(690, 3.5), (689.5, 3.5), (689.5, 19.8), (688, 21.3), (609, 21.3)],
            "recess", sides=288,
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
    for i, v in enumerate([550, 579], 1):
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
            if kind == "port":
                # Rear photo 15 shows short horizontal knuckles with their
                # ends disappearing into the curved casings. In the underside
                # view their outer walls stay within the bottom-cap silhouette.
                offset = -7.0 * Z
                w.sweep(name, np.linspace(a + offset, b + offset, 65), r, sides=72)
            else:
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
            # Seen from underneath, the tail approaches the side of valve one
            # nearly axially. The offset is distributed around the crook.
            (548, 572, -7),
            (509, 572, -7),
            (448, 572.4, -7),
            (402, 577, -5),
            (340, 597, 0),
            (270, 618, 4),
            (212, 625, 5),
            (153, 617, 4),
            (104, 590, 1),
            (68, 547, -5),
            (48, 494, -14),
            (43, 439, -25),
            (48, 378, -37),
            (67, 321, -48),
            (98, 274, -58),
            (143, 242, -64),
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
    a, b = point(450, 572.4, -7), point(489, 572, -7)
    w.sleeve("Bell tail socket", a, b, PIPE + 1.05, lip=0.45)
    w.sleeve("Bell tail socket bead", a, a + 2.5 * unit(b - a), PIPE + 1.5, lip=0.4)
    for sleeve in w.parts[-2:]:
        # Return the cut edges to the outside of the bell tail.
        for ring in (sleeve.rings[0], sleeve.rings[-1]):
            center = ring.mean(axis=0)
            ring[:] = center + unit(ring - center) * (PIPE + 0.26)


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
            (u, v, main_depth(v))
            for u, v in [
                (903, 320.8),
                (947, 322.5),
                (987, 331),
                (1029, 351),
                (1065, 389),
                (1088, 443),
                (1097, 497),
                (1096, 550),
                (1084, 595),
                (1061, 636),
                (1032, 667),
                (987, 693),
                (936, 707),
                (882, 709.5),
                (824, 709.5),
            ]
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
            (u, v, tuning_depth(v))
            for u, v in [
                (846, 709.5),
                (810, 709.5),
                (610, 709.5),
                (413, 709.5),
                (363, 707.8),
                (329, 691),
                (303.5, 662),
                (290.8, 618),
                (289.7, 574),
                (299, 536),
                (319, 501),
                (352, 480),
                (384, 475),
                (438, 475),
            ]
        ]
        + [
            (625, 475, MAIN_UPPER),
            (684, 475, MAIN_UPPER),
            (711, 479, MAIN_UPPER),
            (737, 495, MAIN_UPPER),
            (749.8, 520.5, MAIN_UPPER),
            (751.4, 543, MAIN_UPPER),
            (751, 558, 60),
            (749.6, 569, 47),
            (745.8, 572, 28),
            (738, 568, 13),
            (731, 559, 0),
        ],
        145,
    )
    w.sweep("Main tuning slide and inlet elbow", loop, PIPE, sides=72)
    joints.append(("Main tuning slide and inlet elbow", None, "Valve 3 casing", 1.1))
    for label, v, start, end in [("upper", 475, 382, 692), ("lower", 709.5, 382, 838)]:
        a, b = point(start, v, tuning_depth(v)), point(end, v, tuning_depth(v))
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
        point(751, 535, MAIN_UPPER),
        point(751, 549, MAIN_UPPER),
        16.1,
        lip=0.5,
    )


def second_slide(w, joints):
    # The loose second slide on the repair bench has two parallel shanks.
    # Both sockets and both ends of the return share that same pull direction.
    upper = point(594.5, 552, 59)
    valve_axis = point(VALVES[1], 148)
    outward = unit((upper[0] - valve_axis[0]) * X + upper[2] * Z)
    across = unit(np.cross(Y, outward))
    lower = upper - 40.8 * Y
    radius = (upper[1] - lower[1]) / 2
    heel = (upper + lower) / 2 + 3.8 * outward
    t = np.linspace(0, np.pi, 81)
    bend = heel + radius * (np.cos(t)[:, None] * Y + np.sin(t)[:, None] * outward)
    # The detached shanks are each about one tube diameter long. The
    # reduced brass ends telescope into the two fixed sockets.
    stations = np.array([-2 * PIPE, -0.8, 0.4])[:, None] * outward
    run = np.vstack((upper + stations, bend, lower + stations[::-1]))
    shank_radii = [BORE, BORE, PIPE]
    radii = np.r_[shank_radii, np.full(len(bend), PIPE), shank_radii[::-1]]
    w.sweep("Slide 2 bow", run, radii, sides=72)
    for leg, mouth in (("upper", upper), ("lower", lower)):
        # Take each receiver inside the casing so its solder foot can be
        # dressed to the cylinder. The socket bead sits square to the shank.
        end = mouth - outward * (mouth[2] / outward[2])
        name = f"Slide 2 {leg} receiver"
        w.sweep(name, np.linspace(mouth, end, 48), PIPE + 0.9, sides=72)
        joints.append((name, None, "Valve 2 casing", 1.05))
        w.turned(
            f"Slide 2 {leg} socket lip",
            mouth,
            -outward,
            [
                (-0.35, PIPE - 0.2),
                (-0.35, PIPE + 1.1),
                (0.25, PIPE + 1.65),
                (1.3, PIPE + 1.65),
                (1.9, PIPE + 1.34),
                (6.0, PIPE + 1.34),
                (6.55, PIPE + 1.15),
                (6.7, PIPE + 0.7),
            ],
        )

    # The stud is on the outside face of the return, close to mid-height.
    # Its little solder foot and domed button are visible in photo 6.
    anchor = bend[43] + across * (PIPE - 1.6)
    w.turned(
        "Second slide pull stud",
        anchor,
        across,
        [
            (0, 5.3),
            (1.2, 5.4),
            (2, 5.1),
            (2.9, 3.75),
            (4.4, 3.4),
            (5.0, 3.7),
            (5.5, 4.65),
            (6.6, 5.0),
            (8.5, 4.98),
            (9.5, 4.5),
            (10.3, 3.4),
            (10.8, 1.8),
            (10.95, 0),
        ],
        sides=72,
    )
    joints.append(("Second slide pull stud", "Slide 2 bow", None, 0.48))


def slides(w, joints):
    second_slide(w, joints)
    for i, depth, top, bottom, heel, tip, socket in [
        (1, FIRST, 523, 599, 286, 246, 499),
        (3, THIRD, 495.5, 564.5, 1218, 1254, 1040),
    ]:
        shoulders = [point(heel, v, depth) for v in [top, bottom]]
        upper, lower = (814, socket - 5) if i == 3 else (socket + 3, socket + 3)
        ends = [point(upper, top, depth), point(lower, bottom, depth)]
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
        for leg, v in (("upper", top), ("lower", bottom)):
            x = VALVES[i - 1]
            start = socket if i == 1 or leg == "lower" else 819
            outer = point(start, v, depth)
            casing_x = point(x, 148)[0]
            inward = X if i == 1 else -X
            # A shallow dogleg feeds the third slide. The first slide sits
            # farther round the side of its casing and turns in more sharply.
            socket_end = outer.copy()
            socket_end[0] = casing_x - inward[0] * (23 if i == 1 else 29)
            elbow = socket_end + inward * (28 if i == 1 else 19)
            dest = elbow.copy()
            dest[2] = 0
            t = np.linspace(0, np.pi / 2, 36)
            bend = (
                socket_end
                + np.sin(t)[:, None] * (elbow - socket_end)
                + (1 - np.cos(t))[:, None] * (dest - elbow)
            )
            pts = np.vstack((np.linspace(outer, socket_end, 16)[:-1], bend))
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
            if i == 3 and leg == "upper":
                # The stripped horn retains a brass inner stocking here. In
                # the pulled-slide photo the beaded mouth of the outer sleeve
                # travels with the ring until its rim meets the stop pin.
                a, b = point(814, v, depth), point(1038, v, depth)
                w.sleeve("Third upper inner stocking", a, b, PIPE - 0.92, lip=0.35)
                edge = point(823, v, depth)
                w.turned(
                    "Third slide stop collar",
                    edge,
                    -X,
                    [
                        (-2.0, PIPE + 0.40),
                        (-2.0, PIPE + 0.75),
                        (-1.6, PIPE + 1.10),
                        (-0.8, PIPE + 2.10),
                        (-0.2, PIPE + 2.45),
                        (0.65, PIPE + 2.45),
                        (1.25, PIPE + 2.05),
                        (1.65, PIPE + 1.25),
                        (1.65, PIPE + 0.40),
                    ],
                )
            inner = point(383 if i == 1 else 1218, v, depth)
            stop = point(498 if i == 1 else (819 if leg == "upper" else 1040), v, depth)
            w.sleeve(f"Slide {i} {leg} bow ferrule", inner, stop, PIPE + 0.65, lip=0.45)
            if i == 3 and leg == "upper":
                for rim in (w.parts[-1].rings[0], w.parts[-1].rings[-1]):
                    center = rim.mean(axis=0)
                    rim[:] = center + unit(rim - center) * (PIPE - 0.35)
    # Flat mounting shoes are wrapped to the tube. The two sides of the
    # first saddle are a continuous horseshoe, visible in the rear photograph.
    for name, x, v, z, half, breadth, r in [
        ("Thumb saddle", 448, 523, FIRST, 13, 6.2, PIPE + 0.65),
        ("Third finger ring", 912, 495.5, THIRD, 29, 8.4, PIPE + 0.65),
        ("Little finger hook", 863, 320.4, LEAD, 29, 6.8, 13.8),
    ]:
        axis = point(x, v, z)
        foot, _ = mounting_foot(
            w,
            name + " shoe",
            np.linspace(axis - 70 * X, axis + 70 * X, 41),
            axis + 30 * Y,
            [
                (0.1, 0.1, -0.3, 0),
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
                    (403, 392, FIRST),
                    (406, 414, FIRST),
                    (404, 441, FIRST),
                    (408, 465, FIRST),
                    (425, 484, FIRST),
                    (448, 494, FIRST),
                    (472, 485, FIRST),
                    (488, 466, FIRST),
                    (495, 445, FIRST),
                    (492, 418, FIRST),
                    (495, 392, FIRST),
                ],
                74,
            )
            p[:, 1] += foot[1] + 2 - p[:, 1].min()
            # The thumb bears on a flattened band, flared at either end.
            width = np.interp(
                np.linspace(0, 1, len(p)),
                [0, 0.13, 0.5, 0.87, 1],
                [5.0, 4.0, 3.5, 4.0, 5.0],
            )
            w.sweep(name, p, width, sides=48, flat=0.57, across=Z, capped=True)
        else:
            # The curled hook widens into a flat finger rest at its tip.
            p = survey(
                [
                    (878, 301, LEAD),
                    (861, 301, LEAD),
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
            p[:, 1:] += (foot + Y * 2.7 - p[0])[1:]
            distance = np.linalg.norm(p - p[0], axis=1)
            p[:, 1] -= 1.15 * np.clip(1 - distance / 18, 0, 1) ** 2
            p[:, 1] -= np.linspace(0, 3.8, len(p))
            width = np.interp(
                np.linspace(0, 1, len(p)),
                [0, 0.11, 0.35, 0.89, 0.96, 1],
                [2.8, 4.1, 3.9, 5.9, 6.9, 6.8],
            )
            w.sweep(name, p, width, sides=48, flat=0.50, across=Z, capped=True)


def braces(w, joints):
    hosts = {p.name: p for p in w.parts}

    def stay(name, a, b, r, host1, host2):
        centers = np.linspace(a, b, 129)
        gap = np.minimum(
            receiver_wall(hosts[host1], a)(centers)[0],
            receiver_wall(hosts[host2], b)(centers)[0],
        )
        # Each end is a turned socket with a wide solder foot, a short
        # cylindrical boss and a narrow bead where the wire enters the socket.
        radius = r * np.interp(
            gap / r,
            [0, 0.13, 0.22, 0.58, 0.69, 0.82, 1.15, 1.25, 1.39, 1.54],
            [2.26, 2.26, 2.06, 1.88, 1.60, 1.37, 1.35, 1.43, 1.40, 1.0],
        )
        w.sweep(name, centers, radius, sides=48)
        joints.append((name, host1, host2, 0.65))

    # From above the diagonal brace has two laid-down ends. Its legs
    # run along the tubes before turning into the narrow diagonal span.
    a, b = point(253, 316.8, LEAD), point(478, 223.4, BELL)
    normal = unit((b - a) - X * (b - a)[0])
    start, end = a + 14.7 * normal, b - 23.8 * normal
    w.sweep(
        "Receiver to bell stay",
        arc(
            [
                start - 24 * X - 1.8 * normal,
                start - 12 * X,
                start - 3 * X + 1.4 * normal,
                *np.linspace(start + 5 * X + 4 * normal, end - 6 * X - 4 * normal, 9),
                end + 2 * X - 1.4 * normal,
                end + 11 * X,
                end + 27 * X + 1.8 * normal,
            ],
            140,
        ),
        3.9,
        sides=48,
    )
    joints.append(
        ("Receiver to bell stay", "Mouthpiece receiver", "Bell branch and flare", 0.75)
    )

    # The overhead view shows one stay on either side of the middle
    # casing. Both sit below the cap on small curved reinforcing plates.
    middle = point(VALVES[1], 148)
    for name, pos, host in [
        ("Leadpipe", point(645, 319.5, LEAD), "Leadpipe and main return"),
        ("Bell", point(645, 223.2, BELL), "Bell branch and flare"),
    ]:
        center = point(646, 278)
        center[0] = pos[0] = middle[0]
        mounting_foot(
            w,
            name + " stay casing plate",
            np.linspace(center - 50 * Y, center + 50 * Y, 31),
            center + np.sign(pos[2]) * Z * 30,
            [
                (0.1, 0.1, -0.28, 0),
                (12.2, 18.3, -0.25, 0),
                (12.3, 18.4, 0.34, 0),
                (12.0, 18.0, 0.73, 0),
                (0.1, 0.1, 0.79, 0),
            ],
            pipe_radius=24.15,
        )
        stay(name + " to middle casing stay", center, pos, 3.3, "Valve 2 casing", host)
    stay(
        "Third slide cross stay",
        point(1095, 495.5, THIRD),
        point(1095, 564.5, THIRD),
        4.4,
        "Slide 3 upper bow ferrule",
        "Slide 3 lower bow ferrule",
    )
    stay(
        "Third slide to main return stay",
        point(899, 564.5, THIRD),
        point(904, 709.5, MAIN_LOWER),
        4.15,
        "Slide 3 lower receiver",
        "Leadpipe and main return",
    )
    stay(
        "Second casing to tuning tube stay",
        point(637, 657, 0),
        point(637, 709.5, MAIN_LOWER),
        4.8,
        "Valve 2 casing",
        "Main lower outer tube",
    )
    # On the repair bench the lower stop lug stays with the casing while
    # the cross stay comes off with the long bow. Its screw faces the player.
    base = point(1014, 564.5, THIRD)
    # In the rear close-up the wheel face is seen obliquely; in the
    # bell-down side view (93958533, photo 7) it is nearly edge-on.
    # The pin runs across the gap, steeply up from the back of the lower leg.
    incline = np.deg2rad(66)
    axis = np.cos(incline) * Y - np.sin(incline) * Z
    w.turned(
        "Third slide stop lug",
        base,
        axis,
        [
            (0, 9.0),
            (15.5, 9.0),
            (17.1, 9.15),
            (18.2, 8.95),
            (19.1, 7.7),
            (20.1, 7.55),
            (27.5, 7.55),
            (28.2, 7.15),
            (28.45, 6.7),
            (28.45, 0),
        ],
    )
    joints.append(("Third slide stop lug", "Slide 3 lower receiver", None, 0.75))

    # The repair photos show a transverse thumbscrew. Its plain end passes
    # through the lug and stops just short of the moving upper slide wall.
    through = np.sin(incline) * Y + np.cos(incline) * Z
    pivot = base + 22.8 * axis
    thread_radius = 3.5 / 0.8  # Yamaha Specs for Tecs, M3.5 slide stopper.
    w.parts[-1].drilling = Drilling(pivot, through, thread_radius, 11)
    upper = point(1014, 495.5, THIRD)
    offset = upper - pivot
    offset[0] = 0  # Clearance to the sliding cylinder is measured across its axis.
    along = offset @ through
    # The nearest edge of the flat pin tip, measured normal to the sleeve,
    # clears its running surface and lies inside the raised collar radius.
    distance = max(abs(offset @ axis) - 1.55, 0)
    tip = along - np.sqrt((PIPE + 0.65 + 0.70) ** 2 - distance**2)
    profile = [
        (-13.0, 0),
        (-13.0, 6.65),
        (-12.6, 7.15),
        (-11.9, 7.5),
        (-8.8, 7.5),
        (-8.0, 6.85),
        (-7.9, thread_radius),
        (-7.2, thread_radius),
        (6.4, thread_radius),
        (7.4, 2.1),
        (tip - 0.6, 1.95),
        (tip, 1.55),
        (tip, 0),
    ]
    w.turned("Third slide stop screw", pivot, through, profile, "nickel", 192)
    theta = np.arange(192) * 2 * np.pi / 192
    for ring in w.parts[-1].rings[2:6]:
        ring -= (
            unit(ring - ring.mean(axis=0)) * (0.16 * (1 - np.cos(48 * theta)))[:, None]
        )
    stay(
        "First casing to tuning tube stay",
        point(542, 439, 0),
        point(542, 475, MAIN_UPPER),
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
            MAIN_LOWER,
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
            THIRD,
            (1250, 595),
            (1298, 565),
            [(1267, 600), (1280, 590)],
            [(1306, 546), (1313, 522), (1317, 500), (1315, 480)],
            0.91,
        ),
    ]:
        first_part = len(w.parts)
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
        for part in w.parts[first_part:]:
            if part.material == "nickel" and "spring" not in part.name:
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
