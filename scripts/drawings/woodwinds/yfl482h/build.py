# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "embreex==4.4.0.post1", "pillow>=12,<13", "manifold3d==3.5.5"]
# ///
"""Build the YFL-482H in its unpressed playing position, from the crown to the B foot."""

import itertools
from pathlib import Path

import numpy as np
from action import (
    THUMB_FACE,
    THUMB_LANDING,
    THUMB_NORMAL,
    THUMB_TIP_RADIUS,
    attach_action,
)
from dimensions import (
    BODY_KEYS,
    CLUTCHES,
    EMBOUCHURE,
    FOOT,
    FOOT_KEYS,
    G_SHARP,
    MAIN,
    RING_APERTURE_MM,
    RING_PAD_HOLE_MM,
    THUMB_AXIS,
    THUMB_BB_CONTACT,
    THUMB_ORIGIN,
    THUMB_TOUCH_HEIGHT,
    TRILL,
    TRILL_ANGLE,
    TRILL_VENTS,
    VENT_MM,
    station,
)
from scipy.interpolate import CubicSpline, PchipInterpolator
from surfaces import (
    BODY_RADIUS,
    CORK,
    PAD,
    SEAT_ROLL,
    SILVER,
    STEEL,
    Flute,
    Opening,
    X,
    at,
    normal,
    unit,
)


def guide_ring(w, name, px, width, radius, lip):
    # A thin raised ogee on the two joint sockets and on the open end of the foot.
    w.lathe(
        name,
        [station(px), 0, 0],
        X,
        [
            (-width / 2, radius - 0.32),
            (-width / 2, radius),
            (-0.38 * width, radius + 0.18),
            (-0.25 * width, radius + 0.16),
            (-0.15 * width, radius + lip),
            (0.03 * width, radius + lip + 0.12),
            (0.16 * width, radius + lip),
            (0.25 * width, radius + 0.23),
            (0.39 * width, radius + 0.25),
            (0.5 * width, radius),
            (0.5 * width, radius - 0.32),
        ],
        sides=96,
    )


def shell(w):
    hole = EMBOUCHURE
    w.tube(
        "Tapered headjoint",
        [
            (station(26), 8.65),
            (station(307), 9.13),
            (station(625), 9.76),
            (station(750), BODY_RADIUS),
        ],
        [("Embouchure riser", hole)],
        164,
    )
    x = station(10)
    w.lathe(
        "Head crown",
        [x, 0, 0],
        X,
        [
            (0, 0),
            (0.18, 2.35),
            (0.54, 4.33),
            (1.26, 6.12),
            (2.22, 7.57),
            (3.54, 8.62),
            (4.48, 9.05),
            (4.65, 9.30),
            (5.03, 9.23),
            (6.64, 9.23),
            (6.94, 9.26),
            (7.12, 8.94),
            (7.37, 8.91),
            (7.65, 9.09),
            (7.95, 9.11),
            (8.19, 8.82),
            (8.30, 8.62),
        ],
        sides=96,
    )
    # Fine straight cuts around the grip, between the two polished lips.
    theta = np.arange(600) * (2 * np.pi / 600)
    groove = 0.085 * (1 - np.cos(120 * theta))
    rings = []
    for dx, r, depth in [
        (4.91, 9.35, 0),
        (5.07, 9.48, 0.45),
        (5.25, 9.50, 1),
        (6.49, 9.50, 1),
        (6.68, 9.47, 0.44),
        (6.77, 9.33, 0),
    ]:
        radius = r - depth * groove
        rings.append(
            np.column_stack(
                (
                    np.full_like(theta, x + dx),
                    radius * np.cos(theta),
                    radius * np.sin(theta),
                )
            )
        )
    w.surface("Milled crown grip", rings, SILVER)
    # The closed stopper face is about one bore diameter upstream of the blowing hole.
    w.lathe(
        "Headjoint stopper face",
        [hole.x - 17.5, 0, 0],
        X,
        [
            (0, 0),
            (0, 8.57),
            (0.25, 8.57),
            (0.32, 8.1),
            (0.32, 1.1),
            (0.45, 0.75),
            (0.45, 0),
        ],
        sides=80,
    )

    def vent(name, px, angle, top):
        root = VENT_MM[name] / 2 + SEAT_ROLL
        return name, Opening(station(px), angle, root, root, top)

    body = [vent(name, px, angle, 11.02) for name, px, _, _, angle, _ in BODY_KEYS]
    body += [vent(name, px, TRILL_ANGLE, 10.94) for name, px in TRILL_VENTS]
    body += [
        vent("Thumb B", 1348, -137, 10.94),
        vent("Closed G-sharp", 1685, -132, 10.94),
    ]
    w.tube(
        "Body", [(station(750), BODY_RADIUS), (station(2140), BODY_RADIUS)], body, 91
    )
    w.lathe(
        "Barrel socket",
        [station(751), 0, 0],
        X,
        [(0, 9.39), (0, 9.82), (1, 10.15), (40.9, 10.16), (41.7, 9.85), (41.7, 9.38)],
        sides=96,
    )
    for px in (759, 917):
        guide_ring(w, "Barrel bead " + str(px), px, 5.05, 10.12, 0.75)
    foot = [vent(name, px, angle, 11.12) for name, px, _, _, angle, _ in FOOT_KEYS]
    w.tube(
        "B footjoint",
        [(station(2140), BODY_RADIUS), (station(2770), BODY_RADIUS)],
        foot,
        173,
    )
    for px, width, r, lip in [(2141, 5.6, 9.91, 0.73), (2768, 3.4, 9.91, 0.85)]:
        guide_ring(w, "Footjoint bead " + str(px), px, width, r, lip)
    w.lathe(
        "Rolled outlet of B foot",
        [station(2770), 0, 0],
        X,
        [
            (-1.0, 9.50),
            (-1.0, BODY_RADIUS),
            (-0.2, 10.02),
            (0.65, 9.99),
            (0.89, 9.74),
            (0.85, 9.61),
            (0.55, 9.50),
            (-1.0, 9.50),
        ],
        sides=96,
    )


