"""Export workshop surfaces and pinned water-key motion to a standalone glTF."""

import numpy as np
import trimesh
from trimesh.visual.material import PBRMaterial
from playing import playing_parts, attach_actions
from finishes import add_variants, tube_sections
from geometry import METRES, ring_normals


# Colours are linear glTF factors expressed in 0–255 units. Polished metal gets most of its light from
# the environment, while felt, cork and pearl respond mainly to diffuse light.
FINISH = {
    "brass": ([241, 184, 82], 0.94, 0.18),
    # The fitted slide legs have a warmer, duller working surface in both finishes.
    "bare slide brass": ([170, 132, 61], 0.92, 0.39),
    "bell interior": ([237, 180, 80], 0.94, 0.20),
    "nickel": ([209, 206, 194], 0.89, 0.23),
    "silver": ([242, 241, 237], 0.98, 0.16),
    "pearl": ([233, 233, 220], 0.16, 0.27),
    "felt": ([40, 35, 32], 0, 0.95),
    "deep bore": ([34, 29, 24], 0.10, 0.87),
    "cork": ([147, 105, 73], 0.02, 0.91),
    "recess": ([54, 40, 29], 0.45, 0.64),
}


def water_key_animation(buffers, tree, parts, piston_springs):
    # glTF stores rotations in a node's local frame. The levers and pads
    # pivot rigidly on their pins. Only the two spring meshes need shape keys.
    def accessor(label, data, kind):
        data = np.asarray(data, dtype="<f4")
        view = len(buffers)
        buffers[label] = data.tobytes()
        accessors = tree["accessors"]
        index = len(accessors)
        accessors[label] = dict(
            bufferView=view,
            componentType=5126,
            count=len(data),
            type=kind,
            min=np.atleast_1d(data.min(axis=0)).tolist(),
            max=np.atleast_1d(data.max(axis=0)).tolist(),
        )
        return index

    times = accessor("key times", [0, 0.6], "SCALAR")
    weights = accessor("spring tension", [0, 1], "SCALAR")
    samplers, channels = [], []
    for i, node in enumerate(tree["nodes"]):
        part = parts.get(node["name"])
        if part is None:
            continue
        if part.hinge is not None:
            pivot, axis, angle = part.hinge
            node.pop("matrix", None)
            node["translation"] = (pivot * METRES).tolist()
            end = np.r_[axis * np.sin(angle / 2), np.cos(angle / 2)]
            output = accessor(part.name + " turn", [[0, 0, 0, 1], end], "VEC4")
            path = "rotation"
        elif part.open_rings is not None:
            primitive = tree["meshes"][node["mesh"]]["primitives"][0]
            delta = (part.open_rings - part.rings).reshape(-1, 3) * METRES
            primitive["targets"] = [
                {
                    "POSITION": accessor(part.name + " travel", delta, "VEC3"),
                    "NORMAL": accessor(
                        part.name + " normals",
                        ring_normals(part.open_rings) - ring_normals(part.rings),
                        "VEC3",
                    ),
                }
            ]
            if part.name in piston_springs:
                # The valve drives this morph independently of the water-key clip.
                continue
            output, path = weights, "weights"
        else:
            continue
        channels.append({"sampler": len(samplers), "target": {"node": i, "path": path}})
        samplers.append({"input": times, "output": output, "interpolation": "LINEAR"})
    tree["animations"] = [
        dict(name="Open water keys", channels=channels, samplers=samplers)
    ]


def surface_mesh(part):
    rings = part.rings
    normals = (
        part.vertex_normals if part.vertex_normals is not None else ring_normals(rings)
    )
    v, f = rings.reshape(-1, 3), part.triangles()
    if part.drilling:
        v, f, normals = part.drilling.cut(v, f, normals)
    return part, v, f, normals


