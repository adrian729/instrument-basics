# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "embreex==4.4.0.post1", "pillow>=12,<13", "manifold3d==3.5.5"]
# ///
"""Yamaha YPC-82. Axial stations follow the 3218-unit survey in piccolo.mjs."""

from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path
import sys

import numpy as np
import trimesh
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.spatial.transform import Rotation
from trimesh.visual.material import PBRMaterial
from trimesh.ray.ray_pyembree import RayMeshIntersector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "yfl482h"))
from gltf_rig import hinge_rig
from surfaces import Flute, Opening, X, SILVER, CORK, STEEL, PAD, at, normal, unit

WOOD = "Oiled grenadilla"
SATIN = "Silver finger surface"
ASSETS = HERE.parents[3] / "public/reviews/instruments/assets"


def x(px):
    return (px - 1610) / 10


def mm(point):
    return (np.asarray(point) * 0.001).tolist()


def body_radius(station):
    return np.interp(station, [x(1279), x(3169)], [9.0, 7.35])


def bore_radius(station):
    return np.interp(station, [x(1279), x(3211)], [5.65, 4.12])


@dataclass(frozen=True)
class Hinge:
    title: str
    rail: str
    degrees: float

    @property
    def origin(self):
        return np.array([0.0, *RAILS[self.rail]])

    @property
    def rotation(self):
        return Rotation.from_rotvec(X * np.deg2rad(self.degrees))

    def axle(self, px):
        return self.origin + X * x(px)


# Axle offsets from the bore centre in mm. The three closed rear vents
# open on their own hinge lines. The E-flat touch and cup straddle its axle.
RAILS = {
    "stack": (-17.10, 3.25),
    "trill": (-14.9, -2.95),
    "thumb": (-10.9, -6.45),
    "G sharp": (-10.2, -0.55),
    "end": (-0.8, 10.1),
}
# Travel is regulated at the free edge of every pad against Yamaha’s service table.
HINGES = {
    key: Hinge(title, rail, deg)
    for key, title, rail, deg in [
        ("index", "Left index sleeve", "stack", -5.32),
        ("a", "A key sleeve", "stack", -5.55),
        ("g", "Upper G sleeve", "stack", -5.55),
        ("lower", "Lower G sleeve", "stack", -5.55),
        ("bb", "B-flat steel", "stack", -5.55),
        ("fs", "F-sharp steel", "stack", -5.55),
        ("f", "F key sleeve", "stack", -5.55),
        ("e", "E key sleeve", "stack", -5.55),
        ("d", "D key sleeve", "stack", -5.55),
        ("side", "Side B-flat lever", "stack", -5.55),
        ("thumb", "B thumb sleeve", "thumb", 9.0),
        ("thumbBb", "B-flat thumb lever", "thumb", 9.0),
        ("gs", "Rear G-sharp sleeve", "G sharp", -8.76),
        ("td", "D trill sleeve", "trill", -8.36),
        ("tds", "D-sharp trill steel", "trill", -8.36),
        ("eb", "E-flat end sleeve", "end", 8.12),
    ]
}


@dataclass(frozen=True)
class Key:
    owner: str
    label: str
    station: int
    angle: float
    cup: float
    vent: float
    open: bool

    @property
    def seat_id(self):
        return "thumbAux" if self.label == "Second thumb pad" else self.owner

    @property
    def pad_radius(self):
        # The Yamaha set contains 6 small, 5 medium and 4 large pads.
        if self.owner in ("td", "tds", "thumb", "bb", "a"):
            return 7.7 / 2
        if self.owner in ("index", "e", "d", "eb"):
            return 10.2 / 2
        return 8.7 / 2

    @property
    def hole(self):
        # The hole is cut into a raised, level land in the wooden body.
        return Opening(
            x(self.station),
            self.angle,
            self.vent + 0.60,
            self.vent + 0.60,
            body_radius(x(self.station)) + 0.37,
        )


KEYS = [
    Key(*row)
    for row in [
        ("tds", "D♯ trill", 1509, -148, 4.28, 2.4, False),
        ("td", "D trill", 1609, -148, 4.28, 2.45, False),
        ("index", "C key", 1672, -13, 5.55, 3.1, True),
        ("thumb", "Thumb B", 1790, -153, 4.7, 3.3, True),
        ("thumb", "Second thumb pad", 1922, -153, 4.25, 3.2, True),
        ("bb", "B♭", 1888, -13, 4.5, 3.25, True),
        ("a", "A", 2015, -13, 4.5, 3.3, True),
        ("g", "Upper G", 2130, -3, 4.6, 3.4, True),
        ("lower", "Lower G", 2238, -3, 4.6, 3.4, True),
        ("gs", "Rear G♯", 2242, -150, 4.5, 3.35, False),
        ("fs", "F♯", 2364, -14, 4.6, 3.5, True),
        ("f", "F", 2510, -14, 4.6, 3.5, True),
        ("e", "E", 2650, -15, 5.6, 3.95, True),
        ("d", "D", 2804, -15, 5.65, 4.05, True),
        ("eb", "E♭", 2943, 64, 5.8, 4.1, False),
    ]
]


