"""Surface construction in the coordinate system of Yamaha's studio photograph.

The camera looks at the XY plane from the player's right (+Z). X points to
the bell and Y to the buttons. Surveyed points specify their image position
and their distance in front of the piston axes. The inverse projection keeps
a landmark registered when its depth is refined using the overhead photos.
"""

from dataclasses import dataclass
from typing import Protocol
import numpy as np
from scipy.interpolate import CubicSpline

# The optical axis is pitched down toward the buttons. Keeping the sensor
# perpendicular to it is important: an off-axis Y shear tilts the bell rim.
FOCAL = 3450.0
ELEVATION = np.deg2rad(16)
SIGHT = np.array([0.0, np.sin(ELEVATION), np.cos(ELEVATION)])
UP = np.array([0.0, np.cos(ELEVATION), -np.sin(ELEVATION)])
ORIGIN = np.array([700.0, 220.0])
PRINCIPAL = np.array([605.0, 219.0])
CAMERA = np.array([PRINCIPAL[0] - ORIGIN[0], 0.0, 0.0]) + FOCAL * SIGHT
METRES = 0.00040  # 127 mm bell including its rolled wire
X, Y, Z = np.eye(3)


def point(u, v, z):
    ray = X * ((u - PRINCIPAL[0]) / FOCAL) + UP * ((PRINCIPAL[1] - v) / FOCAL) - SIGHT
    return CAMERA + ray * ((z - CAMERA[2]) / ray[2])


def project(vertices):
    relative = vertices - CAMERA
    distance = -(relative @ SIGHT)
    return PRINCIPAL + FOCAL * np.column_stack((relative[:, 0], -relative @ UP)) / distance[:, None]


def unit(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True).clip(1e-12)


def ring_normals(rings):
    around = np.roll(rings, -1, axis=1) - np.roll(rings, 1, axis=1)
    normals = unit(np.cross(around, np.gradient(rings, axis=0)))
    # Revolved caps end in a single pole. Give coincident vertices
    # a shared face normal so the entire pearl lights continuously.
    for end, adjacent in [(0, 1), (-1, -2)]:
        if np.ptp(rings[end], axis=0).max() < 1e-8:
            normals[end] = unit(normals[adjacent].mean(axis=0))
    return normals.reshape(-1, 3)


def arc(points, count=48):
    """Chord-length spline with end tangents taken from its straight legs."""
    p = np.array(points)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    slope = unit(np.array([p[1] - p[0], p[-1] - p[-2]]))
    return CubicSpline(s, p, bc_type=((1, slope[0]), (1, slope[1])))(np.linspace(0, s[-1], count))


@dataclass
class Drilling:
    """A finite round cut shared by the outer and inner walls of a tube."""

    center: np.ndarray
    axis: np.ndarray
    radius: float
    half_depth: float

    def cut(self, vertices, faces, normals):
        # Clip only the local triangles. Keeping interpolated vertex normals
        # preserves the continuous highlight right up to a drilled edge.
        u = unit(np.cross(self.axis, np.eye(3)[np.argmin(abs(self.axis))]))
        v = np.cross(self.axis, u)
        theta = np.linspace(0, 2 * np.pi, 48, endpoint=False)
        planes = np.vstack(
            (np.cos(theta)[:, None] * u + np.sin(theta)[:, None] * v, self.axis, -self.axis)
        )
        limits = np.r_[
            np.full(len(theta), self.radius * np.cos(np.pi / len(theta))),
            self.half_depth,
            self.half_depth,
        ]
        bound = np.sqrt(self.radius**2 + self.half_depth**2)
        triangles = vertices[faces] - self.center
        local = np.all((triangles.min(axis=1) <= bound) & (triangles.max(axis=1) >= -bound), axis=1)
        candidates = np.flatnonzero(local)
        positions = triangles[local] @ planes.T
        local[candidates] = (positions.min(axis=1) < limits).all(axis=1)
        new, indices = [], []
        for face in faces[local]:
            polygon = np.column_stack((vertices[face], normals[face]))
            for plane, limit in zip(planes, limits):
                d = (polygon[:, :3] - self.center) @ plane - limit
                if np.all(d <= 0):
                    continue
                outside = []
                if np.all(d >= 0):
                    outside = polygon
                    polygon = []
                else:
                    inside = []
                    for i, current in enumerate(polygon):
                        if (d[i - 1] > 0) != (d[i] > 0):
                            q = d[i - 1] / (d[i - 1] - d[i])
                            cut = polygon[i - 1] + q * (current - polygon[i - 1])
                            inside.append(cut)
                            outside.append(cut)
                        (outside if d[i] > 0 else inside).append(current)
                    polygon = np.array(inside)
                start = len(vertices) + len(new)
                new.extend(outside)
                indices.extend(
                    (start, start + j, start + j + 1) for j in range(1, len(outside) - 1)
                )
                if len(polygon) < 3:
                    break
        if not new:
            return vertices, faces[~local], normals
        points = np.array(new)
        return (
            np.vstack((vertices, points[:, :3])),
            np.vstack((faces[~local], indices)),
            np.vstack((normals, unit(points[:, 3:]))),
        )


