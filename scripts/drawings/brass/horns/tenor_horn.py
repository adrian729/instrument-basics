"""YAH-203. The tuning slide lies upstream of valve one. Its outlet and
the longer first slide occupy different planes in Yamaha's front view."""

from itertools import pairwise

import numpy as np
from scipy.interpolate import BSpline, PchipInterpolator
from workshop import Horn, X, ellipse, receiver_wall, unit


def slide_bow(cx, cy, rx, ry, start, end, left_depth, right_depth, radius):
    # The legs are parallel along their length. Their different distances
    # from the valve bank set the plane of the removable crook.
    return [
        (
            u,
            v,
            left_depth + (u - cx + rx) / (2 * rx) * (right_depth - left_depth),
            radius,
        )
        for u, v in ellipse(cx, cy, rx, ry, start, end, 17)
    ]


def mouthpipe(w, receiver, rim):
    # The studio image gives the downward elbow. The oblique views also
    # show a gradual turn across the valve bank, particularly from above.
    # Use one smooth spatial bend between the two straight tubes.
    shoulder = w.point(receiver)
    inward = unit(shoulder - w.point(rim)) * w.scale
    entry = shoulder + 10 * inward
    controls = np.array(
        [
            entry,
            entry + 14 * inward,
            entry + 33 * inward,
            w.point((263.1, 410.0, 24.1)),
            w.point((224.0, 407.4, 30.5)),
            w.point((188.5, 417.8, 37.3)),
            # Seen end-on, the tube continues outwards as it drops, then
            # settles onto the axis of the fixed leg above its first collar.
            w.point((165.3, 447.4, 39.8)),
            w.point((165.3, 463.7, 40)),
            w.point((165.3, 480, 42)),
            w.point((165.3, 493, 42)),
            w.point((165.3, 510, 42)),
        ]
    )
    # Three collinear controls at each end give the bend the tangent and
    # zero curvature of the adjoining straight. The interior knots are simple.
    knots = np.r_[[0] * 4, np.arange(1, 8), [8] * 4]
    bend = BSpline(knots, controls, 3)(np.linspace(0, 8, 97))
    spine = np.vstack([shoulder - 35 * inward, shoulder, bend])
    length = np.r_[0, np.cumsum(np.linalg.norm(np.diff(spine, axis=0), axis=1))]
    radius = PchipInterpolator([0, 35 * w.scale, length[-1]], [9.55, 9.65, 11.6])(
        length
    )
    return np.column_stack([w.project(spine), spine[:, 2] / w.scale, radius]).tolist()


