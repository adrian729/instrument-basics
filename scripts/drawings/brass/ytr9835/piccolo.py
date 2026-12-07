"""Yamaha YTR-9835 with the short B-flat leadpipe, in 0.4 mm workshop units.

The calibrated studio view sets lateral positions. The receiver end view,
rear three-quarter and underside photographs establish the separate slide planes.
"""

import numpy as np
from scipy.interpolate import PchipInterpolator
from geometry import Workshop, X, Y, Z, arc, unit
from joints import fit_joint
from model import mounted_water_key, mounting_foot

# Pixel focal length from the foreshortened rim. Magnification from the 101 mm bead.
FOCAL = 3790
PRINCIPAL = np.array([446.0, 295.0])
PITCH_SCALE = 0.701
ELEVATION = np.deg2rad(20)
SIGHT = np.array([0.0, np.sin(ELEVATION), np.cos(ELEVATION)])
UP = np.array([0.0, np.cos(ELEVATION), -np.sin(ELEVATION)])
CAMERA = (PRINCIPAL[0] - 700) * PITCH_SCALE * X + FOCAL * PITCH_SCALE * SIGHT
BORE = 11.30 / 0.4 / 2
PIPE = BORE + 0.83
LEAD = 50.0
BELL = -51.0
SCREW_AXIS = unit(0.84 * Z - 0.54 * Y)
PADDLE_WIDTH = unit(0.79 * X + 0.61 * np.cross(SCREW_AXIS, X))
VALVES = (418.2, 505.7, 592.8, 679.2)


def point(u, v, z=0.0):
    ray = X * ((u - PRINCIPAL[0]) / FOCAL) + UP * ((PRINCIPAL[1] - v) / FOCAL) - SIGHT
    return CAMERA + ray * ((z - CAMERA[2]) / ray[2])


def project(vertices):
    relative = vertices - CAMERA
    dist = -(relative @ SIGHT)
    return (
        PRINCIPAL
        + FOCAL * np.column_stack((relative[:, 0], -relative @ UP)) / dist[:, None]
    )


def survey(stations, count=64):
    return arc([point(*p) for p in stations], count)


def bore(w, name, centers, radius, material="deep bore", **options):
    w.sweep(name, centers, radius, material, **options)
    w.parts[-1].rings = w.parts[-1].rings[:, ::-1]


