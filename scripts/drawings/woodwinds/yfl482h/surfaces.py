"""Smooth silver forgings and perforated tubing. All dimensions here are millimetres."""

import itertools
import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import trimesh
from PIL import Image
from scipy.interpolate import CubicHermiteSpline, CubicSpline, PchipInterpolator
from scipy.spatial import Delaunay
from trimesh.ray.ray_pyembree import RayMeshIntersector
from trimesh.visual.material import PBRMaterial

# Use the same revolved and swept surface primitives as the other instruments.
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "brass/ytr8335la"))
from geometry import Surface, Workshop, ring_normals, unit

WALL = 0.38
BODY_RADIUS = 19.0 / 2 + WALL
SEAT_ROLL = 1.02

X = np.array([1.0, 0.0, 0.0])
SILVER = "Polished silver"
PAD = "Pad skin"
LINING = "Inside the bore"
STEEL = "Steel spring"
CORK = "Regulating cork"
MATERIALS = {
    SILVER: ([242, 241, 238], 0.98, 0.205),
    LINING: ([147, 145, 137], 0.81, 0.36),
    PAD: ([184, 142, 69], 0.02, 0.72),
    STEEL: ([108, 108, 103], 0.86, 0.28),
    CORK: ([128, 85, 39], 0.01, 0.85),
}


def normal(angle):
    theta = np.deg2rad(angle)
    return np.array([0.0, np.sin(theta), np.cos(theta)])


def at(x, angle, height, across=0.0):
    return X * x + normal(angle) * height + normal(angle + 90) * across


def outline(count, exponent=2.0):
    t = np.arange(count) * (2 * np.pi / count)
    a = np.column_stack((np.cos(t), np.sin(t)))
    return np.sign(a) * abs(a) ** (2 / exponent)


@dataclass(frozen=True)
class Opening:
    x: float
    angle: float
    rx: float
    ry: float
    top: float
    power: float = 2.0