class Piccolo(Flute):
    LIP_RADIUS = 10.70
    LIP_CENTER = np.array([0.0, -0.4, -0.34])
    LIP_HALF_WIDTH, LIP_END, LIP_STRAIGHT = 10.12, 9.2, 11.5

    def __init__(self):
        super().__init__()
        self.materials[WOOD] = PBRMaterial(
            name=WOOD,
            baseColorFactor=[20, 16, 15, 255],
            metallicFactor=0.02,
            roughnessFactor=0.28,
        )
        self.materials[SATIN] = PBRMaterial(
            name=SATIN,
            baseColorFactor=[239, 238, 235, 255],
            metallicFactor=0.94,
            roughnessFactor=0.31,
        )
        self.members = defaultdict(list)
        self.metadata = defaultdict(dict)
        self.springs = []

    def chimney(self, name, hole, local, radius):
        if name == "Embouchure riser":
            return super().chimney(name, hole, local, radius)
        station = hole.x + hole.rx * local[:, 0]
        cross = hole.ry * local[:, 1]
        outward, tangent = normal(hole.angle), normal(hole.angle + 90)

        def contour(xs, ys, height):
            return (
                xs[:, None] * X
                + ys[:, None] * tangent
                + np.asarray(height)[..., None] * outward
            )

        def plane(r, depth):
            return contour(hole.x + r * local[:, 0], r * local[:, 1], depth)

        throat = hole.rx - 0.60
        # The inside opening is angularly coincident with the cut in the bore.
        inside = bore_radius(station)
        inner_cross = cross * inside / radius(station)
        self.surface(
            name + " seat",
            [
                contour(station, cross, np.sqrt(radius(station) ** 2 - cross**2)),
                plane(throat + 0.48, hole.top - 0.10),
                plane(throat + 0.35, hole.top),
                plane(throat + 0.08, hole.top),
                plane(throat, hole.top - 0.10),
                plane(throat, hole.top - 0.75),
                contour(station, inner_cross, np.sqrt(inside**2 - inner_cross**2)),
            ],
            WOOD,
        )

    def arm(
        self,
        owner,
        name,
        points,
        widths,
        depths,
        across=X,
        material=SILVER,
        profile=2.4,
        end_round=1.0,
    ):
        self.forging(name, points, widths, depths, across, material, profile, end_round)
        self.members[owner].append(name)

    def turning(self, owner, name, origin, axis, profile, material=SILVER, sides=56):
        self.lathe(name, origin, axis, profile, material, sides)
        self.members[owner].append(name)

    def finger(self, owner, part, section, label, center, outward, radii):
        self.metadata[part].update(
            touch=dict(id=owner, section=section, label=label),
            fingerPad=dict(
                center=mm(center),
                normal=outward.tolist(),
                radii=mm(radii),
                contacts=[dict(part=part, point=mm(center))],
            ),
        )

    def rays(self, name):
        part = next(part for part in self.parts if part.name == name)
        rings = np.asarray(part.rings)
        mesh = trimesh.Trimesh(
            vertices=rings.reshape(-1, 3), faces=part.triangles(), process=False
        )
        return RayMeshIntersector(mesh)

    def probe(self, name, target, outward):
        """Locate the outer face of a loft in model millimetres before export."""
        rays = self.rays(name)
        hits, _, indices = rays.intersects_location(
            [target + 30 * outward], [-outward], multiple_hits=False
        )
        assert len(hits) == 1, (name, target)
        face = rays.mesh.face_normals[indices[0]]
        return hits[0], face if face @ outward > 0 else -face

    def button_cork(
        self, owner, cork, backing, landing, point, seat_normal, button_side
    ):
        # A sliver of sheet cork follows the free edge of the plateau.
        # Fit its two faces to the actual silver above and below it.
        theta = np.linspace(0, 2 * np.pi, 64, endpoint=False)
        axial = unit(X - np.dot(X, seat_normal) * seat_normal)
        across = np.cross(seat_normal, axial)
        lateral = np.sin(theta)
        radial = np.cos(theta)
        patch = (0.84 * radial + button_side * (0.26 * lateral**2 - 0.39 * radial**2))[
            :, None
        ] * axial
        patch += (2.0 * lateral)[:, None] * across
        rays = {name: self.rays(name) for name in (landing, backing)}
        rings = []
        for name, direction, scale, lift in [
            (landing, -1, 0, 0),
            (landing, -1, 0.54, 0.014),
            (landing, -1, 0.96, 0.028),
            (landing, -1, 1, 0.065),
            (backing, 1, 1, -0.035),
            (backing, 1, 0.98, 0.035),
            (backing, 1, 0, 0.035),
        ]:
            origins = point + scale * patch - direction * 30 * seat_normal
            hits, ray_ids, _ = rays[name].intersects_location(
                origins,
                np.tile(direction * seat_normal, (len(theta), 1)),
                multiple_hits=False,
            )
            assert len(ray_ids) == len(theta), (cork, name, "unsupported cork edge")
            rings.append(hits[np.argsort(ray_ids)] + lift * seat_normal)
        self.surface(cork, rings, CORK)
        self.members[owner].append(cork)

    def cushion(
        self,
        owner,
        cork,
        backing,
        landing,
        under,
        face,
        *,
        receives=False,
        button_side=0,
    ):
        """Fit cork to the measured underside of one part and the top of the other."""
        point, seat_normal = self.probe(landing, under, face)
        underside, _ = self.probe(backing, point, -face)
        thickness = np.dot(underside - point, seat_normal)
        assert 0.05 < thickness < 3.1, (backing, "cushion thickness", thickness)
        if button_side:
            self.button_cork(
                owner, cork, backing, landing, point, seat_normal, button_side
            )
        else:
            self.turning(
                owner,
                cork,
                point,
                seat_normal,
                [
                    (0, 0),
                    (0.025, 0.43),
                    (0.085, 0.67),
                    (thickness + 0.08, 0.71),
                    (thickness + 0.08, 0),
                ],
                CORK,
                40,
            )
        driver, receiver = (landing, cork) if receives else (cork, landing)
        outward = -seat_normal if receives else seat_normal
        tip_radius = 0.15
        self.metadata[driver]["pushes"] = [
            dict(
                to=receiver,
                point=mm(point + tip_radius * outward),
                radius=tip_radius * 0.001,
            )
        ]
        self.metadata[receiver]["bearingFace"] = [
            dict(
                **{"from": driver},
                point=mm(point),
                normal=outward.tolist(),
                radius=0.00086,
            )
        ]

    def export_action(self, data, geometry):
        rig = hinge_rig(data, "Piccolo frame")
        for key, h in HINGES.items():
            rig.hinge(key, h.title, h.origin, h.degrees)
            rig.mount(key, *self.members[key])
        for name, metadata in self.metadata.items():
            if "fingerPad" in metadata:
                pad = metadata["fingerPad"]
                outward = np.array(pad["normal"])
                origin = np.array(pad["center"]) + 0.026 * outward
                hits, _, _ = RayMeshIntersector(geometry[name]).intersects_location(
                    [origin], [-outward], multiple_hits=False
                )
                assert len(hits) == 1, name
                pad["center"] = pad["contacts"][0]["point"] = hits[0].tolist()
                pad["pickRadius"] = max(pad["radii"]) * 1.95
            rig.nodes[rig.by_name[name]].setdefault("extras", {}).update(metadata)
        for spring in self.springs:
            rig.skin(*spring)
        # Longitudinal grain follows the turned billet across all the tone-hole seats.
        for name, mesh in geometry.items():
            if mesh.visual.material.name != WOOD:
                continue
            xx, yy, zz = mesh.vertices.T * 1000
            phase = (
                np.arctan2(yy, zz)
                + 0.008 * np.sin(xx * 0.023)
                + 0.003 * np.sin(xx * 0.043)
            )
            grain = (
                0.91
                + 0.045 * np.sin(phase * 87)
                + 0.025 * np.sin(phase * 173 + xx * 0.016)
            )
            color = np.column_stack([grain, grain**1.25, grain**1.6]).astype("<f4")
            node = rig.nodes[rig.by_name[name]]
            prim = rig.doc["meshes"][node["mesh"]]["primitives"][0]
            prim["attributes"]["COLOR_0"] = rig.array(color, 5126, "VEC3", 34962)
        return rig.finish()


