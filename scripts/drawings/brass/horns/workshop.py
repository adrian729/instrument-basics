"""Reconstruct brass surfaces from image stations (u, v, depth, outside radius).

Depth is measured towards the camera from the valve bank. The principal ray is
normal to the studio backdrop. Perspective lets us see under the bell lip
and over the bottom bows in the same upright photograph.
"""

import itertools
import sys
from dataclasses import replace
from pathlib import Path

import numpy as np
from scipy.interpolate import CubicHermiteSpline, PchipInterpolator

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "ytr8335la"))

from geometry import Workshop, X, Y, Z, arc, unit
from gltf import FINISH
from joints import fit_joint, receiver_wall
from model import mounted_water_key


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


class Horn(Workshop):
    def __init__(
        self,
        make,
        dimensions,
        focal,
        bell_mm,
        rim_pixels,
        rim_depth,
        silver=False,
        *,
        pipe_step=None,
    ):
        super().__init__()
        self.make = make
        self.width, self.height = dimensions
        self.center = np.array(dimensions) / 2
        self.focal = focal
        self.pipe_step = pipe_step
        # The catalogue dimension includes the rolled wire. Its centre sits
        # 0.45 workshop units inside the last outer ring of the bell sheet.
        self.scale = (bell_mm / 0.8 + 0.45) / (
            1.011 * rim_pixels * (1 - rim_depth / focal)
        )
        self.paths, self.ports, self.targets = {}, [], {}
        self.finishes = dict(FINISH, plate=FINISH["silver"], lining=FINISH["brass"])
        if silver:
            for metal in ("brass", "lining"):
                self.finishes[metal] = FINISH["silver"]
        self.shadows = {}
        self.occluded = set()
        self.joint_hosts = {}

    def point(self, uvz):
        u, v, z = uvz
        f = 1 - z / self.focal
        return (
            np.array([(u - self.center[0]) * f, (self.center[1] - v) * f, z])
            * self.scale
        )

    def project(self, vertices):
        p = vertices / self.scale
        return self.center + p[:, :2] * [1, -1] / (1 - p[:, 2:3] / self.focal)

    def pipe(self, name, stations, *, start=None, end=None, bell=False, hollow=False):
        """One continuous drawn tube, including the passages hidden in the studio view."""
        a = np.array(stations, dtype=float)
        pts = np.array([self.point(p) for p in a[:, :3]])
        lengths = np.linalg.norm(np.diff(pts, axis=0), axis=1)
        s = np.r_[0, lengths.cumsum()]
        tangents = np.diff(pts, axis=0) / lengths[:, None]
        slopes = unit(tangents[:-1] + tangents[1:])
        # A long straight leg meets its crook tangentially at the ferrule.
        for i, (l, r) in enumerate(itertools.pairwise(lengths)):
            if l > 2.8 * r:
                slopes[i] = tangents[i]
            elif r > 2.8 * l:
                slopes[i] = tangents[i + 1]
        curve = CubicHermiteSpline(
            s, pts, np.vstack([tangents[0], slopes, tangents[-1]])
        )
        if self.pipe_step is None:
            stations = np.unique(
                np.r_[s, np.linspace(0, s[-1], max(35, int(s[-1] / 3.8)))]
            )
        else:
            # The sweep estimates its frames from neighboring sections. Even
            # spacing keeps the inside wall from folding at measured stations.
            stations = np.linspace(
                0, s[-1], max(35, int(np.ceil(s[-1] / self.pipe_step)) + 1)
            )
        path = curve(stations)
        radii = PchipInterpolator(s, a[:, 3] * (1 - a[:, 2] / self.focal) * self.scale)(
            stations
        )
        sides = 112 if bell else 48
        self.sweep(name, path, radii, sides=sides)
        outer = self.parts[-1]
        self.paths[name] = (path, radii, outer)
        if hollow or bell:
            self.sweep(
                name + " bore",
                path,
                np.maximum(radii - 1.0, radii * 0.88),
                material="lining" if bell else "deep bore",
                sides=sides,
            )
            inner = self.parts[-1]
            inner.rings = inner.rings[:, ::-1]
            if bell:
                self.shadows[inner.name] = np.repeat(
                    0.018
                    + 0.982 * np.exp(-(stations[-1] - stations) / (radii[-1] * 0.83)),
                    sides,
                )
                origin = path[-1]
                axis = unit(path[-1] - path[-2])
                bead = max(1.7, radii[-1] * 0.011)
                theta = np.linspace(-np.pi, np.pi, 19)
                self.turned(
                    "Rolled bell wire",
                    origin,
                    axis,
                    list(
                        zip(
                            bead * np.sin(theta),
                            radii[-1] - 0.45 + bead * np.cos(theta),
                        )
                    ),
                    sides=144,
                )
        if start or end:
            self.ports.append((name, start, end))
        return name

    def locate(self, name, uv):
        p, r, _ = self.paths[name]
        i = np.argmin(np.linalg.norm(self.project(p) - uv, axis=1))
        return p[i], r[i], unit(p[min(i + 1, len(p) - 1)] - p[max(0, i - 1)])

    def band(self, name, tube, uv, length, thickness=1.1):
        path, radii, _ = self.paths[tube]
        placement = self.project(path)
        if len(uv) == 3:
            placement = np.column_stack((placement, path[:, 2] / self.scale))
        middle = np.argmin(np.linalg.norm(placement - uv, axis=1))
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
        half = length * self.scale / 2
        ends = s[middle] + np.array([-half, half])
        rows = np.linspace(
            max(s[0], ends[0]), min(s[-1], ends[1]), max(7, int(half / 2))
        )
        centers = np.column_stack([np.interp(rows, s, path[:, i]) for i in range(3)])
        radius = np.interp(rows, s, radii)
        self.sweep(name, centers, radius + thickness, sides=64)
        part = self.parts[-1]
        bevel = min(0.6, thickness * 0.4)
        rims = []
        for i, j in [(0, 1), (-1, -2)]:
            radial = unit(part.rings[i] - centers[i])
            axis = unit(centers[i] - centers[j])
            rims.append(
                [
                    centers[i] + bevel * axis + (radius[i] + d) * radial
                    for d in (-0.35, 0.2 * thickness, 0.65 * thickness)
                ]
            )
        part.rings = np.vstack([rims[0], part.rings, rims[1][::-1]])
        self.paths[name] = (centers, radius + thickness, part)

    def flange(self, name, tube, landing, dimensions, radial_steps=1, *, outline_exponent=2):
        """Stamp a foot onto the tapered wall, from an oval to a rounded rectangle."""
        path, radii, _ = self.paths[tube]
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
        i = np.argmin(np.linalg.norm(path - landing, axis=1))
        ts = unit(np.gradient(path, s, axis=0))
        station = s[i] + (landing - path[i]) @ ts[i]
        radial = unit(landing - path[i] - ts[i] * ((landing - path[i]) @ ts[i]))
        t = np.linspace(0, 2 * np.pi, 80, endpoint=False)
        longitudinal, transverse = np.cos(t), np.sin(t)
        if outline_exponent != 2:
            length = (
                abs(longitudinal)**outline_exponent + abs(transverse)**outline_exponent
            )**(1 / outline_exponent)
            longitudinal, transverse = longitudinal / length, transverse / length
        along, across = np.array(dimensions) * self.scale
        rings = []
        profile = [
            (0.02, -0.40),
            (0.96, -0.40),
            (1, -0.15),
            (1, 0.20),
            (0.965, 0.62),
            (0.72, 0.93),
            (0.02, 1.08),
        ]
        # A broad foot on a small tube needs intermediate rings so even its
        # underside follows the wall between the perimeter and its centre.
        stations = np.linspace(
            0, len(profile) - 1, (len(profile) - 1) * radial_steps + 1
        )
        fractions, heights = np.asarray(profile).T
        for fraction, h in zip(
            np.interp(stations, np.arange(len(profile)), fractions),
            np.interp(stations, np.arange(len(profile)), heights),
            strict=True,
        ):
            at = station + along * fraction * longitudinal
            c = np.column_stack([np.interp(at, s, path[:, j]) for j in range(3)])
            tangent = unit(
                np.column_stack([np.interp(at, s, ts[:, j]) for j in range(3)])
            )
            radius = np.interp(at, s, radii)
            n = unit(radial - np.sum(tangent * radial, axis=1)[:, None] * tangent)
            side = unit(np.cross(tangent, n))
            angle = fraction * across * transverse / radius
            rings.append(
                c
                + (radius + h)[:, None]
                * (np.cos(angle)[:, None] * n + np.sin(angle)[:, None] * side)
            )
        # Two closed faces give the flange an edge when seen obliquely.
        rings = np.array(rings)
        from geometry import ring_normals

        normals = ring_normals(rings).reshape(rings.shape)
        if normals[-2, 0] @ radial < 0:
            rings = rings[:, ::-1]
        self.surface(name, rings, "brass")

    def stay(
        self,
        name,
        tube1,
        uv1,
        tube2,
        uv2,
        width,
        *,
        feet=(None, None),
        flange_steps=1,
        barrel=False,
        perpendicular=False,
        profile=None,
    ):
        a, _ra, tangent = self.locate(tube1, uv1)
        b, _rb, _ = self.locate(tube2, uv2)
        if perpendicular:
            a = a + ((b - a) @ tangent) * tangent
        direction = unit(b - a)
        # Intersect the actual sloping walls, including where a stay crosses planes.
        walls = [
            receiver_wall(self.paths[t][2], p) for t, p in [(tube1, a), (tube2, b)]
        ]
        for j, (p, other) in enumerate([(a, b), (b, a)]):
            lo, hi = 0.0, 1.0
            for _ in range(32):
                mid = (lo + hi) / 2
                if walls[j](p + (other - p) * mid)[0] < 0:
                    lo = mid
                else:
                    hi = mid
            if j == 0:
                first = p + (other - p) * mid
            else:
                last = p + (other - p) * mid
        length = np.dot(last - first, direction)
        if length <= 0:
            raise ValueError(f"{name}: overlapping host tubes")
        r = width * self.scale / 2
        lip = min(r * 0.54, length * 0.14)
        if profile is not None:
            # Give the joint cutter stock beyond each actual wall. Its cut
            # follows the host cylinder around the perimeter of the solder foot.
            profile = [
                (-0.8 * r, profile[0][1] * r),
                *((fraction * length, radius * r) for fraction, radius in profile),
                (length + 0.8 * r, profile[-1][1] * r),
            ]
        else:
            profile = [
                (-r * 0.8, r * 1.52),
                (0, r * 1.65),
                (lip * 0.52, r * 1.6),
                (lip, r * 1.02),
                (lip * 0.7 + length * 0.16, r),
                (lip * 0.8 + length * 0.16, r * 0.82),
                (lip + length * 0.16, r * 0.71),
                (length * 0.83 - lip, r * 0.71),
                (length * 0.83 - lip * 0.8, r * 0.82),
                (length * 0.83 - lip * 0.7, r),
                (length - lip, r * 1.02),
                (length - lip * 0.52, r * 1.6),
                (length, r * 1.65),
                (length + r * 0.8, r * 1.52),
            ]
        if barrel:
            profile = (
                profile[:4]
                + [
                    (0.14 * length, r * 0.80),
                    (0.20 * length, r * 0.84),
                    (0.27 * length, 1.46 * r),
                    (0.38 * length, 1.75 * r),
                    (0.50 * length, 1.84 * r),
                    (0.62 * length, 1.75 * r),
                    (0.73 * length, 1.46 * r),
                    (0.80 * length, 0.84 * r),
                    (0.86 * length, 0.80 * r),
                ]
                + profile[-4:]
            )
        for tube, point, dims, end in [
            (tube1, first, feet[0], "near"),
            (tube2, last, feet[1], "far"),
        ]:
            if dims:
                self.flange(f"{name} {end} flange", tube, point, dims, flange_steps)
        self.turned(name, first, direction, profile, sides=48)
        self.ports.append((name, tube1, tube2))

    def valve(
        self,
        number,
        cap,
        foot,
        button,
        radius,
        button_radius,
        pearl=False,
        vent_ratio=0.12,
    ):
        top, bottom, touch = map(self.point, (cap, foot, button))
        axis = unit(top - bottom)
        r = radius * self.scale
        h = np.linalg.norm(top - bottom)
        casing = f"Valve {number} casing"
        profile = [
            (0, r * 0.91),
            (0.018 * h, r * 0.99),
            (0.05 * h, r),
            (0.12 * h, r),
            (0.74 * h, r),
            (0.755 * h, r * 1.018),
            (0.785 * h, r * 1.018),
            (0.79 * h, r * 0.99),
            (0.95 * h, r * 0.96),
            (h, r * 0.93),
        ]
        if self.make.endswith("203"):
            # The YAH-203's two casing sections meet at a single raised bead.
            profile = [
                (0, 0.96 * r),
                (0.025 * h, r),
                (0.652 * h, r),
                (0.657 * h, 1.034 * r),
                (0.663 * h, 1.052 * r),
                (0.670 * h, 1.052 * r),
                (0.676 * h, 1.029 * r),
                (0.96 * h, 1.029 * r),
                (h, 1.01 * r),
            ]
        if self.make.endswith(("301", "621S")):
            profile = [
                (0, r * 0.91),
                (0.018 * h, r * 0.99),
                (0.05 * h, r),
                (0.12 * h, r),
                (0.88 * h, r),
                (0.96 * h, r * 0.97),
                (h, r * 0.93),
            ]
        if number == 4:
            # The side piston's lower port lands on a straight cylindrical
            # wall immediately beside the screw-on bottom cap.
            profile = [
                (0, r),
                (0.12 * h, r),
                (0.88 * h, r),
                (0.98 * h, r),
                (h, r * 0.97),
            ]
        self.turned(casing, bottom, axis, profile, sides=96)
        self.paths[casing] = (
            np.linspace(bottom, top, 160),
            np.full(160, r),
            self.parts[-1],
        )
        self.turned(
            f"Valve {number} bottom cap",
            bottom,
            axis,
            [
                (-r * 0.34, r * vent_ratio),
                (-r * 0.34, r * 0.25),
                (-r * 0.31, r * 0.72),
                (-r * 0.24, r * 0.96),
                (-r * 0.16, r * 1.035),
                (r * 0.1, r * 1.035),
                (r * 0.13, r * 0.97),
                (r * 0.13, r * 0.86),
            ],
            sides=80,
        )
        self.knurl(self.parts[-1], 4, 6, 64, 0.28 * self.scale)
        self.turned(
            f"Valve {number} cap vent",
            bottom,
            axis,
            [
                (-r * 0.34, r * (vent_ratio + 0.005)),
                (-r * 0.29, r * (vent_ratio - 0.01)),
                (-r * 0.11, r * (vent_ratio - 0.01)),
                (-r * 0.10, r * 0.70),
                (r * 0.39, r * 0.70),
                (r * 0.40, 0),
            ],
            "recess",
        )
        # Seen through the open vent, the drilled wall, chamber and piston
        # underside must all have their front faces towards the opening.
        self.parts[-1].rings = self.parts[-1].rings[:, ::-1]
        cap_profile = [
            (-r * 0.44, r * 0.94),
            (-r * 0.41, r * 1.01),
            (-r * 0.34, r * 1.05),
            (-r * 0.11, r * 1.05),
            (-r * 0.055, r * 1.03),
            (0, r * 0.92),
            (r * 0.04, r * 0.7),
            (r * 0.05, r * 0.37),
            (r * 0.03, r * 0.28),
        ]
        if self.make.endswith("203"):
            cap_profile = [
                (r * h, r * k)
                for h, k in [
                    (-0.53, 1.01),
                    (-0.50, 1.072),
                    (-0.32, 1.075),
                    (-0.275, 1.091),
                    (-0.045, 1.091),
                    (-0.024, 1.068),
                    (0.072, 1.019),
                    (0.13, 0.94),
                    (0.14, 0.87),
                    (0.048, 0.83),
                    (0.043, 0.295),
                ]
            ]
        if self.make.endswith(("301", "621S")):
            # A dished metal cap surrounds the raised guide at the stem.
            cap_profile = r * np.array(
                [
                    (-0.45, 0.96),
                    (-0.42, 1.05),
                    (-0.36, 1.08),
                    (-0.31, 1.08),
                    (-0.04, 1.08),
                    (-0.02, 1.06),
                    (0.08, 1.00),
                    (0.14, 0.92),
                    (0.13, 0.81),
                    (0.02, 0.74),
                    (-0.06, 0.57),
                    (-0.06, 0.405),
                    (-0.02, 0.377),
                    (0.09, 0.36),
                    (0.12, 0.33),
                    (0.12, 0.279),
                ]
            )
        self.turned(f"Valve {number} top cap", top, axis, cap_profile)
        self.knurl(
            self.parts[-1],
            3 if self.make.endswith(("203", "301", "621S")) else 2,
            5,
            84,
            0.34 * self.scale,
        )
        if not self.make.endswith(("301", "621S")):
            self.turned(
                f"Valve {number} felt washer",
                top,
                axis,
                [
                    (-r * 0.025, r * 0.25),
                    (-r * 0.025, r * 0.79),
                    (r * 0.055, r * 0.84),
                    (r * 0.095, r * 0.80),
                    (r * 0.10, r * 0.275),
                    (r * 0.02, r * 0.275),
                ],
                "felt",
            )
        if self.make.endswith("203"):
            washer = self.parts[-1]
            centers = washer.rings.mean(axis=1)
            washer.rings = (
                centers[:, None]
                + 0.061 * r * axis
                + 1.11 * (washer.rings - centers[:, None])
            )
            self.turned(
                f"Valve {number} stem guide",
                top,
                axis,
                np.array(
                    [
                        (0.09, 0.295),
                        (0.163, 0.300),
                        (0.166, 0.326),
                        (0.156, 0.344),
                        (0.087, 0.344),
                    ]
                )
                * r,
                "plate",
            )
        height = np.dot(touch - top, axis)
        br = button_radius * self.scale
        deep_button = self.make.endswith(("301", "621S"))
        button_depth = (0.86 if deep_button else 0.53) * br
        self.turned(
            f"Valve {number} stem",
            top,
            axis,
            [
                (0, r * 0.28),
                (0.11 * r, r * 0.30),
                (height - button_depth * 0.98, r * 0.28),
                (height - button_depth * 0.76, r * 0.36),
            ],
            "plate",
        )
        self.turned(
            f"Valve {number} button",
            top + height * axis,
            axis,
            [
                (-button_depth, 0),
                (-button_depth, br * 0.33),
                (-button_depth * 0.92, br * 0.76),
                (-button_depth * 0.83, br * 0.96),
                (-button_depth * 0.72, br),
                (-br * 0.07, br),
                (-br * 0.018, br * 0.96),
                (0, br * 0.88),
                (br * 0.015, br * 0.67),
                (br * 0.028, 0),
            ],
            sides=96,
        )
        self.knurl(self.parts[-1], 4, 6, 48, 0.23 * self.scale)
        if pearl:
            self.turned(
                f"Valve {number} inlay",
                top + height * axis,
                axis,
                [
                    (0, br * 0.85),
                    (0.035 * br, br * 0.84),
                    (0.065 * br, br * 0.66),
                    (0.09 * br, 0),
                ],
                "pearl",
            )
        if self.make.endswith("203"):
            for part in self.parts:
                if part.name in (
                    f"Valve {number} button",
                    f"Valve {number} top cap",
                    f"Valve {number} bottom cap",
                ):
                    part.material = "plate"
        elif not self.make.endswith("204MS"):
            next(
                p for p in self.parts if p.name == f"Valve {number} stem"
            ).material = "brass"
        return casing

    @staticmethod
    def knurl(part, lo, hi, count, depth):
        rings = part.rings
        # Repeat four samples per groove through the band, with smooth rim shoulders.
        n = count * 4
        angles = np.arange(n) * 2 * np.pi / n
        center = rings.mean(axis=1)
        u = rings[:, 0] - center
        v = rings[:, rings.shape[1] // 4] - center
        new = (
            center[:, None]
            + u[:, None] * np.cos(angles)[None, :, None]
            + v[:, None] * np.sin(angles)[None, :, None]
        )
        rows = new[lo:hi]
        rows -= (
            unit(rows - center[lo:hi, None])
            * ((1 + np.cos(angles * count)) * 0.5 * depth)[None, :, None]
        )
        part.rings = new

    def mouthpiece(self, receiver_end, rim, receiver_length, rim_radius, pipe_radius):
        a, b = map(self.point, (receiver_end, rim))
        axis = unit(b - a)
        length = np.linalg.norm(b - a)
        r = pipe_radius * self.scale
        rec = receiver_length * self.scale
        span = length - rec
        rim_r = rim_radius * self.scale
        socket = [
            (rec, r * 0.81),
            (rec * 0.92, r * 0.76),
            (rec * 0.25, r * 0.78),
            (0, r * 0.78),
            (-3, r * 0.72),
        ]
        tail_radius = r * 0.90
        leadpipes = {
            "Yamaha YAH-203": "Leadpipe and main tuning slide",
            "Yamaha YBH-301": "Gold brass leadpipe",
            "Yamaha YEP-621S": "Leadpipe",
        }
        if self.make in leadpipes:
            # The receiver overlaps the outside of the straight leadpipe.
            # Its bored shoulder meets the cut end, clearing the pipe's lumen.
            pipe, radii, _ = self.paths[leadpipes[self.make]]
            shoulder = (pipe[0] - a) @ axis
            wall = radii[0] - 0.12
            socket = [
                (rec, 0.354 * rim_r),
                (rec - 0.24 * span, 0.310 * rim_r),
                (shoulder + 0.25, radii[0] - 0.96),
                (shoulder, wall),
                (-3, radii[np.argmin(abs((pipe - a) @ axis + 3))] - 0.12),
            ]
        if self.make.endswith("204MS"):
            # The shank enters from one end and the leadpipe from the other.
            # Behind their joint the sleeve has to clear the entire air passage.
            seat = rec - 0.25 * span
            tail_radius = r * 1.015
            socket = [
                (rec, rim_r * 0.416),
                (seat, rim_r * 0.335),
                (seat - 0.7, r * 0.995),
                (-3, r * 0.98),
            ]
        receiver_profile = [
            socket[-1],
            (-3, tail_radius),
            (0, r * 1.04),
            (rec * 0.08, r * 1.06),
            (rec * 0.11, r),
            (rec * 0.76, r * 1.06),
            (rec * 0.78, r * 1.16),
            (rec * 0.98, r * 1.17),
            (rec, r * 1.12),
        ]
        if self.make.endswith("301"):
            # The YBH receiver has a slim bead at the tube and a rounded collar at the shank.
            receiver_profile = [socket[-1], (-3, tail_radius)] + [
                (fraction * rec, radius * r)
                for fraction, radius in [
                    (0, 0.97),
                    (0.009, 1.04),
                    (0.022, 1.05),
                    (0.033, 0.998),
                    (0.77, 1.025),
                    (0.784, 1.095),
                    (0.798, 1.10),
                    (0.815, 1.054),
                    (0.85, 1.09),
                    (0.897, 1.118),
                    (0.94, 1.11),
                    (0.977, 1.055),
                    (1, 0.965),
                ]
            ]
        if self.make.endswith("621S"):
            socket[:2] = [(rec, 0.318 * rim_r), (rec - 0.25 * span, 0.302 * rim_r)]
            # A thin bead marks the pipe end. A short, straight collar at the
            # shank end rises only slightly above the long receiver barrel.
            receiver_profile = [socket[-1], (-3, tail_radius)] + [
                (fraction * rec, radius * r)
                for fraction, radius in [
                    (0, 0.990), (0.008, 1.035), (0.021, 1.035),
                    (0.033, 0.998), (0.78, 1.034), (0.794, 1.035),
                    (0.802, 1.076), (0.813, 1.094), (0.972, 1.098),
                    (0.990, 1.085), (1, 1.038),
                ]
            ]
        self.turned(
            "Tapered leadpipe receiver",
            a,
            axis,
            [*receiver_profile, *socket],
            sides=64,
        )
        # A soldered brace lands on the outside of this hollow turned piece.
        # Its return down the inside shares the same axis and has a smaller radius.
        receiver = self.parts[-1]
        self.joint_hosts[receiver.name] = replace(
            receiver, rings=receiver.rings[2 : len(receiver_profile)]
        )
        # On the uprights the cup faces away from the studio camera.
        # Its visibly elliptical end is the foreshortened annular rim.
        outer = np.array(
            [
                (0, r * 0.83 / rim_r),
                (0.12, r * 0.83 / rim_r),
                (0.15, 0.38),
                (0.21, 0.38),
                (0.23, 0.29),
                (0.28, 0.29),
                (0.30, 0.37),
                (0.34, 0.37),
                (0.37, 0.43),
                (0.43, 0.58),
                (0.50, 0.65),
                (0.56, 0.675),
                (0.61, 0.69),
                (0.64, 0.74),
                (0.65, 0.72),
                (0.657, 0.715),
                (0.661, 0.85),
                (0.68, 0.929),
                (0.71, 0.972),
                (0.77, 0.992),
                (0.83, 0.995),
                (0.91, 1),
                (0.96, 0.985),
                (0.985, 0.94),
                (1, 0.84),
            ]
        )
        inside = np.array(
            [
                (0.987, 0.77),
                (0.95, 0.74),
                (0.89, 0.71),
                (0.80, 0.64),
                (0.73, 0.52),
                (0.65, 0.39),
                (0.59, 0.22),
                (0.54, 0.116),
                (0.50, 0.084),
                (0.37, 0.079),
                (-0.035, 0.13),
            ]
        )
        if self.make.endswith("204MS"):
            outer = np.array(
                [
                    (0, 0.41),
                    (0.31, 0.41),
                    (0.33, 0.37),
                    (0.388, 0.37),
                    (0.398, 0.44),
                    (0.44, 0.44),
                    (0.45, 0.34),
                    (0.57, 0.34),
                    (0.61, 0.39),
                    (0.65, 0.54),
                    (0.71, 0.68),
                    (0.79, 0.74),
                    (0.82, 0.81),
                    (0.85, 0.96),
                    (0.88, 1),
                    (0.97, 1),
                    (0.992, 0.94),
                    (1, 0.84),
                ]
            )
            # The MP-14F4 has an approximately 16.8 mm cup entrance
            # and a 4 mm throat. Continue its taper down the inserted shank.
            outer = np.vstack(([(-0.25, 0.329)], outer))
            inside = np.array(
                [
                    (0.996, 0.775),
                    (0.988, 0.707),
                    (0.97, 0.647),
                    (0.94, 0.622),
                    (0.89, 0.586),
                    (0.82, 0.52),
                    (0.75, 0.405),
                    (0.68, 0.272),
                    (0.638, 0.196),
                    (0.615, 0.166),
                    (0.596, 0.155),
                    (0.543, 0.155),
                    (0.47, 0.164),
                    (0.32, 0.194),
                    (0.13, 0.229),
                    (-0.08, 0.264),
                    (-0.25, 0.294),
                    (-0.25, 0.329),
                ]
            )
        if self.make.endswith("203"):
            # The shank tapers into a bead and a short neck. The bowl swells
            # quickly, then runs nearly parallel to the axis before the rim.
            outer = np.array(
                [
                    (-0.24, 0.311),
                    (0, 0.350),
                    (0.055, 0.412),
                    (0.14, 0.390),
                    (0.193, 0.372),
                    (0.210, 0.365),
                    (0.225, 0.379),
                    (0.254, 0.411),
                    (0.278, 0.426),
                    (0.298, 0.423),
                    (0.318, 0.399),
                    (0.345, 0.351),
                    (0.357, 0.326),
                    (0.371, 0.326),
                    (0.382, 0.312),
                    (0.395, 0.337),
                    (0.418, 0.399),
                    (0.45, 0.480),
                    (0.495, 0.590),
                    (0.535, 0.650),
                    (0.588, 0.678),
                    (0.643, 0.692),
                    (0.686, 0.699),
                    (0.740, 0.704),
                    (0.768, 0.710),
                    (0.778, 0.804),
                    (0.794, 0.915),
                    (0.815, 0.978),
                    (0.842, 1.005),
                    (0.924, 1.015),
                    (0.955, 1.005),
                    (0.980, 0.963),
                    (1, 0.845),
                ]
            )
            inside = np.array(
                [
                    (0.993, 0.775),
                    (0.973, 0.715),
                    (0.933, 0.685),
                    (0.86, 0.631),
                    (0.76, 0.535),
                    (0.65, 0.402),
                    (0.54, 0.277),
                    (0.46, 0.183),
                    (0.415, 0.133),
                    (0.38, 0.120),
                    (0.31, 0.120),
                    (0.16, 0.141),
                    (-0.08, 0.195),
                    (-0.24, 0.242),
                    (-0.24, 0.311),
                ]
            )
        if self.make.endswith("301"):
            # SL-45C2S: two turned beads ahead of the shank, a bowl with
            # straight sides near the lip, and a wide rounded rim.
            outer = np.array(
                [
                    (-0.24, 0.310),
                    (0, 0.350),
                    (0.164, 0.352),
                    (0.174, 0.374),
                    (0.194, 0.384),
                    (0.205, 0.372),
                    (0.219, 0.339),
                    (0.258, 0.34),
                    (0.282, 0.373),
                    (0.305, 0.394),
                    (0.324, 0.382),
                    (0.339, 0.349),
                    (0.359, 0.347),
                    (0.373, 0.382),
                    (0.39, 0.381),
                    (0.401, 0.347),
                    (0.423, 0.392),
                    (0.473, 0.505),
                    (0.541, 0.623),
                    (0.606, 0.680),
                    (0.682, 0.699),
                    (0.741, 0.70),
                    (0.756, 0.737),
                    (0.769, 0.863),
                    (0.791, 0.956),
                    (0.819, 0.995),
                    (0.929, 1.00),
                    (0.962, 0.990),
                    (0.986, 0.953),
                    (1.0, 0.866),
                ]
            )
            inside = np.array(
                [
                    (0.996, 0.805),
                    (0.982, 0.754),
                    (0.948, 0.705),
                    (0.88, 0.662),
                    (0.79, 0.568),
                    (0.70, 0.438),
                    (0.62, 0.290),
                    (0.556, 0.185),
                    (0.507, 0.149),
                    (0.479, 0.143),
                    (0.40, 0.143),
                    (0.16, 0.169),
                    (-0.10, 0.235),
                    (-0.24, 0.272),
                    (-0.24, 0.310),
                ]
            )
        if self.make.endswith("621S"):
            # SL-51L side photograph. Distances back from the lip and radii
            # use the outside rim radius as their unit, so insertion depth
            # changes the length of exposed shank independently of the bowl.
            lip_profile = np.array([
                (2.24, 0.329), (2.216, 0.350), (2.190, 0.356),
                (2.158, 0.332), (2.12, 0.325), (2.075, 0.348),
                (2.027, 0.365), (1.979, 0.355), (1.938, 0.320),
                (1.896, 0.301), (1.823, 0.300), (1.788, 0.310),
                (1.752, 0.329), (1.715, 0.332), (1.680, 0.315),
                (1.650, 0.300), (1.615, 0.316),
                (1.53, 0.420), (1.40, 0.527), (1.24, 0.616),
                (1.07, 0.665), (0.82, 0.695), (0.65, 0.708),
                (0.616, 0.716), (0.605, 0.750), (0.581, 0.774),
                (0.549, 0.778), (0.526, 0.763), (0.518, 0.826),
                (0.497, 0.921), (0.469, 0.980), (0.432, 0.998),
                (0.100, 1.000), (0.071, 0.994), (0.046, 0.978),
                (0.024, 0.949), (0.009, 0.912), (0, 0.854),
            ])
            turned_head = np.column_stack((
                1 - lip_profile[:, 0] * rim_r / span, lip_profile[:, 1]
            ))
            outer = np.vstack(([(-0.25, 0.302), (0, 0.318)], turned_head))
            # The manufacturer's inner rim and throat diameters are 25.23
            # and 6.92 mm. One workshop unit is 0.4 mm at glTF export.
            bite = (25.23 / 0.8) / rim_r
            throat = (6.92 / 0.8) / rim_r
            inside = np.array([
                (0.998, 0.787), (0.988, 0.727), (0.953, bite),
                (0.871, bite * 0.924), (0.80, 0.535), (0.725, 0.449),
                (0.66, 0.350), (0.604, 0.250), (0.565, throat * 1.14),
                (0.537, throat), (0.464, throat), (0.26, throat * 1.07),
                (0.01, throat * 1.23), (-0.25, 0.273), (-0.25, 0.302),
            ])
        q = np.vstack((outer, inside))
        self.turned(
            "Mouthpiece bowl and backbore",
            a + rec * axis,
            axis,
            q * [span, rim_r],
            "plate",
            sides=104,
        )
        cup = self.parts[-1].name
        depth = (1 - inside[:, 0]) * span
        if self.make.endswith(("203", "204MS", "301", "621S")):
            # The silver cup reflects light onto the approach to the throat.
            # Inside the throat the smaller aperture governs the falloff.
            throat = np.argmin(inside[:, 1])
            throat_radius = inside[throat, 1] * rim_r
            into_bore = np.maximum(0, depth - depth[throat]) / throat_radius
            cup_light = (1 + (depth / (rim_r * 0.647)) ** 2) ** -0.60
            light = cup_light / (1 + into_bore**2)
            self.occluded.add(cup)
        else:
            light = 0.025 + 0.975 * np.exp(-((depth / (rim_r * 0.63)) ** 2))
        self.shadows[cup] = np.repeat(np.r_[np.ones(len(outer)), light], 104)

    def guard(
        self, name, tube, start, end, half_angle=0.65, ridged=False, *, bow_normal=None
    ):
        path, radii, _ = self.paths[tube]
        xy = self.project(path)
        i, j = sorted(np.argmin(np.linalg.norm(xy - p, axis=1)) for p in (start, end))
        path, r = path[i : j + 1], radii[i : j + 1]
        t = unit(np.gradient(path, axis=0))
        towards = unit(np.cross(t, Z if bow_normal is None else bow_normal))
        # The convex edge of the bow is opposite the local centre of curvature.
        curve = np.gradient(t, axis=0)
        if np.sum(curve * towards) > 0:
            towards = -towards
        lateral = unit(np.cross(t, towards))
        s = np.linspace(0, 1, len(path))
        run = np.sin(np.pi * s)[:, None]
        cols = np.linspace(-1, 1, 17)
        if bow_normal is None:
            width = 0.11 + (half_angle - 0.11) * run**0.42
            bump = (0.8 + 1.4 * (1 - cols**2) ** 2)[None, :] * np.minimum(1, run * 19)
        else:
            # The soldered tongue has a rounded nose and a narrow, raised
            # keel. The shoulder flattens out along either side of the rib.
            tip = np.minimum(1, run * 8)
            width = half_angle * (0.50 + 0.50 * run**0.8) * np.sqrt(tip * (2 - tip))
            crown = np.maximum(0, 1 - cols**2)
            bump = (0.75 + 5.2 * crown**1.5)[None, :] * tip
        angle = width * cols
        normal = (
            np.cos(angle)[:, :, None] * towards[:, None]
            + np.sin(angle)[:, :, None] * lateral[:, None]
        )
        if ridged:
            bump += (
                1.55
                * np.exp(-(((abs(cols) - 0.54) / 0.12) ** 2))
                * np.minimum(1, np.sin(np.pi * s) * 9)[:, None]
            )
        top = path[:, None] + (r[:, None] + bump)[:, :, None] * normal
        under = path[:, None] + (r[:, None] - 0.45)[:, :, None] * normal
        rows = np.concatenate([under, top[:, ::-1]], axis=1)
        from geometry import ring_normals

        n = ring_normals(rows).reshape(rows.shape)
        if (n[len(n) // 2, 25] @ towards[len(n) // 2]) < 0:
            rows = rows[:, ::-1]
        self.surface(name, rows, "brass")

    def drain(self, name, tube, seat, pin, tail, size, *, cup_arm=(), tip_width=0.4):
        path, r, outer = self.paths[tube]
        i = np.argmin(np.linalg.norm(self.project(path) - seat[:2], axis=1))
        inner = next(p for p in self.parts if p.name == tube + " bore")
        before = [self.point(p) for p in cup_arm] or [
            (self.point(seat) + self.point(pin)) / 2
        ]
        mounted_water_key(
            self,
            name,
            outer,
            inner,
            self.point(seat),
            self.point(pin),
            before,
            [self.point(p) for p in tail],
            size,
            r[i],
            13,
            tip_width=tip_width,
        )
        self.targets.setdefault("drain", self.point(pin))

    def finish(self):
        parts = {p.name: p for p in self.parts}
        if len(parts) != len(self.parts):
            raise ValueError("Duplicate part name")
        # Use the original sweep at each host. The last rows of a coped
        # branch follow its saddle and no longer describe circular sections.
        stock = {**parts, **self.joint_hosts}
        for name, a, b in self.ports:
            local = {**stock, name: parts[name]}
            try:
                fit_joint(local, name, a, b, 0.6)
                parts[name] = local[name]
            except ValueError as exc:
                raise ValueError(f"{name} ({a}, {b}): {exc}") from exc
        return parts

    def valve_bank(
        self,
        xs,
        cap,
        foot,
        button,
        r,
        br,
        air,
        stay,
        port,
        pearl=False,
        vent_ratio=0.12,
    ):
        for i, x in enumerate(xs, 1):
            offset = 2.5 * (i - 2) if self.make.endswith("301") else 0
            self.valve(
                i,
                (x, cap + offset, 0),
                (x, foot + offset, 0),
                (x, button + offset, 0),
                r,
                br,
                pearl,
                vent_ratio,
            )
        for i, (a, b) in enumerate(itertools.pairwise(xs), 1):
            middle = (a + b) / 2
            name1, name2 = f"Valve {i} casing", f"Valve {i + 1} casing"
            passage = [
                (a, air, -r * 0.16, port),
                ((a + middle) / 2, air + 1, -r * 0.32, port),
                (middle, air + 2, -r * 0.39, port),
                ((middle + b) / 2, air + 1, -r * 0.32, port),
                (b, air, -r * 0.16, port),
            ]
            diameter = port * 0.81
            stay_profile = None
            if self.make.endswith("203"):
                passage = [(a, air, 0, port), (middle, air, 0, port), (b, air, 0, port)]
                diameter = 11.6
            elif self.make.endswith("301"):
                # The rear two transfer knuckles project beyond the casing
                # walls. The second passage sits one port lower in the rear view.
                y = air + (7 if i == 1 else 33)
                passage = [
                    (middle + (a - b) / 2 * np.cos(t), y, -16 * np.sin(t), port)
                    for t in np.linspace(0, np.pi, 13)
                ]
                diameter = 14
                self.stay(
                    f"Lower valve casing stay {i}",
                    name1,
                    (a, foot - 58),
                    name2,
                    (b, foot - 58),
                    diameter,
                )
            elif self.make.endswith("621S"):
                # The YEP-621 rear view shows two level, staggered passages.
                # The exposed barrel is straight. In plan its ends turn
                # in toward the piston axes, behind the oblong solder seams.
                y = air + (18 if i == 1 else -10)
                passage = []
                for t in np.linspace(-1, 1, 17):
                    end = max(0, (abs(t) - 0.30) / 0.70)
                    passage.append((middle + (b - a) * t / 2, y, -14 * (1 - end**2), port))
                # Short casing stays above and below each passage have a
                # parallel-sided shank and a small solder land at each end.
                stay_profile = [
                    (0, 1.36), (0.08, 1.31), (0.19, 1.04), (0.28, 1),
                    (0.72, 1), (0.81, 1.04), (0.92, 1.31), (1, 1.36),
                ]
                self.stay(
                    f"Lower valve casing stay {i}", name1, (a, foot - 43),
                    name2, (b, foot - 43), diameter, profile=stay_profile,
                )
            self.pipe(
                f"Passage between valves {i} and {i + 1}",
                passage,
                start=name1,
                end=name2,
            )
            self.stay(
                f"Valve bank stay {i}", name1, (a, stay), name2, (b, stay),
                diameter, profile=stay_profile,
            )
        self.targets["valve"] = self.point((xs[1], air, 0))

    def wire(self, name, points, r, material="brass"):
        self.sweep(
            name,
            arc([self.point(p) for p in points], 80),
            r * self.scale,
            material=material,
            capped=True,
        )

    def lyre(self, tube, uv, offset, rad, screw_angle=0, *, flush=False):
        """Rounded rectangular holder, square aperture and transverse thumbscrew."""
        p, _r, _ = self.locate(tube, uv)
        center = p + np.asarray(offset) * self.scale
        radius = rad * self.scale
        axis = Y
        angle = np.deg2rad(screw_angle)
        screw_axis = -np.cos(angle) * X + np.sin(angle) * Z
        u = -screw_axis
        v = np.cross(axis, u)
        t = np.linspace(0, 2 * np.pi, 80, endpoint=False)
        cs, sn = np.cos(t), np.sin(t)
        if flush:
            # Even radial spacing along the flats keeps the coped edge smooth
            # where the casting meets the front of the tube.
            norm = (abs(cs) ** (2 / 0.38) + abs(sn) ** (2 / 0.38)) ** (0.38 / 2)
            cs, sn = cs / norm, sn / norm
        else:
            cs, sn = np.sign(cs) * abs(cs) ** 0.38, np.sign(sn) * abs(sn) ** 0.38
        square = cs[:, None] * u + sn[:, None] * v
        half = 1.72 * radius
        profile = [
            (-half, 0.49),
            (-half, 0.92),
            (-half * 0.90, 1),
            (-half * 0.67, 1.04),
            (half * 0.73, 1.04),
            (half * 0.95, 1),
            (half, 0.94),
            (half, 0.51),
            (half * 0.95, 0.46),
            (-half, 0.46),
            (-half, 0.49),
        ]
        # The clamp presents a flat face to its screw. Its opposite face
        # rounds back into the mounting foot. The square hole stays straight.
        profile[3:5] = [
            (h * half, 1.04) for h in (-0.79, -0.57, -0.31, 0, 0.31, 0.57, 0.79)
        ]
        socket = []
        for h, width in profile:
            section = width * radius * square
            if width > 0.89:
                arc = np.sqrt(max(0, 1 - (h / half) ** 2))
                section = (
                    section
                    + np.maximum(section @ u, 0)[:, None] * (-0.31 + 0.83 * arc) * u
                )
            elif flush:
                # Leave material for the saddle behind the square passage.
                section = section + 0.28 * radius * screw_axis
            socket.append(center + h * axis + section)
        socket = np.asarray(socket)
        wall = receiver_wall(self.paths[tube][2], p)
        if flush:
            # Cope the back of the casting directly onto the round tube.
            # Trim each section radially from the axis of the clear passage.
            origins = np.array(
                [center + h * axis + 0.28 * radius * screw_axis for h, _ in profile]
            )[:, None]
            low, high = np.zeros(socket.shape[:2]), np.ones(socket.shape[:2])
            for _ in range(24):
                mid = (low + high) / 2
                gap, _ = wall(origins + mid[..., None] * (socket - origins))
                low = np.where(gap > -0.6, mid, low)
                high = np.where(gap > -0.6, high, mid)
            self.surface(
                "Lyre socket", origins + high[..., None] * (socket - origins), "brass"
            )
        else:
            # Seat the raised socket clear of the wall and bridge the gap
            # with a separate solder foot.
            samples = np.concatenate(
                [socket[:-1] * (1 - t) + socket[1:] * t for t in np.linspace(0, 1, 13)]
            )
            low, high = 0, 3 * radius
            for _ in range(24):
                step = (low + high) / 2
                if wall(samples + step * Z)[0].min() < 1:
                    low = step
                else:
                    high = step
            center = center + high * Z
            self.surface("Lyre socket", socket + high * Z, "brass")
            shoe = unit(center - p)
            length = np.linalg.norm(center - p)
            self.turned(
                "Lyre socket foot",
                center,
                -shoe,
                [
                    (radius * 0.86, radius * 0.59),
                    (radius + 0.35 * (length - radius), radius * 0.73),
                    (length, radius * 0.80),
                ],
            )
            self.ports.append(("Lyre socket foot", None, tube))
        head = 0.93
        shoulder = 1.12
        self.turned(
            "Lyre clamping screw",
            center,
            screw_axis,
            [
                (0.94 * radius, 0.28 * radius),
                ((shoulder - 0.06) * radius, 0.28 * radius),
                (shoulder * radius, (head - 0.11) * radius),
                ((shoulder + 0.09) * radius, head * radius),
                ((shoulder + 0.42) * radius, head * radius),
                ((shoulder + 0.50) * radius, (head - 0.07) * radius),
                ((shoulder + 0.53) * radius, 0),
            ],
            "nickel" if self.make.endswith(("203", "204MS")) else "brass",
        )
        self.knurl(self.parts[-1], 3, 5, 40, 0.24)

    def pull_ring(self, name, tube, uv, center, radius, wire):
        p, _r, _ = self.locate(tube, uv)
        c = self.point(center)
        direction = unit(p - c)
        # Ring is parallel to the visible tube plane and soldered to a short boss.
        radius *= self.scale
        width = wire * self.scale
        side = unit(np.cross(Z, direction))
        angles = np.linspace(0, 2 * np.pi, 100)
        path = c + radius * (
            np.cos(angles)[:, None] * direction + np.sin(angles)[:, None] * side
        )
        self.sweep(name, path, width)
        root = c + radius * direction
        self.turned(
            name + " foot",
            root,
            direction,
            [
                (-width * 0.6, width * 0.83),
                (0, width * 1.18),
                (width, width * 1.4),
                (np.linalg.norm(p - root), width * 1.48),
            ],
        )


def plane(points, z, r):
    return [(u, v, z, r) for u, v in points]


def ellipse(cx, cy, rx, ry, a, b, n=9):
    t = np.deg2rad(np.linspace(a, b, n))
    return list(zip(cx + rx * np.cos(t), cy + ry * np.sin(t)))