def rail(w, name, line, posts, breaks):
    """A continuous steel pivot runs through fitted hinge barrels between fixed posts."""
    y, z = line
    angle = np.rad2deg(np.arctan2(y, z))
    height = np.hypot(y, z)
    post_length = height - 9.36
    width = 1.63 if name == "G-sharp" else 2.05
    ends = sorted(set(posts + breaks))
    cores = (
        [
            ("C-sharp steel", 1170, 1363),
            ("B-flat pinned steel", 1363, 1752),
            ("F-sharp pinned steel", 1752, 2127),
        ]
        if name == "Main"
        else [(name + " pivot", ends[0], ends[-1])]
    )
    for label, lo, hi in cores:
        w.spindle(label, station(lo) + 0.03, station(hi) - 0.03, y, z, 0.69)
    w.bores.append(
        (
            np.array([station(posts[0]) - 2, y, z]),
            np.array([station(posts[-1]) + 2, y, z]),
            0.72,
            w.key_blanks,
        )
    )
    # Pinned steels transmit torque through the surrounding free sleeves.
    pins = {"Main": [1415, 1553, 1733, 1773, 1910, 2053], "Trill": [1060, 2058]}.get(
        name, []
    )
    for px in pins:
        w.lathe(
            f"{name} taper pin {px}",
            [station(px), y, z],
            normal(47),
            [(-1.36, 0), (-1.36, 0.18), (1.38, 0.29), (1.38, 0)],
            STEEL,
            24,
        )
        start = max(lo for lo in ends if lo <= px)
        finish = min(hi for hi in ends if hi > px)
        core = next(label for label, lo, hi in cores if lo < px < hi)
        center = np.array([station(px), y, z])
        direction = normal(47)
        w.bores.append(
            (
                center - 1.6 * direction,
                center + 1.6 * direction,
                0.286,
                {core, f"{name} hinge {start}–{finish}"},
            )
        )
    radius = 1.24 if name == "G-sharp" else 1.38
    for a, b in itertools.pairwise(ends):
        start = station(a) + (1.53 if a in posts else 0.035)
        end = station(b) - (1.53 if b in posts else 0.035)
        if end > start + 0.25:
            length = end - start
            w.lathe(
                f"{name} hinge {a}–{b}",
                [start, y, z],
                X,
                [
                    (0, 0.73),
                    (0, radius - 0.08),
                    (0.10, radius),
                    (length - 0.10, radius),
                    (length, radius - 0.08),
                    (length, 0.73),
                    (0, 0.73),
                ],
                sides=48,
            )
    # Use the joint's axis as the saddle curvature and extend the post into its bearing.
    neck = max(0.55, post_length - np.sqrt(width**2 - 1.10**2) + 0.20)
    stem = np.array(
        [
            (0, 2.50),
            (0.10, 2.42),
            (0.22, 1.70),
            (0.33, 1.25),
            (0.49, 1.11),
            (0.60, 1.12),
            (0.67, 1.25),
            (0.74, 1.29),
            (0.82, 1.17),
            (0.90, 1.09),
            (1.0, 1.10),
        ]
    )
    t = np.linspace(0, 1, 25)
    stem_profile = list(zip(t * neck, PchipInterpolator(*stem.T)(t)))
    pole = np.sqrt(width**2 - 0.81**2)
    land = min(1.50, pole)
    n = normal(angle)
    for px in posts:
        x = station(px)
        w.lathe(
            f"{name} pillar {px}",
            at(x, angle, 9.36),
            n,
            stem_profile,
            sides=48,
        )
        # A spherical post head is faced off next to a moving sleeve. At
        # exposed ends the sphere runs up to the smaller pivot screw instead.
        bore = 0.72
        lo = -pole if px == posts[0] else -land
        hi = pole if px == posts[-1] else land
        latitude = np.linspace(np.arcsin(lo / width), np.arcsin(hi / width), 37)
        sphere = np.column_stack((width * np.sin(latitude), width * np.cos(latitude)))
        # Narrow bevels separate the curved metal, machined ends and bore.
        profile = [
            (lo - 0.012, bore),
            (lo - 0.012, sphere[0, 1] - 0.016),
            *sphere,
            (hi + 0.012, sphere[-1, 1] - 0.016),
            (hi + 0.012, bore),
            (lo - 0.012, bore),
        ]
        w.lathe(f"{name} bearing {px}", [x, y, z], X, profile, sides=64)
    for px, sign in [(posts[0], -1), (posts[-1], 1)]:
        # The axial head of the pivot screw sits just proud of the end bearing.
        w.slotted_screw(
            f"{name} pivot screw {px}",
            np.array([station(px) + sign * (pole + 0.17), y, z]),
            sign * X,
            0.79,
            normal(39),
        )


def rib(w, name, px_start, px_end, angle, width):
    # Stamped rib soldered to the tube. Its ends taper beyond the outer
    # pillars, particularly clearly on the low B end of the footjoint.
    # Round both ends in plan and roll the thin edge onto the curved tube.
    # Sections are taken in the plane of the tube cross section, so the
    # underside stays seated along the full length of the rib.
    t = np.linspace(0, np.pi / 2, 20)
    cap = 18 * (1 - np.cos(t))
    straight = np.arange(px_start + 34, px_end - 18, 16)
    x = station(np.r_[px_start + cap, straight, px_end - cap[::-1]])
    fraction = np.r_[np.sin(t), np.ones(len(straight)), np.sin(t[::-1])]
    theta = np.linspace(0, 2 * np.pi, 48, endpoint=False)
    span = width * fraction[:, None]
    bevel = np.minimum(span, 1.0)
    side = np.tanh(2.5 * np.cos(theta)) / np.tanh(2.5)
    sweep = np.deg2rad(angle + (span - bevel) * side + bevel * np.cos(theta))
    radius = BODY_RADIUS - 0.07 + (0.18 * fraction[:, None]) * (1 + np.sin(theta))
    rings = np.stack(
        np.broadcast_arrays(x[:, None], radius * np.sin(sweep), radius * np.cos(sweep)),
        axis=-1,
    )
    w.surface(name, rings, SILVER)


def pad_cup(w, name, pos, n, r, kind):
    ring = kind == "ring"
    inside = RING_APERTURE_MM / 2 if ring else 0.0
    pad_inner = RING_PAD_HOLE_MM / 2 if ring else 1.35
    inner_lip = inside + 0.54 if ring else r * 0.22
    # Profile begins inside the skirt, rolls over the rim, then descends
    # into the finger dish. French cups have a continuous annular chimney.
    profile = [
        (0.50, r - 0.40),
        (0.45, r - 0.14),
        (0.62, r),
        (1.85, r),
        (2.14, r - 0.12),
        (2.43, r - 0.42),
        (2.56, r - 0.75),
        (2.57, r - 1.10),
        (2.49, 0.815 * r),
        (2.37, 0.802 * r),
        (2.23, 0.795 * r),
        (2.19, 0.783 * r),
        (2.26, 0.772 * r),
        (2.29, 0.753 * r),
        (2.19, 0.70 * r),
        (1.89, 0.59 * r),
        (1.72, 0.49 * r),
        (1.73, inner_lip),
    ]
    if kind == "thumb":
        # The B cup shows at the back and upper edge of the thumb plate.
        # Its lid has a rolled skirt and a smooth, shallow cap.
        profile = [
            (0.50, r - 0.40),
            (0.45, r - 0.18),
            (0.58, r),
            (1.76, r),
            (2.03, r - 0.12),
            (2.24, r - 0.43),
            (2.35, r - 0.85),
            (2.44, 0.75 * r),
            (2.55, 0.50 * r),
            (2.61, 0.25 * r),
            (2.64, 0),
        ]
    elif ring:
        profile += [
            (2.13, inside + 0.22),
            (2.07, inside),
            (0.10, inside),
            (0.03, inside + 0.13),
            (0.035, pad_inner + 0.40),
            (0.12, pad_inner + 0.46),
            (0.20, pad_inner + 0.37),
            (0.20, pad_inner - 0.01),
            (1.64, pad_inner - 0.01),
            (1.68, r - 0.50),
            (0.50, r - 0.40),
        ]
    else:
        profile += [(1.74, r * 0.19), (1.63, r * 0.16), (1.63, r * 0.12), (1.62, 0)]
    w.lathe(name + " key cup", pos, n, profile, sides=96)
    pad_cutout = (
        [(0.21, pad_inner), (0.21, pad_inner + 0.41), (0, pad_inner + 0.51)]
        if ring
        else [(0.14, pad_inner), (0, 1.36)]
    )
    w.lathe(
        name + " pad",
        pos,
        n,
        [
            *pad_cutout,
            (0, r - 0.96),
            (0.04, r - 0.70),
            (0.13, r - 0.42),
            (0.51, r - 0.34),
            (1.61, r - 0.49),
            (1.61 if ring else 1.10, pad_inner if ring else 0.31),
            *([(0.21, pad_inner)] if ring else []),
        ],
        PAD,
        64,
    )
    if not ring:
        w.lathe(
            name + " pad washer",
            pos,
            n,
            [(-0.18, 0), (-0.18, 0.85), (-0.11, 1.15), (-0.05, 2.16), (0.05, 2.45)],
            sides=40,
        )