def shell(w):
    mouth = Opening(x(512), 0, 6.05, 5.12, 10.36, 2.25)
    w.tube(
        "Silver headjoint",
        [(x(48), 5.98), (x(480), 5.85), (x(989), 5.63), (x(1241), 5.8)],
        [("Embouchure riser", mouth)],
        -180,
    )
    w.lathe(
        "Crown dome",
        [x(13), 0, 0],
        X,
        [
            (0, 0),
            (0.07, 1.3),
            (0.3, 2.7),
            (0.85, 4.35),
            (1.6, 5.35),
            (2.6, 5.94),
            (3.45, 6.03),
            (3.5, 0),
        ],
    )
    w.lathe(
        "Crown grip",
        [x(44), 0, 0],
        X,
        [(0, 5.72), (0.04, 6.62), (0.20, 6.85), (1.89, 6.85), (2.1, 6.59), (2.1, 5.72)],
    )
    for i in range(72):
        n = normal(i * 5)
        w.sweep(
            "Crown flute %02d" % i,
            [x(47) * X + 6.84 * n, x(61) * X + 6.84 * normal(i * 5 + 2)],
            0.059,
            SILVER,
            10,
            capped=True,
        )
    w.lathe(
        "Head cork",
        [x(366), 0, 0],
        X,
        [(0, 0), (0, 5.50), (0.28, 5.51), (0.28, 0)],
        CORK,
    )
    w.lathe(
        "Head stopper plate",
        [x(367), 0, 0],
        X,
        [(0, 0), (0, 5.46), (0.22, 5.47), (0.32, 0)],
    )
    w.lathe(
        "Stepped headjoint socket",
        [x(989), 0, 0],
        X,
        [
            (0, 5.55),
            (0, 5.89),
            (0.23, 6.14),
            (2.1, 6.16),
            (3.05, 6.29),
            (4.1, 6.76),
            (5.46, 7.61),
            (6.55, 7.93),
            (24.8, 7.93),
            (25, 7.99),
            (25, 5.57),
        ],
    )
    w.lathe(
        "Tenon ferrule",
        [x(1239), 0, 0],
        X,
        [(0, 5.6), (0, 8.24), (0.2, 8.42), (3.76, 8.93), (4.04, 8.92), (4.04, 5.64)],
    )
    w.tube(
        "Grenadilla body",
        [(x(p), body_radius(x(p))) for p in (1279, 2300, 3169, 3211)],
        [(k.label, k.hole) for k in KEYS],
        112,
        WOOD,
        bore_radius,
    )
    w.lathe(
        "Outlet ferrule and bore edge",
        [x(3169), 0, 0],
        X,
        [
            (0, 7.31),
            (0, 7.46),
            (0.24, 7.55),
            (0.8, 7.55),
            (0.93, 7.42),
            (1.06, 7.54),
            (2.02, 7.54),
            (2.17, 7.42),
            (2.3, 7.54),
            (3.1, 7.54),
            (3.85, 7.32),
            (4.24, 6.99),
            (4.24, 4.23),
            (4.2, 4.12),
            (4.17, 4.12),
        ],
    )


def rail_angle(rail):
    return np.rad2deg(np.arctan2(*RAILS[rail]))


RIB_HEIGHT = 0.55  # mm above the wood


def mounting_rib(w, name, first, last, rail, rear_posts=()):
    # Developed outline from Thomann's YPC-82 rod side (16281431) and back
    # (16281446). The main rib steps from the trill row to the stack. Its
    # rear edge widens locally under the other bearings. The E-flat rib is
    # a separate short rectangle with eased corners.
    width = 2.42 if rail == "stack" else 2.37  # half-width on the wood
    for_main = rail == "stack"
    stations = np.linspace(x(first), x(last), int((last - first) / 4) + 1)
    rings = []
    for station in stations:
        radius = body_radius(station)
        angle = rail_angle(rail)
        if for_main:
            t = np.clip((station - x(1414)) / (x(1470) - x(1414)), 0, 1)
            angle = rail_angle("trill") + (angle - rail_angle("trill")) * t * t * (
                3 - 2 * t
            )
        low, high = -width, width
        for other, px in rear_posts:
            # Leave wood visible between the little feet. The rounded end of
            # each lug surrounds its post with enough metal for the solder seat.
            distance = abs(station - x(px))
            seat = 2.18
            offset = radius * np.deg2rad(rail_angle(other) - angle)
            # Round the nose around the foot. A tangent shoulder joins it to
            # the straight rib, as seen beneath the thumb bearings from behind.
            join = seat * np.sqrt(3) / 2
            if distance <= join:
                lip = offset - np.sqrt(seat**2 - distance**2)
            else:
                shoulder = 2.15
                t = np.clip((distance - join) / shoulder, 0, 1)
                lip = offset - seat / 2
                rise = max(0, -width - lip)
                lip += (
                    rise * t * t * (3 - 2 * t)
                    + min(shoulder * np.sqrt(3), 3 * rise) * t * (1 - t) ** 2
                )
            low = min(low, lip)
        end = min(station - stations[0], stations[-1] - station)
        corner = 0.70
        inset = corner - np.sqrt(corner**2 - max(0, corner - end) ** 2)
        low, high = low + inset, high - inset
        # A strip of constant thickness follows the tapered body. Separate
        # edge samples give the silver a small bevel and a broad face.
        top = RIB_HEIGHT - 0.07 * max(0, 1 - end / 0.12)
        across = np.linspace(high - 0.13, low + 0.13, 13)
        section = [(d, top) for d in across]
        section += [
            (low + 0.04, top - 0.03),
            (low, top - 0.11),
            (low, -0.035),
            (low + 0.04, -0.055),
        ]
        section += [(d, -0.06) for d in across[::-1]]
        section += [
            (high - 0.04, -0.055),
            (high, -0.035),
            (high, top - 0.11),
            (high - 0.04, top - 0.03),
        ]
        rings.append(
            [
                at(station, angle + np.rad2deg(d / radius), radius + h)
                for d, h in section
            ]
        )

    def cap(ring):
        center = np.mean(ring, axis=0)
        return np.broadcast_to(center, np.shape(ring))

    w.surface(name, [cap(rings[0]), *rings, cap(rings[-1])], SILVER)


def mount_screw(w, name, station, rail, slot):
    axis = normal(rail_angle(rail))
    face = X * x(station) + axis * (body_radius(x(station)) + RIB_HEIGHT + 0.025)
    radius = 1.02
    w.bores.append((face - axis, face + axis, radius + 0.025, {"Main post rib"}))
    w.slotted_screw(
        name,
        face,
        axis,
        radius,
        X * np.cos(slot) + normal(rail_angle(rail) + 90) * np.sin(slot),
        head_material=SILVER,
    )


def post_foot(w, label, center, radial, head_clearance):
    # The circular solder seat wraps the finished plate; its edge has contact
    # all the way around, including on the taper. The head stays on its axle.
    tangent = np.cross(radial, X)
    station = center[0]
    plate = X * station + radial * (body_radius(station) + RIB_HEIGHT)
    height = (center - plate) @ radial - head_clearance
    theta = np.linspace(0, 2 * np.pi, 64, endpoint=False)
    circle = np.cos(theta)[:, None] * X + np.sin(theta)[:, None] * tangent
    rings = []
    for size, h, follow in [
        (0, -0.09, 1),
        (1.82, -0.09, 1),
        (1.82, 0.02, 1),
        (1.71, 0.12, 0.8),
        (1.35, 0.24, 0.4),
        (1.08, 0.36, 0),
    ]:
        pts = plate + size * circle
        side = (pts - plate) @ tangent
        crown = np.sqrt((body_radius(pts[:, 0]) + RIB_HEIGHT) ** 2 - side**2)
        rings.append(
            pts
            + (min(h, height * 0.55) + follow * (crown - plate @ radial))[:, None]
            * radial
        )
    for size, h in [(0.96, 0.76 * height), (1.08, height), (0, height)]:
        rings.append(plate + size * circle + h * radial)
    w.surface(label + " foot", rings, SILVER)