class Flute(Workshop):
    def __init__(self):
        super().__init__()
        self.scene = trimesh.Scene()
        self.bores = []
        self.key_blanks = set()
        self.materials = {
            name: PBRMaterial(
                name=name,
                baseColorFactor=rgb + [255],
                metallicFactor=metal,
                roughnessFactor=rough,
            )
            for name, (rgb, metal, rough) in MATERIALS.items()
        }

    def mesh(self, name, vertices, faces, normals, material):
        mesh = trimesh.Trimesh(
            vertices=np.asarray(vertices) * 0.001, faces=faces, process=False
        )
        mesh.update_faces(mesh.nondegenerate_faces(height=1e-10))
        mesh.vertex_normals = normals
        mesh.visual = trimesh.visual.TextureVisuals(material=self.materials[material])
        self.scene.add_geometry(mesh, node_name=name, geom_name=name)

    def contact_shadows(self):
        """Bake hemispherical visibility around the keys and inside the assembled flute."""
        meshes = list(self.scene.geometry.values())
        surface = trimesh.util.concatenate(meshes)
        rays = RayMeshIntersector(surface)
        normals = np.vstack([mesh.vertex_normals for mesh in meshes])
        origins = surface.vertices + normals * 0.000025
        u = unit(np.cross(normals, np.eye(3)[np.argmin(abs(normals), axis=1)]))
        v = np.cross(normals, u)
        blocked = np.zeros(len(origins))
        samples = 64
        for i in range(samples):
            # Cosine-weighted hemisphere, evenly spaced in projected disc area.
            radius = np.sqrt((i + 0.5) / samples)
            phi = i * np.pi * (3 - np.sqrt(5))
            direction = (
                u * np.cos(phi) + v * np.sin(phi)
            ) * radius + normals * np.sqrt(1 - radius**2)
            index = rays.intersects_first(origins, direction)
            hit = index >= 0
            planes = surface.face_normals[index[hit]]
            delta = surface.triangles_center[index[hit]] - origins[hit]
            depth = (planes * delta).sum(axis=1) / (planes * direction[hit]).sum(axis=1)
            blocked[hit] += np.clip(1 - depth / 0.035, 0, 1)
        visibility = 0.13 + 0.87 * (1 - blocked / samples)
        ramp = Image.fromarray(np.tile(np.arange(256, dtype=np.uint8), (2, 1))).convert(
            "RGB"
        )
        first = 0
        for mesh in meshes:
            last = first + len(mesh.vertices)
            mesh.visual.uv = np.column_stack(
                ((0.5 + 255 * visibility[first:last]) / 256, np.full(last - first, 0.5))
            )
            mesh.visual.material.occlusionTexture = ramp
            first = last

    def drill_bearings(self):
        """Bore soldered arm roots along the steel, and ream pin holes through steel and sleeve."""
        import manifold3d as solid

        def manifold(mesh, label):
            attributes = np.column_stack((mesh.vertices, mesh.vertex_normals)).astype(
                "f4"
            )
            raw = solid.Mesh(attributes, mesh.faces.astype("u4"))
            raw.merge()
            part = solid.Manifold(raw)
            if part.status() != solid.Error.NoError:
                raise ValueError(f"Unclosed bearing solid: {label}")
            return part

        for origin, tip, radius, members in self.bores:
            axis = unit(tip - origin)
            length = np.linalg.norm(tip - origin)
            tool_mesh = trimesh.creation.cylinder(
                radius=radius, sections=48, segment=[origin, tip]
            )
            tool = manifold(tool_mesh, "drill")
            for name in sorted(members):
                mesh = self.scene.geometry[name]
                verts = mesh.vertices * 1000
                t = (verts - origin) @ axis
                transverse = verts - origin - t[:, None] * axis
                # A hollow sleeve can have all its vertices outside the drill
                # while a triangle between those vertices crosses the tool.
                if (
                    t.min() > length + 0.5
                    or t.max() < -0.5
                    or np.linalg.norm(transverse, axis=1).min() > radius + 1.65
                ):
                    continue
                work = mesh.copy()
                work.vertices = verts
                work.vertex_normals = mesh.vertex_normals
                blank = manifold(work, name)
                drilled = blank - tool
                if blank.volume() - drilled.volume() < 1e-5:
                    continue
                raw = drilled.to_mesh(0)
                data = np.asarray(raw.vert_properties)
                result = trimesh.Trimesh(
                    vertices=0.001 * data[:, :3].astype(float),
                    faces=raw.tri_verts,
                    process=False,
                )
                result.vertex_normals = unit(data[:, 3:6])
                result.visual = trimesh.visual.TextureVisuals(
                    material=mesh.visual.material
                )
                self.scene.geometry[name] = result

    def save(self, path, attach_action, source_model="YFL-482H"):
        for part in self.parts:
            self.mesh(
                part.name,
                part.rings.reshape(-1, 3),
                part.triangles(),
                part.vertex_normals
                if part.vertex_normals is not None
                else ring_normals(part.rings),
                part.material,
            )
        self.drill_bearings()
        self.contact_shadows()

        def metadata(tree):
            tree["asset"]["copyright"] = (
                f"CC BY-SA 4.0. Based on Yamaha Corporation’s {source_model} studio photograph."
            )
            for mesh in tree["meshes"]:
                for primitive in mesh["primitives"]:
                    for attr in primitive["attributes"].values():
                        view = tree["accessors"][attr]["bufferView"]
                        tree["bufferViews"][view]["target"] = 34962  # ARRAY_BUFFER
                    view = tree["accessors"][primitive["indices"]]["bufferView"]
                    tree["bufferViews"][view]["target"] = 34963  # ELEMENT_ARRAY_BUFFER

        assembled = trimesh.exchange.gltf.export_glb(
            self.scene, include_normals=True, tree_postprocessor=metadata
        )
        temporary = path.with_suffix(".building")
        temporary.write_bytes(attach_action(assembled, self.scene.geometry))
        temporary.replace(path)

    def rolled_plate(self, name, face, up, outward, radius):
        """Offset a two-sided silver blank about a round, constant-radius edge."""
        phase = np.linspace(0, np.pi, 25)[1:-1, None]
        left, right = [
            np.cos(phase) * up[:, i, None] + np.sin(phase) * outward[:, i, None]
            for i in [0, -1]
        ]
        normals = np.concatenate((up, right, -up[:, ::-1], left[:, ::-1]), axis=1)
        middle = np.concatenate(
            (
                face,
                np.broadcast_to(face[:, -1:], right.shape),
                face[:, ::-1],
                np.broadcast_to(face[:, :1], left.shape),
            ),
            axis=1,
        )
        rings = middle + radius * normals
        root = np.broadcast_to(rings[0].mean(axis=0), rings[:1].shape)
        cap_normal = unit(np.cross(face[0, -1] - face[0, 0], up[0, 0]))
        cap_normals = np.broadcast_to(cap_normal, root.shape)
        self.parts.append(
            Surface(
                name,
                SILVER,
                np.concatenate((root, rings)),
                vertex_normals=np.concatenate((cap_normals, normals)).reshape(-1, 3),
            )
        )

    def lathe(self, name, origin, axis, profile, material=SILVER, sides=64):
        # Sample long hinge barrels between their end rings as neighboring arms
        # and posts change the light reaching the barrel along its length.
        dense = []
        for a, b in itertools.pairwise(profile):
            steps = max(1, int(np.ceil(abs(b[0] - a[0]) / 2.5)))
            dense.extend(np.linspace(a, b, steps, endpoint=False))
        self.turned(
            name, np.asarray(origin), axis, [*dense, profile[-1]], material, sides
        )

    def slotted_screw(self, name, face, axis, radius, slot_direction, head_material=STEEL):
        """Two rounded metal lands above the recessed, continuous screw head."""
        axis = unit(np.asarray(axis))
        u = unit(slot_direction - axis * np.dot(axis, slot_direction))
        v = np.cross(axis, u)
        depth = radius * 0.21
        self.lathe(
            name + " slot floor",
            face,
            axis,
            [
                (-radius * 0.65, 0),
                (-radius * 0.65, radius * 0.85),
                (-depth, radius),
                (-depth, 0),
            ],
            STEEL,
            48,
        )
        # Each D-shaped land has a straight inner face along the driver slot.
        half_angle = np.arcsin(0.115)
        for side in (-1, 1):
            t = np.linspace(half_angle, np.pi - half_angle, 40)
            arc = side * radius * (np.cos(t)[:, None] * u + np.sin(t)[:, None] * v)
            origin = 0.40 * side * radius * v
            rings = [
                face + origin + (arc - origin) * scale + axis * height
                for scale, height in [
                    (1, -depth),
                    (1, -0.07 * radius),
                    (0.96, 0),
                    (0.76, 0.025 * radius),
                    (0, 0.035 * radius),
                ]
            ]
            self.surface(f"{name} land {side}", np.array(rings), head_material)

    def spindle(self, name, x1, x2, y, z, radius):
        length = x2 - x1
        self.lathe(
            name,
            [x1, y, z],
            X,
            [
                (0, 0),
                (0, radius - 0.08),
                (0.10, radius),
                (length - 0.10, radius),
                (length, radius - 0.08),
                (length, 0),
            ],
            sides=32,
        )

    def forging(
        self,
        name,
        points,
        widths,
        thicknesses,
        across=X,
        material=SILVER,
        profile=2.0,
        end_round=1.0,
        sleeve_radius=None,
    ):
        """Loft elliptical sections along a key arm; round the two exposed tips."""
        if material == SILVER:
            self.key_blanks.add(name)
        p = np.asarray(points, dtype=float)
        s = np.r_[0.0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        # A cup arm has an exposed heel wrapped around its hinge barrel.
        # Resolve the changing cross section closely enough for a silver highlight.
        slopes = unit(np.stack((p[1] - p[0], p[-1] - p[-2])))
        section = PchipInterpolator(s, np.column_stack((widths, thicknesses)))
        if sleeve_radius is not None:
            samples = np.union1d(s, np.linspace(0, s[-1], max(12, int(s[-1] * 3.2))))
            # At the heel the axial width lies along the rod and the upper
            # and lower surfaces leave the round saddle tangentially.
            slopes[0, 0] = 0
            # Keep each coordinate monotone between surveyed points: the
            # F-sharp shoulder passes directly under the moving B-flat lever.
            tangents = PchipInterpolator(s, p)(s, 1)
            tangents[0] = unit(slopes[0])
            path = CubicHermiteSpline(s, p, tangents)
            centers = path(samples)
            directions = unit(path(samples, 1))
            tangent = section(s, 1)
            tangent[0] = 0
            section = CubicHermiteSpline(s, section(s), tangent)
        else:
            samples = np.linspace(0, s[-1], max(12, int(s[-1] * 1.8)))
            centers = PchipInterpolator(s, p)(samples)
            directions = unit(np.gradient(centers, axis=0))
            directions[[0, -1]] = slopes
        w, h = section(samples).T
        # Parallel transport the section through the bend. Projecting one
        # fixed width vector at every station pinches a crank to a line when
        # its return leg becomes parallel to that vector.
        seed = np.array(across, dtype=float)
        if abs(np.dot(unit(seed), directions[0])) > 0.995:
            seed = np.eye(3)[np.argmin(abs(directions[0]))]
        u = np.empty_like(directions)
        u[0] = unit(seed - np.dot(seed, directions[0]) * directions[0])
        for i, (a, b) in enumerate(itertools.pairwise(directions), start=1):
            turn = np.cross(a, b)
            prev = u[i - 1]
            u[i] = unit(
                prev
                + np.cross(turn, prev)
                + np.cross(turn, np.cross(turn, prev)) / (1 + np.dot(a, b))
            )
        v = np.cross(directions, u)
        circle = outline(48 if sleeve_radius is not None else 32, profile)
        rings = (
            centers[:, None, :]
            + (u * w[:, None])[:, None, :] * circle[None, :, 0, None]
            + (v * h[:, None])[:, None, :] * circle[None, :, 1, None]
        )
        caps = []
        for i, sign in ((0, -1), (-1, 1)):
            caps.append(
                [
                    centers[i]
                    + (rings[i] - centers[i]) * np.cos(t)
                    + directions[i]
                    * sign
                    * h[i]
                    * np.sin(t)
                    * (end_round if sign > 0 else 1)
                    for t in np.linspace(np.pi / 2, 0, 5)[:-1]
                ]
            )
        if sleeve_radius is not None:
            # Back of the forging: a shallow saddle continuous with the arm
            # and seated on its own sleeve. The outer crown stands just proud
            # of the barrel and the two side edges taper into the silver.
            a = np.linspace(0, np.pi / 2, 23, endpoint=False)[:, None]
            rise = np.sin(a)
            # The heel ends in a short rounded toe. Close it at a single
            # pole so the two flanks carry one highlight around the tip.
            side = circle[:, 0] * rise / np.sqrt(0.30 + 0.70 * rise**2)
            back = sleeve_radius + 0.66 - 0.39 * side**4
            caps[0] = (
                centers[0]
                + (w[0] * side)[:, :, None] * u[0]
                - (back * np.cos(a))[:, :, None] * directions[0]
                + (h[0] * rise * circle[:, 1])[:, :, None] * v[0]
            )
        self.surface(name, np.concatenate((caps[0], rings, caps[1][::-1])), material)

    def thumb_blank(self, name, sections, normal_face, across, bearing=None):
        """Loft both surveyed edges of a thumb key in planes across the flute."""
        self.key_blanks.add(name)
        # Spacing follows both edges. At the round head many edge points
        # can fall within the same millimetre along the flute.
        distance = np.r_[
            0.0, np.cumsum(np.linalg.norm(np.diff(sections, axis=0), axis=1))
        ]
        samples = np.union1d(
            distance, np.linspace(0, distance[-1], int(distance[-1] * 4))
        )
        x, left, right = PchipInterpolator(distance, sections[:, :3])(samples).T
        # Height follows the tube axis even where the outline makes a sharp
        # turn. Measuring its slope along that outline dimples the face.
        level, half_depth = PchipInterpolator(sections[:, 0], sections[:, 3:])(x).T
        center = (
            x[:, None] * X
            + ((left + right) / 2)[:, None] * across
            + level[:, None] * normal_face
        )
        half_width = (right - left) / 2
        # A thin touch has almost flat faces and a polished roundover of
        # roughly the same width around the broad head and narrow shank.
        # Scaling an oval to the full width creates a ridge on the face
        # where the outside edge turns sharply in toward the shank.
        circle = outline(48)
        quadrant = np.arcsin(abs(circle[:, 1])) * (2 / np.pi)
        edge_angle = np.minimum(quadrant / 0.55, 1.0) * (np.pi / 2)
        face_fraction = np.clip((quadrant - 0.55) / 0.45, 0, 1)
        # Offset the actual outline inward in the plane of the key. Near
        # the B-flat shoulder the closest part of the edge is farther up
        # the flute, rather than directly to the side of this station.
        dx = x[:, None] - x
        inset = np.square(0.9 * half_depth[:, None]) - dx**2
        reach = np.sqrt(np.maximum(inset, 0))
        inset_left = np.max(np.where(inset >= 0, left + reach, -np.inf), axis=1)
        inset_right = np.min(np.where(inset >= 0, right - reach, np.inf), axis=1)
        middle = np.clip((inset_left + inset_right) / 2, left, right)
        inset_left = np.minimum(inset_left, middle)
        inset_right = np.maximum(inset_right, middle)
        edge = np.where(circle[:, 0] > 0, right[:, None], left[:, None])
        inner = np.where(circle[:, 0] > 0, inset_right[:, None], inset_left[:, None])
        side_offset = (
            middle[:, None]
            + (inner - middle[:, None]) * (1 - face_fraction)
            + (edge - inner) * np.cos(edge_angle)
            - ((left + right) / 2)[:, None]
        )
        relative_side = side_offset / np.maximum(half_width[:, None], 1e-12)
        relative_face = (
            np.sign(circle[:, 1]) * np.sin(edge_angle) * (1 - 0.085 * relative_side**2)
        )
        rings = (
            center[:, None, :]
            + side_offset[:, :, None] * across
            + (half_depth[:, None] * relative_face)[:, :, None] * normal_face
        )
        if bearing:
            # The shank bends around the transverse axle and ends in a
            # rounded toe on the regulating cork. Keep the playing face
            # and this remote end on the same uninterrupted forging.
            point, outward, radius = bearing
            start = center[-1]
            end = point + radius * outward
            tangent = -outward
            length = np.linalg.norm(end - start)
            c1 = start + 0.46 * length * X
            c2 = end - 0.30 * length * tangent
            section = np.column_stack((relative_side[-1], relative_face[-1]))
            tail = []
            for t in np.linspace(0, 1, 21)[1:]:
                u = 1 - t
                pos = (
                    u**3 * start + 3 * u * u * t * c1 + 3 * u * t * t * c2 + t**3 * end
                )
                direction = unit(
                    u * u * (c1 - start) + 2 * u * t * (c2 - c1) + t * t * (end - c2)
                )
                side = unit(across - (across @ direction) * direction)
                face = np.cross(direction, side)
                cross = u * section + t * circle
                tail.append(
                    pos
                    + (u * half_width[-1] + t * radius) * cross[:, :1] * side
                    + (u * half_depth[-1] + t * radius) * cross[:, 1:] * face
                )
            equator = tail[-1] - end
            for a in np.linspace(0, np.pi / 2, 12)[1:]:
                tail.append(end + np.cos(a) * equator + radius * np.sin(a) * tangent)
            rings = np.concatenate((rings, tail))
        self.surface(name, rings, SILVER)

    def paddle(self, name, center, axis, perimeter, relief=1.0):
        """Draw a shallow forged touch in its own plane, with a domed face and rolled edge."""
        points = np.vstack((perimeter, perimeter[0]))
        distance = np.r_[
            0.0, np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))
        ]
        curve = CubicSpline(distance, points, bc_type="periodic")
        rim = curve(np.linspace(0, distance[-1], 96, endpoint=False))
        u, v = rim.T
        # The ring winding must agree with the plane normal on the top face.
        if np.sum(u * np.roll(v, -1) - v * np.roll(u, -1)) < 0:
            rim = rim[::-1]
        plane = rim[:, :1] * X + rim[:, 1:] * normal(axis + 90)
        rings = [
            center + plane * scale + normal(axis) * z * relief
            for scale, z in [
                (0, -0.52),
                (0.75, -0.53),
                (0.96, -0.41),
                (0.995, -0.22),
                (1, 0.05),
                (0.989, 0.31),
                (0.946, 0.47),
                (0.75, 0.68),
                (0.42, 0.82),
                (0, 0.88),
            ]
        ]
        self.surface(name, rings, SILVER)

    def chimney(self, label, hole, local, radius):
        # The mouth of the chimney is planar; its solder-free root follows the body.
        def contour(rx, ry, depth=None):
            x = hole.x + local[:, 0] * rx
            cross = local[:, 1] * ry
            radial = np.sqrt(radius(x) ** 2 - cross**2) if depth is None else depth
            return (
                x[:, None] * X
                + cross[:, None] * normal(hole.angle + 90)
                + np.asarray(radial)[..., None] * normal(hole.angle)
            )

        # Root and inner return match the outer/inner cylinder's angular rim.
        inner_x = hole.x + local[:, 0] * hole.rx
        ratio = (radius(inner_x) - WALL) / radius(inner_x)
        inner_cross = local[:, 1] * hole.ry * ratio
        inner_root = (
            inner_x[:, None] * X
            + inner_cross[:, None] * normal(hole.angle + 90)
            + np.sqrt((radius(inner_x) - WALL) ** 2 - inner_cross**2)[:, None]
            * normal(hole.angle)
        )
        if label == "Embouchure riser":
            self.headjoint_plate(hole, local, inner_root, radius)
            return
        top = hole.top
        throat = hole.rx - SEAT_ROLL
        # The stock is drawn out of the tube, rolled outward and dressed
        # level. The bore side curves into the throat at the cylinder wall.
        wall = [
            contour(hole.rx, hole.ry),
            contour(throat + 0.54, throat + 0.54),
            contour(throat + 0.38, throat + 0.38, top - 0.69),
            contour(throat + 0.39, throat + 0.39, top - 0.45),
            contour(throat + 0.48, throat + 0.48, top - 0.34),
            contour(throat + 0.53, throat + 0.53, top - 0.21),
            contour(throat + 0.49, throat + 0.49, top - 0.09),
            contour(throat + 0.38, throat + 0.38, top - 0.025),
            contour(throat + 0.26, throat + 0.26, top),
            contour(throat + 0.17, throat + 0.17, top),
            contour(throat + 0.065, throat + 0.065, top - 0.046),
            contour(throat, throat, top - 0.15),
            contour(throat, throat, top - 0.47),
            contour(throat + 0.025, throat + 0.025),
            inner_root,
        ]
        self.surface(label + " chimney", wall, SILVER)

    def tube(self, name, profile, openings, seam, material=SILVER, bore_radius=None):
        """Triangulate the unwrapped wall with constrained edges around every aperture.

        Each opening curls out of that cut edge and back into the inner wall. Looking
        into a French key, the embouchure or the foot therefore reveals the actual bore.
        """
        xs, radii = np.asarray(profile).T

        def radius(x):
            return np.interp(x, xs, radii)

        circumference = 2 * np.pi * 9.5
        # Both ends of the unwrapped sheet have identical circumferential stations.
        span = np.linspace(0.0, circumference, 100)
        stations = np.unique(np.r_[xs, np.arange(xs[0], xs[-1], 5.0)])
        border = (
            [(xs[0], t) for t in span[::-1]]
            + [(x, 0.0) for x in stations[1:]]
            + [(xs[-1], t) for t in span[1:]]
            + [(x, circumference) for x in stations[-2:0:-1]]
        )
        points, voids = list(border), []
        inner_rims, outer_rims = set(), set()

        def add_rim(x, arc):
            start = len(points)
            points.extend(zip(x, arc))
            return {
                tuple(sorted((start + i, start + (i + 1) % len(x))))
                for i in range(len(x))
            }

        # Use interior vertices throughout the tube so silhouettes remain round even
        # between tiny holes and a sparsely keyed length of headjoint.
        grid = np.array([(x, y) for x in stations[1:-1] for y in span[1:-1:2]])
        keep = np.ones(len(grid), bool)

        for label, hole in openings:
            local = outline(120 if label == "Embouchure riser" else 80, hole.power)
            x = hole.x + local[:, 0] * hole.rx
            angle = np.deg2rad((hole.angle - seam) % 360)
            center = angle * 9.5
            arc_y = (angle + np.arcsin(local[:, 1] * hole.ry / radius(x))) * 9.5
            assert np.min(arc_y) > 0 and np.max(arc_y) < circumference, label
            bore_rim = add_rim(x, arc_y)
            inner_rims.update(bore_rim)
            if label == "Embouchure riser":
                # The entire seated skirt shares the outer cut. Only the much
                # smaller embouchure opens through the bore on the other side.
                _, outer_x, sweep = self.plate_perimeter(hole, local)
                outer_arc = (angle + sweep) * 9.5
                outer_rims.update(add_rim(outer_x, outer_arc))
                for f in (0.25, 0.50, 0.75):
                    points.extend(
                        zip((1 - f) * x + f * outer_x, (1 - f) * arc_y + f * outer_arc)
                    )
                # Protect the constrained rim with a neighboring row on the
                # outside, too. Both rings use the same angular stations.
                points.extend(
                    zip(
                        hole.x + 1.07 * (outer_x - hole.x),
                        angle * 9.5 + 1.07 * sweep * 9.5,
                    )
                )
                # Exclude grid points inside the perimeter and its guard row.
                # The right-hand half of this unwrapped outline is single-valued.
                order = np.argsort(sweep)
                upper = local[order, 0] >= -1e-10
                arc = 1.07 * sweep[order][upper] * 9.5
                half_width = 1.07 * (outer_x[order][upper] - hole.x)
                offset = grid[:, 1] - center
                keep &= ~(
                    (offset >= arc.min() - 0.5)
                    & (offset <= arc.max() + 0.5)
                    & (
                        abs(grid[:, 0] - hole.x)
                        <= np.interp(offset, arc, half_width) + 1
                    )
                )
            else:
                outer_rims.update(bore_rim)
                dx = abs((grid[:, 0] - hole.x) / (hole.rx + 0.25))
                dy = abs(
                    np.sin((grid[:, 1] - center) / 9.5)
                    * radius(grid[:, 0])
                    / (hole.ry + 0.25)
                )
                keep &= ~(
                    (abs(grid[:, 1] - center) < 15)
                    & (dx**hole.power + dy**hole.power < 1)
                )
            voids.append((hole.x, center))
            self.chimney(label, hole, local, radius)
        points.extend(grid[keep])
        # Delaunay preserves the densely sampled lips provided their adjacent
        # grid points are outside each edge's circumcircle. Verify this explicitly
        # before removing each ring's interior by walking triangle adjacency.
        flat = Delaunay(np.asarray(points))

        def outside(rim):
            keep_faces = np.ones(len(flat.simplices), dtype=bool)
            visited_edges = set()
            for seed in voids:
                pending = [int(flat.find_simplex(seed))]
                while pending:
                    face = pending.pop()
                    if not keep_faces[face]:
                        continue
                    keep_faces[face] = False
                    indices = flat.simplices[face]
                    for i, neighbor in enumerate(flat.neighbors[face]):
                        edge = tuple(
                            sorted((indices[(i + 1) % 3], indices[(i + 2) % 3]))
                        )
                        if edge in rim:
                            visited_edges.add(edge)
                        elif neighbor >= 0 and keep_faces[neighbor]:
                            pending.append(neighbor)
            if visited_edges != rim or not keep_faces.any():
                raise ValueError(
                    f"{name}: triangulation did not preserve the tone-hole rims"
                )
            return flat.simplices[keep_faces]

        outer_faces = outside(outer_rims)
        inner_faces = outer_faces if inner_rims == outer_rims else outside(inner_rims)
        x, s = flat.points.T
        t = s / 9.5 + np.deg2rad(seam)
        radial = np.column_stack((np.zeros(len(t)), np.sin(t), np.cos(t)))
        slope = (radius(x + 0.01) - radius(x - 0.01)) / 0.02
        normals = unit(radial - slope[:, None] * X)
        for inner, mat in [
            (False, material),
            (True, LINING if bore_radius is None else material),
        ]:
            r = (
                bore_radius(x)
                if inner and bore_radius
                else radius(x) - (WALL if inner else 0)
            )
            v = x[:, None] * X + r[:, None] * radial
            f = inner_faces if inner else outer_faces
            self.mesh(
                name + (" bore" if inner else " wall"),
                v,
                f[:, ::-1] if inner else f,
                -normals if inner else normals,
                mat,
            )

    # Cross-section of the playing face. Its axis parallels the headjoint.
    # In the YFL-482H front photograph the plate spans about 49 x 26 mm.
    # The straight sides, round ends and folded edge are also visible on the
    # loose CY headjoint. The hidden support is reconstructed as a solid seat.
    LIP_END, LIP_STRAIGHT, LIP_HALF_WIDTH = 12.62, 11.25, 12.50
    LIP_RADIUS = 13.04
    LIP_CENTER = np.array([0.0, -0.38, -0.57])

    @classmethod
    def plate_perimeter(cls, hole, local):
        """Playing-face perimeter and its footprint on the tapered tube."""
        u, v = local.T
        # A stadium in front projection. Distribute stations along its straight
        # edges as well as around the two round ends.
        end_radius, straight = cls.LIP_END, cls.LIP_STRAIGHT
        quarter_arc = np.pi / 2 * end_radius
        phase = np.arctan2(abs(v), abs(u)) / (np.pi / 2)
        distance = phase * (quarter_arc + straight)
        arc = np.minimum(distance / end_radius, np.pi / 2)
        dx = np.sign(u) * (
            straight + end_radius * np.cos(arc) - np.maximum(0, distance - quarter_arc)
        )
        angle = np.arcsin(
            cls.LIP_HALF_WIDTH * np.sign(v) * np.sin(arc) / cls.LIP_RADIUS
        )
        rim = (
            (hole.x + dx)[:, None] * X
            + cls.LIP_CENTER
            + cls.LIP_RADIUS
            * np.column_stack((np.zeros(len(u)), np.sin(angle), np.cos(angle)))
        )
        # The folded edge is narrow across the ends; around the two longer
        # wings it follows the circumference back to the tube.
        foot_x = hole.x + 1.035 * dx
        foot_angle = np.arctan2(rim[:, 1], rim[:, 2]) + np.deg2rad(10) * np.sin(angle)
        return rim, foot_x, foot_angle - np.deg2rad(hole.angle)

    def headjoint_plate(self, hole, local, bore_lip, radius):
        rim, foot_x, sweep = self.plate_perimeter(hole, local)
        outward = normal(hole.angle)
        across = normal(hole.angle + 90)
        throat_y = (hole.ry - 0.92) * local[:, 1]
        height = self.LIP_CENTER @ outward + np.sqrt(
            self.LIP_RADIUS**2 - (throat_y - self.LIP_CENTER @ across) ** 2
        )
        throat = (
            (hole.x + (hole.rx - 0.80) * local[:, 0])[:, None] * X
            + throat_y[:, None] * across
            + height[:, None] * outward
        )
        angle0 = np.arctan2(
            throat[:, 1] - self.LIP_CENTER[1], throat[:, 2] - self.LIP_CENTER[2]
        )
        angle1 = np.arctan2(
            rim[:, 1] - self.LIP_CENTER[1], rim[:, 2] - self.LIP_CENTER[2]
        )
        playing_face = []
        for f in np.linspace(0, 1, 39):
            angle = (1 - f) * angle0 + f * angle1
            x = (1 - f) * throat[:, 0] + f * rim[:, 0]
            playing_face.append(
                self.LIP_CENTER
                + np.column_stack(
                    (
                        x,
                        self.LIP_RADIUS * np.sin(angle),
                        self.LIP_RADIUS * np.cos(angle),
                    )
                )
            )
        self.surface(
            "Curved lip plate and blown edge", np.asarray(playing_face)[:, ::-1], SILVER
        )

        angle = np.deg2rad(hole.angle) + sweep
        foot = np.column_stack(
            (foot_x, radius(foot_x) * np.sin(angle), radius(foot_x) * np.cos(angle))
        )
        # Every section of this edge lands directly on the tube. A narrow
        # polished bevel turns the playing face into the returned skirt.
        face_tangent = unit(playing_face[-1] - playing_face[-2])
        shoulder = rim + 0.22 * face_tangent
        wall = unit(foot - shoulder)
        edge = [
            rim,
            rim + 0.13 * face_tangent + 0.018 * wall,
            shoulder + 0.085 * wall,
            shoulder + 0.24 * wall,
            0.6 * shoulder + 0.4 * foot,
            0.15 * shoulder + 0.85 * foot,
            foot,
        ]
        self.surface("Curved lip plate skirt", np.asarray(edge)[:, ::-1], SILVER)
        # Keep the cut through the face crisp. The undercut widens toward the bore.
        edge = throat - 0.22 * outward
        self.surface("Embouchure cutting edge", [edge[::-1], throat[::-1]], SILVER)
        self.surface(
            "Embouchure undercut",
            [edge, 0.68 * edge + 0.32 * bore_lip, bore_lip],
            SILVER,
        )