def key(w, name, px, radius, kind, angle, raised, hinge, top=11.02):
    n = normal(angle)
    x = station(px)
    # At rest the lower rim of an open cup tilts away from its seat around the
    # hinge. The pad and its retaining eyelet lean with the cup as one assembly.
    closed = at(x, angle, top)
    # The low C-sharp, C and B arms approach their cups obliquely from the
    # foot end. The right-hand finger arms lean slightly the other way.
    axial_offset = (
        2.3
        if hinge == FOOT
        else 1.45
        if hinge == TRILL
        else -0.32
        if kind == "ring"
        else 0
    )
    pivot = np.array([x + axial_offset, *hinge])
    offset = closed - pivot
    opening_sign = np.sign(np.dot(np.cross(X, offset), n))
    tilt = np.deg2rad(9.7) * opening_sign if raised else 0.0
    c, s = np.cos(tilt), np.sin(tilt)
    rot = np.array([[1.0, 0, 0], [0, c, -s], [0, s, c]])
    pos = pivot + rot @ offset
    n = rot @ n
    r = radius
    if kind == "touch":
        # Shallow, solid finger dish. The C-sharp pad is on the other end
        # of this hinge barrel and the tube below this touch is unperforated.
        w.lathe(
            name + " touch",
            pos,
            n,
            [
                (0.96, 0),
                (0.97, 0.68 * r),
                (1.13, 0.86 * r),
                (1.63, r - 0.21),
                (2.05, r),
                (2.38, r - 0.18),
                (2.53, r - 0.55),
                (2.51, r - 0.94),
                (2.38, r - 1.30),
                (2.22, r - 1.48),
                (1.86, 0.65 * r),
                (1.63, 0.34 * r),
                (1.61, 0),
            ],
            sides=96,
        )
    else:
        pad_cup(w, name, pos, n, r, kind)
    # The pointed overlay narrows to a leaf over the cup. Open-key arms join
    # the outer skirt, leaving the central perforation completely clear.
    to_cup = pos - pivot
    towards = unit(to_cup - n * np.dot(to_cup, n))
    edge = pos - towards * (r - 0.45) + n * 1.77
    sleeve_radius = 1.24 if hinge == G_SHARP else 1.38
    # The shoulder on an open ring flares into the skirt. The closed key has
    # a single much narrower spine which rides over the rim into the dish.
    if kind == "point":
        if name == "F-sharp":
            # The shake lever crosses this shoulder independently. The arm
            # stays close to the tube before turning up at the cup skirt.
            shoulder = [
                [x, -8.45, 10.1],
                [x, -5.75, 12.0],
                pos - towards * (r - 0.60) + n * 1.98,
            ]
        elif hinge == G_SHARP:
            # The rear key passes on the body side of the long trill sleeve.
            # Leave room for its shoulder to swing outward as the cup opens.
            shoulder = [
                [x, -11.85, 0.45],
                [x, -13.1, -1.80],
                edge + n * 0.54,
            ]
        else:
            shoulder = [
                pivot + 0.48 * (edge - pivot) + n * 0.42,
                edge - towards * 1.65 + n * 0.29,
                edge + n * 0.67,
            ]
        spine = [
            pivot,
            *shoulder,
            pos - towards * (r * 0.72) + n * 2.47,
            pos - towards * (r * 0.40) + n * 2.12,
            pos + n * 1.68,
        ]
        w.forging(
            name + " pointed arm",
            spine,
            [1.40, 1.25, 1.12, 1.13, 0.85, 0.49, 0.09],
            [sleeve_radius + 0.24, 0.98, 0.81, 0.63, 0.48, 0.29, 0.10],
            profile=3.0,
            sleeve_radius=sleeve_radius,
        )
    else:
        shoulder = pos - towards * (r * 0.74) + n * 1.44
        w.forging(
            name + " forged shoulder",
            [
                pivot,
                pivot + 0.37 * (edge - pivot) + n * 0.40,
                edge - towards * 2.30,
                edge,
                shoulder,
            ],
            [1.48, 1.31, 1.88, 0.42 * r, 0.57 * r],
            [sleeve_radius + 0.24, 0.90, 0.84, 0.76, 0.45],
            profile=2.7,
            sleeve_radius=sleeve_radius,
        )


def touch(w, name, coordinates, widths, depths, across=X, profile=2.0, end_round=1.0):
    w.forging(
        name,
        [np.array([station(px), y, z]) for px, y, z in coordinates],
        widths,
        depths,
        across,
        profile=profile,
        end_round=end_round,
    )