def fittings(w):
    # Breaks in the close parallel barrels are independent key sleeves on steels.
    layouts = {
        "stack": (
            [1497, 1731, 2340, 2932],
            [
                (1497, "index"),
                (1731, "bb"),
                (1931, "a"),
                (2090, "g"),
                (2198, "lower"),
                (2267, "bb"),
                (2282, "side"),
                (2307, "bb"),
                (2340, "fs"),
                (2396, "e"),
                (2411, "f"),
                (2522, "e"),
                (2707, "fs"),
                (2756, "d"),
            ],
        ),
        "trill": ([1397, 2861], [(1397, "tds"), (1552, "td"), (2605, "tds")]),
        "thumb": ([1731, 2089], [(1731, "thumb"), (1825, "thumbBb"), (1898, "thumb")]),
        "G sharp": ([2152, 2299], [(2152, "gs")]),
        "end": ([2928, 3145], [(2928, "eb")]),
    }
    rear_posts = [
        (rail, px) for rail in ("thumb", "G sharp") for px in layouts[rail][0]
    ]
    rear_posts.append(("trill", layouts["trill"][0][-1]))
    mounting_rib(w, "Main post rib", 1305, 2995, "stack", rear_posts)
    mounting_rib(w, "E-flat post rib", 2904, 3169, "end")
    for px, rail, slot in [
        (1340, "trill", 1.18),
        (1555, "stack", -0.55),
        (1777, "stack", 0.54),
        (2972, "stack", -0.24),
    ]:
        mount_screw(w, f"Rib fixing {px}", px, rail, slot)
    for rail, (posts, breaks) in layouts.items():
        axle = np.array([0, *RAILS[rail]])
        direction = unit(axle)
        r = 1.02 if rail == "stack" else 0.85
        if rail == "end":
            r = 1.98
        # Pinned steels transmit rotation between separated sleeves. Loose barrels
        # on the same line turn independently around the polished steel.
        if rail == "stack":
            shafts = [
                (posts[0], 1731, None),
                (1731, 2340, "bb"),
                (2340, posts[-1], "fs"),
            ]
        else:
            pinned = {"thumb": "thumb", "trill": "tds"}.get(rail)
            shafts = [(posts[0], posts[-1], pinned)]
        # The arm feet have real clearance where the steel passes through them.
        w.bores.append(
            (
                axle + X * (x(posts[0]) - 2),
                axle + X * (x(posts[-1]) + 2),
                r * 0.57,
                w.key_blanks,
            )
        )
        for start, end, owner in shafts:
            name = f"{rail} hinge steel {start}"
            w.spindle(name, x(start), x(end), *RAILS[rail], r * 0.55)
            if owner:
                w.members[owner].append(name)
        for i, px in enumerate(posts):
            center = axle + X * x(px)
            label = f"{rail} bearing {px}"
            cap = 1.83 if rail == "stack" else (2.19 if rail == "end" else 1.53)
            post_foot(w, label, center, direction, r * 0.57 + 0.12)
            # Revolve about the axle so the end faces and sleeve bearings align.
            half = 1.57 if rail == "stack" else cap
            # Leave a land around the bore even on the large E-flat steel.
            bore = r * 0.57
            tip = min(0.95, np.sqrt(1 - ((bore + 0.14) / cap) ** 2))
            surface = [
                (t * half, cap * np.sqrt(1 - (t * tip) ** 2))
                for t in np.linspace(-1, 1, 25)
            ]
            w.lathe(
                label,
                center,
                X,
                [(-half, bore), *surface, (half, bore), (-half, bore)],
            )
            if i in (0, len(posts) - 1):
                sign = -1 if i == 0 else 1
                w.slotted_screw(
                    label + " pivot screw",
                    center + X * sign * (half + 0.09),
                    sign * X,
                    max(0.66, bore + 0.07),
                    normal(45),
                )
        stations = sorted(set(posts + [b for b, _ in breaks]))
        for pa, pb in zip(stations, stations[1:]):
            owner = next(k for p, k in reversed(breaks) if p <= pa)
            cut = 2.20 if rail == "end" else 1.59
            left = x(pa) + (cut if pa in posts else 0.035)
            right = x(pb) - (cut if pb in posts else 0.035)
            length = right - left
            if length < 0.2:
                continue
            w.turning(
                owner,
                f"{rail} sleeve {pa}",
                axle + X * left,
                X,
                [
                    (0, r * 0.58),
                    (0, r - 0.09),
                    (0.10, r),
                    (length - 0.10, r),
                    (length, r - 0.09),
                    (length, r * 0.58),
                    (0, r * 0.58),
                ],
                sides=40,
            )

    # Each pin fixes a short piece of barrel to the steel within it.
    for owner, px in [
        ("bb", 1880),
        ("fs", 2368),
        ("tds", 2701),
        ("tds", 1525),
        ("thumb", 1762),
        ("thumb", 1974),
        ("bb", 2318),
    ]:
        hinge = HINGES[owner]
        radial = normal(42)
        center = hinge.axle(px)
        posts, sleeves = layouts[hinge.rail]
        starts = sorted(set(posts + [start for start, _ in sleeves]))
        start = max(start for start in starts if start < px)
        core = next(name for name in w.members[owner] if " hinge steel " in name)
        w.bores.append(
            (
                center - 1.3 * radial,
                center + 1.3 * radial,
                0.172,
                {core, f"{hinge.rail} sleeve {start}"},
            )
        )
        w.turning(
            owner,
            f"{owner} cross pin {px}",
            center,
            radial,
            [(-0.90, 0), (-0.90, 0.17), (0.84, 0.17), (0.91, 0.16), (0.92, 0)],
            STEEL,
            24,
        )


