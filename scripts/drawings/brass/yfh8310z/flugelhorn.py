"""First-generation Yamaha YFH-8310Z. X points to the bell, Y up, Z to the player's right.

The studio plate sets the projected stations. The rear and underside views in
57675104 and 91437831 locate the casing ports, slide planes and brace feet.
Workshop units are 0.4 mm. The 151.8 mm rim and 10.5 mm valve bore set scale.
"""

import numpy as np
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.optimize import brentq
from trimesh.triangles import closest_point
from geometry import Drilling, Workshop, X, Y, Z, arc, unit
from model import mounted_water_key, mounting_foot, mounting_point
from joints import fit_joint, receiver_wall

FOCAL = 4700
PRINCIPAL = np.array([270.0, 325.0])
ELEVATION = np.deg2rad(16.0)
SIGHT = np.sin(ELEVATION) * Y + np.cos(ELEVATION) * Z
UP = np.cos(ELEVATION) * Y - np.sin(ELEVATION) * Z
SCALE = 0.93
CAMERA = (PRINCIPAL[0] - 700) * SCALE * X + FOCAL * SCALE * SIGHT
PIPE = 10.5 / 0.8 + 0.85
VALVES = (582.5, 648.1, 713.5)
BELL = 74.0


def point(u, v, z=0.0):
    ray = (u - PRINCIPAL[0]) / FOCAL * X + (PRINCIPAL[1] - v) / FOCAL * UP - SIGHT
    return CAMERA + ray * ((z - CAMERA[2]) / ray[2])


def project(vertices):
    rel = vertices - CAMERA
    return (
        PRINCIPAL
        + FOCAL * np.column_stack((rel[:, 0], -rel @ UP)) / (-rel @ SIGHT)[:, None]
    )


def hollow(w, name, inside, centers, radii, lining="deep bore", sides=72):
    w.sweep(name, centers, radii, sides=sides, across=Z)
    w.sweep(inside, centers, np.asarray(radii) - 0.75, lining, sides=sides, across=Z)
    w.parts[-1].rings = w.parts[-1].rings[:, ::-1]


def ferrule(w, name, a, b, outside, inside, lip):
    w.sleeve(name, a, b, outside, lip=lip)
    rings = w.parts[-1].rings
    for row in (0, -1):
        c = rings[row].mean(axis=0)
        rings[row] = c + inside * unit(rings[row] - c)


def tangent_elbow(port, shoulder, direction, count=44):
    """Circular bend from a casing port to the tangent of its straight tube."""
    chord = shoulder - port
    along = chord @ direction
    offset = chord - along * direction
    across = np.linalg.norm(offset)
    radius = (along**2 + across**2) / (2 * across)
    angle = np.linspace(2 * np.arctan2(across, along), 0, count)[:, None]
    return shoulder - radius * (
        np.sin(angle) * direction + (1 - np.cos(angle)) * offset / across
    )


def outer_valve_knuckle(valve, shoulder, tangent):
    # In the rear photographs each outer knuckle continues at the height
    # and slope of its ferrule. The turn into the piston is in depth.
    port = point(valve, 99)
    port[1] = shoulder[1] + (port[0] - shoulder[0]) * tangent[1] / tangent[0]
    return tangent_elbow(port, shoulder, tangent)


class ElbowOpening:
    """Cut the curved inlet through the near wall of the first valve casing."""

    def __init__(self, path, bore_radius):
        steps = np.diff(path, axis=0)
        lengths = np.linalg.norm(steps, axis=1)
        axes = steps / lengths[:, None]
        # Extend neighboring sections to their common miter. This leaves an
        # uninterrupted aperture inside the soldered footprint on the casing.
        cosine = np.clip(np.sum(axes[1:] * axes[:-1], axis=1), -1, 1)
        overlaps = bore_radius * np.tan(np.arccos(cosine) / 2)
        extra = np.maximum(np.r_[0, overlaps], np.r_[overlaps, 0])
        self.sections = [
            Drilling((a + b) / 2, axis, bore_radius, length / 2 + margin + 0.03)
            for a, b, axis, length, margin in zip(
                path[:-1], path[1:], axes, lengths, extra
            )
        ]

    def cut(self, vertices, faces, normals):
        for section in self.sections:
            vertices, faces, normals = section.cut(vertices, faces, normals)
        return vertices, faces, normals