def thumb_action(w):
    # The shared thumb screw runs across the bore, into the trill post.
    # B carries the pad cup. The narrower B-flat lever pivots beside it and
    # continues past the screw to the foot that operates the B-flat mechanism.
    angle = -137
    n = normal(angle)
    axis = THUMB_AXIS
    # The transverse post sits alongside the uninterrupted trill mechanism.
    end_post = np.array([station(1468), -15.68, -1.90])
    pivot = THUMB_ORIGIN
    outer = pivot - 7.3 * axis
    for name, center, ball, foot in [
        ("Inner thumb post", end_post, 2.24, 2.40),
        ("Outer thumb post", outer, 2.05, 2.45),
    ]:
        radial = center - X * center[0]
        height = np.linalg.norm(radial)
        crown = np.linspace(-np.pi / 3, np.pi / 2, 20)
        w.lathe(
            name,
            center,
            radial / height,
            [
                (9.2 - height, 0),
                (9.35 - height, foot),
                (9.88 - height, foot * 0.79),
                (10.4 - height, 1.27),
                (-ball - 0.20, 1.08),
                *zip(ball * np.sin(crown), ball * np.cos(crown)),
            ],
        )
    # Each rounded post has a flat bearing face next to its rotating sleeve.
    posts = {"Outer thumb post", "Inner thumb post"}
    w.bores.append((pivot - 6.75 * axis, pivot + 10.00 * axis, 2.45, posts))
    w.lathe(
        "Transverse thumb screw",
        outer - 1.99 * axis,
        axis,
        [(0, 0), (0, 0.74), (0.12, 0.81), (21.5, 0.81), (21.5, 0)],
        STEEL,
        36,
    )
    w.bores.append((outer - 2.30 * axis, end_post + 1.24 * axis, 0.84, posts))
    w.bores.append((outer - 0.75 * axis, outer + 19.2 * axis, 0.84, w.key_blanks))
    for name, a, b in [("B", -6.70, 2.72), ("B-flat", 2.78, 9.95)]:
        w.lathe(
            f"{name} thumb hinge {a}",
            pivot,
            axis,
            [
                (a, 0.80),
                (a, 1.43),
                (a + 0.24, 1.55),
                (b - 0.24, 1.55),
                (b, 1.43),
                (b, 0.80),
            ],
            sides=40,
        )

    # In the open position the pad face rotates with the lever about that screw.
    seat = at(station(1348), angle, 10.94)
    rot = np.deg2rad(5.4)

    def lifted(v):
        return (
            v * np.cos(rot)
            + np.cross(axis, v) * np.sin(rot)
            + axis * np.dot(axis, v) * (1 - np.cos(rot))
        )

    cup = pivot + lifted(seat - pivot)
    face = lifted(n)
    pad_cup(w, "Thumb B", cup, face, 8.0, "thumb")

    def back(px, radius, across):
        return at(station(px), angle, radius, across)

    w.forging(
        "B thumb cup arm",
        [
            pivot - 3.1 * axis,
            back(1440, 12.25, -3.15),
            back(1401, 12.37, -2.16),
            back(1384, 12.32, -1.8),
            cup + face * 0.45 + 6.8 * X,
        ],
        [1.50, 1.37, 1.44, 2.38, 2.67],
        [0.98, 0.86, 0.78, 0.77, 0.70],
        axis,
    )

    # Axial stations and the two edges of the silver in the rear 482H photo.
    # Register the photograph on the spindle ends and B cup. The oblique
    # photograph resolves the thin playing faces and the rise over the axle.
    # The straight inner edge of B runs alongside the slender B-flat shank.
    def thumb_blank(name, stations, end_contact=False):
        section = np.array(stations, dtype=float)
        section[:, 0] = station(section[:, 0])
        w.thumb_blank(
            name,
            section,
            n,
            axis,
            (THUMB_FACE, THUMB_NORMAL, THUMB_TIP_RADIUS) if end_contact else None,
        )

    # Station, outside edge, inside edge, mid-plane height, half-thickness.
    thumb_blank(
        "B natural thumb touch",
        [
            (1367.0, -3.60, -3.60, 18.80, 0),
            (1367.2, -4.25, -2.94, 18.80, 0.24),
            (1368.2, -5.22, -1.32, 18.81, 0.48),
            (1370.2, -6.00, 0.28, 18.85, 0.62),
            (1373.4, -6.72, 1.50, 18.89, 0.68),
            (1378.5, -7.34, 2.12, 18.92, 0.68),
            (1387.0, -7.62, 2.35, 18.84, 0.68),
            (1400.0, -7.55, 2.43, 18.59, 0.70),
            (1415.0, -7.12, 2.40, 18.04, 0.72),
            (1427.0, -6.04, 2.32, 17.45, 0.73),
            (1436.0, -4.39, 2.26, 16.87, 0.75),
            (1447.0, -2.14, 2.02, 15.92, 0.76),
            (1458.0, -1.00, 1.62, 14.66, 0.76),
            (1468.0, -1.06, 1.23, 12.96, 0.77),
            (1470.4, -0.68, 0.82, 12.54, 0.60),
            (1472.0, 0.09, 0.09, 12.38, 0),
        ],
    )

    # The rounded B-flat head, straight shank and rocker tail are one piece.
    # A single polished skin runs through the tight shoulder beside B natural.
    thumb_blank(
        "Briccialdi B-flat thumb touch",
        [
            (1323.0, -1.35, -1.35, 18.81, 0),
            (1323.2, -2.17, -0.46, 18.81, 0.23),
            (1324.3, -3.87, 1.17, 18.83, 0.51),
            (1327.2, -5.32, 2.88, 18.86, 0.72),
            (1333.0, -6.79, 4.52, 18.89, 0.82),
            (1343.0, -7.42, 5.51, THUMB_TOUCH_HEIGHT, 0.86),
            (1349.0, -7.28, 5.67, THUMB_TOUCH_HEIGHT, 0.86),
            (1355.3, -6.74, 5.74, 18.89, 0.86),
            (1359.4, -5.75, 5.77, 18.88, 0.86),
            (1360.8, -4.51, 5.80, 18.87, 0.86),
            (1362.0, -1.43, 5.83, 18.87, 0.86),
            (1363.7, 0.76, 5.85, 18.86, 0.86),
            (1367.0, 2.42, 5.87, 18.85, 0.86),
            (1373.3, 3.40, 5.88, 18.81, 0.85),
            (1384.0, 3.63, 5.89, 18.73, 0.84),
            (1404.0, 3.74, 5.91, 18.45, 0.86),
            (1438.0, 3.12, 5.48, 16.76, 0.86),
            (1456.0, 2.32, 4.88, 14.79, 0.88),
            (1468.0, 1.83, 4.39, 13.02, 0.91),
            (1479.0, 1.81, 4.30, 12.24, 0.86),
            (1500.0, 1.90, 4.15, 11.91, 0.78),
            (1524.0, 2.15, 4.36, 12.30, 0.71),
            (1542.0, 2.45, 4.52, 12.32, 0.76),
        ],
        end_contact=True,
    )

    # A leaf spring sits against the underside of the thumb key. Its free
    # tip bears on the rib below the lever, visible when viewed end-on.
    leaf_root = back(1431, 12.84, -3.1)
    w.forging(
        "Thumb flat spring",
        [
            leaf_root,
            back(1420, 11.59, -3.2),
            back(1401, 10.37, -3.4),
            back(1388, 9.40, -3.25),
        ],
        [0.72, 0.75, 0.64, 0.48],
        [0.11, 0.11, 0.10, 0.08],
        axis,
        STEEL,
        profile=3.3,
    )
    w.lathe(
        "Thumb spring screw",
        leaf_root + 0.17 * n,
        -n,
        [
            (-0.77, 0),
            (-0.77, 0.35),
            (0, 0.35),
            (0, 0.53),
            (0.27, 0.61),
            (0.34, 0.58),
            (0.36, 0),
        ],
        STEEL,
        32,
    )
    thumb_contact = THUMB_BB_CONTACT
    w.forging(
        "Thumb B pickup shoe",
        [cup + 6.2 * X + face * 0.9, cup + face * 2.35, thumb_contact - n * 0.84],
        [1.29, 1.30, 1.51],
        [0.62, 0.55, 0.44],
        axis,
    )
    w.lathe(
        "Thumb B pickup cork",
        thumb_contact - n * 0.58,
        n,
        [(0, 0), (0, 1.02), (0.31, 1.03), (0.58, 0.98), (0.58, 0)],
        CORK,
        32,
    )

    # The silver finger on the front action bears against the cushioned tail.
    # It passes inside the trill rail and stays clear of the body.
    w.forging(
        "B-flat bridge",
        [
            [station(1553), *MAIN],
            [station(1553), -13.25, 2.4],
            back(1555, 12.85, 6.71),
            THUMB_LANDING - 1.58 * THUMB_NORMAL,
            THUMB_LANDING - 0.41 * THUMB_NORMAL,
        ],
        [1.4, 1.10, 1.09, 1.21, 1.40],
        [0.81, 0.68, 0.62, 0.56, 0.67],
        end_round=0,
    )
    w.lathe(
        "B-flat bridge cushion",
        THUMB_LANDING - 0.44 * THUMB_NORMAL,
        THUMB_NORMAL,
        [(0, 0), (0, 1.62), (0.13, 1.72), (0.44, 1.65), (0.44, 0)],
        CORK,
        28,
    )


