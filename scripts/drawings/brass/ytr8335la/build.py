# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "numba==0.62.1", "opencv-python-headless==5.1.0.95", "fonttools==4.69.1"]
# ///
"""Requires Potrace 1.16 on PATH. uv run scripts/drawings/brass/ytr8335la/build.py, then node scripts/drawings/build.mjs trumpet."""

import json
from pathlib import Path
import numpy as np
import trimesh
from trimesh.visual.material import PBRMaterial
from geometry import METRES, unit
from model import instrument
from plate import illustration

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parents[3] / "public/reviews/instruments/assets"
# Base colours are sRGB bytes. Polished metal gets most of its light from
# the environment, while felt, cork and pearl respond mainly to diffuse light.
FINISH = {
    "brass": ([233, 176, 77], 0.92, 0.24),
    "bell interior": ([228, 170, 76], 0.89, 0.25),
    "nickel": ([209, 206, 194], 0.89, 0.23),
    "silver": ([226, 231, 236], 0.96, 0.21),
    "pearl": ([233, 233, 220], 0.16, 0.27),
    "felt": ([40, 35, 32], 0, 0.95),
    "deep bore": ([34, 29, 24], 0.10, 0.87),
    "cork": ([147, 105, 73], 0.02, 0.91),
    "recess": ([54, 40, 29], 0.45, 0.64),
}


def ring_normals(rings):
    around = np.roll(rings, -1, axis=1) - np.roll(rings, 1, axis=1)
    normals = unit(np.cross(around, np.gradient(rings, axis=0)))
    # Revolved caps end in a single pole. Give coincident vertices
    # a shared face normal so the entire pearl lights continuously.
    for end, adjacent in [(0, 1), (-1, -2)]:
        if np.ptp(rings[end], axis=0).max() < 1e-8:
            normals[end] = unit(normals[adjacent].mean(axis=0))
    return normals.reshape(-1, 3)


def water_key_animation(buffers, tree, parts):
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
            output, path = weights, "weights"
        else:
            continue
        channels.append({"sampler": len(samplers), "target": {"node": i, "path": path}})
        samplers.append({"input": times, "output": output, "interpolation": "LINEAR"})
    tree["animations"] = [dict(name="Open water keys", channels=channels, samplers=samplers)]


def model_assets():
    scene = trimesh.Scene()
    surfaces = []
    parts = {p.name: p for p in instrument()}
    for part in parts.values():
        rings = part.rings
        normals = ring_normals(rings)
        v, f = rings.reshape(-1, 3), part.triangles()
        if part.drilling:
            v, f, normals = part.drilling.cut(v, f, normals)
        rgb, metal, rough = FINISH[part.material]
        origin = part.hinge[0] if part.hinge is not None else np.zeros(3)
        mesh = trimesh.Trimesh(vertices=(v - origin) * METRES, faces=f, process=False)
        mesh.update_faces(mesh.nondegenerate_faces(height=1e-9))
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
            light = np.where(inner, 0.012 + 0.988 * np.exp(-((distance / 23.5) ** 1.6)), 1.0)
            value = np.repeat(light, rings.shape[1])
        if value is not None:
            mesh.visual.vertex_attributes["color"] = np.column_stack(
                (np.repeat(np.round(value[:, None] * 255), 3, axis=1), np.full(len(v), 255))
            ).astype("uint8")
        scene.add_geometry(
            mesh,
            node_name=part.name,
            geom_name=part.name,
            transform=trimesh.transformations.translation_matrix(origin * METRES),
        )
        surfaces.append((part, v, f, normals))
    data = trimesh.exchange.gltf.export_glb(
        scene,
        include_normals=True,
        buffer_postprocessor=lambda buffers, tree: water_key_animation(buffers, tree, parts),
        tree_postprocessor=lambda tree: tree["asset"].update(
            copyright="CC BY-SA 4.0. Based on Yamaha Corporation’s YTR-8335LA studio photograph."
        ),
    )
    (ASSETS / "trumpet.glb").write_bytes(data)
    return surfaces


def build():
    surfaces = model_assets()
    paths = illustration(surfaces, ASSETS / "trumpet-photo.webp")
    (HERE / "plate.json").write_text(
        "[\n" + ",\n".join("  " + json.dumps(p, separators=(",", ":")) for p in paths) + "\n]\n"
    )
    print(f"{len(surfaces)} surfaces, {len(paths)} vector layers")


if __name__ == "__main__":
    build()