def rear_slide(w):
    # The two knuckles first turn away from the back wall of valve two.
    # Their parallel receivers then head obliquely towards valve three.
    top = w.point((151, 481.4, -28))
    shoulder = w.point((119.5, 481.5, -63.4))
    direction = unit(shoulder - top)
    drop = w.point((119.5, 515.3, -63.4)) - shoulder
    radius = np.linalg.norm(drop) / 2
    angles = np.linspace(0, np.pi, 25)
    bow = (
        shoulder
        + (1 - np.cos(angles))[:, None] * drop / 2
        + radius * np.sin(angles)[:, None] * direction
    )
    # Turn out of the casing on a circular knuckle tangent to the receiver.
    # The inside wall needs clearance through the entire turn.
    to_port = w.point((140.5, 481.4, 0)) - top
    inward = unit(to_port - (to_port @ direction) * direction)
    bend_radius = (to_port @ to_port) / (2 * (to_port @ inward))
    sweep = np.arctan2(-to_port @ direction, bend_radius - to_port @ inward)
    t = np.linspace(sweep, 0, 15)[:, None]
    entry = top + bend_radius * ((1 - np.cos(t)) * inward - np.sin(t) * direction)
    mid = top + 0.55 * (shoulder - top)
    points = np.vstack([entry, mid, bow, mid + drop, entry[::-1] + drop])
    z = points[:, 2] / w.scale
    w.pipe(
        "Rear second valve slide",
        np.column_stack([w.project(points), z, 9.55 / (1 - z / w.focal)]),
        start="Valve 2 casing",
        end="Valve 2 casing",
    )
    reach = np.linalg.norm(shoulder - top)
    r = 9.55 * w.scale
    for side, root in [("upper", top), ("lower", top + drop)]:
        w.turned(
            "Second slide socket " + side,
            root,
            direction,
            [
                (-0.5, r - 0.2),
                (0, r + 0.8),
                (1.3, r + 1.15),
                (reach * 0.74, r + 1.15),
                (reach * 0.75, r + 1.7),
                (reach - 0.8, r + 1.7),
                (reach, r + 1.1),
                (reach + 0.3, r - 0.15),
            ],
        )
    # The pull button is on the outside face of the crook, perpendicular
    # to its plane. Its cupped end faces the rear three-quarter view.
    normal = unit(np.cross(direction, drop))
    if normal @ X < 0:
        normal = -normal
    w.turned(
        "Second slide pull button",
        bow[len(bow) // 2],
        normal,
        np.array(
            [
                (8.4, 4.0),
                (9.5, 4.4),
                (10.4, 3.8),
                (11.4, 3.0),
                (14.2, 3.1),
                (14.8, 4.6),
                (15.5, 4.9),
                (17.2, 4.9),
                (18.1, 4.2),
                (18.2, 3.2),
                (16.9, 2.4),
                (16.5, 0),
            ]
        )
        * w.scale,
    )


def mouthpipe_stay(w, bell):
    sleeve = w.joint_hosts["Tapered leadpipe receiver"].rings
    centers = sleeve.mean(axis=1)
    axis = unit(centers[-1] - centers[0])
    stations = (centers - centers[0]) @ axis
    radii = np.linalg.norm(sleeve[:, 0] - centers, axis=1)
    facing = unit(np.cross([0, 1, 0], axis))
    up = unit(np.cross(axis, facing))

    center, radius, vertical = w.locate(bell, (307, 411))
    wall = receiver_wall(w.paths[bell][2], center)
    theta = np.linspace(0, 2 * np.pi, 96, endpoint=False)
    along, across = np.cos(theta), np.sin(theta)

    def receiver_foot(position, length, width, height):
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
        p = (
            center
            + (-2 + width * across[:, None]) * w.scale * vertical
            + radius * normal
        )
        distance, outward = wall(p)
        return p + (height * w.scale - distance)[:, None] * outward

    # In the rotation the bell foot reaches around the stack; from below
    # the receiver foot extends much farther towards the mouthpiece than
    # the neck of the brace. Follow each curved wall all the way to its lip.
    receiver_outer = np.array([28.3, 26.9, 8.3])
    receiver_neck = np.array([10.5, 6.4, 3.2])
    bell_outer = np.array([2.0, 53.0, 12.4])
    bell_neck = np.array([43.0, 8.6, 3.0])
    edge_inset = 0.022
    lip_height = 0.65

    def flange(foot, outer, neck):
        sections = [foot(*outer, -0.30)]
        for angle in np.linspace(0, np.pi / 2, 8):
            inset = edge_inset * (1 - np.cos(angle))
            sections.append(
                foot(
                    *(outer + inset * (neck - outer)),
                    lip_height - 0.45 * (1 - np.sin(angle)),
                )
            )
        return sections

    near = flange(receiver_foot, receiver_outer, receiver_neck)
    far = flange(bell_foot, bell_outer, bell_neck)
    web = []
    for t in np.linspace(0, 1, 81)[1:-1]:
        a = receiver_neck + (1 - edge_inset) * (1 - t) ** 3 * (
            receiver_outer - receiver_neck
        )
        b = bell_neck + (1 - edge_inset) * t**3 * (bell_outer - bell_neck)
        # Zero slope and curvature at both ends keep the web tangent
        # to both mounting plates. The middle spans clear of the two walls.
        blend = t**3 * (10 + t * (-15 + 6 * t))
        web.append(
            (1 - blend) * receiver_foot(*a, lip_height)
            + blend * bell_foot(*b, lip_height)
        )
    rings = np.array(near + web + far[::-1])
    mid = len(rings) // 2
    normal = np.cross(rings[mid, 1] - rings[mid, 0], rings[mid + 1, 0] - rings[mid, 0])
    if normal @ (rings[mid, 0] - rings[mid].mean(axis=0)) < 0:
        rings = rings[:, ::-1]
    w.surface("Leadpipe to stack stay", rings, "brass")


def soldered_stay(w, name, first, second, shaft_radius, feet):
    """Loft both flared ends onto the two particular walls joined by the stay."""
    a, _, shaft = w.locate(*first)
    b, _, stalk = w.locate(*second)
    line = unit(b - a)
    angle = np.linspace(0, 2 * np.pi, 80, endpoint=False)
    stalk *= np.sign(stalk @ shaft)

    def landing(host, center, inward, along):
        path, _, part = w.paths[host]
        station = np.argmin(np.linalg.norm(path - center, axis=1))
        # Two legs of the bell share a mesh but face each other across a
        # narrow gap. Use the local wall at the selected leg for each end.
        wall = receiver_wall(part, path[station])
        side = unit(np.cross(line, along))

        def perimeter(length, width):
            offset = (
                length * np.cos(angle)[:, None] * along
                + width * np.sin(angle)[:, None] * side
            ) * w.scale
            lo, hi = np.zeros(len(angle)), np.full(len(angle), 80 * w.scale)
            for _ in range(30):
                t = (lo + hi) / 2
                outside = wall(center + offset + t[:, None] * inward)[0] > -0.22
                hi = np.where(outside, t, hi)
                lo = np.where(outside, lo, t)
            return center + offset + t[:, None] * inward

        return perimeter

    near = landing(first[0], a, line, shaft)
    far = landing(second[0], b, -line, stalk)
    r = shaft_radius
    # Thin oval solder plates, then turned, tapered shoulders. Normalize
    # the plate thickness in millimetres even on a very short brace.
    gap = np.linalg.norm(far(0, 0)[0] - near(0, 0)[0])
    lip = min(0.08, 0.73 / gap)
    profile = [
        (0, *feet[0]),
        (lip, *feet[0]),
        (2 * lip, 1.35 * r, 1.35 * r),
        (0.27, 0.86 * r, 0.86 * r),
        (0.46, 1.03 * r, 1.03 * r),
        (0.48, 1.17 * r, 1.17 * r),
        (0.52, 1.17 * r, 1.17 * r),
        (0.54, 1.03 * r, 1.03 * r),
        (0.74, 0.86 * r, 0.86 * r),
        (1 - 2 * lip, 1.35 * r, 1.35 * r),
        (1 - lip, *feet[1]),
        (1, *feet[1]),
    ]
    rings = np.array(
        [
            (1 - t) * near(length, width) + t * far(length, width)
            for t, length, width in profile
        ]
    )
    radial = rings[2, 0] - rings[2].mean(axis=0)
    if (
        np.dot(np.cross(rings[2, 1] - rings[2, 0], rings[3, 0] - rings[2, 0]), radial)
        < 0
    ):
        rings = rings[:, ::-1]
    w.surface(name, rings, "brass")


def water_key_blade(w, name, outline):
    # The lever is a single casting. The lower edge carries smoothly past
    # the pivot while the upper face bears against the spring.
    lever = next(p for p in w.parts if p.name == name + " water lever")
    edge = PchipInterpolator(*np.array(outline).T, extrapolate=False)
    for ring in lever.rings:
        screen = w.project(ring)
        lower = edge(screen[:, 0].mean())
        y = screen[:, 1]
        if np.isfinite(lower) and lower > y.max() and np.ptp(y) > 0.1:
            depth_scale = (1 - ring[:, 2] / (w.scale * w.focal)) * w.scale
            ring[:, 1] -= (lower - y.max()) * (y - y.min()) / np.ptp(y) * depth_scale


def instrument():
    w = Horn("Yamaha YAH-203", (500, 969), 2250, 205, 170.1, -55, pipe_step=2.8)
    w.finishes["felt"] = ([22, 23, 21], 0, 0.97)
    xs = [181.3, 140.5, 99.9]
    w.valve_bank(
        xs, 364, 570, 329.4, 16.3, 12.6, 504, 452, 9.2, pearl=True, vent_ratio=0.235
    )
    for i, (a, b) in enumerate(pairwise(xs), 1):
        w.stay(
            f"Lower valve casing stay {i}",
            f"Valve {i} casing",
            (a, 546),
            f"Valve {i + 1} casing",
            (b, 546),
            12.0,
        )
    route = [
        (100, 539, 0, 9.7),
        (99, 552, -24, 10.6),
        (99, 579, -41, 11.1),
        (99, 736, -53, 11.2),
        (103, 767, -53, 11.4),
        (119, 792, -53, 11.55),
        (149, 806, -53, 11.65),
        (180, 810, -53, 11.65),
        (214, 805, -53, 11.7),
        (239, 790, -53, 11.8),
        (253, 767, -53, 11.9),
        (257, 737, -53, 11.9),
        (258, 561, -54, 12.2),
        (258, 495, -55, 12.75),
    ]
    arch = ellipse(143, 495, 115, 99, 0, -180, 17)[1:]
    route += [
        (x, y, -55, 12.75 + 3.15 * (i + 1) / len(arch)) for i, (x, y) in enumerate(arch)
    ]
    route += [
        (30.6, 582, -55, 16.4),
        (30.5, 670, -55, 16.9),
        (30.4, 800, -55, 17.4),
        (33, 841, -55, 18),
        (45, 876, -55, 19),
        (66, 903, -55, 19.5),
        (97, 924, -55, 20.4),
        (132, 935, -55, 21.6),
        (173, 939, -55, 22.2),
        (212, 935, -55, 23),
        (247, 923, -55, 23.5),
        (277, 902, -55, 24),
        (297, 872, -55, 24.5),
        (306, 839, -55, 24.2),
        (307, 800, -55, 23.8),
        (308, 650, -55, 28),
        (308, 490, -55, 32.8),
        (307, 370, -55, 38.2),
    ]
    # Keep the sections of the flare on one axis. A small change of tangent
    # close to the rim visibly raises one side of the rolled wire.
    for height, radius in [
        (300, 41.9),
        (250, 46),
        (200, 52.7),
        (150, 63.7),
        (123, 72.9),
        (100, 84.0),
        (82, 96.4),
        (72, 106.0),
        (61, 121.6),
        (52, 141.1),
        (44.74, 170.1),
    ]:
        route.append((305.32, height, -55 - (height - 315) * 0.0047, radius))
    bell = w.pipe("Bell branch and flare", route, start="Valve 3 casing", bell=True)
    for i, (xy, length) in enumerate(
        [((258, 629), 27), ((31, 669), 50), ((308, 630), 49)]
    ):
        w.band(f"Branch ferrule {i + 1}", bell, xy, length, 1.4)
    w.guard("Bottom bow guard", bell, (30, 838), (307, 838))
    receiver = (334, 410.7, -3)
    rim = (480, 413, -68.3)
    main = w.pipe(
        "Leadpipe and main tuning slide",
        mouthpipe(w, receiver, rim)
        + slide_bow(199.5, 631, 34.25, 29.3, 180, 0, 42, 26, 10.9)
        + [
            (233.8, 550, 26, 11.4),
            (230, 531, 26, 11.4),
            (219, 520, 25, 11.2),
            (201, 515, 19, 10.9),
            (188, 515, 10, 10.5),
            (181, 515, 0, 10.3),
        ],
        end="Valve 1 casing",
        hollow=True,
    )
    w.mouthpiece(receiver, rim, 88, 25.9, 10.9)
    first = w.pipe(
        "First valve slide",
        [
            (181, 485, 0, 8.7),
            (201, 483.6, -8, 9.2),
            (215, 488, -14, 9.8),
            (224, 500, -14, 10.5),
            (227, 522, -14, 10.7),
        ]
        + slide_bow(207.75, 651, 19.25, 19.25, 0, 180, -27.7, -14, 10.7)
        + [
            (188.5, 558, -27.7, 10.6),
            (188, 546, -26, 10.3),
            (186, 536, -20, 10),
            (182, 531, -13, 9.6),
            (181, 530, -4, 9.4),
        ],
        start="Valve 1 casing",
        end="Valve 1 casing",
    )
    third = w.pipe(
        "Third valve slide",
        [
            (100, 515, 0, 10),
            (82, 516, 13, 11),
            (66, 516, 20, 11.4),
            (58, 522, 21.3, 11.9),
            (54.4, 535, 21.3, 12.1),
        ]
        # Seen along the valve bank, the leg with the lyre holder lies
        # behind the leg descending from the upper return.
        + slide_bow(87, 754, 32.6, 28.3, 180, 0, 21.3, 38, 11.6)
        + [
            (119.7, 499, 38, 11.7),
            (117, 487, 37, 11.2),
            (108, 480, 35.8, 10.8),
            (98, 479.8, 35, 10.6),
        ]
        # Two quarter bends carry the knuckle around the outside of the
        # casing. Its front and rear runs overlap in the studio projection.
        + [(u, 479.8, z, 10.2) for u, z in ellipse(84, 22, 13, 13, 90, 180, 9)]
        + [(u, 479.8, z, 10.2) for u, z in ellipse(84, 13, 13, 13, 180, 270, 9)]
        + [(99.9, 480, 0, 10.2)],
        start="Valve 3 casing",
        end="Valve 3 casing",
    )
    rear_slide(w)
    for tube, points, length in [
        (main, [(165, 511), (165, 622), (234, 622), (234, 547)], 6),
        (third, [(54, 545), (120, 508), (54, 730), (120, 730)], 7),
        (first, [(227, 541), (227, 637), (188, 637)], 5),
    ]:
        for i, p in enumerate(points):
            w.band(f"{tube} collar {i + 1}", tube, p, length)
    w.band("Upper third slide knuckle ferrule", third, (91, 480, 34.8), 13, 0.85)
    for name, first_host, second_host, radius, feet in [
        (
            "First slide stay",
            (first, (188.5, 595)),
            (first, (227, 595)),
            3.4,
            ((9, 5), (8, 5)),
        ),
        (
            "Third slide stay",
            (third, (54.4, 650)),
            (third, (119.7, 650)),
            3.8,
            ((11, 6), (9, 5)),
        ),
        (
            "Rear bow stay",
            ("Branch ferrule 2", (30.5, 670)),
            (bell, (99, 670)),
            3.8,
            ((12, 6), (10, 5)),
        ),
        (
            "Main slide stay",
            (third, (119.7, 533)),
            (main, (165.3, 533)),
            3.8,
            ((11, 5), (8, 5)),
        ),
        (
            "Upper bell stay",
            (bell, (258, 517)),
            (bell, (308, 517)),
            3.4,
            ((12, 5), (17, 7)),
        ),
        (
            "Lower bell stay",
            (bell, (257, 731)),
            (bell, (308, 731)),
            3.7,
            ((12, 5), (17, 7)),
        ),
        (
            "Main slide to bell stay",
            (main, (234, 578)),
            (bell, (308, 578)),
            4.25,
            ((12, 6), (19, 10)),
        ),
    ]:
        soldered_stay(w, name, first_host, second_host, radius, feet)
    mouthpipe_stay(w, bell)
    w.lyre(third, (54.4, 566), (-13.5, 0, 8), 9.0, screw_angle=34, flush=True)
    w.drain(
        "Main tuning slide",
        main,
        (175.5, 673, 39),
        (203, 682.5, 33),
        [(217, 685.3, 30), (232, 681.3, 27), (250.5, 670, 22)],
        1.05,
        cup_arm=[(183, 685.7, 37), (191.5, 687.2, 35.5)],
        tip_width=2.2,
    )
    water_key_blade(
        w,
        "Main tuning slide",
        [
            (181, 685),
            (187, 688.8),
            (195, 690.1),
            (202, 690.3),
            (208, 689.8),
            (216, 688.6),
            (225, 686.1),
        ],
    )
    w.drain(
        "Branch",
        bell,
        (118, 812, -53),
        (94, 795, -53),
        [(80, 779, -53), (72, 755, -53)],
        0.97,
        cup_arm=[(105, 809.3, -53), (99, 804.4, -53)],
        tip_width=2.1,
    )
    water_key_blade(
        w,
        "Branch",
        [
            (86, 793),
            (93, 802),
            (99, 808),
            (106, 813),
            (112, 814.7),
        ],
    )
    return w