# Paired edges in the Yamaha studio projection. Follow the bent key as one
# stamping from the sleeve around the elbow and across the player's finger.
# The long faces sit on a shallow inclined plane. Only the rim is rolled.
def spatula(w, name, sections, half_thickness=0.34):
    w.key_blanks.add(name)
    edges = np.array(sections, dtype=float).reshape(-1, 2, 3)
    edges[:, :, 0] = station(edges[:, :, 0])
    edges[:, :, 1] = (119 - edges[:, :, 1]) / 4
    centers = edges.mean(axis=1)
    knots = np.r_[0, np.cumsum(np.linalg.norm(np.diff(centers, axis=0), axis=1))]
    samples = np.linspace(0, knots[-1], int(knots[-1] * 5))
    left, right = PchipInterpolator(knots, edges)(samples).transpose(1, 0, 2)
    center = (left + right) / 2
    radius = (right - left) / 2
    length = np.linalg.norm(radius, axis=1)
    tangent = unit(np.gradient(center, axis=0))
    up = unit(np.cross(radius, tangent))
    if up[len(up) // 2, 2] < 0:
        up = -up
        radius = -radius
    # A constant-radius edge leaves the middle of the touch almost flat.
    t = np.linspace(0, 2 * np.pi, 96, endpoint=False)
    bevel = np.minimum(half_thickness, length * 0.50)
    inset = np.minimum(1, bevel / length)
    facing = np.tanh(5 * np.cos(t)) / np.tanh(5)
    u = (1 - inset[:, None]) * facing + inset[:, None] * np.cos(t)
    h = bevel[:, None] * np.sin(t) + 0.11 * (1 - u * u)
    rings = (
        center[:, None, :]
        + radius[:, None, :] * u[:, :, None]
        + up[:, None, :] * h[:, :, None]
    )
    # With u across the strip and v up, their cross product is -tangent.
    rings = rings[:, ::-1]
    root = np.broadcast_to(rings[0].mean(axis=0), rings[:1].shape)
    # Continue the rolled rim around the free tip. Its two last surveyed
    # edge points are still a fraction of a millimetre apart.
    tip = center[-1]
    extension = min(half_thickness, length[-1]) * tangent[-1]
    end = [
        tip + np.cos(a) * (rings[-1] - tip) + np.sin(a) * extension
        for a in np.linspace(0, np.pi / 2, 10)[1:]
    ]
    w.surface(name, np.concatenate((root, rings, end)), SILVER)


def touch_outline(edges, samples_per_mm):
    """Sample opposing flanks from the shank to their shared tangent at the tip."""
    # Follow the photo outline out along the arm and back round the nose. A
    # single spline gives both flanks the same tangent where they meet.
    left, right = edges.transpose(1, 0, 2)
    outline = np.vstack((left[:-1], edges[-1].mean(axis=0), right[-2::-1]))
    arc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(outline, axis=0), axis=1))]
    curve = CubicSpline(arc, outline, bc_type="natural")
    nose = len(left) - 1
    # Pair corresponding landmarks around the inner and outer bends.
    span = np.maximum(np.diff(arc[: nose + 1]), np.diff(arc[nose:])[::-1])
    count = np.ceil(span * samples_per_mm)

    index = np.r_[0, np.cumsum(count)]
    samples = np.arange(index[-1] + 1)
    left_t = np.interp(samples, index, arc[: nose + 1])
    right_t = np.interp(samples, index, arc[nose:][::-1])
    tangents = np.stack((curve(left_t, 1), curve(right_t, 1)), axis=1)
    return curve(left_t), curve(right_t), tangents


def shake_touch(w, sections):
    """Roll a continuous edge around the side B-flat lever and its rounded fingertip."""
    name = "Side B-flat touch"
    w.key_blanks.add(name)
    edges = np.array(sections).reshape(-1, 2, 3)
    edges[:, :, 0] = station(edges[:, :, 0])
    edges[:, :, 1] = (119 - edges[:, :, 1]) / 4
    left, right, tangents = touch_outline(edges, samples_per_mm=7)
    across = np.linspace(0, 1, 19)[None, :, None]
    # The finger surface rises across the tube and crowns gently lengthwise.
    # Its height over the connector is taken from the fitted lever at rest.
    crown = CubicSpline(
        [-10.5, -8.5, -7, -5.5, -4, -2.5, -1.2, 0, 1.0],
        [16.99, 17.58, 18.06, 18.58, 19.04, 19.34, 19.43, 19.35, 19.22],
        bc_type="natural",
    )

    def skin(left, right):
        face = left[:, None] * (1 - across) + right[:, None] * across
        x, y, z = np.moveaxis(face, -1, 0)
        dx = x - station(1820)
        mix = np.clip((x - station(1792)) / (station(1810) - station(1792)), 0, 1)
        z += mix**2 * (3 - 2 * mix) * (crown(y) - 0.012 * dx**2 - z)
        up = unit(np.cross(np.gradient(face, axis=1), np.gradient(face, axis=0)))
        # At the nose the width vanishes. Use the tangent plane of the crown.
        up[-1] = unit(np.array([0.024 * dx[-1, 0], -crown(y[-1, 0], 1), 1]))
        outward = unit(np.cross(up[:, [0, -1]], tangents))
        return face, up, outward

    face, _, outward = skin(left, right)
    bevel = 0.62
    core = face[:, [0, -1]] - bevel * outward
    w.rolled_plate(name, *skin(core[:, 0], core[:, 1]), bevel)


def g_sharp_touch(w):
    """A shallow spoon with a continuous radius from its shank around the fingertip."""
    name = "G-sharp spoon and shank"
    w.key_blanks.add(name)
    # Left and right silhouettes on Yamaha's front plate, traced from the shank.
    py, left_px, right_px = np.array(
        [
            (120, 1632, 1642),
            (103, 1632.4, 1642.5),
            (79, 1632.2, 1641.8),
            (70, 1631.4, 1640.9),
            (64, 1629.5, 1640.1),
            (59, 1624.5, 1639.7),
            (54, 1608, 1639.1),
            (50, 1593.3, 1638.3),
            (44, 1581.8, 1636.5),
            (36, 1574.9, 1633.2),
            (30, 1571.8, 1629.7),
            (25, 1570.9, 1626.3),
            (20, 1571.4, 1620.7),
            (14, 1573.9, 1611.7),
            (10.3, 1579.1, 1601.6),
            (8.5, 1589.1, 1589.1),
        ]
    ).T
    y = (119 - py) / 4
    edges = np.stack(
        [np.column_stack((station(x), y)) for x in (left_px, right_px)], axis=1
    )
    left, right, tangent = touch_outline(edges, samples_per_mm=4)

    # Fit the rise along the shank independently of the changing width at
    # the shoulder. The finger face has a slight dish across its length.
    height = CubicSpline(
        [-0.25, 4, 10, 15, 20, 25, 28],
        [13.8, 14.39, 14.33, 13.70, 12.22, 9.91, 8.53],
        bc_type="natural",
    )
    spine = CubicSpline(
        [-0.25, 9, 15, 20, 24, 28],
        station(np.array([1637, 1636, 1631, 1609, 1597, 1589])),
        bc_type="natural",
    )
    dish = 0.010
    across = np.linspace(0, 1, 17)[None, :, None]

    def skin(left, right):
        x, y = np.moveaxis(
            left[:, None] * (1 - across) + right[:, None] * across, -1, 0
        )
        dx = x - spine(y)
        face = np.stack((x, y, height(y) + dish * dx**2), axis=-1)
        zx = 2 * dish * dx
        zy = height(y, 1) - zx * spine(y, 1)
        up = unit(np.stack((-zx, -zy, np.ones_like(x)), axis=-1))
        tz = zx[:, [0, -1]] * tangent[:, :, 0] + zy[:, [0, -1]] * tangent[:, :, 1]
        outward = unit(np.cross(up[:, [0, -1]], np.dstack((tangent, tz))))
        return face, up, outward

    radius = 0.56
    face, _, outward = skin(left, right)
    core = (face[:, [0, -1]] - radius * outward)[:, :, :2]
    w.rolled_plate(name, *skin(core[:, 0], core[:, 1]), radius)


