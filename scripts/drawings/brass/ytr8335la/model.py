"""First-generation Yamaha YTR-8335LA. Reference links are in the review catalogue."""

import numpy as np
from scipy.interpolate import CubicHermiteSpline, PchipInterpolator
from scipy.spatial.transform import Rotation
from trimesh.triangles import closest_point
from geometry import Drilling, Workshop, X, Y, Z, arc, point as P, unit

LEAD = 40.0
BELL = -48.0
BORE = 11.65 / 0.4 / 2
PIPE = BORE + 1.05


def path(points, count=48):
    return arc([P(*p) for p in points], count)


def bow(w, name, start, upper, crown, lower, end, r):
    # A true half-circle in the plane of the legs. Its width in the photograph
    # can be much smaller when the plane turns towards the lens (second slide).
    a, b = np.array(upper), np.array(lower)
    center, rise = (a + b) / 2, (a - b) / 2
    side = np.array(crown) - center
    theta = np.linspace(0, np.pi, 65)
    bend = center + np.cos(theta)[:, None] * rise + np.sin(theta)[:, None] * side
    w.sweep(name, np.vstack((start, bend, end)), r)


def bell(w):
    # The outgoing bell tail leaves the first casing behind its two slide
    # ports, then changes planes gradually around the long return bow.
    points = [
        (533, 347, -13),
        (510, 347.5, -21),
        (479, 348.6, -40),
        (435, 349.6, BELL),
        (286, 349.7, BELL),
        (252, 345.4, BELL),
        (221.9, 325.7, BELL),
        (202, 296.7, BELL),
        (195, 259.2, BELL),
        (202, 224.1, BELL),
        (221.6, 194.7, BELL),
        (251, 175.3, BELL),
        (286.7, 168.5, BELL),
    ]
    back = path(points, 100)
    # The outer socket belongs to the casing knuckle. Its only exposed
    # shoulder falls on the straight tail, before the bend into the casing.
    x_seam = P(464, 349, BELL)[0]
    where = next(i for i in range(len(back) - 1) if back[i, 0] >= x_seam > back[i + 1, 0])
    segment = back[where + 1] - back[where]
    seam = back[where] + segment * ((x_seam - back[where, 0]) / segment[0])
    back = np.insert(back, where + 1, [seam + X * 0.55, seam, seam - X * 0.65], axis=0)
    origin = back[-1]
    axis = unit(P(1362.9, 156.8, BELL) - origin)
    length = np.linalg.norm(P(1362.9, 156.8, BELL) - origin)
    # Survey the flare by *radius*, not by axial distance. In the last few
    # millimetres the sheet turns nearly radial to meet its French bead.
    stations = [
        (18.0, 0),
        (20.4, 192),
        (24.3, 410),
        (29.2, 616),
        (37.7, 820),
        (46.8, 908),
        (59.3, 973),
        (75, 1013),
        (94, 1043),
        (113, 1059),
        (134, 1071),
        (149, 1076.5),
        (157.45, 1078.4),
    ]
    radius = np.linspace(18, 157.45, 96)
    z = PchipInterpolator(*np.array(stations).T)(radius) * length / stations[-1][1]
    # One continuous wall and one continuous normal field across the return.
    centers = np.vstack((back[:-1], origin + z[:, None] * axis))
    outer = np.r_[np.linspace(PIPE, 18, len(back))[:-1], radius]
    outside = outer.copy()
    outside[: where + 2] += 1.45
    outside[where + 2] += 0.7
    w.sweep("Bell tail, return bow and flare", centers, outside, sides=112, across=Z)
    # The interior is an inward-facing surface with the real narrowing throat.
    # Follow the same return as the outside. A straight look down the
    # bell meets the inside of the bend, including past the brace landings.
    inner_centers = centers[::-1].copy()
    w.sweep(
        "Bell bore through return",
        inner_centers,
        outer[::-1] - 1.05,
        material="bell interior",
        sides=112,
        across=Z,
    )
    w.parts[-1].rings = w.parts[-1].rings[:, ::-1]
    bead = [
        (length + 2.35 * np.sin(a), 157.2 + 1.55 * np.cos(a))
        for a in np.linspace(np.pi, 3 * np.pi, 27)
    ]
    w.turned("Rolled bell bead", origin, axis, bead, sides=112)
    w.sweep(
        "First slide to bell tail stay",
        path([(412, 365, 7), (412, 361, -9), (412, 354, -28), (412, 350, BELL)], 20),
        4.4,
    )