def valve_block(w, joints):
    # The tops of the stems establish the axes. Each casing stays vertical in
    # space, so the four projected bottom caps converge slightly in the photo.
    for i, x in enumerate(VALVES, 1):
        origin = point(x, 90)
        label = f"Valve {i} "

        def turned(name, profile, material="brass", grip=None, sides=72):
            shape = [
                (
                    origin[1]
                    - point(x, v + 0.85 * (i - 1) - (3.4 if v > 545 else 0))[1],
                    r,
                )
                for v, r in profile
            ]
            sides = 288 if grip else sides
            w.turned(label + name, origin, -Y, shape, material, sides)
            if grip:
                theta = np.linspace(0, 2 * np.pi, sides, endpoint=False)
                for (v, _), ring in zip(profile, w.parts[-1].rings):
                    if grip[0] <= v <= grip[1]:
                        ring -= (
                            unit(ring - ring.mean(axis=0))
                            * (0.13 * (1 - np.cos(theta * 72)))[:, None]
                        )

        turned(
            "casing",
            [
                (179, 23.2),
                (190, 24.7),
                (196, 24.7),
                (199, 23.7),
                (202, 24.3),
                (205, 24.1),
                (211, 23.6),
                (311, 24),
                (317, 24.1),
                (320, 25),
                (324, 25.4),
                (328, 24.9),
                (331, 24.2),
                (335, 24.1),
                (556, 23.7),
                (568, 24),
            ],
        )
        turned(
            "bottom cap and vent",
            [
                (564, 23.6),
                (565, 25.2),
                (568, 26.4),
                (570, 26.7),
                (574.8, 26.6),
                (577, 25.4),
                (579.5, 23.5),
                (581, 18),
                (581.2, 6),
                (580.7, 3.8),
                (577, 3.6),
                (574, 3.5),
            ],
            grip=(570, 575),
        )
        turned(
            "lower casing interior",
            [(574, 3.5), (573.5, 3.5), (573.5, 19.8), (572, 21.3), (486, 21.3)],
            "recess", sides=288,
        )
        turned(
            "piston underside",
            [(552, 0), (552, 21), (558, 21), (560, 18), (560, 0)],
            "recess",
        )
        turned(
            "upper cap",
            [
                (162.4, 8),
                (162.4, 21.5),
                (162.7, 24),
                (168, 27.7),
                (173, 29),
                (176, 29.3),
                (181, 29.2),
                (184, 28.5),
                (187, 26.7),
                (190, 25.3),
                (193, 24.5),
            ],
            grip=(175, 182),
        )
        turned(
            "felt washer",
            [(161, 7.3), (161.2, 22.8), (163.1, 23), (163.3, 7.0)],
            "felt",
        )
        turned(
            "stem guide",
            [
                (160.9, 6.65),
                (160.8, 9.6),
                (161.2, 11.0),
                (163.3, 11.0),
                (164.5, 9.2),
                (164.5, 6.65),
                (160.9, 6.65),
            ],
            "nickel",
        )
        turned("stem", [(109, 6.3), (158.3, 6.45), (164, 6.45), (165.1, 7.1)], "nickel")
        turned(
            "finger button",
            [
                (89, 0),
                (89, 17.4),
                (87.6, 18.3),
                (88, 19.1),
                (92, 20.1),
                (96, 21.5),
                (98, 21.8),
                (103, 21.6),
                (105, 20.7),
                (106.8, 18.9),
                (108.8, 7.2),
                (111.7, 6.5),
                (111.7, 0),
            ],
            grip=(98, 103),
        )
        turned(
            "pearl inlay",
            [
                (85.9, 0),
                (86.2, 12.9),
                (87.1, 17.7),
                (88.2, 18.3),
                (89.8, 17.6),
                (90, 0),
            ],
            "pearl",
        )

    for i, port_y in enumerate([478, 450, 479], 1):
        left, right = VALVES[i - 1 : i + 1]
        for kind, v, radius in [
            ("upper stay", 362, 4.7),
            ("port", port_y, PIPE),
            ("lower stay", 518, 5.3),
        ]:
            # Fittings bridge horizontally at their own height. Fit every
            # circumference to both round casings after all receivers exist.
            name = f"{i} to {i + 1} {kind}"
            a, b = point(left, v), point(right, v)
            w.sweep(name, np.linspace(a, b, 24), radius)
            joints.append(
                (
                    name,
                    f"Valve {i} casing",
                    f"Valve {i + 1} casing",
                    1.3 if kind == "port" else 0.85,
                )
            )


def bell(w, joints):
    name = "Bell tail and flare"
    back = survey(
        [
            (418, 467, -3),
            (418, 467, -21),
            (418, 461, -36),
            (418, 445, BELL),
            (418, 384, BELL),
            (418, 281, BELL),
            (422, 251, BELL),
            (435, 232, BELL),
            (450, 219, BELL),
            (474, 212, BELL),
            (499, 210.1, BELL),
        ],
        85,
    )
    rim = point(1355.5, 181.7, BELL - 0.4)
    axis = unit(rim - back[-1])
    # Straight tail and continuously accelerating flare. The outer envelope at
    # the lip includes a considerable part of the near half of the turned sheet.
    stations = [
        (499, 15.2),
        (595, 16.3),
        (700, 18.6),
        (830, 21),
        (998, 24.0),
        (1110, 27.1),
        (1190, 31.1),
        (1238, 35.6),
        (1272, 41.7),
        (1300, 50.2),
        (1322, 62),
        (1338, 76.4),
        (1349, 94.0),
        (1355, 111.7),
        (1357, 125.1),
    ]
    xs, radii = np.array(stations).T
    r = np.linspace(radii[0], radii[-1], 120)
    axial = (
        (PchipInterpolator(radii, xs)(r) - xs[0])
        / (xs[-1] - xs[0])
        * np.linalg.norm(rim - back[-1])
    )
    centers = np.vstack((back[:-1], back[-1] + axial[:, None] * axis))
    outside = np.r_[np.linspace(PIPE, r[0], len(back))[:-1], r]
    w.sweep(name, centers, outside, sides=128, across=Z)
    bore(
        w,
        "Bell bore through return",
        centers,
        outside - 0.82,
        "bell interior",
        sides=128,
        across=Z,
    )
    bead = [
        (1.26 * np.sin(t), 125.05 + 1.20 * np.cos(t))
        for t in np.linspace(np.pi, 3 * np.pi, 33)
    ]
    w.turned("Rolled bell bead", rim, axis, bead, sides=128)
    joints.append((name, "Valve 1 casing", None, 1.05))