def body_action(w):
    rib(w, "Main post rib", 1120, 2140, -57, 14)
    rib(w, "Trill post rib", 991, 2095, -85, 14)
    rail(
        w,
        "Main",
        MAIN,
        [1170, 1363, 1752, 2127],
        [1449, 1539, 1562, 1714, 1801, 1905, 1918, 2006, 2061],
    )
    rail(w, "Trill", TRILL, [1038, 2077], [1129, 1945])
    rail(w, "G-sharp", G_SHARP, [1601, 1739], [])
    for args in BODY_KEYS:
        key(w, *args, MAIN)
    key(w, "Left index C", 1345, 7.24, "touch", 23, True, MAIN)
    for name, px in TRILL_VENTS:
        key(w, name, px, 5.76, "point", TRILL_ANGLE, False, TRILL, 10.94)
    thumb_action(w)
    key(w, "Closed G-sharp", 1685, 8.6, "point", -132, False, G_SHARP, 10.94)
    # This paddle and its rear cup share a short independent steel. The arm
    # passes between G1 and G2 as it rises over the tube to the little finger.
    touch(
        w,
        "G-sharp lever root",
        [
            (1632, *G_SHARP),
            (1634, -10.2, 7.0),
            (1636, -8.0, 9.64),
            (1637, -4.4, 12.15),
            (1637, 0.15, 13.82),
        ],
        [1.32, 1.25, 1.17, 1.18, 1.24],
        [0.94, 0.88, 0.81, 0.78, 0.74],
    )
    g_sharp_touch(w)
    for label, px in [("D trill", 1937), ("D-sharp trill", 2049)]:
        # A continuous teardrop and shank. The shank sweeps behind the higher
        # main hinge, then up into the gap between the right-hand ring keys.
        rows = [
            (98.9, 0.3, 0.3, 15.91),
            (100.3, -4.8, 5.1, 16.02),
            (104, -8.2, 8.7, 16.00),
            (111, -9.6, 10.0, 15.88),
            (122, -9.1, 8.6, 15.52),
            (135, -8.5, 4.8, 14.67),
            (145, -7.9, -0.2, 13.50),
            (151, -8.2, -2.8, 12.42),
            (158, -9.3, -3.9, 8.48),
            (167, -10.0, -4.9, 3.61),
            (173, -10.4, -5.0, 2.95),
            (180, -10.6, -4.9, 1.95),
        ]
        blade(
            w,
            label + " touch and stem",
            [(y, px + a, px + b, z) for y, a, b, z in rows],
            thickness=0.81,
        )

    # The shake lever is a single bent strip. Its long edge passes over
    # the F-sharp arm, level with the root of the widened finger touch.
    shake_touch(
        w,
        [
            (1724.8, 170.1, 7.36, 1734.3, 170.1, 7.36),
            (1724.8, 168.81, 9.7, 1734.3, 168.81, 9.7),
            (1726.4, 162.98, 13.05, 1734.8, 165.08, 13.05),
            (1729.5, 156.39, 15.4, 1737.2, 161.77, 15.29),
            (1734, 151.54, 16.28, 1740.3, 159.02, 16.17),
            (1740.3, 148.8, 16.69, 1745.6, 157.39, 16.58),
            (1750, 148.4, 16.79, 1751.4, 157.2, 16.67),
            (1780, 148.4, 16.8, 1780, 157.2, 16.68),
            (1796, 148.3, 16.88, 1797, 157.3, 16.76),
            (1802.7, 147.1, 17.46, 1805.4, 157.3, 17.17),
            (1806.4, 144.2, 18.01, 1815, 156.2, 17.32),
            (1807.5, 139.0, 18.54, 1823.8, 153.4, 17.38),
            (1807.7, 134.6, 18.95, 1829.1, 148.1, 17.84),
            (1808.2, 130.6, 19.18, 1832, 141.8, 18.43),
            (1809.6, 126.0, 19.3, 1832.5, 136.1, 18.96),
            (1812.7, 122.2, 19.32, 1832.0, 130.4, 19.25),
            (1816.5, 120.0, 19.3, 1829.7, 125.2, 19.26),
            (1820.5, 119.3, 19.28, 1825.7, 120.9, 19.25),
            (1822.4, 119.6, 19.27, 1823.3, 119.9, 19.26),
        ],
    )
    # From the front the F connector disappears behind the B-flat shake
    # touch. Its finger and the cushioned lug on the back of the touch
    # are visible separately from the shaft side.
    touch(
        w,
        "F to B-flat connector",
        [
            (1813, *MAIN),
            (1813, -11.10, 9.6),
            (1814, -8.55, 12.02),
            (1816, -6.85, 14.7),
            (1819, -6.30, 14.60),
            (1819, -6.30, 13.74),
        ],
        [1.32, 1.21, 1.09, 1.01, 0.87, 0.78],
        [0.97, 0.87, 0.73, 0.63, 0.67, 0.64],
        end_round=0,
    )
    touch(
        w,
        "B-flat back connector lug",
        [
            (1827, -6.56, 17.69),
            (1827, -6.23, 15.45),
            (1827, -6.12, 13.42),
            (1824, -6.25, 12.72),
            (1819, -6.30, 12.84),
        ],
        [1.08, 0.84, 0.70, 0.56, 0.69],
        [0.67, 0.66, 0.62, 0.45, 0.48],
    )
    w.lathe(
        "F to B-flat cushion",
        [station(1819), -6.30, 13.20],
        normal(0),
        [(0, 0.76), (0.17, 0.81), (0.53, 0.78), (0.54, 0)],
        CORK,
        32,
    )
    # The seated cork is sandwiched between two metal parts. The outer
    # arm belongs to one sleeve and bears on a tab of the adjacent key.
    for px, length, heel in CLUTCHES:
        x = station(px)
        end = np.array([x, MAIN[0] + length, MAIN[1] + 4.2])
        face = normal(18)
        w.forging(
            f"Clutch arm {px}",
            [
                [x, *MAIN],
                [x, MAIN[0] - 0.24, MAIN[1] + 2.25],
                [x, MAIN[0] + 0.68, MAIN[1] + 4.39],
                end,
            ],
            [1.32, 1.12, 1.09, 1.26],
            [0.85, 0.77, 0.76, 0.68],
            profile=3.0,
        )
        w.lathe(
            f"Clutch cushion {px}",
            end - face * 0.45,
            -face,
            [(0, 0.78), (0.56, 0.90), (0.64, 0.88), (0.65, 0)],
            CORK,
            32,
        )
        landing = end - 1.10 * face
        if px == 1461:
            w.forging(
                "B-flat and A connector",
                [
                    [station(heel), *MAIN],
                    [station(heel), -10.65, 9.02],
                    [station(heel + 4), -8.7, 9.64],
                    landing - 0.73 * face,
                    landing,
                ],
                [1.22, 1.05, 0.73, 0.80, 0.87],
                [0.72, 0.64, 0.51, 0.56, 0.72],
                normal(4),
                profile=3.2,
                end_round=0,
            )
        else:
            # Broader stamped part seen behind the finger ring. The free tip
            # is counterbent underneath the screw-bearing arm.
            root = np.array([station(heel), *MAIN])
            w.forging(
                f"F-sharp connection plate {px}",
                [
                    root,
                    root + [0, 1.15, -1.62],
                    [station(heel), -11.15, 5.38],
                    [x + np.sign(heel - px) * 2.40, -11.04, 5.32],
                    [
                        x + np.sign(heel - px) * 0.70,
                        landing[1] - 0.85,
                        landing[2] - 1.7,
                    ],
                    landing - 0.85 * face,
                    landing,
                ],
                [1.02, 1.20, 1.36, 1.31, 1.23, 1.22, 1.09],
                [0.64, 0.62, 0.59, 0.56, 0.53, 0.79, 0.84],
                normal(5),
                profile=3.2,
                end_round=0,
            )
        w.slotted_screw(
            f"Regulating screw {px}",
            end + face * 0.69,
            face,
            0.63,
            unit(X + normal(108)),
        )

    # Stop foot of the upstream C-sharp key. Its cork settles on the tube
    # when the spring raises the left-index touch.
    x = station(1256)
    rest = at(x, -49, 9.63)
    w.forging(
        "C-sharp key stop foot",
        [[x, *MAIN], [x, -10.65, 8.67], rest + 1.12 * normal(-49)],
        [1.28, 1.03, 1.28],
        [0.82, 0.71, 0.59],
    )
    w.lathe(
        "C-sharp stop cork",
        rest,
        normal(-49),
        [(0, 1.05), (0.56, 1.12), (0.65, 1.05), (0.65, 0)],
        CORK,
        32,
    )
    for hinge, post, catch, clock in [
        (G_SHARP, 1739, 1666, 62),
        (MAIN, 1170, 1239, 0),
        (MAIN, 1363, 1454, 0),
        (MAIN, 1363, 1408, -20),
        (MAIN, 1752, 1679, 12),
        (MAIN, 1752, 1840, -32),
        (MAIN, 1752, 1786, 30),
        (MAIN, 2127, 1994, -18),
        (MAIN, 2127, 2085, 28),
        (TRILL, 1038, 1084, -28),
        (TRILL, 1038, 1146, 28),
    ]:
        needle_spring(w, hinge, post, catch, clock)