class BoreOpening(Protocol):
    def cut(self, vertices, faces, normals): ...


@dataclass
class Surface:
    name: str
    material: str
    rings: np.ndarray
    drilling: BoreOpening | None = None
    hinge: tuple | None = None
    open_rings: np.ndarray | None = None
    vertex_normals: np.ndarray | None = None

    def triangles(self):
        rows, sides = self.rings.shape[:2]
        a = np.arange((rows - 1) * sides).reshape(-1, sides)
        b = np.roll(a, -1, axis=1)
        return np.stack((a, b, a + sides, b, b + sides, a + sides), axis=-1).reshape(-1, 3)


class Workshop:
    def __init__(self):
        self.parts = []

    def surface(self, name, rings, material):
        self.parts.append(Surface(name, material, np.asarray(rings)))

    def sweep(
        self, name, path, radius, material="brass", sides=40, flat=1.0, across=None, capped=False
    ):
        """Transport a circular or oval section round a bend without twisting."""
        p = np.asarray(path)
        tangents = unit(np.gradient(p, axis=0))
        seed = across if across is not None else np.eye(3)[np.argmin(abs(tangents[0]))]
        frames = []
        for t in tangents:
            seed = unit(seed - np.dot(t, seed) * t)
            frames.append(seed)
        u = np.asarray(frames)
        v = np.cross(tangents, u)
        a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
        r = np.broadcast_to(radius, len(p))[:, None, None]
        rings = p[:, None, :] + r * (
            np.cos(a)[None, :, None] * u[:, None, :]
            + flat * np.sin(a)[None, :, None] * v[:, None, :]
        )
        if capped:
            # Rounded, solid tips for wire, finger hooks and levers.
            caps = []
            for idx, sign in [(0, -1), (-1, 1)]:
                delta = rings[idx] - p[idx]
                dome = [
                    p[idx]
                    + np.cos(t) * delta
                    + sign * np.sin(t) * float(r[idx, 0, 0]) * 0.65 * tangents[idx]
                    for t in np.linspace(np.pi / 2, 0, 7)[:-1]
                ]
                caps.append(dome)
            rings = np.vstack((caps[0], rings, caps[1][::-1]))
        self.surface(name, rings, material)

    def turned(self, name, origin, axis, profile, material="brass", sides=64):
        """Revolve an ordered profile, including returns along the inside wall."""
        axis = unit(np.asarray(axis))
        u = unit(np.cross(axis, np.eye(3)[np.argmin(abs(axis))]))
        v = np.cross(axis, u)
        angle = np.linspace(0, 2 * np.pi, sides, endpoint=False)
        circle = np.cos(angle)[:, None] * u + np.sin(angle)[:, None] * v
        h, r = np.array(profile).T
        rings = origin + h[:, None, None] * axis + r[:, None, None] * circle
        self.surface(name, rings, material)

    def sleeve(self, name, a, b, r, lip=0.9, material="brass"):
        axis = b - a
        length = np.linalg.norm(axis)
        bevel = min(0.8, length / 6, r * 0.12)
        self.turned(
            name,
            a,
            axis,
            [
                (0, r * 0.82),
                (0, r - lip),
                (0.15 * bevel, r - 0.3 * lip),
                (bevel, r),
                (length - bevel, r),
                (length - 0.15 * bevel, r - 0.3 * lip),
                (length, r - lip),
                (length, r * 0.82),
            ],
            material,
        )