def mouthpipe(w):
    # Same centreline from the rim of the mouthpiece to the tuning crook.
    at = lambda u: P(u, 208.3, LEAD)
    w.sweep("Tapered leadpipe", [at(161), at(272), at(761), at(1000)], [12.4, 13.3, 14.4, 15.2])
    # The mouthpiece backbore opens into the leadpipe; the opposite wall
    # of the tuning bow intercepts the view from the mouthpiece end.
    w.sweep(
        "Leadpipe bore",
        [at(1005), at(761), at(272), at(158)],
        [14, 13.2, 12.1, 11.8],
        "deep bore",
    )
    w.parts[-1].rings = w.parts[-1].rings[:, ::-1]
    w.sleeve("Mouthpiece receiver", at(158), at(272.2), 16.9)
    w.sleeve("Receiver lip", at(158), at(164), 17.35)
    w.sleeve("Leadpipe joint", at(760), at(762.2), 15.25, lip=0.45)
    # Go along the outside, then back down the backbore and round the cup.
    outside = [
        (0, 28.7),
        (0.7, 31.2),
        (2.3, 33),
        (5.5, 33.6),
        (18.6, 33.4),
        (21.5, 32.8),
        (23.1, 29.3),
        (25.1, 27.3),
        (27, 27.4),
        (27.8, 28.1),
        (30, 28.0),
        (31.4, 26.0),
        (40, 25.4),
        (48, 24.4),
        (53, 22.7),
        (57, 19.5),
        (60, 14.7),
        (63, 12.9),
        (66, 12.3),
        (72, 12.6),
        (74.3, 14.6),
        (77, 15.0),
        (79.5, 14.1),
        (81.5, 12.5),
        (88, 12.4),
        (91, 13.1),
        (93.5, 12.6),
        (151, 12.3),
        (164, 11.8),
    ]
    inside = [
        (164, 10.6),
        (100, 7.3),
        (59, 4.6),
        (41, 4.55),
        (34, 4.7),
        (26, 7.6),
        (19, 13.5),
        (12, 17.4),
        (5, 20.1),
        (1.2, 21.5),
        (-0.4, 23.4),
        (-0.8, 25.8),
        (0, 28.7),
    ]
    w.turned("Silver mouthpiece, cup and backbore", at(5.5), X, [*outside, *inside], "silver", 100)
    a, b = P(1015, 208.3, LEAD), P(1015, 352.3, LEAD)
    bow(w, "Main tuning slide", at(986), a, P(1086.6, 280.3, LEAD), b, P(679, 352.3, LEAD), PIPE)
    bow(
        w,
        "Main tuning slide bore",
        P(679, 352.3, LEAD),
        b,
        P(1086.6, 280.3, LEAD),
        a,
        at(986),
        BORE,
    )
    # Reverse the section winding to expose the inside of the tube.
    w.parts[-1].rings = w.parts[-1].rings[:, ::-1]
    w.parts[-1].material = "deep bore"
    for y, start, stop in [(208.3, 987, 1032), (352.3, 982, 1021)]:
        w.sleeve("Main slide ferrule " + str(y), P(start, y, LEAD), P(stop, y, LEAD), 17)
        w.sleeve("Main slide rim " + str(y), P(start - 1, y, LEAD), P(start + 3.5, y, LEAD), 18.1)
    w.sweep(
        "Main inlet elbow into third valve",
        path(
            [
                (683, 352.3, LEAD),
                (674, 352.3, LEAD),
                (665, 351.8, 38),
                (657, 350.3, 32),
                (652, 348.2, 23),
                (652, 345, 9),
            ]
        ),
        PIPE,
    )
    w.sleeve("Inlet socket", P(679, 352.3, LEAD), P(685, 352.3, LEAD), 16.0)


def pistons(w):
    for i, x in enumerate([533, 593, 653], 1):
        prefix = f"Valve {i} "
        at = lambda v: P(x, v, 0)

        def turn(name, profile, material="brass", sides=72):
            grips = {
                "upper cap": (156.8, 164.5, 110),
                "bottom cap and vent": (428.5, 433.8, 104),
                "finger button": (107.5, 109.6, 92),
            }
            grip = grips.get(name)
            sides = grip[2] * 4 if grip else sides
            w.turned(
                prefix + name,
                at(200),
                -Y,
                [(at(200)[1] - at(h)[1], r) for h, r in profile],
                material,
                sides,
            )
            if grip:
                lo, hi, cuts = grip
                theta = np.linspace(0, 2 * np.pi, sides, endpoint=False)
                for (h, r), ring in zip(profile, w.parts[-1].rings):
                    if lo <= h <= hi:
                        ring -= (
                            unit(ring - ring.mean(axis=0))
                            * (0.22 * (1 - np.cos(theta * cuts)))[:, None]
                        )

        turn(
            "casing",
            [
                (164, 21.3),
                (166, 24.3),
                (177, 24.8),
                (180, 23.7),
                (183, 24.6),
                (191, 24.8),
                (208, 24.1),
                (242, 23.6),
                (249, 23.9),
                (251, 25),
                (253.3, 25.1),
                (255.1, 24.1),
                (257, 24),
                (424, 24),
                (427, 24.8),
                (430, 24.8),
            ],
        )
        turn(
            "bottom cap and vent",
            [
                (425, 23.2),
                (425, 24.6),
                (426.3, 26),
                (428.5, 26.4),
                (433.8, 26.2),
                (436, 24.5),
                (437.1, 20),
                (437.3, 6.1),
                (436.6, 4),
                (432, 3.8),
                (430, 2.7),
            ],
        )
        # Behind each real vent is the enclosed lower piston chamber.
        turn(
            "lower casing interior",
            [(430, 2.7), (429.5, 2.7), (429.5, 19.8), (428.7, 21), (427, 21.2), (362, 21.2)],
            "recess",
            sides=416,  # share the last ring of the vent exactly
        )
        turn(
            "piston underside", [(416, 0), (416, 21), (422.5, 21), (423.5, 19), (424, 0)], "recess"
        )
        turn(
            "upper cap",
            [
                (151.5, 8.5),
                (151.5, 20.8),
                (152.1, 23.6),
                (153.5, 25.3),
                (155.6, 26.4),
                (156.8, 26.8),
                (164.5, 26.8),
                (166, 26.4),
                (167.1, 25.4),
                (168.7, 24),
                (170, 23.7),
                (171, 23.1),
                (172, 22.7),
            ],
        )
        turn("felt washer", [(150.1, 9), (150.2, 20.3), (151.4, 20.7), (151.6, 7.8)], "felt")
        turn("stem", [(110, 7), (146.5, 7.4), (149.5, 7.7), (152.5, 9.3)], "nickel")
        turn(
            "finger button",
            [
                (103.7, 0),
                (103.7, 17.1),
                (102, 17.8),
                (101.9, 19.1),
                (103, 20.5),
                (104.5, 21.2),
                (107.5, 21.5),
                (109.6, 21.2),
                (112.3, 18.6),
                (112.9, 9.2),
                (112.5, 6.8),
                (112.5, 0),
            ],
        )
        turn(
            "pearl inlay",
            [
                (100.4, 0),
                (100.5, 13),
                (101, 17.5),
                (101.5, 18.2),
                (103.2, 18),
                (103.8, 17),
                (103.8, 0),
            ],
            "pearl",
        )
    # The centre knuckles carry the air. The two smaller upper and lower
    # balusters are solid casing stays. The two knuckles are at different heights.
    for i, (x, middle) in enumerate([(533, 331), (593, 350)]):
        for label, h, r in [
            ("upper stay", 286.5, 6.3),
            ("port", middle, PIPE),
            ("lower stay", 394.3, 6.7),
        ]:
            z = -4 if label == "port" else 0
            start, end = P(x + 18, h, z), P(x + 42, h, z)
            length = np.linalg.norm(end - start)
            section = [
                (0, r + 2.3),
                (3, r + 2.1),
                (6.1, r + 0.5),
                (9, r),
                (length - 8, r),
                (length - 4, r + 0.5),
                (length - 1, r + 2),
                (length, r + 2.3),
            ]
            w.turned(f"{i + 1} to {i + 2} {label}", start, end - start, section)