def keycups(w):
    for k in KEYS:
        h, hole = HINGES[k.owner], k.hole
        center = at(hole.x, k.angle, hole.top)
        n = normal(k.angle)
        rim = center + (k.vent + 0.20) * np.array(
            [X, -X, normal(k.angle + 90), -normal(k.angle + 90)]
        )

        # Build the pad and underside from the exact seat plane, then swing to rest.
        def rest(p):
            return h.rotation.inv().apply(p - h.origin) + h.origin if k.open else p

        pos = rest(center)
        face = h.rotation.inv().apply(n) if k.open else n
        name = k.label + " cup"
        radius = k.cup
        w.turning(
            k.owner,
            name,
            pos,
            face,
            [
                (0.69, 0),
                (0.68, 0.75 * radius),
                (0.62, radius - 0.29),
                (0.29, radius - 0.27),
                (0.29, radius - 0.13),
                (0.44, radius),
                (0.98, radius),
                (1.22, radius - 0.10),
                (1.38, radius - 0.30),
                (1.46, 0.86 * radius),
                (1.51, 0.68 * radius),
                (1.55, 0.46 * radius),
                (1.58, 0.22 * radius),
                (1.59, 0),
            ],
        )
        pad = k.pad_radius
        w.turning(
            k.owner,
            k.label + " pad",
            pos,
            face,
            [
                (0, 0),
                (0, pad - 0.18),
                (0.06, pad - 0.08),
                (0.35, pad),
                (0.72, pad),
                (0.74, 0),
            ],
            PAD,
        )
        w.metadata[k.label + " pad"]["padSeat"] = [
            dict(id=k.seat_id, label=k.label, ring=False, points=mm(rest(rim)))
        ]
        w.metadata[k.label + " seat"]["seat"] = [dict(id=k.seat_id, points=mm(rim))]
        if k.owner == "thumb":
            # Both cups are part of the one B-key blank. The neck of the
            # headward cup joins the long thumb plate underneath the B-flat spoon.
            if k.seat_id == "thumb":
                edge = pos + 0.98 * face
                end = at(x(1851), -154, 11.44)
                w.arm(
                    "thumb",
                    "B double-pad bridge",
                    [edge + X * 3.1, edge + X * 4.4, end],
                    [1.50, 1.21, 1.38],
                    [0.47, 0.45, 0.44],
                    across=normal(-64),
                )
            continue
        root = h.axle(k.station)
        if k.owner == "eb":
            root = h.axle(2975)
        if k.owner == "fs":
            # The heel seats on the sleeve beside the main centre post.
            root = h.axle(2371)
        end = pos + 0.93 * face
        along = unit((root - end) - face * np.dot(root - end, face))
        lip = end + along * (radius - 0.25)
        mid = 0.48 * root + 0.52 * lip + 0.32 * face
        if k.owner in ("bb", "a", "g", "lower", "fs", "f"):
            # A piccolo wing is spoon-shaped in plan. Its forged back runs
            # all the way from the pad skirt to the barrel in one silhouette.
            lid = pos + 1.53 * face
            t = (
                np.array([-0.986, -0.94, -0.82, -0.63, -0.37, 0, 0.32, 0.54, 0.74])
                * radius
            )
            points = [lid + v * along for v in t]
            widths = list(np.sqrt(radius**2 - t**2))
            points.extend(
                [
                    lid + along * radius * 1.04 - 0.08 * face,
                    0.5 * (lid + root) + along * 1.1,
                    root - 1.3 * along + 0.74 * face,
                    root + 0.85 * face,
                    root + 0.98 * along + 0.47 * face,
                    root + 1.41 * along - 0.16 * face,
                ]
            )
            widths.extend([radius * 0.50, 1.08, 1.12, 1.17, 0.92, 0.35])
            depths = [
                0.22,
                0.32,
                0.35,
                0.36,
                0.38,
                0.38,
                0.38,
                0.39,
                0.39,
                0.43,
                0.51,
                0.58,
                0.47,
                0.40,
                0.23,
            ]
            if k.owner == "lower":
                # The cup arm continues over its own sleeve and over the
                # split-E bar. The little cork lies underneath this heel.
                points[-2:] = [
                    root + offset
                    for offset in [
                        (0, -0.8, 1.23),
                        (-0.04, -2.02, 1.91),
                        (-0.16, -3.65, 2.72),
                        (-0.32, -4.69, 2.82),
                        (-0.48, -5.38, 2.75),
                        (-0.66, -5.83, 2.48),
                    ]
                ]
                widths[-2:] = [1.13, 1.13, 1.15, 1.09, 0.90, 0.45]
                depths[-2:] = [0.57, 0.62, 0.56, 0.52, 0.44, 0.29]
            w.arm(
                k.owner,
                k.label + " forged back",
                points,
                widths,
                depths,
                across=unit(np.cross(along, face)),
                profile=4.2,
            )
        elif k.owner in ("index", "e", "d", "eb"):
            # The back of the cup narrows to a neck and curves over its barrel.
            p = [
                end + along * 0.48 * radius,
                lip,
                mid,
                root - 1.2 * along + 0.83 * face,
                root + 0.9 * face,
                root + 0.95 * along + 0.50 * face,
                root + 1.36 * along - 0.12 * face,
            ]
            w.arm(
                k.owner,
                k.label + " cup arm",
                p,
                [1.15, 1.96, 1.07, 1.06, 1.12, 0.91, 0.38],
                [0.36, 0.49, 0.50, 0.53, 0.50, 0.39, 0.21],
                across=unit(np.cross(along, face)),
            )
        else:
            w.arm(
                k.owner,
                k.label + " cup arm",
                [root, mid, lip, end + along * (0.76 * radius)],
                [1.01, 1.03, 1.86, 1.72],
                [0.64, 0.52, 0.52, 0.28],
            )
        if k.owner in ("index", "e", "d"):
            label = {
                "index": "Left index",
                "e": "E · right middle",
                "d": "D · right ring",
            }[k.owner]
            w.finger(
                k.owner,
                name,
                "Left hand" if k.owner == "index" else "Right hand",
                label,
                pos + 1.59 * face,
                face,
                [3.0, 2.9],
            )