def valve_block(w, joints):
    for i, x in enumerate(VALVES, 1):
        origin = point(x, 99)

        def turn(name, profile, material="brass", knurl=None, sides=72):
            w.turned(
                f"Valve {i} {name}",
                origin,
                -Y,
                [(origin[1] - point(x, v)[1], r) for v, r in profile],
                material,
                240 if knurl else sides,
            )
            if knurl:
                for (v, _), ring in zip(profile, w.parts[-1].rings):
                    if knurl[0] <= v <= knurl[1]:
                        phase = np.arange(len(ring)) * 2 * np.pi * 60 / len(ring)
                        ring -= (
                            0.18
                            * (1 - np.cos(phase))[:, None]
                            * unit(ring - ring.mean(axis=0))
                        )

        turn(
            "casing",
            [
                (160, 23.2),
                (172, 25.0),
                (176, 24.3),
                (180, 23.7),
                (182, 24.2),
                # Sample the unchanged taper near the knuckles so contact
                # lighting can follow each joint across the casing wall.
                *[
                    (v, 23.9 - 0.1 * (v - 186) / 225)
                    for v in [186, *np.arange(248, 369, 1.5), 411]
                ],
                (416, 24.4),
                (418, 24.4),
                (423, 23.6),
            ],
            sides=144,
        )
        turn(
            "bottom cap",
            [
                (415, 20.7),
                (415, 21.8),
                (417.5, 22.0),
                (418, 23.5),
                (419, 25),
                (421, 26),
                (427, 26),
                (429, 25.4),
                (431, 22.3),
                (432, 9),
                (431.5, 4.0),
                (425, 3.8),
                (425, 18.5),
                (424, 20.3),
                (415, 20.7),
            ],
            knurl=(421, 427),
        )
        turn(
            "piston underside",
            [
                (370, 0),
                (370, 21.5),
                (377, 21.5),
                (377, 10.1),
                (375, 8.7),
                (375, 4.2),
                (368, 4.0),
                (368, 0),
            ],
            "recess",
        )
        turn("spring chamber", [(425, 20.2), (417, 22.4), (369, 22.4)], "deep bore")
        # On the Z the spring is beneath the piston. Through the vent one can
        # see the piston bottom on axis and the spring seat at a grazing angle.
        phase = np.linspace(0, 1, 200)
        travel = point(x, 377)[1] - point(x, 425)[1] - 1.5
        height = np.interp(phase, [0, 0.13, 0.87, 1], [0, 1.7, travel - 1.7, travel])
        axis = origin + (point(x, 425)[1] + 0.75 - origin[1]) * Y
        coil = (
            axis
            + height[:, None] * Y
            + 11.6
            * (
                np.cos(14 * np.pi * phase)[:, None] * X
                + np.sin(14 * np.pi * phase)[:, None] * Z
            )
        )
        w.sweep(f"Valve {i} return spring", coil, 0.78, "nickel", 16, capped=True)
        turn(
            "upper cap",
            [
                (154, 8),
                (153.6, 10.8),
                (154.0, 12.0),
                (155.9, 13.2),
                (156.7, 15.2),
                (156.7, 18.3),
                (156.0, 20.0),
                (154.1, 21.8),
                (153.3, 23.2),
                (153.5, 24.6),
                (155, 25.9),
                (157, 27.7),
                (159, 28.2),
                (166, 28.2),
                (168, 27),
                (170, 24.8),
                (172, 24),
            ],
            knurl=(159, 166),
        )
        turn(
            "stem washer",
            [(152.5, 6.2), (152.5, 10.5), (154, 11.3), (155, 6.2)],
            "felt",
        )
        turn("stem", [(108, 6.9), (145, 6.9), (151, 7.2), (156, 7.2)], "nickel")
        turn(
            "finger button",
            [
                (98, 0),
                (98, 15.2),
                (97.2, 17.1),
                (97.3, 18.3),
                (99, 19.5),
                (102.8, 20.5),
                (106, 20.2),
                (109.1, 18.1),
                (109.3, 16.3),
                (107.2, 15.9),
                (107.2, 8.2),
                (112.1, 7.2),
                (112.1, 0),
            ],
        )
        turn(
            "button felt",
            [
                (107.3, 7.9),
                (107.3, 16.1),
                (110.4, 16.1),
                (111.6, 14.8),
                (111.6, 7.7),
                (107.3, 7.9),
            ],
            "felt",
        )
        turn(
            "pearl",
            [(96.9, 0), (97, 11.5), (97.25, 15.7), (97.7, 17.0), (99, 16.3), (99, 0)],
            "pearl",
        )
    for i, v in enumerate((297.5, 316.5), 1):
        for kind, h, r, z in (
            ("upper stay", 210, 5, 0),
            ("air port", v, PIPE, -17),
            ("lower stay", 386, 6.0, 0),
        ):
            a, b = [point(x, 99).copy() for x in VALVES[i - 1 : i + 1]]
            a[1] = b[1] = point(650, h, z)[1]
            a[2] = b[2] = z
            centers = np.linspace(a, b, 85)
            if kind == "air port":
                # The rear photographs show a short cylindrical span between
                # the soldered ends. The bends turn in towards the pistons;
                # their crowns stay inside the rear tangent of the valve bank.
                a[2] = b[2] = 0
                mid = (a + b) / 2 - 9 * Z
                left, right = mid - 6 * X, mid + 6 * X
                centers = np.vstack(
                    (
                        tangent_elbow(a, left, X)[:-1],
                        np.linspace(left, right, 14),
                        tangent_elbow(b, right, -X)[-2::-1],
                    )
                )
            name = f"Valve {i} to {i + 1} {kind}"
            w.sweep(name, centers, r, sides=64)
            fillet = 1.4 if kind == "air port" else 0.8
            joints.append((name, f"Valve {i} casing", f"Valve {i + 1} casing", fillet))
            if kind != "air port":
                mid = (a + b) / 2
                w.turned(
                    name + " bead",
                    mid,
                    X,
                    [
                        (-4.2, r - 0.2),
                        (-4.2, r + 0.5),
                        (-3.5, r + 1.1),
                        (-0.75, r + 1.1),
                        (-0.35, r + 0.35),
                        (0.35, r + 0.35),
                        (0.75, r + 1.1),
                        (3.5, r + 1.1),
                        (4.2, r + 0.5),
                        (4.2, r - 0.2),
                    ],
                )


def bell_branch(w, joints):
    # The valves feed the narrow forward bow. The bore grows on the lower
    # run and around the rear bow before entering the much broader bell tail.
    stations = [
        (905, 295.8, -16, 14.8),
        (1035, 297, -16, 15.1),
        (1081, 302, -16, 15.3),
        (1120, 322, -16, 15.6),
        (1152, 354, -16, 15.8),
        (1169, 395, -16, 16.2),
        (1174, 442, -16, 16.4),
        (1169, 491, -16, 16.8),
        (1150, 540, -16, 17.2),
        (1119, 575, -16, 17.5),
        (1081, 598, -16, 17.8),
        (1034, 608.2, -16, 18.1),
        (950, 610, -16, 18.5),
        (782, 610, -16, 18.7),
        (701, 610, -16, 19.0),
        (658, 610, -15, 21.1),
        (519, 609.8, -11, 21.5),
        (442, 607.7, -6, 22.6),
        (390, 601, 1, 23.5),
        (344, 584, 11, 24.4),
        (305, 558, 23, 25.3),
        (274, 521, 35, 26.1),
        (253, 471, 45, 26.8),
        (246.5, 420, 53, 27.6),
        (253, 371, 60, 28.7),
        (275, 319, 67, 30.1),
        (311, 277.5, 71, 32),
        (355, 248, 73, 33.6),
        (407, 230.5, 74, 34.3),
        (465, 224.7, 74, 35.6),
        (525, 223.6, 74, 36.9),
    ]
    centers = np.array([point(*s[:3]) for s in stations])
    lengths = np.r_[0, np.cumsum(np.linalg.norm(np.diff(centers, axis=0), axis=1))]
    shoulder = point(744, 295, -16)
    outward = unit(centers[0] - shoulder)
    elbow = outer_valve_knuckle(VALVES[2], shoulder, outward)
    straight = np.linspace(shoulder, centers[0], 54)
    # Match the tangent on both ends of this straight length. The sleeve
    # stays coaxial even when viewed along the tube from the bell end.
    sample = np.linspace(0, lengths[-1], 490)
    bow = CubicSpline(
        lengths, centers, bc_type=((1, outward), (1, unit(centers[-1] - centers[-2])))
    )(sample)
    back = np.vstack((elbow[:-1], straight[:-1], bow))
    radius = np.r_[
        np.linspace(PIPE, 14.4, len(elbow))[:-1],
        np.linspace(14.4, 14.8, len(straight))[:-1],
        PchipInterpolator(lengths, [s[3] for s in stations])(sample),
    ]
    # The bead is circular. Its narrow ellipse in the side photograph is
    # perspective, including the near side of the rolled wall.
    rim = point(1317.8, 223.6, BELL)
    axis = unit(rim - back[-1])
    profile = np.array(
        [
            (525, 36.9),
            (650, 41.4),
            (800, 47.5),
            (950, 55.0),
            (1050, 62.2),
            (1130, 73.8),
            (1200, 87.6),
            (1240, 101.5),
            (1272, 120.5),
            (1293, 137.5),
            (1308, 158),
            (1315, 176),
            (1317.8, 188.4),
        ]
    )
    r = np.linspace(profile[0, 1], profile[-1, 1], 150)
    pos = PchipInterpolator(profile[:, 1], profile[:, 0])(r)
    t = (pos - pos[0]) / (pos[-1] - pos[0])
    path = np.vstack((back[:-1], back[-1] + t[:, None] * (rim - back[-1])))
    hollow(
        w,
        "Bell branch and flare",
        "Bell bore",
        path,
        np.r_[radius[:-1], r],
        "bell interior",
        112,
    )
    joints.append(("Bell branch and flare", "Valve 3 casing", None, 1.05))
    w.turned(
        "Rolled bell bead",
        rim,
        axis,
        [
            (1.35 * np.sin(t), 188.4 + 1.35 * np.cos(t))
            for t in np.linspace(np.pi, 3 * np.pi, 33)
        ],
        sides=144,
    )
    # The collar on the large end of the lower bow receives the smaller bow.
    # This is the single bell joint seen behind the third slide in the rear view.
    for name, u, v in [
        ("Lower bow socket", 653, 703),
        ("Lower bow socket bead", 650, 656),
    ]:
        a, b = point(u, 610, -15), point(v, 610, -16)
        w.sleeve(name, a, b, 21.6 if v == 703 else 22.35, lip=0.6)
    a, b = [
        shoulder + outward * ((point(u, 295, -16) - shoulder) @ outward)
        for u in (750, 787)
    ]
    ferrule(w, "Bell tail ferrule", a, b, 15.65, 14.24, lip=0.65)