def needle_spring(w, hinge, post, catch, clock=0):
    # The wire starts in a fixed post and bears against a lug on a movable
    # sleeve. On the B foot these are visible between the two hinge lines.
    axle = np.array([0.0, *hinge])
    out = unit(axle)
    tangent = np.cross(X, out)
    direction = -out * np.cos(np.deg2rad(clock)) + tangent * np.sin(np.deg2rad(clock))
    # At the head the two trill springs seat in separate bores in the first
    # post. Their catches reach back from the two independently rotating keys.
    reach = (3.40 if catch == 1084 else 4.65) if hinge == TRILL else 2.15
    root = (
        X * station(post)
        + axle
        - out * (reach - 0.46)
        + tangent * (0.95 * np.sin(np.deg2rad(clock)))
    )
    end = X * station(catch) + axle + direction * reach + tangent * 0.30
    w.forging(
        f"Needle spring {post} to {catch}",
        [root, root * 0.55 + end * 0.45 + tangent * 0.29, end],
        [0.19, 0.16, 0.12],
        [0.19, 0.16, 0.12],
        out,
        STEEL,
    )
    w.lathe(
        f"Spring catch {post} to {catch}",
        X * station(catch) + axle,
        unit(end - X * station(catch) - axle),
        [
            (0.90, 0.42),
            (reach - 0.28, 0.45),
            (reach - 0.08, 0.53),
            (reach + 0.05, 0.40),
            (reach + 0.05, 0),
        ],
        sides=24,
    )


def blade(w, name, stations, thickness):
    """Continuous silver from the round fingertip to its shank, in Yamaha's front view."""
    w.key_blanks.add(name)
    rows = np.asarray(stations)
    along = rows[:, 0]
    # The width of a round tip grows with the square root of the distance
    # from its pole. A last finite-width section and flat cap leave a notch.
    knots = np.sqrt(along - along[0])
    t = np.linspace(0, knots[-1], 151)
    py = along[0] + t**2
    left, right = CubicSpline(knots, station(rows[:, 1:3]), bc_type="natural")(t).T
    z = CubicSpline(along, rows[:, 3], bc_type="natural")(py)
    y = (119 - py) / 4
    theta = np.linspace(0, 2 * np.pi, 64, endpoint=False)
    # Round the edge over its physical thickness, even where the shoulder
    # narrows quickly. Offset in the plane of the outline on both flanks.
    inset = thickness**2 - (y[:, None] - y) ** 2
    reach = np.sqrt(inset.clip(min=0))
    inner_left = np.max(np.where(inset >= 0, left + reach, -np.inf), axis=1)
    inner_right = np.min(np.where(inset >= 0, right - reach, np.inf), axis=1)
    middle = np.clip((inner_left + inner_right) / 2, left, right)
    inner_left = np.minimum(inner_left, middle)
    inner_right = np.maximum(inner_right, middle)
    side = np.cos(theta)
    outer = np.where(side > 0, right[:, None], left[:, None])
    inner = np.where(side > 0, inner_right[:, None], inner_left[:, None])
    edge = np.abs(np.sin(theta))
    x = (
        middle[:, None]
        + (inner - middle[:, None]) * side**2
        + (outer - inner) * (1 - edge)
    )
    # Carry the radius around the end of the blade in the longitudinal
    # plane as well.
    nose = np.maximum(1 - (y[0] - y) / thickness, 0)
    depth = thickness * np.sqrt(1 - nose**2)
    height = z[:, None] + depth[:, None] * np.sign(np.sin(theta)) * np.sqrt(
        1 - (1 - edge) ** 2
    )
    rings = np.stack(np.broadcast_arrays(x, y[:, None], height), axis=-1)
    heel = np.broadcast_to(rings[-1].mean(axis=0), rings[-1:].shape)
    w.surface(name, np.concatenate((rings, heel)), SILVER)