def fingerwork(w):
    # Yamaha's loose A, G and F keys each carry a single offset button.
    # Its outside edge is fixed to one pad cup. The overlapping, free edge
    # bears on the other cup through a thin regulating cushion.
    for owner, secondary, px, y, z, side, label in [
        ("a", "bb", 1954, -3.3, 13.66, 1, "A · left middle"),
        ("g", "lower", 2186, 0.9, 13.90, -1, "G · left ring"),
        ("f", "fs", 2433, -3.2, 13.51, 1, "F · right index"),
    ]:
        survey_face = normal(-8 if owner != "g" else 3)
        center = np.array([x(px), y, z])
        name = owner + " finger plateau"
        primary = next(k for k in KEYS if k.owner == owner)
        other = next(k for k in KEYS if k.owner == secondary)
        wing = primary.label + " forged back"
        landing = other.label + " forged back"
        # The edge-on views show a low disc following the cups' common tilt,
        # with silver at the fixed edge and a narrow cork at the free edge.
        under = center - side * X * 3.85
        seat, seat_normal = w.probe(landing, under, survey_face)
        face = unit(seat_normal - X * np.dot(seat_normal, X))
        center = seat + side * X * 3.85 + 0.96 * face
        welded = center + side * X * 4.05
        support, _ = w.probe(wing, welded, face)
        depth = np.dot(welded - support, face) + 0.15
        angles = np.arange(80) * 2 * np.pi / 80
        circle = np.cos(angles)[:, None] * X + np.sin(angles)[:, None] * np.cross(
            face, X
        )
        rings = []
        for height, radius, bond in [
            (-0.56, 0, 1),
            (-0.56, 2.0, 1),
            (-0.56, 3.15, 1),
            (-0.56, 4.05, 1),
            (-0.56, 4.55, 1),
            (-0.55, 4.85, 0.95),
            (-0.51, 5.08, 0.68),
            (-0.42, 5.29, 0.27),
            (-0.27, 5.42, 0.05),
            (-0.10, 5.47, 0),
            (0.09, 5.47, 0),
            (0.25, 5.35, 0),
            (0.31, 5.13, 0),
            (0.27, 4.65, 0),
            (0.17, 3.65, 0),
            (0.095, 2.25, 0),
            (0.07, 0, 0),
        ]:
            fraction = np.clip((side * circle[:, 0] * radius - 0.25) / 3.8, 0, 1)
            blend = fraction**2 * (3 - 2 * fraction)
            offset = height - bond * blend * (depth - 0.56)
            rings.append(center + radius * circle + offset[:, None] * face)
        w.surface(name, rings, SATIN)
        w.members[owner].append(name)
        w.finger(
            owner,
            name,
            "Right hand" if owner == "f" else "Left hand",
            label,
            center,
            face,
            [3.2, 3.1],
        )

        # The cushion touches the actual curved lid. This one-way contact can
        # push the neighbouring cup closed, while that cup can also move away.
        w.cushion(
            owner,
            owner + " button cushion",
            name,
            landing,
            under,
            survey_face,
            button_side=side,
        )

    # The long B-natural rectangle is on a different sleeve from the rounded
    # B-flat spoon over the thumb pad. Both hinge steels run along the tube.
    back = normal(-154)
    across = normal(-64)

    def thumb_plate(owner, label, sections, px, level):
        name = label + " thumb touch"
        w.thumb_blank(
            name,
            np.array([(x(p), l, r, z, d) for p, l, r, z, d in sections]),
            back,
            across,
        )
        w.members[owner].append(name)
        center = at(x(px), -154, level)
        w.finger(owner, name, "Left hand", label + " thumb", center, back, [2.8, 2.0])

    thumb_plate(
        "thumb",
        "B",
        [
            (1840, -2.1, 2.1, 11.65, 0.18),
            (1843, -3.3, 3.3, 11.70, 0.47),
            (1854, -3.85, 3.85, 11.75, 0.59),
            (1990, -3.85, 3.85, 11.75, 0.59),
            (2002, -3.32, 3.32, 11.68, 0.47),
            (2006, -2.1, 2.1, 11.61, 0.14),
        ],
        1937,
        12.34,
    )
    # The B-flat spoon has an asymmetric bowl and a narrow continuous heel.
    root = HINGES["thumbBb"].axle(1834)
    head = at(x(1790), -154, 13.55)
    path = [root] + [
        x(px) * X + lateral * across + height * back
        for px, lateral, height in [
            (1834, 5.42, 11.65),
            (1828, 3.88, 12.58),
            (1818, 2.45, 13.18),
            (1803, 0.48, 13.57),
            (1793, -1.58, 13.72),
            (1791, -3.30, 13.68),
            (1794, -4.13, 13.53),
        ]
    ]
    w.arm(
        "thumbBb",
        "B♭ thumb touch",
        path,
        [0.78, 0.84, 1.27, 2.25, 3.62, 3.99, 3.39, 1.97],
        [0.59, 0.57, 0.60, 0.68, 0.77, 0.80, 0.69, 0.43],
        profile=2.35,
    )
    w.finger(
        "thumbBb",
        "B♭ thumb touch",
        "Left hand",
        "B♭ thumb",
        head + 0.85 * back,
        back,
        [2.8, 2.1],
    )
    w.cushion(
        "thumbBb", "B-flat thumb cushion", "B♭ thumb touch", "Thumb B cup", head, back
    )
    root = HINGES["thumb"].axle(1973)
    end = at(x(1973), -154, 11.50)
    w.arm(
        "thumb",
        "B thumb shank",
        [root, 0.52 * root + 0.48 * end, end],
        [0.81, 1.02, 1.55],
        [0.75, 0.66, 0.48],
    )

    g_sharp_spatula(w)
    trill_levers(w)
    for key, label, stations, widths, depths, angle in [
        (
            "side",
            "Side B♭",
            [
                (2286, -17.10, 3.25),
                (2286, -16.3, 7.85),
                (2295, -15.0, 10.8),
                (2300, -14.5, 11.48),
                (2304, -13.1, 11.8),
                (2306, -11.63, 11.68),
                (2308, -10.65, 11.22),
            ],
            [0.63, 0.72, 1.38, 2.72, 2.79, 2.11, 1.0],
            [0.48, 0.53, 0.60, 0.69, 0.78, 0.69, 0.45],
            -13,
        ),
        (
            "eb",
            "E♭ · right little",
            [
                (3074, -0.8, 10.1),
                (3074, -4.55, 10.7),
                (3072, -5.1, 10.9),
                (3071, -5.42, 11.1),
                (3070, -6.15, 11.28),
                (3070, -8.7, 11.55),
                (3070, -11.65, 11.35),
                (3070, -13.75, 10.5),
                (3070, -14.82, 9.8),
                (3070, -15.08, 9.64),
                (3070, -15.19, 9.56),
            ],
            [1.2, 0.96, 1.30, 4.0, 5.51, 6.36, 6.22, 5.32, 3.08, 1.90, 0.41],
            [0.68, 0.60, 0.49, 0.52, 0.62, 0.72, 0.69, 0.57, 0.43, 0.31, 0.14],
            -12,
        ),
    ]:
        name = label + " touch"
        pts = np.array([(x(p), y, z) for p, y, z in stations])
        w.arm(key, name, pts, widths, depths, profile=3.1)
        if key == "eb":
            cork_outline = pts[4:].copy()
            cork_outline[:, 2] -= 0.62
            w.arm(
                key,
                "E-flat spatula cork",
                cork_outline,
                np.asarray(widths[4:]) * 0.94,
                np.asarray(depths[4:]) * 0.40,
                material=CORK,
                profile=2.7,
            )
        n = normal(angle)
        index = -4 if key == "eb" else -2
        point = pts[index] + depths[index] * n
        w.finger(
            key,
            name,
            "Right hand",
            label,
            point,
            n,
            [2.35, 2.0],
        )


def g_sharp_spatula(w):
    # Sections across the two photographed edges, from the hinge to the lip.
    # Work in the front-view plane so the width of the spoon stays continuous
    # as its long straight shank sweeps sideways into the bowl.
    sections = np.array(
        [
            # transverse y, headward and footward stations, z, half thickness (mm)
            (-10.45, 2271, 2279, -0.75, 0.39),
            (-9.1, 2270, 2288, 4.00, 0.91),
            (-6.6, 2279, 2301, 8.25, 0.97),
            (0.0, 2290, 2314, 12.30, 0.94),
            (5.9, 2289, 2314, 12.85, 0.86),
            (8.8, 2274, 2313, 13.00, 0.81),
            (12.0, 2217, 2309, 12.70, 0.76),
            (15.8, 2166, 2297, 12.18, 0.73),
            (19.1, 2149, 2279, 11.72, 0.69),
            (21.5, 2155, 2253, 11.49, 0.66),
            (22.8, 2170, 2225, 11.40, 0.59),
            (23.3, 2184, 2207, 11.38, 0.35),
            (23.4, 2195, 2195, 11.38, 0),
        ]
    )
    levels = sections[:, 0]
    # At a round nose the half-width varies with the square root of the
    # distance to the tip. Sample through that pole without flattening it.
    tip = levels[-1]
    knots = -np.sqrt(tip - levels)
    t = np.linspace(knots[0], 0, 230)
    y = tip - t * t
    left, right = x(CubicSpline(knots, sections[:, 1:3], bc_type="natural")(t)).T
    z = PchipInterpolator(levels, sections[:, 3])(y)
    depth = PchipInterpolator(knots, sections[:, 4])(t)
    width = np.maximum(0, (right - left) / 2)
    theta = np.arange(72) * (2 * np.pi / 72)
    # A shallow transverse dish with a rounded silver edge. It fades into
    # the elliptical section of the stem as the silver narrows.
    across = np.cos(theta)
    outward = -np.sin(theta)
    dx = width[:, None] * across
    dish = 0.023 * dx**2
    slope = np.clip((y - 4) / 8, 0, 1)
    slope = slope * slope * (3 - 2 * slope)
    rings = np.stack(
        np.broadcast_arrays(
            (left + right)[:, None] / 2 + dx,
            y[:, None],
            z[:, None] + slope[:, None] * (0.17 * dx + dish) + depth[:, None] * outward,
        ),
        axis=-1,
    )
    name = "G♯ · left little touch"
    heel = np.broadcast_to(rings[0].mean(axis=0), rings[:1].shape)
    w.surface(name, np.concatenate((heel, rings)), SILVER)
    w.key_blanks.add(name)
    w.members["gs"].append(name)
    w.finger(
        "gs",
        name,
        "Left hand",
        "G♯ · left little",
        np.array([x(2211), 17.8, 13]),
        normal(12),
        [2.35, 2.0],
    )