def slotted_face(part, center, axis, width_axis, half_width, depth):
    rim = part.rings[-2] - part.rings[-2].mean(axis=0)
    disk = []
    for ratio in np.linspace(1.0, 0.0, 19):
        arm = ratio * rim
        recess = np.clip((half_width - abs(arm @ width_axis)) / 0.20, 0, 1) * depth
        disk.append(center + arm - recess[:, None] * axis)
    part.rings = np.vstack((part.rings[:-1], disk))


def mouthpipe(w, joints):
    # The mouthpiece and removable leadpipe lie on one axis. A split clamp
    # is fixed to the receiving tube. Two opposing studs belong to the shank.
    def at(u):
        return point(u, 318.4 - (u - 35) * 0.010, -14)

    origin = at(35)
    axis = unit(at(550) - origin)

    def turn(name, profile, material="brass"):
        w.turned(
            name,
            origin,
            axis,
            [((at(u) - origin) @ axis, r) for u, r in profile],
            material,
            96,
        )

    turn(
        "Mouthpiece cup and throat",
        [
            (35, 27.9),
            (35.5, 30.4),
            (37, 32.0),
            (41, 32.6),
            (54, 32.6),
            (56.7, 32),
            (58, 29.3),
            (58.4, 26.3),
            (60.5, 26.3),
            (62, 27.0),
            (65, 26.3),
            (66, 23.9),
            (72, 23.5),
            (80, 22.6),
            (88, 19.3),
            (92, 15.9),
            (96, 12.5),
            (99, 12.1),
            (101, 11.4),
            (110, 11.4),
            (112, 13.4),
            (116, 14.2),
            (119, 13.2),
            (121, 11.0),
            (130, 10.4),
            (135, 12.4),
            (153, 11.7),
            (172, 10.9),
            (172, 8.0),
            (141, 7.3),
            (115, 5.1),
            (97, 4.8),
            (89, 5.2),
            (79, 8.3),
            (68, 12.6),
            (56, 16.2),
            (44, 18.5),
            (38, 19.8),
            (35.6, 21.7),
            (35, 24.5),
            (35, 27.9),
        ],
        "silver",
    )
    turn(
        "Removable tuning shank",
        [
            (143, 10.7),
            (143, 16.3),
            (144, 17.0),
            (146, 16),
            (155, 17),
            (166, 17.2),
            (179, 15.6),
            (181, 17),
            (184.5, 17),
            (185, 15.5),
            (191, 15.5),
            (193, 16.4),
            (196.4, 16.4),
            (197.5, 13.8),
            (390, 13.8),
            (390, 12.8),
            (160, 9.3),
            (143, 10.7),
        ],
    )
    a, b = at(212), at(546)
    w.sweep("Leadpipe receiver", np.linspace(a, b, 100), 14.7, sides=72)
    # Down the mouthpiece the bore narrows and turns into the first casing.
    shoulder = at(555)
    bend = outer_valve_knuckle(VALVES[0], shoulder, -axis)[::-1]
    inlet = np.vstack((np.linspace(at(539), shoulder, 18)[:-1], bend))
    # The inlet opens through the casing wall and turns inside the piston.
    # Trace the dark backbore continuously into this bend from the deep cup.
    d = unit(inlet[-1] - inlet[-3])
    casing = next(p for p in w.parts if p.name == "Valve 1 casing")
    sections = np.linspace(0, len(bend) - 1, 8).round().astype(int)
    casing.drilling = ElbowOpening(np.vstack((inlet[0], bend[sections])), 13.45)
    end = inlet[-1]
    elbow = arc(
        [
            end,
            end + 4 * d,
            end + 8 * d + 3 * Y,
            end + 11 * d + 9 * Y,
            end + 11 * d + 15 * Y,
        ],
        24,
    )
    bore = np.vstack((np.linspace(at(165), inlet[0], 76)[:-1], inlet, elbow[1:]))
    w.sweep(
        "Leadpipe bore",
        bore,
        np.r_[np.linspace(9.1, 13.0, 75), np.full(len(inlet) + len(elbow) - 1, 13.0)],
        "deep bore",
        72,
    )
    w.parts[-1].rings = w.parts[-1].rings[:, ::-1]
    w.turned(
        "Inlet bore beyond bend",
        elbow[-1],
        unit(elbow[-1] - elbow[-2]),
        [(0, 13.0), (0.2, 0)],
        "deep bore",
    )
    # The collar has a real slit between the two jaws. Its two sawn ends
    # show the wall thickness beside the clamp screw in the rear view.
    opening = unit(-14.8 * Z + 7.8 * Y)
    opening = unit(opening - axis * np.dot(opening, axis))
    theta = np.linspace(0.048, 2 * np.pi - 0.048, 96)
    radial = np.cos(theta)[:, None] * opening + np.sin(theta)[:, None] * np.cross(
        axis, opening
    )
    section = [
        (197, 13.65),
        (197, 16.3),
        (197.7, 17.2),
        (216.1, 17.2),
        (216.8, 16.3),
        (216.8, 13.65),
    ]
    bands = np.array([at(u) + r * radial for u, r in reversed(section)]).transpose(
        1, 0, 2
    )
    caps = [
        np.broadcast_to(end.mean(axis=0), end.shape) for end in (bands[0], bands[-1])
    ]
    w.surface("Split clamp", np.concatenate(([caps[0]], bands, [caps[1]])), "brass")
    for label, start, end, r in [
        ("Receiver bead", 216.8, 219.1, 16.3),
        ("Leadpipe ferrule", 430, 433.4, 15.3),
        ("Inlet socket", 501, 551, 16.0),
    ]:
        ferrule(w, label, at(start), at(end), r, 14.45, lip=0.45)
    w.sweep(
        "Inlet at first casing",
        inlet,
        15.1,
        sides=64,
    )
    joints.append(("Inlet at first casing", None, "Valve 1 casing", 1.05))
    # The shank's two pull studs are opposite each other. The screw is vertical
    # through the two jaws of the collar, with the oval silver thumbpiece on top.
    for sign, label in [(1, "near"), (-1, "far")]:
        d = sign * Z
        w.turned(
            "Shank " + label + " stud",
            at(161) + d * 15.8,
            d,
            [
                (0, 5.8),
                (0.8, 6),
                (2.3, 5.6),
                (2.6, 3.7),
                (3.9, 3.7),
                (4.1, 5.7),
                (5.4, 6.3),
                (6, 5.9),
                (6, 0),
            ],
        )
        slotted_face(w.parts[-1], at(161) + 21.8 * d, d, Y, 0.65, 0.95)
    p = at(207) - 22 * Z + 7.8 * Y
    for label, h, k in [("lower", -6.8, -0.4), ("upper", 0.65, 8.2)]:
        hole = 2.96 if label == "lower" else 3.08
        w.turned(
            "Clamp " + label + " jaw",
            p,
            Y,
            [
                (h, hole),
                (h, 6.3),
                (h + 0.5, 7.4),
                (k - 0.6, 7.4),
                (k, 6.7),
                (k, hole),
                (h, hole),
            ],
        )
    w.turned(
        "Clamp screw",
        p,
        Y,
        [
            (-8.1, 0),
            (-8.1, 3.0),
            (8.15, 3.0),
            (8.16, 5.75),
            (8.4, 5.9),
            (11.4, 6.0),
            (15, 5.4),
            (17.2, 4.0),
            (19.1, 2.4),
            (21.2, 2.7),
            (24.4, 4),
            (24.4, 0),
        ],
        "nickel",
    )
    # Broad across the player's hand, seen obliquely edge-on in the studio.
    along = unit(0.59 * X + 0.81 * Z)
    across = unit(np.cross(Y, along))
    # A thumb plate with two gently domed faces and a rounded edge. The
    # height and angle reproduce the blade seen end-on in the main photo.
    outline = np.linspace(0, 2 * np.pi, 80, endpoint=False)
    center = p + 40.2 * Y - 1.6 * X
    silhouette = (15.4 * np.sign(np.cos(outline)) * abs(np.cos(outline)) ** 0.78)[
        :, None
    ] * along
    silhouette += (16.9 * np.sign(np.sin(outline)) * abs(np.sin(outline)) ** 0.78)[
        :, None
    ] * Y
    rings = [
        center + t * across + rad * silhouette
        for t, rad in [
            (-3.2, 0),
            (-3.2, 0.72),
            (-3.0, 0.90),
            (-2.45, 0.98),
            (-1.65, 1),
            (1.65, 1),
            (2.45, 0.98),
            (3, 0.90),
            (3.2, 0.72),
            (3.2, 0),
        ]
    ]
    w.surface("Oval clamp thumbpiece", np.array(rings)[:, ::-1], "nickel")