def foot_action(w):
    # All four keys turn on one steel. The five soldered posts mark the ends
    # of the four independent hinge sleeves on the Yamaha, crown to outlet.
    rib(w, "Foot post rib", 2159, 2692, 19, 17)
    posts = [2177, 2266, 2401, 2517, 2658]
    rail(w, "Foot", FOOT, posts, [])
    for args in FOOT_KEYS:
        key(w, *args, FOOT, 11.12)

    spatula(
        w,
        "E-flat spatula and arm",
        [
            (2192, 100, 18.3, 2203, 100, 18.3),
            (2191, 110, 19.1, 2203, 110, 19.2),
            (2190, 125, 19.34, 2202, 125, 19.52),
            (2186, 134, 19.36, 2202, 134, 19.62),
            (2176, 139.5, 19.16, 2201.7, 140.5, 19.56),
            (2164, 147, 18.8, 2201.1, 148, 19.30),
            (2158.4, 154, 18.45, 2200.7, 155, 19.04),
            (2156.7, 167, 17.90, 2200, 167, 18.52),
            (2157, 180, 17.35, 2199, 180, 17.96),
            (2159.3, 187.8, 17.02, 2197.2, 187.8, 17.55),
            (2165, 192.4, 16.91, 2193.3, 192.4, 17.30),
            (2171, 193.9, 16.91, 2188.4, 193.9, 17.16),
            (2177.5, 194.4, 16.96, 2181, 194.4, 17.02),
        ],
    )
    touch(
        w,
        "E-flat return foot",
        [
            (2197, -2.95, 18.75),
            (2197, -3.18, 17.2),
            (2193, -3.40, 13.3),
            (2194, -3.45, 11.06),
        ],
        [1.3, 1.20, 0.85, 1.16],
        [0.73, 0.65, 0.56, 0.52],
    )
    w.lathe(
        "E-flat lever stop cork",
        [station(2194), -3.45, 10.87],
        [0, 0, -1],
        [(0, 1.04), (1.0, 1.11), (1.62, 1.0), (1.62, 0)],
        CORK,
        32,
    )

    spatula(
        w,
        "C-sharp spatula",
        [
            (2298, 100.9, 18.22, 2310, 100.9, 18.22),
            (2297.7, 115, 19.05, 2309, 115, 19.15),
            (2296, 142, 19.32, 2308, 143, 19.43),
            (2295, 154, 19.2, 2307.2, 158, 19.35),
            (2293.5, 158.8, 19.15, 2306.8, 169.5, 19.1),
            (2287.5, 159.1, 19.04, 2297, 170.5, 18.94),
            (2277, 157.5, 18.98, 2282, 171, 18.70),
            (2267, 158.4, 18.9, 2271.5, 178.5, 18.39),
            (2256, 161.0, 18.84, 2261, 186.6, 18.11),
            (2244, 162.6, 18.74, 2247, 191.6, 17.92),
            (2230, 162.7, 18.64, 2231, 193.3, 17.79),
            (2217, 161.8, 18.6, 2217, 192.3, 17.76),
            (2208, 160.8, 18.61, 2207, 189, 17.8),
            (2204.1, 162.4, 18.53, 2203.4, 185.1, 17.9),
            (2203.1, 166.4, 18.41, 2202.8, 181.6, 18.0),
            (2202.4, 172.6, 18.23, 2202.4, 176.8, 18.13),
        ],
    )
    # Depressing the C roller picks up C-sharp at this corked overlap.
    # The gizmo can lower the B cup while the other two stay raised.
    touch(
        w,
        "C-sharp pickup under C roller",
        [(2303, -7.2, 19.30), (2301, -7.32, 19.70), (2299, -7.48, 20.02)],
        [0.85, 0.84, 1.0],
        [0.46, 0.42, 0.40],
        across=normal(90),
    )
    w.lathe(
        "C-sharp pickup cork",
        [station(2299), -7.48, 20.32],
        normal(0),
        [(0, 0.7), (0.38, 0.82), (0.44, 0.78), (0.45, 0)],
        CORK,
        32,
    )

    # The long low-B bridge lies above the shorter C bridge. Neither is a
    # body-mounted axle. At the outlet end each bends back to its own sleeve.
    for name, crank, heel, bridge_y, bridge_z, roller_y, roller_z in [
        ("Low B", 2277, 2536, 9.0, 21.02, -2.18, 24.44),
        ("Low C", 2291, 2418, 6.45, 20.50, -7.48, 21.76),
    ]:
        w.spindle(
            name + " bridge",
            station(crank + 4.8),
            station(heel),
            bridge_y,
            bridge_z,
            1.10,
        )
        touch(
            w,
            name + " bridge heel",
            [
                (heel, bridge_y, bridge_z),
                (heel, bridge_y - 0.40, bridge_z - 0.22),
                (heel, 5.3, FOOT[1] + 0.5),
                (heel, *FOOT),
            ],
            [1.32, 1.35, 1.29, 1.33],
            [1.08, 1.02, 0.93, 1.00],
        )

        # Barrel and pintle run along the tube. The roller turns on this short
        # pin and shoulders against the boss of its lever, with a visible seam.
        origin = np.array([station(2201.6), roller_y, roller_z])
        w.lathe(
            name + " roller pintle",
            origin,
            X,
            [
                (0.01, 0),
                (0.03, 0.81),
                (0.30, 0.88),
                (0.55, 0.74),
                (16.5, 0.74),
                (16.5, 0),
            ],
            STEEL,
            36,
        )
        # The roller surrounds a separate pintle. Its crown has a level
        # playing area and gently turned ends around the open axial bore.
        roller = np.array(
            [
                (0.40, 1.24),
                (0.64, 1.61),
                (1.30, 1.86),
                (2.65, 2.08),
                (5.8, 2.29),
                (8.9, 2.29),
                (11.1, 2.15),
                (12.85, 1.88),
                (13.58, 1.49),
                (13.66, 1.24),
            ]
        )
        stations = np.unique(np.r_[roller[:, 0], np.linspace(0.40, 13.66, 40)])
        barrel = zip(stations, PchipInterpolator(*roller.T)(stations))
        w.lathe(
            name + " revolving roller",
            origin,
            X,
            [(0.40, 0.77), *barrel, (13.66, 0.77), (0.40, 0.77)],
            sides=72,
        )
        end = station(crank) - origin[0]
        w.lathe(
            name + " roller boss",
            origin,
            X,
            [
                (13.78, 0.73),
                (13.78, 1.46),
                (14.02, 1.64),
                (14.65, 1.59),
                (15.22, 1.36),
                (end - 0.8, 1.22),
                (end, 1.45),
                (end, 0),
            ],
            sides=48,
        )
        # The B crank broadens into the solid round end used as the gizmo.
        # The C crank finishes at its roller. Both have a flattened forging
        # across the face and an eased ninety-degree turn into the long bridge.
        points = [
            (crank + 5.5, bridge_y, bridge_z),
            (crank + 2, bridge_y - 0.05, bridge_z + 0.03),
            (crank + 0.25, bridge_y - 0.65, bridge_z + 0.21),
            (crank, bridge_y - 2.0, bridge_z + 0.65),
            (crank + 0.6, 2.4, bridge_z + 1.38),
            (crank + 1.2, roller_y, roller_z),
        ]
        widths = [1.01, 1.13, 1.22, 1.38, 1.39, 1.45]
        depths = [1.02, 1.04, 1.04, 0.91, 0.86, 1.05]
        if name == "Low B":
            points += [
                (crank + 1.7, -5.7, 26.28),
                (crank + 2.6, -8.05, 27.23),
                (crank + 3.0, -9.12, 27.0),
                (crank + 3.5, -9.73, 27.86),
                (crank + 3.5, -9.75, 28.32),
            ]
            widths += [1.17, 1.39, 1.82, 2.38, 2.37]
            depths += [0.88, 0.95, 1.38, 2.29, 2.31]
        else:
            # The regulating face is on the outside of the crank, alongside
            # its roller boss. Dress the underside flat against the C-sharp cork.
            points += [(2299, -7.48, 21.64), (2299, -7.48, 20.77)]
            widths += [0.87, 0.83]
            depths += [0.76, 0.77]
        # Start *across* the first longitudinal station so the width becomes
        # axial on the front of the descending arm.
        touch(
            w,
            name + " roller crank",
            points,
            widths,
            depths,
            across=normal(86),
            profile=2.0,
            end_round=0.21 if name == "Low B" else 0.0,
        )
    for post, catch in [(2177, 2224), (2266, 2332), (2401, 2445), (2658, 2587)]:
        needle_spring(w, FOOT, post, catch)


if __name__ == "__main__":
    flute = Flute()
    shell(flute)
    body_action(flute)
    foot_action(flute)
    output = (
        Path(__file__).resolve().parents[4]
        / "public/reviews/instruments/assets/flute.glb"
    )
    flute.save(output, attach_action)
    print(f"{len(flute.scene.geometry)} meshes, {output.stat().st_size / 1024:.0f} KiB")