def trill_levers(w):
    # The rod-side photograph shows the touch arching over the main barrel.
    # The broad rounded heel is at the outside of the bend. Its narrower free
    # tip reaches back toward the cups. Both corks are on the undersides.
    for key, label, station in [("td", "D trill", 2576), ("tds", "D♯ trill", 2730)]:
        h = HINGES[key]
        # Sight along the parallel rods: the shank runs in a transverse
        # plane. The end turns back toward the cups and narrows in plan.
        sections = np.array(
            [
                # axial offset, y, z, half width, half thickness (mm)
                (0.03, -14.90, -2.95, 0.96, 0.65),
                (0.02, -16.38, -3.25, 1.05, 0.67),
                (-0.01, -18.47, -2.90, 1.12, 0.67),
                (-0.11, -19.91, -1.60, 1.35, 0.69),
                (-0.26, -20.48, 0.42, 1.60, 0.76),
                (-0.30, -20.53, 2.45, 1.83, 0.78),
                (-0.19, -19.92, 4.68, 1.92, 0.76),
                (0.00, -18.57, 6.93, 1.77, 0.71),
                (0.10, -16.69, 8.86, 1.52, 0.66),
                (0.12, -16.04, 9.65, 1.34, 0.61),
                (0.12, -15.68, 10.02, 1.14, 0.54),
                (0.12, -15.35, 10.27, 0.78, 0.39),
                (0.12, -15.13, 10.42, 0.00, 0.00),
            ]
        )
        points = sections[:, :3] + x(station) * X
        distance = np.r_[0, np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))]
        # A rounded end narrows as the square root of the distance to
        # its pole. Carry the polished face continuously around that end.
        knots = -np.sqrt(distance[-1] - distance)
        samples = np.linspace(knots[0], 0, 130)
        arc = distance[-1] - samples**2
        spine = CubicSpline(distance, points, bc_type="natural")
        center = spine(arc)
        tangent = unit(spine(arc, 1))
        width, depth = PchipInterpolator(knots, sections[:, 3:])(samples).T
        across = unit(X - tangent * tangent[:, :1])
        inward = np.cross(tangent, across)
        theta = np.linspace(0, 2 * np.pi, 64, endpoint=False)
        rings = (
            center[:, None, :]
            + (width[:, None] * across)[:, None, :] * np.cos(theta)[None, :, None]
            + (depth[:, None] * inward)[:, None, :] * np.sin(theta)[None, :, None]
        )
        name = label + " touch"
        root = np.broadcast_to(points[0] - 0.12 * tangent[0], rings[:1].shape)
        w.surface(name, np.concatenate((root, rings)), SILVER)
        w.key_blanks.add(name)
        w.members[key].append(name)
        # Lay a strip against the arch with a shaved, planar stopping face.
        # At full lift that face is tangent to the cylindrical sleeve below it.
        face = normal(-90)
        stop = HINGES["fs"].axle(station) - 0.22 * X + 1.02 * face
        base = h.origin + h.rotation.inv().apply(stop - h.origin)
        face = h.rotation.inv().apply(face)
        along = np.cross(face, X)
        rings = []
        outline = np.linspace(0, 2 * np.pi, 48, endpoint=False)
        section = (1.44 * np.sign(np.cos(outline)) * abs(np.cos(outline)) ** 0.60)[
            :, None
        ] * X
        section += (2.62 * np.sign(np.sin(outline)) * abs(np.sin(outline)) ** 0.60)[
            :, None
        ] * along
        for scale, rise in [(0, 0), (0.95, 0), (1, 0.07), (1, 0.15)]:
            rings.append(base + scale * section + rise * face)
        starts = base + 0.96 * section - 20 * face
        hits, ray_ids, _ = w.rays(name).intersects_location(
            starts, np.tile(face, (len(starts), 1)), multiple_hits=False
        )
        assert len(ray_ids) == len(starts), name + " stop overhangs its touch"
        backing = hits[np.argsort(ray_ids)] + 0.09 * face
        rings.extend([backing, np.broadcast_to(backing.mean(axis=0), backing.shape)])
        cork = label + " stop cork"
        w.surface(cork, rings, CORK)
        w.members[key].append(cork)
        face = normal(-48)
        w.finger(key, name, "Right hand", label, points[7], face, [1.50, 2.1])


def split_e_arm(w):
    # The long outside arm can be seen end-on from both sides of the YPC-82.
    # It moves with E's long barrel. Its free end meets the overhanging heel
    # of the lower G key. Both keys pivot about the main stack's steel.
    axle = HINGES["e"]
    outward = normal(-87)
    across = np.cross(outward, X)
    far = axle.axle(2235) + 3.90 * outward + 1.00 * across
    near = far + X * (x(2530) - x(2235))
    w.turning(
        "e",
        "Split-E transfer arm",
        far,
        X,
        [
            (-0.39, 0),
            (-0.32, 0.42),
            (-0.15, 0.66),
            (0, 0.74),
            (near[0] - far[0], 0.74),
            (near[0] - far[0] + 0.14, 0.58),
            (near[0] - far[0] + 0.23, 0),
        ],
        sides=48,
    )
    # The rigid boot is part of the E key blank, as on Yamaha part 17.
    for station in (2404, 2530):
        root = axle.axle(station)
        w.arm(
            "e",
            f"E transfer arm heel {station}",
            [
                root + offset
                for offset in [
                    (-0.05, 0.25, 0.12),
                    (-0.05, -0.55, 0.77),
                    (-0.04, -1.65, 1.15),
                    (0.10, -3.25, 1.39),
                    (-0.01, -4.05, 1.44),
                    (-0.10, -4.88, 1.24),
                    (-0.26, -5.37, 0.93),
                    (-0.43, -5.60, 0.76),
                ]
            ],
            [0.49, 0.52, 0.62, 1.02, 1.16, 1.10, 0.90, 0.47],
            [0.67, 0.69, 0.68, 0.75, 0.77, 0.63, 0.46, 0.29],
            profile=3.0,
        )
    # At the back of the pivot, descending finger pressure lifts the transfer
    # arm. Its contact shoe lifts the lower G heel from underneath.
    drive = np.cross(X, far - axle.origin) * np.sign(axle.degrees)
    toward = unit(drive)
    w.cushion(
        "lower",
        "Lower G heel cork",
        "Lower G forged back",
        "Split-E transfer arm",
        far,
        toward,
        receives=True,
    )