def valve_slides(w, joints):
    # The long slides pull vertically. Their legs are parallel in space, with
    # the outer receiver wrapped around the shoulder of its own valve casing.
    slides = {}
    for i, inner_u, outer_u, inner_z, outer_z, heel_v in [
        (1, 581, 533.5, 53, 35, 467),
        (3, 704, 754, 58, 43, 601),
    ]:
        outer = point(outer_u, heel_v, outer_z)
        inner = point(inner_u, heel_v, inner_z)
        inner[1] = outer[1]
        radius = np.linalg.norm(inner - outer) / 2
        t = np.linspace(0, np.pi, 96)
        crown = (
            (outer + inner) / 2
            + np.cos(t)[:, None] * (outer - inner) / 2
            - radius * np.sin(t)[:, None] * Y
        )
        sc = point(inner_u, 461 if i == 1 else 574, inner_z)[1]
        a = outer + (sc - outer[1] + 13) * Y
        b = inner + (sc - inner[1] + 13) * Y
        centers = np.vstack(
            (np.linspace(a, outer, 22)[:-1], crown, np.linspace(inner, b, 22)[1:])
        )
        hollow(w, f"Slide {i} bow", f"Slide {i} bore", centers, PIPE)
        slides[i] = (inner, outer, centers)
        for label, leg, upper_v, port_v in [
            ("outer", outer, 346, 275),
            ("inner", inner, 373, 322),
        ]:
            x = VALVES[i - 1]
            center = point(x, 99)
            port = center.copy()
            port[1] = point(x, port_v, 8)[1]
            # Both elbows turn from a radial port onto the vertical receiver.
            top = leg.copy()
            top[1] = point(outer_u if label == "outer" else inner_u, upper_v, leg[2])[1]
            delta = top - port
            horizontal = delta - Y * delta[1]
            direction = unit(horizontal)
            rad = min(np.linalg.norm(horizontal) - 7, port[1] - top[1], 43)
            start = top + (port[1] - top[1]) * Y - rad * direction
            end = top + (port[1] - rad - top[1]) * Y
            theta = np.linspace(0, np.pi / 2, 50)
            elbow = start + rad * (
                np.sin(theta)[:, None] * direction - (1 - np.cos(theta))[:, None] * Y
            )
            # The rubber buffers sit between the third receiver ends and the
            # shoulders on the removable crook. Each leg ends at its own seat.
            buffer_y = point(outer_u if label == "outer" else inner_u, 589, leg[2])[1]
            socket_y = buffer_y + 1.65 if i == 3 else sc
            socket = leg + (socket_y - leg[1]) * Y
            path = np.vstack(
                (
                    np.linspace(port, start, 12)[:-1],
                    elbow,
                    np.linspace(end, socket, 40)[1:],
                )
            )
            name = f"Slide {i} {label} receiver"
            w.sweep(name, path, PIPE + 1.05, sides=72)
            joints.append((name, f"Valve {i} casing", None, 0.95))
            for seam, y in [("elbow ferrule", top[1]), ("socket lip", socket_y + 1.4)]:
                edge = leg + (y - leg[1]) * Y
                ferrule(
                    w,
                    f"Slide {i} {label} {seam}",
                    edge - 1.6 * Y,
                    edge + 1.8 * Y,
                    PIPE + 1.45,
                    PIPE + 0.75,
                    lip=0.35,
                )
            shoulder_height = (buffer_y - 1.65 if i == 3 else socket_y) - leg[1]
            w.turned(
                f"Slide {i} {label} crook ferrule",
                leg,
                Y,
                [
                    (0, PIPE - 0.1),
                    (0, PIPE + 0.85),
                    (0.6, PIPE + 1.25),
                    (1.8, PIPE + 1.25),
                    (2.1, PIPE + 0.98),
                    (shoulder_height - 0.5, PIPE + 0.98),
                    (shoulder_height, PIPE + 0.65),
                    (shoulder_height, PIPE - 0.1),
                ],
            )
            if i == 3:
                w.turned(
                    "Third slide " + label + " buffer",
                    leg + (buffer_y - leg[1]) * Y,
                    Y,
                    [
                        (1.8 * np.sin(t), PIPE + 0.95 + 1.4 * np.cos(t))
                        for t in np.linspace(np.pi, 3 * np.pi, 23)
                    ],
                    "felt",
                )
        # A small soldered stay links each pair of fixed receivers.
        a, b = inner.copy(), outer.copy()
        a[1] = b[1] = point(550, 421 if i == 1 else 475, outer_z)[1]
        name = f"Slide {i} cross stay"
        stay(
            w,
            joints,
            name,
            a,
            b,
            f"Slide {i} inner receiver",
            f"Slide {i} outer receiver",
            3.9,
        )

    # The short middle slide comes straight out toward the player’s right.
    # Viewed along that pull axis, the rounded bow hides both of its sockets.
    c = point(VALVES[1], 99)
    upper = c.copy()
    upper[1] = point(650, 300, 67)[1]
    d = unit(Z - 0.035 * X)
    across = unit(np.cross(Y, d))
    upper += 45 * d
    lower = upper - 39.5 * Y
    mid = (upper + lower) / 2 + 7.6 * d
    t = np.linspace(0, np.pi, 81)
    bend = mid + 19.75 * (np.cos(t)[:, None] * Y + np.sin(t)[:, None] * d)
    insertion = np.array([-15, -0.05, 0.24, 0.38, 0.82, 5.7, 6.3, 7.1])
    shoulder = PIPE + np.array([0, 0, 0.28, 1.18, 1.35, 1.35, 0.9, 0])
    pts = np.vstack(
        (upper + insertion[:, None] * d, bend, lower + insertion[::-1, None] * d)
    )
    radius = np.r_[shoulder, np.full(len(bend), PIPE), shoulder[::-1]]
    w.sweep("Second slide return", pts, radius, sides=72)
    radial = (w.parts[-1].rings - pts[:, None]) / radius[:, None, None]
    inner = pts[:, None] + (PIPE - 0.75) * radial
    w.surface(
        "Second slide bore",
        np.vstack((w.parts[-1].rings[:1], inner, w.parts[-1].rings[-1:]))[:, ::-1],
        "deep bore",
    )
    for label, leg in [("upper", upper), ("lower", lower)]:
        name = "Second slide " + label + " receiver"
        w.sweep(name, np.linspace(leg - 46 * d, leg, 48), PIPE + 1.1, sides=72)
        joints.append((name, "Valve 2 casing", None, 1))
        ferrule(
            w,
            name + " lip",
            leg - 4.1 * d,
            leg + 0.3 * d,
            PIPE + 1.6,
            PIPE + 0.06,
            lip=0.4,
        )
        # Return the mouth of the female ferrule around the inserted leg.
        # The crook shoulder bears on its end face when the slide is home.
        socket = w.parts[-1]
        socket.rings = np.vstack((socket.rings, socket.rings[-1:] - 15.5 * d))
    anchor = bend[40] + (PIPE - 2) * across
    w.turned(
        "Second slide pull stud",
        anchor,
        across,
        [
            (0, 5),
            (2, 5.1),
            (3, 3.8),
            (6, 3.2),
            (7, 4.7),
            (9, 5.0),
            (10.1, 4.5),
            (10.6, 2.4),
            (10.65, 0),
        ],
    )
    joints.append(("Second slide pull stud", "Second slide return", None, 0.45))
    return slides


