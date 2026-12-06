"""Encode moving metalwork, finger surfaces and two-ended spring skins in a GLB."""

import json
import struct
from types import SimpleNamespace

import numpy as np
from surfaces import X


def hinge_rig(glb, frame_name):
    size = struct.unpack_from("<I", glb, 12)[0]
    doc = json.loads(glb[20 : 20 + size])
    binary = bytearray(glb[28 + size : 28 + size + doc["buffers"][0]["byteLength"]])
    nodes = doc["nodes"]
    by_name = {v["name"]: i for i, v in enumerate(nodes)}
    root_children = doc["scenes"][0]["nodes"]
    frame = len(nodes)
    nodes.append({"name": frame_name, "children": root_children.copy()})
    doc["scenes"][0]["nodes"] = [frame]
    children = nodes[frame]["children"]
    owners, joints = {}, {}

    def array(a, component, kind, target=None):
        a = np.ascontiguousarray(a)
        binary.extend(bytes((-len(binary)) % 4))
        view = {"buffer": 0, "byteOffset": len(binary), "byteLength": a.nbytes}
        if target:
            view["target"] = target
        doc["bufferViews"].append(view)
        binary.extend(a.tobytes())
        doc["accessors"].append(
            {
                "bufferView": len(doc["bufferViews"]) - 1,
                "componentType": component,
                "count": len(a),
                "type": kind,
            }
        )
        return len(doc["accessors"]) - 1

    def hinge(id, title, axle, degrees, axis=X):
        pivot = np.r_[0.0, axle] if len(axle) == 2 else np.asarray(axle)
        j = len(nodes)
        nodes.append(
            {
                "name": title,
                "translation": (pivot * 0.001).tolist(),
                "children": [],
                "extras": {
                    "hinge": {
                        "id": id,
                        "axis": axis.tolist(),
                        "travel": float(np.deg2rad(degrees)),
                    }
                },
            }
        )
        children.append(j)
        joints[id] = (j, pivot, np.asarray(axis), np.deg2rad(degrees))

    def mount(id, *names):
        j, pivot, *_ = joints[id]
        for name in names:
            i = by_name[name]
            assert name not in owners, name
            children.remove(i)
            owners[name] = id
            nodes[j]["children"].append(i)
            nodes[i]["translation"] = (-pivot * 0.001).tolist()

    def touch(id, group, title, *members):
        for name in members:
            nodes[by_name[name]].setdefault("extras", {})["touch"] = {
                "id": id,
                "section": group,
                "label": title,
            }

    def member_data(name, key, value):
        nodes[by_name[name]].setdefault("extras", {}).setdefault(key, []).append(value)

    # Two-bone skinning approximates elastic bending under load. A wire is
    # clamped in a post. The thumb leaf is screwed to the moving thumb key.
    def skin(name, id, root_x, tip_x, reversed_leaf=False):
        i = by_name[name]
        primitive = doc["meshes"][nodes[i]["mesh"]]["primitives"][0]
        acc = doc["accessors"][primitive["attributes"]["POSITION"]]
        offset = doc["bufferViews"][acc["bufferView"]].get("byteOffset", 0) + acc.get(
            "byteOffset", 0
        )
        x = (
            np.frombuffer(binary, dtype="<f4", count=3 * acc["count"], offset=offset)
            .reshape(-1, 3)[:, 0]
            .copy()
        )
        t = np.clip((x - 0.001 * root_x) / (0.001 * (tip_x - root_x)), 0, 1)
        alpha = t * t * (1.5 - 0.5 * t)  # deflection of a cantilever with a tip load
        if reversed_leaf:
            alpha = 1 - alpha
        weights = np.zeros((len(x), 4), dtype="<f4")
        weights[:, 0], weights[:, 1] = 1 - alpha, alpha
        indices = np.zeros((len(x), 4), dtype="u1")
        indices[:, 1] = (alpha > 0).astype("u1")
        primitive["attributes"]["JOINTS_0"] = array(indices, 5121, "VEC4", 34962)
        primitive["attributes"]["WEIGHTS_0"] = array(weights, 5126, "VEC4", 34962)
        j, pivot, *_ = joints[id]
        matrices = np.tile(np.eye(4, dtype="<f4"), (2, 1, 1))
        matrices[1, 3, :3] = -0.001 * pivot  # glTF stores matrices column first
        skins = doc.setdefault("skins", [])
        nodes[i]["skin"] = len(skins)
        skins.append(
            {"joints": [frame, j], "inverseBindMatrices": array(matrices, 5126, "MAT4")}
        )
        # glTF evaluates a skinned mesh in the world frame of its joint matrices.
        children.remove(i)
        doc["scenes"][0]["nodes"].append(i)

    def finish():
        doc["buffers"][0]["byteLength"] = len(binary)
        js = json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode()
        js += b" " * ((-len(js)) % 4)
        binary.extend(bytes((-len(binary)) % 4))
        return (
            struct.pack("<4sII", b"glTF", 2, 28 + len(js) + len(binary))
            + struct.pack("<I4s", len(js), b"JSON")
            + js
            + struct.pack("<I4s", len(binary), b"BIN\0")
            + binary
        )

    return SimpleNamespace(
        hinge=hinge,
        mount=mount,
        touch=touch,
        member_data=member_data,
        skin=skin,
        finish=finish,
        nodes=nodes,
        by_name=by_name,
        owners=owners,
        joints=joints,
        doc=doc,
        array=array,
    )