def export_model(
    studio, parts, filename, model, finishes=FINISH, joint_light=None, *, occluded=()
):
    from PIL import Image

    scene = trimesh.Scene()
    surfaces = []
    sections = {}
    # A linear ramp lets a material read the fraction of light reaching
    # each ring of a bore through glTF's ambient occlusion channel.
    ramp = Image.fromarray(np.tile(np.arange(256, dtype=np.uint8), (2, 1))).convert("RGB")
    parts, actions = playing_parts(parts, filename.stem)
    for name, part in parts.items():
        if name in studio:
            surface = surface_mesh(studio[name])
            surfaces.append(surface)
        _, v, f, normals = surface if studio.get(name) is part else surface_mesh(part)
        rings = part.rings
        rgb, metal, rough = finishes[part.material]
        origin = part.hinge[0] if part.hinge is not None else np.zeros(3)
        mesh = trimesh.Trimesh(vertices=(v - origin) * METRES, faces=f, process=False)
        mesh.update_faces(mesh.nondegenerate_faces(height=1e-9))
        spans = tube_sections(filename.stem, part, parts, mesh.faces)
        if spans:
            sections[name] = spans
        # A pinched guard or coincident cap rings can have a zero tangent.
        # Let the adjacent faces supply the normal at those individual vertices.
        missing = np.abs(np.linalg.norm(normals, axis=1) - 1) > 1e-4
        if missing.any():
            normals = normals.copy()
            repaired = mesh.vertex_normals[missing].copy()
            unused = np.linalg.norm(repaired, axis=1) < 1e-8
            if unused.any():
                # Unreferenced vertices still need valid normals in glTF.
                from scipy.spatial import cKDTree
                nearest = cKDTree(v[~missing]).query(v[missing][unused])[1]
                repaired[unused] = normals[~missing][nearest]
            normals[missing] = repaired / np.linalg.norm(repaired, axis=1)[:, None]
        mesh.vertex_normals = normals
        mesh.visual = trimesh.visual.TextureVisuals(
            material=PBRMaterial(
                name=part.material,
                baseColorFactor=[*rgb, 255],
                metallicFactor=metal,
                roughnessFactor=rough,
            )
        )
        value = None
        if part.material == "bell interior":
            # The flaring sheet admits studio light near its mouth. Little
            # light can reach the small bend over 40 cm farther down.
            length = v[:, 0].max() - v[:, 0]
            value = 0.018 + 0.982 * np.exp(-length / 132)
        elif part.name.endswith(" drain nipple"):
            # Light reaches the burnished seat from outside. It falls off
            # inside the short drilled passage as the wall enters the bow.
            light = np.ones(len(rings))
            light[-6:] = [0.95, 0.77, 0.31, 0.12, 0.065, 0.045]
            value = np.repeat(light, rings.shape[1])
        elif part.material == "silver":
            # Continue the silver finish around the rim. Only the cup,
            # throat and backbore lose illumination with distance from it.
            station = rings[:, :, 0].mean(axis=1)
            inner = np.arange(len(station)) > np.argmax(station)
            distance = (station - station.min()).clip(0)
            light = np.where(
                inner, 0.012 + 0.988 * np.exp(-((distance / 23.5) ** 1.6)), 1.0
            )
            value = np.repeat(light, rings.shape[1])
        if joint_light is not None and name in joint_light:
            contact = joint_light[name]
            value = contact if value is None else value * contact
        # A valve's lower chamber receives light only through its small cap vent.
        chamber = name.startswith("Valve ") and name.endswith((
            "lower casing interior", "cap vent", "spring chamber", "piston underside", "return spring",
        ))
        if chamber:
            light = np.full(len(rings), 0.015)
            if name.endswith("cap vent"):
                light[:2] = [0.55, 0.12]  # the exposed rim and the drilled lip below it
            value = np.repeat(light, rings.shape[1])
        if chamber or name in occluded:
            mesh.visual.uv = np.column_stack(
                ((0.5 + 255 * value) / 256, np.full(len(v), 0.5))
            )
            mesh.visual.material.occlusionTexture = ramp
            value = None
        if value is not None:
            mesh.visual.vertex_attributes["color"] = np.column_stack(
                (
                    np.repeat(np.round(value[:, None] * 255), 3, axis=1),
                    np.full(len(v), 255),
                )
            ).astype("uint8")
        scene.add_geometry(
            mesh,
            node_name=part.name,
            geom_name=part.name,
            transform=trimesh.transformations.translation_matrix(origin * METRES),
        )
    def finish_tree(tree):
        attach_actions(tree, actions)
        tree["asset"]["copyright"] = f"CC BY-SA 4.0. Based on Yamaha Corporation’s {model} studio photograph."
        add_variants(tree, filename.stem, {
            **FINISH, "lining": FINISH["bell interior"], "silver plate": FINISH["silver"],
            "lacquered gold brass": ([237, 172, 91], 0.94, 0.18),
            "warm brass": ([234, 157, 118], 0.94, 0.18),
        }, sections)

    piston_springs = {name for children, action in actions if "spring" in action for name in children}
    data = trimesh.exchange.gltf.export_glb(
        scene,
        include_normals=True,
        buffer_postprocessor=lambda buffers, tree: water_key_animation(
            buffers, tree, parts, piston_springs
        ),
        tree_postprocessor=finish_tree,
    )
    filename.write_bytes(data)
    return surfaces