def stay(w, joints, name, a, b, host1, host2, r):
    parts = {p.name: p for p in w.parts}
    direction = unit(b - a)
    length = np.linalg.norm(b - a)
    left = receiver_wall(parts[host1], a)
    right = receiver_wall(parts[host2], b)
    start = brentq(lambda s: left(a + s * direction)[0], 0, length)
    end = brentq(lambda s: right(a + s * direction)[0], 0, length)
    # Turn each end from the measured wall intersection. On the short slide
    # stays both shoulders are visible; the long bow stays have a slim spindle.
    shoulder = min(2.4 * r, 0.42 * (end - start))
    stops = shoulder * np.array([0, 0.13, 0.22, 0.28, 0.36, 0.44, 0.75, 0.83, 0.91, 1])
    profile = [2.00, 1.98, 1.82, 1.48, 1.45, 1.54, 1.54, 1.43, 1.05, 1.0]
    stations = np.r_[0, start + stops, end - stops[::-1], length]
    sampling = np.unique(np.r_[np.linspace(0, length, 110), stations])
    pts = a + sampling[:, None] * direction
    radii = r * np.interp(
        sampling, stations, [profile[0], *profile, *profile[::-1], profile[0]]
    )
    w.sweep(name, pts, radii, sides=56)
    joints.append((name, host1, host2, 0.72))
    return a + start * direction, a + end * direction