def regulation(w):
    split_e_arm(w)
    # Yamaha's F-sharp joint (part 16) has a common crossbar spanning the
    # E and D arms. Either arm can pick up the bar without moving the other.
    saddle = "F-sharp regulating bridge"
    crossbar = [
        (2640, -12.5),
        (2646, -12.45),
        (2658, -12.45),
        (2675, -12.85),
        (2690, -13.20),
        (2758, -13.20),
        (2776, -12.85),
        (2795, -12.45),
        (2807, -12.45),
        (2814, -12.5),
    ]
    w.arm(
        "fs",
        saddle,
        [np.array([x(px), y, 4.12 + 0.44 * (y + 12.5)]) for px, y in crossbar],
        [0.26, 1.58, 1.68, 1.30, 1.04, 1.04, 1.28, 1.65, 1.55, 0.24],
        [0.17, 0.41, 0.43, 0.41, 0.39, 0.39, 0.41, 0.43, 0.41, 0.16],
        across=normal(66),
        profile=3.0,
    )
    root = HINGES["fs"].axle(2738)
    w.arm(
        "fs",
        "F-sharp bridge foot",
        [root, root + [0, 1.5, 0.03], root + [0, 3.8, 0.41]],
        [1.32, 1.19, 1.41],
        [0.63, 0.49, 0.44],
    )
    for key, station in [("E", 2650), ("D", 2804)]:
        w.cushion(
            "fs",
            key + " bridge cushion",
            saddle,
            key + " cup arm",
            np.array([x(station), -12.45, 0]),
            normal(180),
            receives=True,
        )
    for source, dest, pa, pb, px, y, z in [
        ("f", "bb", 2489, 2316, 2492, -12.1, 5.75),
        ("side", "bb", 2289, 2275, 2281, -14.4, 6.35),
        ("thumbBb", "bb", 1864, 1870, 1868, -14.0, -2.25),
    ]:
        a, b = HINGES[source], HINGES[dest]
        site = np.array([x(px), y, z])
        velocity = np.cross(X, site - a.origin) * np.sign(a.degrees)
        # Cut the contact face tangential to the tip's relative sliding path.
        # Solve the plane through the released and fully regulated positions.
        tip_radius = 0.32
        n = -unit(velocity)
        # Work with the centre of the rounded toe. It slides sideways across
        # the cork as the two axles rotate, especially at the B-flat thumb.
        for _ in range(8):
            center = site + tip_radius * n
            end = a.rotation.apply(center - a.origin) + a.origin
            slide = b.rotation.inv().apply(end - b.origin) + b.origin - center
            if np.linalg.norm(slide) < 1e-5:
                break
            tangent = unit(slide)
            n = unit(-velocity + tangent * np.dot(tangent, velocity))
        assert np.dot(n, velocity) < -0.1, (source, dest)
        face = source + " to " + dest
        driver, receiver = face + " toe", face + " cork"
        for owner, p, endpoint, tag in [
            (source, pa, site + 0.52 * n, "driver"),
            (dest, pb, site - 0.63 * n, "follower"),
        ]:
            root = HINGES[owner].axle(p)
            if (source, dest, tag) == ("f", "bb", "follower"):
                elbow = root.copy()
                elbow[1:] = endpoint[1:]
                w.arm(
                    owner,
                    "B-flat bridge",
                    [
                        root,
                        0.48 * root + 0.52 * elbow,
                        elbow + 1.13 * X,
                        endpoint - 1.42 * X,
                        endpoint,
                    ],
                    [0.64, 0.69, 0.65, 0.63, 0.81],
                    [0.49, 0.53, 0.52, 0.52, 0.55],
                    across=normal(42),
                )
            else:
                w.arm(
                    owner,
                    face + " " + tag,
                    [root, 0.58 * root + 0.42 * endpoint, endpoint],
                    [0.53, 0.63, 0.75],
                    [0.40, 0.46, 0.39],
                )
        w.turning(
            source,
            driver,
            site,
            n,
            [
                (0, 0),
                (0.04, 0.16),
                (0.12, 0.25),
                (0.22, 0.31),
                (0.49, 0.32),
                (0.59, 0.22),
                (0.59, 0),
            ],
            sides=32,
        )
        w.turning(
            dest,
            receiver,
            site,
            n,
            [(-0.74, 0), (-0.74, 1.0), (-0.57, 1.06), (-0.08, 1.06), (0, 0.99), (0, 0)],
            CORK,
            32,
        )
        w.metadata[driver]["pushes"] = [
            dict(
                to=receiver, point=mm(site + n * tip_radius), radius=tip_radius * 0.001
            )
        ]
        w.metadata[receiver]["bearingFace"] = [
            dict(**{"from": driver}, point=mm(site), normal=n.tolist(), radius=0.00105)
        ]


def springs(w):
    # Needle roots enter the fixed posts; their free tips flex with the
    # spring cradles. Neighbouring keys on the same steel return independently.
    # On the two low axles the cradles turn beside the barrel to clear the mounting plate.
    for key, post, catch, clock in [
        ("index", 1497, 1634, 0),
        ("bb", 1731, 1842, 35),
        ("a", 1731, 1948, -30),
        ("g", 2340, 2160, 25),
        ("lower", 2340, 2230, 16),
        ("gs", 2152, 2230, 70),
        ("fs", 2340, 2382, -35),
        ("f", 2340, 2460, 8),
        ("e", 2932, 2657, 18),
        ("d", 2932, 2800, -26),
        ("td", 1397, 1602, 28),
        ("tds", 1397, 1524, -28),
        ("side", 2340, 2294, -18),
        ("thumb", 2089, 1970, 0),
        ("thumbBb", 1731, 1861, 16),
        ("eb", 3145, 3058, 55),
    ]:
        h = HINGES[key]
        radial = unit(h.origin)
        clock = np.deg2rad(clock)
        side = -radial * np.cos(clock) + np.cross(X, radial) * np.sin(clock)
        # Drill the root into the post above its solder seat. On the low
        # G-sharp bearing the wire exits through the head near the shoulder.
        root = h.axle(post) + 0.28 * side
        room = root @ radial - body_radius(x(post)) - RIB_HEIGHT - 0.36
        root -= min(1.51, room) * radial
        tip = h.axle(catch) + 2.12 * side
        w.arm(
            key,
            key + " spring cradle",
            [h.axle(catch), tip],
            [0.29, 0.31],
            [0.30, 0.32],
        )
        name = key + " return spring"
        w.forging(
            name,
            [root, 0.52 * root + 0.48 * tip + 0.24 * side, tip],
            [0.115, 0.11, 0.08],
            [0.115, 0.11, 0.08],
            radial,
            STEEL,
        )
        w.springs.append((name, key, x(post), x(catch)))


if __name__ == "__main__":
    workshop = Piccolo()
    shell(workshop)
    fittings(workshop)
    keycups(workshop)
    fingerwork(workshop)
    regulation(workshop)
    springs(workshop)
    workshop.save(ASSETS / "piccolo.glb", workshop.export_action, "YPC-82")
    print(
        f"{len(workshop.scene.geometry)} meshes, {len(HINGES)} hinges, {len(KEYS)} perforated pad seats"
    )