def mouthpipe(w, joints):
    # The mouthpiece is a continuous turned profile around cup, throat and shank.
    at = lambda u: point(u, 264.5 + (u - 4) * 0.017, LEAD)
    axis = unit(at(235) - at(4))
    exterior = [
        (0, 28.7),
        (0.7, 31.1),
        (2.3, 33),
        (5.5, 33.6),
        (18.8, 33.4),
        (21.5, 32.8),
        (23.1, 29.3),
        (25.1, 27.2),
        (27.2, 27.5),
        (28.4, 28),
        (30, 27.8),
        (31.4, 25.7),
        (40, 25.3),
        (47, 24.4),
        (52, 22.1),
        (56.4, 18.1),
        (60, 14.4),
        (63, 12.5),
        (70, 12.5),
        (74.2, 14.4),
        (77, 14.8),
        (79, 13.8),
        (81, 12.3),
        (88, 12.4),
        (91, 13.1),
        (93, 12.5),
        (101, 12.3),
        (110, 11.8),
    ]
    inside = [
        (110, 9.8),
        (80, 6),
        (44, 4.5),
        (33, 4.5),
        (26, 6.8),
        (20, 12),
        (12, 17.9),
        (5, 20.1),
        (1, 21.9),
        (-0.6, 24),
        (-0.7, 26),
        (0, 28.7),
    ]
    w.turned(
        "Mouthpiece cup and backbore", at(5.5), axis, exterior + inside, "silver", 96
    )
    # The front pipe passes the block before curving back in depth to the
    # fourth piston. Its inside wall follows this same elbow down to the port.
    neck = survey(
        [
            (540, 274.2, LEAD),
            (572, 277, LEAD),
            (613, 287.3, LEAD),
            (650, 307.2, LEAD),
            (678, 336, LEAD),
            (698, 372, LEAD),
            (708, 403, LEAD),
            (710, 427, LEAD),
            (707, 444, 49),
            (698, 454.5, 44),
            (683, 460, 35),
            (673, 458, 25),
            (670.7, 455.3, 15),
            (670.7, 451, 1),
        ],
        90,
    )
    centers = np.vstack((at(147), at(232), at(309), neck))
    r = np.r_[[12.5, 13.0, 14.25], np.linspace(14.55, PIPE, len(neck))]
    w.sweep("Leadpipe and fourth valve inlet", centers, r, sides=72)
    bore(w, "Leadpipe bore through inlet elbow", centers, r - 0.9, sides=72)
    joints.append(("Leadpipe and fourth valve inlet", None, "Valve 4 casing", 1.05))
    for label, a, b, radius in [
        ("Interchangeable leadpipe receiver", 142, 237, 14.3),
        ("Receiver collar", 234, 282, 15.4),
        ("Leadpipe clamp", 281.5, 311, 16.5),
        ("Leadpipe ferrule", 520.8, 548.5, 16.1),
    ]:
        w.sleeve(label, at(a), at(b), radius, lip=0.65)
    a, b = (
        neck[np.argmin(abs(neck[:, 1] - point(710, 407, LEAD)[1]))],
        point(710, 433, LEAD),
    )
    w.sleeve("Elbow ferrule", a, b, 17.05)
    # In the end-on and underside photographs a single threaded boss projects
    # radially from the pipe collar. Its screw ends in a flattened round flag.
    # The flag is almost edge-on in the studio view.
    base = at(295.8)
    radial = SCREW_AXIS
    w.turned(
        "Leadpipe screw boss",
        base,
        radial,
        [
            (7, 6.6),
            (14, 6.6),
            (18.1, 7.0),
            (20.8, 7.0),
            (22.4, 6.2),
            (23, 4.7),
            (23, 2.4),
        ],
    )
    joints.append(("Leadpipe screw boss", "Leadpipe clamp", None, 0.85))
    w.turned(
        "Leadpipe locking screw shank",
        base,
        radial,
        [
            (21.5, 2.8),
            (24.8, 2.8),
            (25, 4.2),
            (25.7, 4.7),
            (27.2, 4.6),
            (28.2, 3.8),
            (29.2, 3.0),
            (31.2, 2.75),
            (32.5, 3.1),
        ],
    )
    wide = PADDLE_WIDTH
    normal = np.cross(radial, wide)
    phi = np.linspace(0, 2 * np.pi, 80, endpoint=False)
    # Elliptical sections form two broad faces with a softly rolled perimeter;
    # the thumb can grip either side when turning the screw.
    profile = [
        (30.8, 2.8, 2.3),
        (32.4, 3.1, 2.3),
        (34, 4.7, 2.6),
        (36, 7.0, 2.9),
        (39, 8.9, 3.1),
        (42.5, 9.25, 3.15),
        (45.2, 8.5, 3.0),
        (47.9, 6.2, 2.6),
        (49.3, 3.7, 2.0),
        (49.9, 1.8, 1.2),
        (50.05, 0, 0),
    ]
    profile = np.array(profile)
    profile[:, 0] += np.interp(profile[:, 0], [30.8, 39, 50.05], [0, 2.4, 3.8])
    h = np.linspace(profile[0, 0], profile[-1, 0], 51)
    width, thickness = PchipInterpolator(profile[:, 0], profile[:, 1:])(h).T
    across = np.sign(np.cos(phi)) * abs(np.cos(phi)) ** 0.64
    face = np.sign(np.sin(phi)) * abs(np.sin(phi)) ** 0.64
    rings = (base + h[:, None] * radial)[:, None, :] + (width[:, None] * across)[
        :, :, None
    ] * wide
    rings += (thickness[:, None] * face)[:, :, None] * normal
    w.surface("Leadpipe thumb screw paddle", rings, "brass")
    w.turned(
        "Receiver side screw",
        at(253) + 13.2 * Z,
        Z,
        [(0, 4.8), (1.2, 6.6), (3.4, 6.6), (4.6, 5.6), (5, 3.7), (5.1, 0)],
        sides=56,
    )