def trigger(w, joints, slides):
    inner, outer, centers = slides[3]
    # The pivot is fixed on the outer receiver. The other end of the bar
    # is pinned to the link rod. Its lower clevis is on the moving bow.
    axle = Z
    base = outer.copy()
    base[1] = point(761, 517, outer[2] + 20)[1]
    pin = base + (inner[2] + 26.5 - base[2]) * axle
    base[1] = pin[1] = point(761, 517, pin[2])[1]
    root = base - 13 * Y
    mounting_foot(
        w,
        "Trigger pillar shoe",
        np.linspace(base - 50 * Y, base + 50 * Y, 25),
        root + 40 * Z,
        [
            (0.1, 0.1, -0.4, 0),
            (24, 8, -0.25, 0),
            (24, 8, 0.35, 0),
            (22, 7.3, 1.3, 0),
            (0.1, 0.1, 1.6, 0),
        ],
        pointed=True,
        pipe_radius=PIPE + 1.05,
    )
    # A bent sheet carries the axle above the receiver. The free space
    # between its upright and folded ear is occupied by the torsion spring.
    bend = np.linspace(0, np.pi / 2, 32)
    rounded = (
        pin
        - 7 * Y
        + 5.2 * Z
        + 6 * (-np.cos(bend)[:, None] * Y + np.sin(bend)[:, None] * Z)
    )
    spine = np.vstack(
        (
            np.linspace(root, rounded[0], 38)[:-1],
            rounded,
            np.linspace(rounded[-1], pin + 6.5 * Y + 11.2 * Z, 26)[1:],
        )
    )
    tangent = unit(np.gradient(spine, axis=0))
    narrow = np.cross(tangent, X)
    theta = np.linspace(0, 2 * np.pi, 48, endpoint=False)
    wide = np.sign(np.cos(theta)) * abs(np.cos(theta)) ** 0.38
    slim = np.sign(np.sin(theta)) * abs(np.sin(theta)) ** 0.38
    width = np.interp(
        spine[:, 1] - pin[1], [-13, 0, 4, 5.8, 6.5], [6.8, 6.8, 5.4, 3.4, 1.0]
    )
    strip = (
        spine[:, None]
        + width[:, None, None] * wide[None, :, None] * X
        + 1.65 * slim[None, :, None] * narrow[:, None]
    )
    w.surface(
        "Trigger pillar",
        np.vstack((strip, [np.broadcast_to(spine[-1], strip[-1].shape)])),
        "brass",
    )
    joints.append(("Trigger pillar", "Slide 3 outer receiver", None, 0.8))
    w.parts[-1].drilling = Drilling(pin + 11.2 * Z, Z, 3.4, 3)
    w.turned(
        "Trigger pivot bearing",
        pin,
        Z,
        [
            (-3.8, 3.4),
            (-3.8, 5),
            (2.65, 5),
            (2.65, 3.75),
            (9.55, 3.75),
            (9.55, 3.4),
            (-3.8, 3.4),
        ],
        "nickel",
    )

    def station(u, v, z=pin[2]):
        return point(u, v, z)

    link = station(702, 499)
    rod_top = link + 5.8 * Z
    lever = arc(
        [
            link,
            station(718, 501),
            pin,
            station(778, 515),
            station(789, 507),
            station(795, 488),
            station(802, 460, pin[2] + 4),
            station(814, 430, pin[2] + 10),
            station(831, 403, pin[2] + 16),
            station(841, 390, pin[2] + 18),
        ],
        108,
    )
    # The lever is a flat strip broadside to the player. Its upper end
    # twists outward into the spoon where the hand bears on it.
    t = np.linspace(0, 1, len(lever))
    tangent = unit(np.gradient(lever, axis=0))
    broad = unit(np.cross(Z, tangent))
    twist = np.interp(t, [0, 0.55, 0.80, 1], [0, 0, 0.70, 0.94])
    broad = unit(
        broad * np.cos(twist)[:, None]
        + unit(np.cross(tangent, broad)) * np.sin(twist)[:, None]
    )
    thin = np.cross(tangent, broad)
    width = np.interp(
        t,
        [0, 0.23, 0.36, 0.48, 0.60, 0.82, 0.96, 1],
        [5, 5.9, 6.9, 7.3, 8.4, 10.6, 8.4, 3.8],
    )
    theta = np.linspace(0, 2 * np.pi, 64, endpoint=False)
    edge = np.sign(np.cos(theta)) * abs(np.cos(theta)) ** 0.51
    face = np.sign(np.sin(theta)) * abs(np.sin(theta)) ** 0.51
    rings = (
        lever[:, None, :]
        + width[:, None, None] * edge[None, :, None] * broad[:, None, :]
        + 2.5 * face[None, :, None] * thin[:, None, :]
    )
    w.surface(
        "Third-slide trigger lever",
        np.concatenate(([lever[0] + 0 * rings[0]], rings, [lever[-1] + 0 * rings[-1]])),
        "nickel",
    )
    w.parts[-1].drilling = Drilling(pin, Z, 3.55, 4.0)
    paddle = w.parts[-1]
    lo = station(730, 640, inner[2] + 29)
    d = unit(lo - rod_top)
    w.sweep("Trigger pushrod", np.linspace(rod_top, lo, 48), 2.15, "nickel", 48)
    for name, p, axis, length in [
        ("Upper link socket", rod_top, d, 18),
        ("Lower adjusting socket", lo, -d, 30),
    ]:
        w.turned(
            name,
            p,
            axis,
            [
                (0, 0),
                (0, 4.3),
                (2, 4.8),
                (6, 4.8),
                (7.5, 4.2),
                (length - 2, 4.1),
                (length, 3.5),
                (length, 1.8),
            ],
            "nickel",
        )
    # Fit the bottom boss to the face of the crook, on the pushrod's axis.
    near = centers[np.linalg.norm((centers - lo)[:, :2], axis=1).argmin()]
    mid = lo.copy()
    mid[2] = near[2] - 2
    w.sweep("Trigger bow lug", np.linspace(mid, lo, 44), 5.4, sides=56)
    joints.append(("Trigger bow lug", "Slide 3 bow", None, 0.55))
    for name, p in [
        ("Trigger pivot screw", pin + 9.0 * Z),
        ("Pushrod upper pin", rod_top),
        ("Pushrod lower pin", lo),
    ]:
        w.turned(
            name,
            p,
            axle,
            [
                (-13.0 if name == "Trigger pivot screw" else -4.3, 0),
                (-13.0 if name == "Trigger pivot screw" else -4.3, 3.35),
                (3.8, 3.4),
                (4, 5.3),
                (5.5, 5.5),
                (6.6, 4.6),
                (6.8, 0),
            ],
            "nickel",
            64,
        )
        slotted_face(w.parts[-1], p + 6.6 * axle, axle, unit(Y + 0.20 * X), 0.78, 1.12)
    # The long leg emerges tangentially across the face of the operating
    # arm. Its mate loops round the fixed bracket below the axle.
    theta = np.linspace(-0.60 * np.pi, 8.5 * np.pi, 190)
    coil = (
        pin
        + 4.85 * (np.cos(theta)[:, None] * X + np.sin(theta)[:, None] * Y)
        + np.linspace(8.82, 3.32, len(theta))[:, None] * Z
    )
    tail = arc(
        [
            pin - 7.25 * X - 13 * Y + 0.8 * Z,
            pin - 7.8 * X - 14.8 * Y + 0.8 * Z,
            pin - 9.5 * X - 16.3 * Y + 1.5 * Z,
            pin - 11.1 * X - 14.0 * Y + 3.5 * Z,
            coil[0] - 3.5 * X + 0.8 * Y,
            coil[0],
        ],
        32,
    )
    arm = lever[np.argmin(abs(lever[:, 0] - (pin[0] - 27)))]
    triangles = paddle.rings.reshape(-1, 3)[paddle.triangles()]
    above = arm - 3.5 * Y + 8 * Z
    candidates = closest_point(triangles, np.broadcast_to(above, (len(triangles), 3)))
    bearing = candidates[np.argmin(np.linalg.norm(candidates - above, axis=1))]
    bearing += 0.48 * unit(above - bearing)
    wire = np.vstack(
        (
            tail[:-1],
            coil,
            arc([coil[-1], coil[-1] - 2 * X, coil[-1] - 7 * X - 0.3 * Y, bearing], 38)[
                1:
            ],
        )
    )
    w.sweep("Trigger return spring", wire, 0.54, "nickel", 20, capped=True)