def valve_slides(w):
    # The long slides are in the valve block's plane. Their casing knuckles
    # curve onto the near flank at the first piston and the far flank at the third.
    for branch in [1, 3]:
        first = branch == 1
        z = 9 if first else -8
        top, low = (321.5, 371) if first else (305, 351)
        root, shoulder, outer = (506, 369, 345) if first else (678, 959.3, 983)
        a, b = P(shoulder, top, z), P(shoulder, low, z)
        bow(
            w,
            f"Slide {branch} crook and legs",
            P(root, top, z),
            a,
            P(outer, (top + low) / 2, z),
            b,
            P(root, low, z),
            PIPE,
        )
        for label, y in [("upper", top), ("lower", low)]:
            w.sleeve(f"Slide {branch} {label} sleeve", P(root, y, z), P(shoulder, y, z), 16.8)
            if first:
                w.sleeve(f"First {label} ferrule", P(497, y, z), P(505, y, z), 17.2)
                knuckle = [
                    (501, y, z),
                    (506, y, 10),
                    (512, y - 0.3, 12),
                    (518, y - 0.9, 13),
                    (524, y - 2.2, 10),
                    (530, y - 4.3, 1),
                    (532, y - 6, -7),
                ]
            else:
                w.sleeve(f"Third {label} ferrule", P(678, y, z), P(683, y, z), 17.0)
                knuckle = [(681, y, z), (673, y, -10), (666, y - 1, -12), (655, y - 2, -14)]
            w.sweep(f"Slide {branch} {label} casing joint", path(knuckle, 22), PIPE)
    # This slide projects diagonally out from the player's right of valve 2.
    # Both legs enter the same casing. The pull knob sits across the lower bend.
    a, b = P(562, 336, 72), P(568, 376, 72)
    mid = (a + b) / 2
    axis = unit(P(593, 333, 0) - mid)
    rise = (a - b) / 2
    rise -= axis * np.dot(rise, axis)
    a, b = mid + rise, mid - rise
    root_a, root_b = a + axis * 78, b + axis * 78
    bow(w, "Second valve slide", root_a, a, mid - axis * np.linalg.norm(rise), b, root_b, PIPE)
    casing = next(s for s in w.parts if s.name == "Valve 2 casing").rings
    centers = casing.mean(axis=1)[::-1]
    heights = centers[:, 1]
    casing_radii = np.linalg.norm(casing[::-1, 0] - centers, axis=1)

    def casing_seam(lip, radius):
        # The soldered end of each inclined receiver is fish-mouthed to
        # the vertical round casing. Every point around the rim lands on it.
        side = unit(np.cross(axis, Y))
        up = np.cross(axis, side)
        phi = np.linspace(0, 2 * np.pi, 72, endpoint=False)
        ring = lip + radius * (np.cos(phi)[:, None] * side + np.sin(phi)[:, None] * up)
        # Closest approach to the casing is inside for the entire circumference.
        target = centers[len(centers) // 2, [0, 2]]
        hi = (target - ring[:, [0, 2]]) @ axis[[0, 2]] / np.sum(axis[[0, 2]] ** 2)
        lo = np.zeros(len(phi))
        for _ in range(23):
            mid = (lo + hi) / 2
            q = ring + mid[:, None] * axis
            x, z = [np.interp(q[:, 1], heights, centers[:, j]) for j in (0, 2)]
            outside = np.hypot(q[:, 0] - x, q[:, 2] - z) > np.interp(q[:, 1], heights, casing_radii)
            lo, hi = np.where(outside, mid, lo), np.where(outside, hi, mid)
        return ring + mid[:, None] * axis

    for label, leg, root in [("upper", a, root_a), ("lower", b, root_b)]:
        lip = leg + axis * 4
        w.sleeve("Second slide " + label + " socket", lip, root, 16.25)
        w.sleeve("Second slide " + label + " lip", lip, lip + axis * 3.1, 16.85)
        seam = [
            casing_seam(lip, r) + h * axis
            for h, r in [
                (-4.3, 16.18),
                (-2.2, 16.32),
                (-1.1, 16.72),
                (-0.60, 17.4),
                (-0.25, 18.05),
                (0.48, 18.09),
            ]
        ]
        w.surface("Second slide " + label + " solder joint", seam, "brass")
    for name, p in [("Second", P(562, 369, 98)), ("First", P(344, 346.7, 20))]:
        w.turned(
            name + " slide pull button",
            p,
            Z,
            [
                (0, 5.8),
                (2.0, 5.8),
                (2.7, 4.35),
                (4.9, 4.35),
                (5.5, 5.9),
                (6.25, 6.45),
                (9.05, 6.45),
                (10, 6.05),
                (10.2, 5.0),
                (9.85, 4.50),
                (10.45, 3.8),
                (10.95, 2.1),
                (11.12, 0),
            ],
        )
    # Two short turned stays soldered BETWEEN the two legs. The adjustable
    # transverse stop screw is a separate fitting farther toward the valves.
    for x in [884.5, 921.5]:
        w.turned(
            f"Third slide stay {x}",
            P(x, 316, -8),
            -Y,
            [
                (0, 12),
                (3, 12.7),
                (4.5, 10),
                (7, 6),
                (9, 6.1),
                (10, 8.4),
                (13, 8.7),
                (14.6, 6.9),
                (16.4, 6.6),
                (18, 9),
                (20.5, 11),
                (23, 11),
            ],
        )
    w.turned(
        "Third slide travel stop screw",
        P(823, 318, -8),
        -Y,
        [(0, 4), (21, 3), (44, 3), (49, 3.8), (50, 7.7), (52.5, 8.1), (54, 7), (54.4, 0.1)],
    )
    w.sleeve("Third upper slide receiver ring", P(705.8, 305, -8), P(709.7, 305, -8), 19.6)
    # The finger ring and open saddle are soldered to their own slide legs.
    theta = np.linspace(0, 2 * np.pi, 97)
    ring = [P(764 + 28 * np.cos(t), 261.2 + 28 * np.sin(t), -8 + 4 * np.sin(t)) for t in theta]
    w.sweep("Left ring finger ring", ring, 3.55, across=Z, flat=0.87)
    for name, x, y, z in [("Third ring", 764, 287.7, -8), ("First saddle", 472, 303.5, 9)]:
        saddle(w, name + " foot", x, y, z, 24, 8)
    w.sweep(
        "Left thumb saddle",
        path(
            [
                (445, 239.7, 12),
                (444.3, 246, 11),
                (444.1, 258, 10),
                (443.9, 275, 9),
                (449, 289, 9),
                (460, 298.3, 9),
                (474, 301.3, 9),
                (488, 296, 9),
                (497, 284.3, 10),
                (500, 271, 11),
                (500, 251, 12),
                (501.5, 240, 13),
            ]
        ),
        3.7,
        capped=True,
        flat=0.86,
        across=Z,
    )
    # The open end curls away from the little finger. The heel lies flat on the leadpipe.
    hook = path(
        [
            (731, 132.5, LEAD + 6),
            (727, 136, LEAD + 6),
            (709, 144.5, LEAD + 4),
            (698, 152.6, LEAD + 2),
            (692.6, 164, LEAD),
            (694.4, 177, LEAD),
            (702, 187.5, LEAD),
            (718, 192, LEAD),
            (738, 193.5, LEAD),
        ]
    )
    w.sweep(
        "Right little finger hook",
        hook,
        np.linspace(3.2, 4.1, len(hook)),
        flat=0.82,
        across=Z,
        capped=True,
    )
    saddle(w, "Little finger hook foot", 728, 193.4, LEAD, 26, 6)


def saddle(w, name, x, y, z, half, width):
    # A pointed solder foot follows the *outside* of the supporting tube.
    t = np.linspace(-1, 1, 41)
    phi = np.linspace(0, 2 * np.pi, 36, endpoint=False)
    span = (1 - abs(t) ** 1.5)[:, None]
    radius = 16.8 if "finger hook" not in name else 14.4
    center = P(x, 208.3 if "finger hook" in name else 321.5 if "First" in name else 305, z)
    angle = 0.04 + span * 0.85 * np.cos(phi)
    enamel = radius + 0.35 + np.sin(phi) * 1.2
    rings = (
        center
        + half * t[:, None, None] * X
        + enamel[None, :, None] * (np.cos(angle)[:, :, None] * Y + np.sin(angle)[:, :, None] * Z)
    )
    w.surface(name, rings[:, ::-1], "brass")


def mounting_point(crook, target):
    # Project onto each segment, including the straight legs next to
    # the crook. Work from the tube surface, not a guessed image offset.
    segments = np.diff(crook, axis=0)
    t = np.clip(
        np.sum((target - crook[:-1]) * segments, axis=1) / np.sum(segments**2, axis=1), 0, 1
    )
    candidates = crook[:-1] + t[:, None] * segments
    i = np.argmin(np.linalg.norm(candidates - target, axis=1))
    return candidates[i], unit(segments[i])


def mounting_foot(w, name, crook, target, sections, pointed=False, pipe_radius=PIPE):
    """Solder a closed shoe to the curved outside of the actual bow.

    Its footprint spans both directions of curvature. Each ring wraps around
    the tube and follows the crook lengthwise. Only the upper shoulder levels
    off into the flat hinge block or the turned drain nipple.
    """
    center, tangent = mounting_point(crook, target)
    # Continuous curvature across the bow segments keeps the solder edge
    # smooth even in a close view along the tube.
    stations = np.r_[0, np.cumsum(np.linalg.norm(np.diff(crook, axis=0), axis=1))]
    curve = CubicHermiteSpline(stations, crook, unit(np.gradient(crook, stations, axis=0)))
    i = np.argmin(np.linalg.norm(crook - center, axis=1))
    station = stations[i] + (center - crook[i]) @ unit(curve(stations[i], 1))
    outward = unit(target - center)
    axle = unit(np.cross(tangent, outward))
    phi = np.linspace(0, 2 * np.pi, 64, endpoint=False)
    power = 1.38 if pointed else 1.0
    along = np.sign(np.cos(phi)) * abs(np.cos(phi)) ** power
    across = np.sign(np.sin(phi)) * abs(np.sin(phi)) ** power
    rings = []
    for width, breadth, height, level in sections:
        ring = []
        for u, v in zip(width * along, breadth * across):
            c, t = curve(station + u), unit(curve(station + u, 1))
            normal = unit(np.cross(axle, t))
            if normal @ outward < 0:
                normal = -normal
            wrapped = c + v * axle + normal * (np.sqrt(max(0, pipe_radius**2 - v * v)) + height)
            planar = center + u * tangent + v * axle + outward * (pipe_radius + height)
            ring.append((1 - level) * wrapped + level * planar)
        rings.append(ring)
    w.surface(name, np.array(rings)[:, ::-1], "brass")
    return center + outward * pipe_radius, outward


def structural_braces(w):
    # Both braces have a diamond foot on each tube and a narrow stem that
    # traverses the air gap in depth. In the side photo the far foot is edge-on.
    from scipy.optimize import brentq
    from geometry import project

    for label, near_x, far_x, axis_y, radius in [
        ("Receiver", 274, 320, 168.3, 18.75),
        ("Tuning", 946, 985, 161.5, 34.4),
    ]:

        def foot(side, x, direction, length, tube_y, tube_z, r, face_y, near):
            center = P(x, tube_y, tube_z)

            def radial(angle):
                return np.cos(angle) * Z + np.sin(angle) * Y

            def offset(angle):
                return project(np.array([center + r * radial(angle)]))[0, 1] - face_y

            # Near tube on its far upper quadrant; bell tube on its near face.
            lo, hi = (np.pi / 2, 1.4 * np.pi) if near else (-np.pi / 2, np.pi / 2)
            angle = brentq(offset, lo, hi)
            u = np.linspace(-0.1, 1, 49)
            width = np.interp(u, [-0.1, 0, 0.24, 0.68, 0.78, 1], [0.12, 3.8, 6.1, 8.5, 7.9, 0.12])
            theta = np.linspace(0, 2 * np.pi, 40, endpoint=False)
            arc_angle = angle + width[:, None] / r * np.cos(theta)
            height = 0.85 + 1.05 * np.sin(theta)
            ramp = 0.016 * u * length if side == "bell" else 0 * u
            rings = (center + direction * u[:, None] * length * X)[:, None, :] + (
                r + height + ramp[:, None]
            )[:, :, None] * (np.cos(arc_angle)[:, :, None] * Z + np.sin(arc_angle)[:, :, None] * Y)
            if direction < 0:
                rings = rings[:, ::-1]
            w.surface(label + " brace " + side + " foot", rings, "brass")
            # The soldered stem emerges at the near end of the spade.
            return center + (r + 0.7) * radial(angle)

        near = foot(
            "leadpipe", near_x, -1, 50, 208.3, LEAD, 13.8 if label == "Receiver" else 15, 199, True
        )
        far = foot("bell", far_x, 1, 77, axis_y, BELL, radius, 170, False)
        bell_rings = w.parts[0].rings
        centers = bell_rings.mean(axis=1)
        keep = np.arange(len(centers)) >= np.argmin(centers[:, 0]) + 2
        bx = centers[keep, 0]
        by, bz = centers[keep, 1:].T
        br = np.linalg.norm(bell_rings[keep, 0] - centers[keep], axis=1)
        foot_rings = w.parts[-1].rings
        for ring in foot_rings:
            center = np.column_stack(
                (ring[:, 0], np.interp(ring[:, 0], bx, by), np.interp(ring[:, 0], bx, bz))
            )
            radial = unit(ring - center)
            heights = 0.55 + 1.15 * np.sin(np.linspace(0, 2 * np.pi, len(ring), endpoint=False))
            ring[:] = center + radial * (np.interp(ring[:, 0], bx, br) + heights)[:, None]
        # Enter the near end of the spade at the brass surface.
        far = w.parts[-1].rings[5].mean(axis=0)
        centerline = arc(
            [near - X * 5, near + X * 3, (near + far) / 2, far - X * 4, far + X * 6], 40
        )
        w.sweep(label + " bell brace", centerline, 4.7, flat=0.78, across=Y)
        # Cope the solid strut to the actual bell radius. Its solder line
        # can enter the sheet, but the strut must never pierce the inner bore.
        end = w.parts[-1].rings
        v = end.reshape(-1, 3)
        center = np.column_stack((v[:, 0], np.interp(v[:, 0], bx, by), np.interp(v[:, 0], bx, bz)))
        radial = v - center
        r = np.linalg.norm(radial, axis=1)
        v[:] = center + unit(radial) * np.maximum(r, np.interp(v[:, 0], bx, br) - 0.30)[:, None]
    # The tuning-slide cross stay also sits on fitted shoes. The shaft
    # bridges their round sockets, whose flat ends are hidden inside them.
    crook = next(part.rings.mean(axis=1) for part in w.parts if part.name == "Main tuning slide")
    a, b = P(1004, 236, LEAD), P(999.4, 331, LEAD)
    w.sweep("Main tuning bow stay", [a, b], 3.05)
    for name, p in [("upper", a), ("lower", b)]:
        mounting_foot(
            w,
            "Main stay " + name + " flange",
            crook,
            p,
            [
                (0.1, 0.1, -1, 0),
                (12, 9.3, -0.6, 0),
                (13, 9.7, 0.1, 0),
                (12.3, 9.1, 0.7, 0.08),
                (8.7, 7.7, 1.5, 0.4),
                (6.7, 6.7, 3.3, 1),
                (6.0, 6.0, 5.3, 1),
                (6.0, 6.0, 11.3, 1),
                (6.4, 6.4, 12.6, 1),
                (5.4, 5.4, 14.2, 1),
                (0.1, 0.1, 14.2, 1),
            ],
            pointed=True,
        )


def water_key(w, name, z, dx, dy, size):
    # Two soldered lugs straddle the moving lever. The pivot passes through
    # them along Z, across the crook. The cork meets a drain nipple on the tube.
    def p(x, y, depth=0):
        along, height = size * (x - 1064), size * (y - 366)
        # The third drain lever stands almost upright beside its tighter
        # crook; its hinge and toe are clocked differently from the main key.
        if name == "Third":
            along += min(height, 0) * 0.24
            height *= 1.08
        return P(dx + along, dy + height, z + size * depth)

    bow_name = "Main tuning slide" if name == "Main" else "Slide 3 crook and legs"
    bow_surface = next(s for s in w.parts if s.name == bow_name)
    if name == "Main":
        inner = next(s for s in w.parts if s.name == "Main tuning slide bore")
    else:
        w.sweep("Third slide bore", bow_surface.rings.mean(axis=1), BORE, "deep bore")
        inner = w.parts[-1]
        inner.rings = inner.rings[:, ::-1]
    before_pin = [p(1083, 374), p(1094, 363)]
    after_pin = [p(1111, 333), p(1122, 318), p(1130, 302), p(1134.6, 287.6)]
    mounted_water_key(w, name, bow_surface, inner, p(1064, 365.3), p(1101, 349),
                      before_pin, after_pin, size, PIPE, 12.0 if name == "Main" else 10.0)


def mounted_water_key(
    w, name, bow_surface, inner, seat_goal, pivot_goal, before_pin, after_pin,
    size, pipe_radius, lift, *, tip_width=0.4, spring_foot=None,
):
    """Fit the seat, hinge and moving lever to the two walls of a curved bow."""
    crook = bow_surface.rings.mean(axis=1)
    center, tangent = mounting_point(crook, seat_goal)
    axis = unit(seat_goal - center)
    seat = center + axis * pipe_radius
    # The nipple is an open annulus soldered around a drilled port. Carry
    # the cut through both skins of the crook, stopping well before the far wall.
    aperture = Drilling(seat, axis, 5.15 * size, 4.0)
    bow_surface.drilling = aperture
    inner.drilling = aperture
    mounting_foot(
        w,
        name + " drain nipple",
        crook,
        seat_goal,
        [
            (w0 * size, d0 * size, h * size, flat)
            for w0, d0, h, flat in [
                (5.14, 5.14, -1.60, 0),
                (10.4, 10.1, -0.46, 0),
                (10.65, 10.35, 0.22, 0),
                (10.30, 10.05, 0.68, 0.10),
                (8.5, 8.3, 1.15, 0.35),
                (7.2, 7.2, 1.85, 0.82),
                (6.6, 6.6, 2.6, 1),
                (6.55, 6.55, 5.25, 1),
                (6.8, 6.8, 5.80, 1),
                (7.4, 7.4, 6.05, 1),
                (7.5, 7.5, 6.62, 1),
                (7.24, 7.24, 6.96, 1),
                (6.65, 6.65, 7.10, 1),
                (5.48, 5.48, 7.10, 1),
                (5.14, 5.14, 6.85, 1),
                (5.14, 5.14, 5.35, 1),
                (5.14, 5.14, 3.25, 0.9),
                (5.14, 5.14, 1.0, 0.5),
                (5.14, 5.14, -1.60, 0),
            ]
        ], pipe_radius=pipe_radius,
    )
    for label, offset, stations, material in [
        (
            "cork",
            7.10,
            [(0, 0), (0, 7.75), (0.25, 8.25), (3.8, 9.15), (5.1, 9.15), (5.1, 0)],
            "cork",
        ),
        (
            "cup",
            11.55,
            [
                (1.2, 8.95),
                (0, 9.15),
                (0, 9.8),
                (0.55, 10.1),
                (2.3, 10.18),
                (3.8, 9.7),
                (4.8, 8.1),
                (5.4, 0),
            ],
            "nickel",
        ),
    ]:
        w.turned(
            name + " drain " + label,
            seat + axis * offset * size,
            axis,
            [(h * size, r * size) for h, r in stations],
            material,
        )

    center, tangent = mounting_point(crook, pivot_goal)
    outward = unit(pivot_goal - center)
    pin_axis = unit(np.cross(tangent, outward))
    if pin_axis @ Z < 0:
        pin_axis = -pin_axis
    root = center + outward * (pipe_radius - 2)
    pivot = root + outward * np.linalg.norm(pivot_goal - root)
    length = np.linalg.norm(pivot - root)
    # The hinge has one curved solder foot and two solid ears. Each ear
    # begins inside the foot. The moving lever pivots in the slot between them.
    phi = np.linspace(0, 2 * np.pi, 40, endpoint=False)
    mounting_foot(
        w,
        name + " curved hinge mounting foot",
        crook,
        pivot_goal,
        [
            (width * size, breadth * size, h * size, flat)
            for width, breadth, h, flat in [
                (0.1, 0.1, -1.65, 0),
                (11.7, 12.5, -0.65, 0),
                (12.1, 12.85, 0.08, 0),
                (11.7, 12.25, 0.78, 0.02),
                (10.1, 10.65, 1.24, 0.14),
                (8.3, 9.05, 2.45, 0.62),
                (7.5, 8.45, 3.1, 1),
                (6.9, 8.1, 3.5, 1),
                (0.1, 0.1, 3.55, 1),
            ]
        ],
        pointed=True, pipe_radius=pipe_radius,
    )
    hinge_foot = w.parts[-1]
    for side in [-1, 1]:
        axis_center = root + side * pin_axis * 8.70 * size
        heights = np.array(
            [
                1.7,
                3.2,
                5.2,
                length - 3 * size,
                length,
                length + 2.7 * size,
                length + 4.4 * size,
                length + 4.5 * size,
            ]
        )
        widths = np.array([6.1, 6.7, 6.8, 5.4, 5.1, 3.8, 1.5, 0.08]) * size
        edge = np.sign(np.cos(phi)) * abs(np.cos(phi)) ** 0.45
        face = np.sign(np.sin(phi)) * abs(np.sin(phi)) ** 0.45
        cheek = (
            (axis_center + heights[:, None] * outward)[:, None, :]
            + (widths[:, None] * edge)[:, :, None] * tangent
            + (1.95 * size * face[:, None]) * pin_axis
        )
        if np.dot(np.cross(tangent, pin_axis), outward) < 0:
            cheek = cheek[:, ::-1]
        w.surface(name + f" water key hinge ear {side}", cheek, "brass")
        w.parts[-1].drilling = Drilling(pivot, pin_axis, 2.18 * size, 14 * size)
    w.turned(
        name + " hinge pin",
        pivot,
        pin_axis,
        [
            (-10.8 * size, 0),
            (-10.8 * size, 2.17 * size),
            (10.65 * size, 2.17 * size),
            (10.65 * size, 4.3 * size),
            (11.0 * size, 5.0 * size),
            (12.45 * size, 4.5 * size),
            (12.5 * size, 0),
        ],
    )
    # The outer end is a shallow slotted screw head. Sink the diametral
    # groove into the face so it remains visible from both oblique directions.
    screw = w.parts[-1]
    shoulder = screw.rings[-2]
    base = pivot + pin_axis * 12.50 * size
    edge = shoulder - shoulder.mean(axis=0)
    face = []
    for ratio in np.linspace(1.0, 0.0, 18):
        arm = ratio * edge
        distance = abs(arm @ tangent)
        recess = np.clip((0.87 * size - distance) / (0.26 * size), 0, 1) * 1.48 * size
        face.append(base + arm - recess[:, None] * pin_axis)
    screw.rings = np.vstack((screw.rings[:-1], face))
    lever = arc(
        [
            seat + axis * 15.5 * size,
            *before_pin,
            pivot,
            *after_pin,
        ],
        70,
    )
    widths = np.interp(
        np.linspace(0, 1, len(lever)), [0, 0.25, 0.49, 0.80, 0.98, 1], [3.1, 3.9, 5.3, 4.6, max(2, tip_width), tip_width]
    )
    distance = np.linalg.norm(lever - pivot, axis=1) / size
    widths = np.minimum(widths, np.interp(distance, [0, 10, 21], [2.4, 2.4, 5]))
    w.sweep(
        name + " water lever",
        lever,
        widths * size,
        flat=0.64,
        across=pin_axis,
        material="nickel",
        capped=True,
    )
    w.parts[-1].drilling = Drilling(pivot, pin_axis, 2.20 * size, 4 * size)
    w.turned(
        name + " lever bearing",
        pivot,
        pin_axis,
        [
            (h * size, r * size)
            for h, r in [
                (-2.39, 2.18),
                (-2.39, 3.8),
                (-2.1, 4.0),
                (2.1, 4.0),
                (2.39, 3.8),
                (2.39, 2.18),
                (-2.39, 2.18),
            ]
        ],
        "nickel",
    )
    # Yamaha's spring is a single wire with opposed coils, one on each
    # side of the lever. Its central U bears on the lever; the free legs
    # react against the bow or its hinge foot.
    k = np.argmin(distance)
    forward = unit(lever[k + 2] - lever[k - 2])
    under = unit(np.cross(forward, pin_axis))
    if under @ outward > 0:
        under = -under
    wire = 0.69 * size
    radius = 3.37 * size

    distances = np.r_[0, np.cumsum(np.linalg.norm(np.diff(crook, axis=0), axis=1))]
    curve = CubicHermiteSpline(distances, crook, unit(np.gradient(crook, distances, axis=0)))
    near = np.argmin(np.linalg.norm(crook - center, axis=1))
    mount = distances[near] + (center - crook[near]) @ unit(curve(distances[near], 1))
    sign = np.sign(tangent @ forward)

    skin = bow_surface.rings.reshape(-1, 3)[bow_surface.triangles()]

    def spring_half(side):
        theta = np.linspace(-1.75 * 2 * np.pi, 0, 96)
        z_offset = np.linspace(6.0, 3.30, len(theta)) * size
        coils = pivot + radius * (np.cos(theta)[:, None] * under + np.sin(theta)[:, None] * forward)
        coils += side * z_offset[:, None] * pin_axis

        # The free end follows the tube for a few millimetres. Compute its
        # footprint from the slide centreline, including the tighter third bow.
        def contact(station, lift=0):
            station = mount + sign * station * size
            c, t = curve(station), unit(curve(station, 1))
            face = unit(np.cross(t, pin_axis))
            if face @ outward < 0:
                face = -face
            z_off = 6.0 * size
            pos = c + face * np.sqrt((pipe_radius + wire) ** 2 - z_off**2) + side * z_off * pin_axis
            # Seat the tip on the exported wall, including the facets of
            # the tighter third-slide bend. The wire is tangent at its toe.
            feet = closest_point(skin, np.broadcast_to(pos, (len(skin), 3)))
            foot = feet[np.argmin(np.linalg.norm(feet - pos, axis=1))]
            delta = pos - foot
            normal = unit(delta)
            # The free wire runs in one plane beside the lever. Approach
            # the tube in that plane, keeping both legs inside the hinge ears.
            stand_off = wire * 0.995 + lift * size - np.linalg.norm(delta)
            return pos + face * (stand_off / (face @ normal))

        if spring_foot is None:
            stations = [
                contact(25),
                contact(21, 0.12),
                contact(15, 1.7),
                contact(10, 4.4),
                coils[0] + 2.7 * size * under,
                coils[0],
            ]
        else:
            stations = spring_foot(
                hinge_foot, root, sign * tangent, outward, side * pin_axis, coils[0], under, size
            )
        leg = arc(stations, 44)
        tip = k + np.argmin(abs(distance[k:] - 15.3))
        normal = unit(np.cross(unit(lever[tip + 1] - lever[tip - 1]), pin_axis))
        if normal @ under < 0:
            normal = -normal
        contact_mid = lever[tip] + normal * (widths[tip] * 0.64 * size + wire)
        arm_end = contact_mid + side * 2.15 * size * pin_axis
        arm = arc(
            [
                coils[-1],
                coils[-1] + 4 * size * forward,
                arm_end - 3.1 * size * forward + side * 1.14 * size * pin_axis,
                arm_end,
            ],
            25,
        )
        return np.vstack((leg[:-1], coils[:-1], arm)), contact_mid

    left, middle = spring_half(-1)
    right, _ = spring_half(1)
    w.sweep(
        name + " torsion spring",
        np.vstack((left, middle, right[::-1])),
        wire,
        "nickel",
        20,
        capped=True,
    )
    # The butterfly spring winds about the same pin. Keep its two legs
    # planted while the central saddle follows the moving lever.
    angle = np.deg2rad(lift)
    if np.dot(np.cross(pin_axis, seat - pivot), axis) < 0:
        angle = -angle
    for part in w.parts:
        if part.name in [
            name + " " + k for k in ("drain cork", "drain cup", "water lever", "lever bearing")
        ]:
            part.hinge = (pivot, pin_axis, angle)
    spring = w.parts[-1]
    # The capped sweep adds six rings at each end. The middle of the wire
    # moves rigidly with the lever; only the opposed windings flex.
    half = np.r_[np.zeros(6 + 43), np.linspace(0, 1, 96)[:-1], np.ones(25)]
    fraction = np.r_[half, 1, half[::-1]]
    rotations = Rotation.from_rotvec(fraction[:, None] * angle * pin_axis).as_matrix()
    spring.open_rings = pivot + np.einsum("rij,rkj->rki", rotations, spring.rings - pivot)


def instrument():
    w = Workshop()
    bell(w)
    mouthpipe(w)
    pistons(w)
    valve_slides(w)
    structural_braces(w)
    water_key(w, "Main", LEAD, 1064, 366, 1.0)
    water_key(w, "Third", -8, 980, 365, 0.86)
    return w.parts