def valve_slides(w, joints):
    # The four slide planes can be seen separately from the receiver end.
    # Each removable bow enters a pair of soldered receivers.
    def make_slide(n, roots, shoulders, crown, ends, collars):
        a, b = shoulders
        mid = (a + b) / 2
        t = np.linspace(0, np.pi, 65)
        turn = mid + np.cos(t)[:, None] * (a - mid) + np.sin(t)[:, None] * (crown - mid)
        path = np.vstack((roots[0], turn, roots[1]))
        name = f"Slide {n} bow"
        w.sweep(name, path, PIPE, sides=72)
        if n == 4:
            bore(w, "Fourth slide bore", path, BORE, sides=72)
        for label, outer, stations, collar in zip(
            ("upper", "lower"), shoulders, ends, collars
        ):
            name = f"Slide {n} {label} receiver"
            centers = np.asarray(stations)
            w.sweep(name, centers, PIPE + 1.05, sides=64)
            joints.append((name, None, f"Valve {n} casing", 1.0))
            # The shallow rim at the free end demarcates the telescoping joint.
            v = unit(centers[1] - centers[0])
            w.sleeve(
                f"Slide {n} {label} lip",
                centers[0] - 0.2 * v,
                centers[0] + 1.6 * v,
                PIPE + 1.28,
                lip=0.38,
            )
            if collar:
                w.sleeve(
                    f"Slide {n} {label} ferrule",
                    outer,
                    outer + v * collar,
                    PIPE + 0.53,
                    lip=0.4,
                )
        return path

    for n, z, upper, lower, heel, tip, socket, collar in [
        (1, 0, 407.5, 472.6, 321, 287.8, 337.5, 11),
        (3, -54, 369.8, 430.2, 752, 783.5, 730.2, 7.0),
        (4, 0, 394.7, 461.3, 1022.5, 1058.7, 985.5, 2.4),
    ]:
        x = VALVES[n - 1]
        sign = np.sign(x - heel)

        def depth(u):
            return -41.0 - (u - 675) * 0.132 if n == 3 else z

        shoulders = [point(heel, v, depth(heel)) for v in (upper, lower)]
        roots = [
            point(socket + sign * 7, v, depth(socket + sign * 7))
            for v in (upper, lower)
        ]
        ends = []
        for v in (upper, lower):
            if n == 3:
                ends.append(
                    survey(
                        [
                            (socket, v, depth(socket)),
                            (680, v, depth(680)),
                            (656, v, depth(656)),
                            (631, v, depth(631)),
                            (617, v, -31),
                            (604, v + 1, -25),
                            (596, v + 3, -16),
                            (591, v + 5, -1),
                        ],
                        24,
                    )
                )
            else:
                ends.append(np.linspace(point(socket, v, z), point(x, v, z), 30))
        bow = make_slide(
            n,
            roots,
            shoulders,
            point(tip, (upper + lower) / 2, depth(tip)),
            ends,
            [collar, collar],
        )
        if n == 1:
            for label, v in [("upper", upper), ("lower", lower)]:
                w.sleeve(
                    "First " + label + " knuckle band",
                    point(378, v),
                    point(381.3, v),
                    PIPE + 1.35,
                    lip=0.45,
                )
            knob = point(tip, 440.2, z) + Z * (PIPE - 0.65)
            pull_button(w, "First", knob, Z)
        if n == 3:
            # The ring sits on a curved shoe on the upper shoulder of the third bow.
            seat_goal = point(771, 351, depth(771))
            mounting_foot(
                w,
                "Third slide ring saddle",
                bow,
                seat_goal,
                [
                    (1, 1, -1, 0),
                    (12, 5.3, -0.55, 0),
                    (12.3, 5.6, 0.15, 0),
                    (10, 4.9, 1, 0),
                    (5.5, 3.9, 2.4, 0.4),
                    (0.1, 0.1, 3.1, 1),
                ],
                pointed=True,
                pipe_radius=PIPE,
            )
            angle = np.linspace(0, 2 * np.pi, 145)
            loop = np.array(
                [
                    point(
                        778.6 + 39.2 * np.cos(t),
                        310.5 + 39.2 * np.sin(t),
                        depth(778.6 + 39.2 * np.cos(t)) + 3 * np.sin(t),
                    )
                    for t in angle
                ]
            )
            w.sweep(
                "Third slide finger ring", loop, 2.15, sides=40, across=Z, flat=0.87
            )
            pull_button(w, "Third", bow[len(bow) // 2] - Z * (PIPE - 0.65), -Z)
        if n in (3, 4):
            stay_x = 680 if n == 3 else 914.7
            a, b = (
                point(stay_x, upper, depth(stay_x)),
                point(stay_x, lower, depth(stay_x)),
            )
            length = np.linalg.norm(b - a)
            stations = np.array(
                [
                    (0, 6),
                    (12, 7),
                    (15, 8.2),
                    (17, 6.9),
                    (20.8, 5.4),
                    (22.5, 5.6),
                    (25.5, 8.4),
                    (28.5, 9.1),
                    (31.4, 8.7),
                    (34, 6.8),
                    (46, 6.8),
                ]
            )
            stations[:, 0] *= length / 46
            name = f"Slide {n} cross stay"
            w.turned(name, a, b - a, stations)
            joints.append(
                (name, f"Slide {n} upper receiver", f"Slide {n} lower receiver", 0.8)
            )
    # Valve two's slide points out of the back of the block. The two legs
    # therefore almost completely hide one another in the opposite side view.
    upper = point(VALVES[1], 408)
    lower = point(VALVES[1], 474)
    a, b = upper - 45 * Z, lower - 45 * Z
    mid = (a + b) / 2
    make_slide(
        2,
        [a + 9 * Z, b + 9 * Z],
        [a, b],
        mid - np.linalg.norm(a - mid) * Z,
        [np.linspace(a + 7 * Z, upper, 25), np.linspace(b + 7 * Z, lower, 25)],
        [3.3, 3.3],
    )


def pull_button(w, name, origin, axis):
    w.turned(
        name + " slide pull button",
        origin,
        axis,
        [
            (0, 5.1),
            (1, 6.0),
            (2.5, 5.8),
            (3, 4.4),
            (5.2, 4.4),
            (5.8, 6.1),
            (7.7, 6.4),
            (9.1, 5.9),
            (9.6, 5.4),
            (10.1, 4.2),
            (10.4, 2.4),
            (10.5, 0),
        ],
    )


def supports(w, joints):
    # This cantilever and the finger hook lie on the near side of casing four.
    # The rear view shows their free ends in front of the bell tail.
    name = "Hook support"
    socket = point(676.5, 233, 22)
    center = point(VALVES[3], 90)
    center[1] = socket[1]
    mounting_foot(
        w,
        "Hook mounting shoe",
        np.linspace(center - 50 * Y, center + 50 * Y, 25),
        socket,
        [
            (0.1, 0.1, -0.9, 0),
            (19, 14, -0.5, 0),
            (19.8, 14.4, 0.15, 0),
            (19.1, 13.8, 0.85, 0),
            (11.8, 9.5, 1.25, 0),
            (0.1, 0.1, 1.4, 0),
        ],
        pipe_radius=23.8,
    )
    arm = survey(
        [
            (807.7, 218.8, 23),
            (769, 218.6, 23),
            (705, 219.3, 23),
            (685, 220, 23),
            (677, 224, 23),
            (674.5, 233, 22),
            (674.4, 240, 16),
        ],
        48,
    )
    w.sweep(name, arm, 3.95, capped=True)
    joints.append((name, None, "Valve 4 casing", 0.8))
    hook = survey(
        [
            (807, 209.6, 23),
            (773, 210, 23),
            (750, 208.8, 23),
            (735, 202, 23),
            (726.8, 189, 23),
            (725.5, 173, 24),
            (731.5, 156, 25),
            (745, 145, 27),
            (760, 141, 29),
            (776.7, 138, 30),
        ],
        64,
    )
    w.sweep(
        "Right little finger hook", hook, np.linspace(3.55, 2.8, len(hook)), capped=True
    )
    # The two pipes touch their own casing saddles. These connections are
    # concealed in front elevation by the pipe or the valve shell.
    for name, x, v, pipe, near in [
        ("Receiver stay", 418, 273, "Leadpipe and fourth valve inlet", LEAD),
        ("Fourth casing bell stay", 678, 203, "Bell tail and flare", BELL),
    ]:
        a = point(x, v, near)
        b = np.array([point(x, 90)[0], a[1], 0])
        w.sweep(name, np.linspace(a, b, 20), 4.6)
        casing = 1 if near > 0 else 4
        joints.append((name, pipe, f"Valve {casing} casing", 0.8))


def drain(w):
    # Landmarks on the long fourth slide of this instrument. The pivot is
    # beneath its tangent and the lower cork lifts away from the drilled seat.
    parts = {p.name: p for p in w.parts}
    before_pin = [point(1078.6, 487.2), point(1091.5, 475.8)]
    after_pin = [
        point(1108.4, 438.4),
        point(1114.1, 416.1),
        point(1116.6, 397.2),
        point(1117, 383),
    ]
    mounted_water_key(
        w,
        "Fourth",
        parts["Slide 4 bow"],
        parts["Fourth slide bore"],
        point(1047.6, 480.7),
        point(1098.1, 460.7),
        before_pin,
        after_pin,
        1.13,
        PIPE,
        12,
    )


def instrument():
    w = Workshop()
    joints = []
    valve_block(w, joints)
    bell(w, joints)
    mouthpipe(w, joints)
    valve_slides(w, joints)
    supports(w, joints)
    drain(w)
    parts = {p.name: p for p in w.parts}
    for name, start, end, r in joints:
        fit_joint(parts, name, start, end, r)
    return parts