def supports(w, joints):
    # Rear views show a stay at the leadpipe crossing, and the long slim
    # post between the outgoing branch and bell. Both have broad solder feet.
    def axis_on(host, guess):
        pts = host.rings.mean(axis=1)
        return pts[np.linalg.norm(pts - guess, axis=1).argmin()]

    bell = next(p for p in w.parts if p.name == "Bell branch and flare")
    # Seen from the mouthpiece end, a short saddle joins the bell tail to
    # the first casing, above the inlet elbow. It is hidden in the side view.
    casing = point(VALVES[0], 99)
    opposite = axis_on(
        bell, np.array([casing[0], point(VALVES[0], 224, BELL)[1], BELL])
    )
    casing[1] = opposite[1]
    stay(
        w,
        joints,
        "First casing to bell saddle",
        casing,
        opposite,
        "Valve 1 casing",
        bell.name,
        4.2,
    )
    run = point(974, 296.5, -16)
    flare = axis_on(bell, point(974, 224, BELL))
    run_foot, flare_foot = stay(
        w, joints, "Bell to front bow stay", run, flare, bell.name, bell.name, 4.0
    )
    # From behind the receiver the rear stay slopes down toward the bow.
    # The crossing in the studio silhouette sits above its actual bow foot.
    rear = axis_on(bell, point(260, 350, 63))
    a = point(272, 316, -14)
    _, rear_foot = stay(
        w,
        joints,
        "Tuning pipe to rear bow stay",
        a,
        rear,
        "Leadpipe receiver",
        bell.name,
        4.6,
    )
    # The oblique underside photos show the slender diagonal behind the
    # trigger running from the fixed outer receiver down to the lower bow.
    outer = next(p for p in w.parts if p.name == "Slide 3 outer receiver")
    third = outer.rings[-1].mean(axis=0)
    upper = third + (point(758, 491, third[2])[1] - third[1]) * Y
    lower = axis_on(bell, point(751, 610, -16))
    upper_foot, lower_foot = stay(
        w,
        joints,
        "Third receiver to lower bow stay",
        upper,
        lower + 11 * Z - 4 * Y,
        outer.name,
        bell.name,
        3.2,
    )
    mounting_foot(
        w,
        "Third receiver brace plate",
        np.linspace(upper - 100 * Y, upper + 100 * Y, 25),
        upper_foot + 5.5 * Y,
        [
            (0.1, 0.1, -0.24, 0),
            (26, 7, -0.24, 0),
            (26, 7, 0.55, 0),
            (23, 6, 1.18, 0),
            (0.1, 0.1, 1.38, 0),
        ],
        pointed=True,
        pipe_radius=PIPE + 1.05,
    )
    for label, guess, landing, half, width in [
        ("Front bow brace plate", run, run_foot, 29, 12.6),
        ("Bell brace plate", flare, flare_foot, 23, 9),
        ("Lower bow brace plate", lower, lower_foot, 28, 8),
        ("Rear bow brace plate", rear, rear_foot, 22.0, 9.0),
    ]:
        path = bell.rings.mean(axis=1)
        j = np.linalg.norm(path - guess, axis=1).argmin()
        radius = np.linalg.norm(bell.rings[j, 0] - path[j])
        mounting_foot(
            w,
            label,
            path,
            landing,
            [
                (0.1, 0.1, -0.35, 0),
                (half, width, -0.3, 0),
                (half, width, 0.48, 0),
                (0.94 * half, 0.92 * width, 1.15, 0.06),
                (0.1, 0.1, 1.4, 0.15),
            ],
            pipe_radius=radius,
        )
    # Oval plate visible on the bell beneath the silver little-finger hook.
    path = bell.rings.mean(axis=1)
    j = np.linalg.norm(path - point(815, 224, BELL), axis=1).argmin()
    radius = np.linalg.norm(bell.rings[j, 0] - path[j])
    normal = unit(Y + 0.12 * Z)
    surface, _ = mounting_foot(
        w,
        "Finger hook shoe",
        path,
        path[j] + normal * (radius + 5),
        [
            (0.15, 0.15, -0.5, 0),
            (38, 8, -0.4, 0),
            (39, 8.5, 0.4, 0),
            (37, 8.1, 1.8, 0.1),
            (30, 6.5, 2.8, 0.15),
            (0.15, 0.15, 3.1, 0.2),
        ],
        pointed=True,
        pipe_radius=radius,
    )
    z = surface[2]
    pts = arc(
        [
            point(u, v, z + dz)
            for u, v, dz in [
                (847, 168, 0),
                (822, 165, 0),
                (792, 161, 0),
                (780, 156, 0),
                (772, 146, 0),
                (771, 134, 0.8),
                (775, 121, 1),
                (785, 113, 2),
                (798, 110.5, 3),
                (811, 110, 4),
                (821, 107, 5),
            ]
        ],
        75,
    )
    pts += (surface + Y * 4 - pts[np.argmin(abs(pts[:, 0] - surface[0]))]) * np.array(
        [0, 1, 0]
    )
    width = np.interp(
        np.linspace(0, 1, len(pts)),
        [0, 0.22, 0.46, 0.74, 0.92, 1],
        [6.5, 7.2, 3.7, 4, 5.1, 4.6],
    )
    w.sweep(
        "Little finger hook", pts, width, "nickel", 56, across=Z, flat=0.7, capped=True
    )
    w.parts[-2].material = "nickel"


def folded_spring_foot(foot, root, along, out, side, coil, under, size):
    # Each free end doubles back onto the hinge shoe. From the side these
    # bends make the small rectangular outline between the bow and the blade.
    triangles = foot.rings.reshape(-1, 3)[foot.triangles()]
    above = root + size * (9 * along + 6 * side + 10 * out)
    points = closest_point(triangles, np.broadcast_to(above, (len(triangles), 3)))
    bearing = points[np.argmin(np.linalg.norm(points - above, axis=1))]
    # The rounded cut tip is shorter along the wire than its full radius.
    bearing += 0.582 * size * unit(above - bearing)
    return [
        bearing,
        bearing + size * (3 * along + 0.4 * out),
        bearing + size * (8.5 * along + 0.8 * out),
        bearing + size * (10.4 * along + 1.6 * out),
        bearing + size * (10.6 * along + 4.8 * out),
        bearing + size * (9 * along + 5.9 * out),
        bearing + size * (1.8 * along + 6.1 * out),
        coil + 3.8 * size * under,
        coil,
    ]


def drains(w, slides):
    parts = {p.name: p for p in w.parts}
    for name, wall, bore, z, seat, pivot, before, after, radius, size in [
        (
            "Main",
            "Bell branch and flare",
            "Bell bore",
            -16,
            (1105, 620),
            (1154, 600),
            [(1120, 622), (1136, 614)],
            [(1173, 581), (1189, 561), (1200, 544)],
            17.7,
            1.10,
        ),
        (
            "First",
            "Slide 1 bow",
            "Slide 1 bore",
            slides[1][0][2],
            (594, 505),
            (557, 531),
            [(591, 516), (579, 527)],
            [(538, 534), (519, 528), (497, 518)],
            PIPE,
            1.05,
        ),
        (
            "Third",
            "Slide 3 bow",
            "Slide 3 bore",
            slides[3][0][2],
            (708, 649),
            (677, 636),
            [(699, 654), (688, 649)],
            [(664, 621), (660, 602), (661, 577)],
            PIPE,
            1.05,
        ),
    ]:
        # The two slide bows lie in an oblique plane: keep all of the drain
        # on that plane as it follows the U, including the hinge and spring.
        def at(uv):
            if name == "Main":
                return point(*uv, z)
            inner, outer, _ = slides[1 if name == "First" else 3]
            sample = point(*uv, z)
            t = np.clip((sample[0] - inner[0]) / (outer[0] - inner[0]), -1.4, 2.4)
            return point(*uv, inner[2] + t * (outer[2] - inner[2]))

        mounted_water_key(
            w,
            name,
            parts[wall],
            parts[bore],
            at(seat),
            at(pivot),
            list(map(at, before)),
            list(map(at, after)),
            size,
            radius,
            11,
            tip_width=2.3,
            spring_foot=folded_spring_foot,
        )
        key = {p.name: p for p in w.parts if p.name.startswith(name + " ")}
        key[name + " drain cork"].material = "black pad"
        # The stamped blade is wider on the outside of its bend. Preserve
        # the inside face where the spring bears against it as the pad lifts.
        lever = key[name + " water lever"]
        centers = lever.rings.mean(axis=1)
        pin, pin_axis, _ = lever.hinge
        tangent = unit(np.gradient(centers, axis=0))
        side = unit(np.cross(pin_axis, tangent))
        pivot_center, _ = mounting_point(parts[wall].rings.mean(axis=1), pin)
        sign = np.sign(
            side[np.linalg.norm(centers - pin, axis=1).argmin()] @ (pin - pivot_center)
        )
        side *= sign
        arm = lever.rings - centers[:, None, :]
        toward = np.maximum(np.einsum("ijk,ik->ij", arm, side), 0)
        lever.rings += 0.80 * toward[:, :, None] * side[:, None, :]


def subdivide_shoe(rings):
    rows = []
    for a, b in zip(rings, rings[1:]):
        segments = max(1, int(np.ceil(np.linalg.norm(b - a, axis=1).max() / 2.4)))
        rows.extend(a + t * (b - a) for t in np.arange(segments) / segments)
    return np.array([*rows, rings[-1]])


def seat_on_tube(rings, tube):
    axis = tube.rings.mean(axis=1)
    radii = np.linalg.norm(tube.rings[:, 0] - axis, axis=1)
    points = rings.reshape(-1, 3)
    nearest = np.linalg.norm(axis - points.mean(axis=0), axis=1).argmin()
    low, high = max(0, nearest - 70), min(len(axis), nearest + 71)
    path = axis[low:high]
    spans = np.diff(path, axis=0)
    ts = np.clip(
        np.einsum("ijk,jk->ij", points[:, None] - path[:-1], spans)
        / np.sum(spans**2, axis=1).clip(1e-12),
        0,
        1,
    )
    offsets = points[:, None] - (path[:-1] + ts[:, :, None] * spans)
    dist = np.linalg.norm(offsets, axis=2)
    row = np.arange(len(points))
    idx = dist.argmin(axis=1)
    radius = radii[low + idx] + ts[row, idx] * (radii[low + idx + 1] - radii[low + idx])
    # A shallow overlap keeps the solder inside the 0.75-unit sheet.
    move = np.maximum(0, radius - 0.30 - dist[row, idx])
    rings[:] = (points + move[:, None] * unit(offsets[row, idx])).reshape(rings.shape)


def instrument():
    w = Workshop()
    joints = []
    valve_block(w, joints)
    bell_branch(w, joints)
    mouthpipe(w, joints)
    slides = valve_slides(w, joints)
    trigger(w, joints, slides)
    supports(w, joints)
    drains(w, slides)
    parts = {p.name: p for p in w.parts}
    bell_wall = parts["Bell branch and flare"]
    for name, start, end, r in joints:
        try:
            fit_joint(parts, name, start, end, r)
        except ValueError as exc:
            raise ValueError(f"{name}: {exc}") from exc
    lug = parts["Trigger bow lug"]
    centerline = slides[3][2]
    for ring in lug.rings[:2]:
        for j, q in enumerate(ring):
            c, _ = mounting_point(centerline, q)
            ring[j] = c + unit(q - c) * (PIPE - 0.34)
    # Fit the hidden face of each shoe to the curved sheet as carefully as
    # its visible edge. Long triangles across a saddle would chord the bore.
    for name in [
        "Little finger hook",
        "Finger hook shoe",
        "Bell brace plate",
        "Front bow brace plate",
        "Lower bow brace plate",
        "Rear bow brace plate",
        "Bell tail ferrule",
        "Lower bow socket",
        "Lower bow socket bead",
    ]:
        fitting = parts[name]
        if name.endswith(("shoe", "plate")):
            fitting.rings = subdivide_shoe(fitting.rings)
        seat_on_tube(fitting.rings, bell_wall)
    for key, wall in [
        ("Main", bell_wall),
        ("First", parts["Slide 1 bow"]),
        ("Third", parts["Slide 3 bow"]),
    ]:
        shoe = parts[key + " curved hinge mounting foot"]
        shoe.rings = subdivide_shoe(shoe.rings)
        seat_on_tube(shoe.rings, wall)
    for name, at_start in [
        ("First casing to bell saddle", False),
        ("Bell to front bow stay", True),
        ("Bell to front bow stay", False),
        ("Tuning pipe to rear bow stay", False),
        ("Third receiver to lower bow stay", False),
    ]:
        rings = parts[name].rings
        seat_on_tube(rings[:14] if at_start else rings[-14:], bell_wall)
    return parts
