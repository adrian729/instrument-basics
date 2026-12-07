# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "numba==0.62.1", "opencv-python-headless==5.1.0.95", "fonttools==4.69.1", "pillow>=12,<13"]
# ///
"""uv run this file, then node scripts/drawings/build.mjs flugelhorn."""

import json
from pathlib import Path
import sys
import cv2
import numpy as np
from scipy.spatial import cKDTree

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "ytr8335la"))
from flugelhorn import CAMERA, FOCAL, PRINCIPAL, SIGHT, UP, instrument, project
from geometry import X, unit
from joints import receiver_wall
from gltf import FINISH, export_model, surface_mesh
from plate import engrave, raster, trace, SCALE

ASSETS = HERE.parents[3] / "public/reviews/instruments/assets"
WIDTH, HEIGHT, MARGIN = 1400, 677, 12


def valve_joint_light(parts):
    """Approximate local occlusion from the fitted solder lines and dihedral angles."""
    casings = [f"Valve {i} casing" for i in (1, 2, 3)]
    ends = [
        ("Inlet at first casing", -1, casings[0]),
        ("Valve 1 to 2 air port", 0, casings[0]),
        ("Valve 1 to 2 air port", -1, casings[1]),
        ("Valve 2 to 3 air port", 0, casings[1]),
        ("Valve 2 to 3 air port", -1, casings[2]),
        ("Bell branch and flare", 0, casings[2]),
    ]
    names = {name for pipe, _, casing in ends for name in (pipe, casing)}
    vertices = {n: surface_mesh(parts[n])[1] for n in names}
    light = {n: np.ones(len(vertices[n])) for n in names}
    for pipe, end, casing in ends:
        part = parts[pipe]
        order = slice(None) if end == 0 else slice(None, None, -1)
        rings = part.rings[order]
        seam = rings[0]
        wall = receiver_wall(parts[casing], seam.mean(axis=0))
        _, wall_normal = wall(seam)
        # Read the pipe normal just outside the solder fillet. The tangent
        # side receives light, while the acute pocket under the pipe is shaded.
        height, _ = wall(rings[:80])
        j = np.argmax(height >= 2.8, axis=0)
        pipe_normal = part.vertex_normals.reshape(part.rings.shape)[order][
            j, np.arange(len(seam))
        ]
        pocket = np.clip((1 - np.sum(wall_normal * pipe_normal, axis=1)) / 2, 0, 1)
        # Interpolate along the closed footprint so the shading follows the
        # curved metal continuously when the valve bank is viewed end-on.
        blend = np.linspace(0, 1, 6, endpoint=False)[:, None, None]
        line = seam + blend * (np.roll(seam, -1, axis=0) - seam)
        strength = pocket + blend[:, :, 0] * (np.roll(pocket, -1) - pocket)
        tree = cKDTree(line.reshape(-1, 3))
        for name in (pipe, casing):
            distance, index = tree.query(vertices[name])
            shade = 0.53 * strength.ravel()[index] * np.exp(-((distance / 4.5) ** 2))
            light[name] = np.minimum(light[name], 1 - shade)
    return light


def illustration(surfaces):
    dims = ((HEIGHT + 2 * MARGIN) * SCALE, (WIDTH + 2 * MARGIN) * SCALE)
    depth = np.full(dims, -1e5, np.float32)
    ids = np.zeros(dims, np.int16)
    normals = np.zeros((*dims, 3), np.float32)
    for k, (_, v, f, n) in enumerate(surfaces, 1):
        raster((project(v) + MARGIN) * SCALE, v[:, 2], n, f, k, depth, ids, normals)
    n = unit(normals)
    y, x = np.ogrid[: dims[0], : dims[1]]
    view = unit(
        SIGHT
        + (PRINCIPAL[0] + MARGIN - x / SCALE)[:, :, None] / FOCAL * X
        + (y / SCALE - MARGIN - PRINCIPAL[1])[:, :, None] / FOCAL * UP
    ).astype(np.float32)
    refl = 2 * np.sum(view * n, axis=2, keepdims=True) * n - view
    up = refl[:, :, 1]
    tone = 0.12 + 0.15 * (1 - abs(n[:, :, 2])) ** 1.5 + 0.15 * np.maximum(-up, 0) ** 1.4
    tone += 0.58 * np.exp(-(((up + 0.20) / 0.126) ** 2)) + 0.18 * np.exp(
        -(((up + 0.39) / 0.22) ** 2)
    )
    tone += 0.17 * np.exp(-(((abs(refl[:, :, 0]) - 0.76) / 0.19) ** 2))
    photo = cv2.imread(str(ASSETS / "flugelhorn-photo.webp"))
    photo = cv2.resize(
        photo, (WIDTH * SCALE, HEIGHT * SCALE), interpolation=cv2.INTER_AREA
    )
    light = (0.65 * photo[:, :, 2] + 0.35 * photo[:, :, 1]) / 255.0
    obs = cv2.copyMakeBorder(
        (1 - light).astype(np.float32), *(4 * [MARGIN * SCALE]), cv2.BORDER_REPLICATE
    )
    broad = cv2.GaussianBlur(obs, (0, 0), 1.9 * SCALE)
    screw_slots = np.zeros(dims, np.uint8)
    for k, (part, *_) in enumerate(surfaces, 1):
        m = ids == k
        if not m.any():
            continue
        if part.name.endswith(
            (
                " hinge pin",
                " pivot screw",
                " upper pin",
                " lower pin",
                "near stud",
                "far stud",
            )
        ):
            rows = 18 if part.name.endswith("hinge pin") else 19
            shoulder = part.rings[-rows - 1]
            center = shoulder.mean(axis=0)
            axis = unit(center - part.rings[1].mean(axis=0))
            face = (part.rings[-rows] - center) @ axis
            py, px = np.where(m)
            ray = (
                (px / SCALE - MARGIN - PRINCIPAL[0])[:, None] / FOCAL * X
                + (PRINCIPAL[1] + MARGIN - py / SCALE)[:, None] / FOCAL * UP
                - SIGHT
            )
            positions = (
                CAMERA + ray * ((depth[py, px] - CAMERA[2]) / ray[:, 2])[:, None]
            )
            delta = positions - center
            along = delta @ axis
            radius = np.linalg.norm(delta - along[:, None] * axis, axis=1)
            cut = (
                (along < face.max() - 0.28)
                & (along >= face.min() - 0.04)
                & (radius < 0.97 * np.linalg.norm(shoulder[0] - center))
            )
            screw_slots[py[cut], px[cut]] = 1
        if part.material in ("recess", "felt", "black pad"):
            tone[m] = 0.81 + 0.12 * tone[m]
        elif part.material == "pearl":
            tone[m] = 0.06 + 0.21 * (1 - n[m, 1])
        elif part.name == "Mouthpiece cup and throat":
            # The silver cup and shank reflect one continuous dark studio card.
            # Reflections of the photographer and the engraving do not describe
            # changes in the metal. Carry that band around the turned shoulders.
            q = up[m]
            tone[m] = (
                0.075
                + 0.18 * np.abs(n[m, 0])
                + 0.16 * np.maximum(-q, 0)
                + 0.68 * np.exp(-(((q + 0.21) / 0.12) ** 2))
            )
        elif part.name.endswith("air port") or part.name.endswith("cross stay"):
            # These small elbows and collars sit behind other hardware in the
            # studio. Their polished flanks take their own cylindrical reflection.
            tone[m] = 0.83 * tone[m] + 0.02
        elif part.name.endswith("casing") or part.name.endswith(" stem"):
            q = n[m, 0]
            tone[m] = (
                0.09
                + 0.17 * q**2
                + 0.32 * np.exp(-(((q + 0.72) / 0.18) ** 2))
                + 0.16 * np.exp(-(((q - 0.68) / 0.2) ** 2))
            )
        elif part.material not in ("deep bore", "bell interior"):
            interior = cv2.erode(m.astype("uint8"), np.ones((7, 7), np.uint8))
            blend = (
                0.78
                * cv2.GaussianBlur(interior.astype(np.float32), (0, 0), 1.35 * SCALE)[m]
            )
            shade = np.clip(0.07 + 1.16 * broad[m], 0.06, 0.88)
            if part.name == "Bell branch and flare":
                # Carry the studio's long reflected band around the cone. The
                # blurred upper strip contains engraved lettering; shade that
                # narrow area with the turning sheet's surface normal instead.
                yy, xx = np.where(m)
                u, v = xx / SCALE - MARGIN, yy / SCALE - MARGIN
                # At the two unengraved stations the highlights can be
                # compared at the same fractional height on the round sheet.
                stations = np.array([930, 1150])
                top = np.interp(u, stations, [163, 135.5])
                bottom = np.interp(u, stations, [281.5, 310.5])
                fraction = np.clip((v - top) / (bottom - top), 0, 1)
                clean = []
                for col, high, low in [(930, 163, 281.5), (1150, 135.5, 310.5)]:
                    clean.append(
                        np.interp(
                            (high + fraction * (low - high) + MARGIN) * SCALE,
                            np.arange(dims[0]),
                            broad[:, (col + MARGIN) * SCALE],
                        )
                    )
                t = np.clip((u - 930) / 220, 0, 1)
                replace = (
                    np.clip((u - 930) / 34, 0, 1)
                    * np.clip((1150 - u) / 21, 0, 1)
                    * np.clip((0.37 - fraction) / 0.13, 0, 1)
                )
                shade = (1 - replace) * shade + replace * np.clip(
                    0.07 + 1.16 * ((1 - t) * clean[0] + t * clean[1]), 0.06, 0.88
                )
                blend *= 1 - 0.88 * np.clip((u - 1302) / 40, 0, 1) * np.clip(
                    (v - 178) / 44, 0, 1
                ) * np.clip((326 - v) / 56, 0, 1)
            elif (
                part.name.startswith("Slide ")
                and part.name.endswith(("receiver", "bow"))
                or part.name == "Second slide return"
            ):
                # Long sleeve walls have vertical studio streaks. Keep their
                # reflected neighbours confined to the turning elbow.
                vertical = 0.0
                if part.name.endswith("receiver"):
                    centers = part.rings.mean(axis=1)
                    tangent = unit(np.gradient(centers, axis=0))
                    straight = np.flatnonzero(np.abs(tangent[:, 1]) < 0.96)[-1] + 1
                    knee = project(centers[straight : straight + 1])[0, 1]
                    py = np.where(m)[0]
                    vertical = np.clip((py / SCALE - MARGIN - knee + 10) / 22, 0, 1)
                q = n[m, 0]
                brushed = (
                    0.105
                    + 0.19 * q * q
                    + 0.34 * np.exp(-(((q + 0.68) / 0.17) ** 2))
                    + 0.18 * np.exp(-(((q - 0.73) / 0.18) ** 2))
                )
                curved = (
                    0.095
                    + 0.15 * (1 - np.abs(n[m, 2]))
                    + 0.15 * np.maximum(-up[m], 0)
                    + 0.61 * np.exp(-(((up[m] + 0.20) / 0.105) ** 2))
                )
                tone[m] = (1 - vertical) * curved + vertical * brushed
                blend *= 0.32 + 0.13 * vertical
            tone[m] = (1 - blend) * tone[m] + blend * shade

    def seams(part):
        if part.name.endswith("finger button"):
            return [4, 7]
        if part.name.endswith("upper cap"):
            return [8, 11, 13]
        if part.name.endswith("bottom cap"):
            return [5, 6, 9]
        if part.name == "Mouthpiece cup and throat":
            return [5, 8, 12, 16, 20, 23]
        if part.name == "Removable tuning shank":
            return [2, 8, 12]
        if part.name == "Second slide pull stud":
            return [3, 5]
        return []

    paths = engrave(surfaces, tone, ids, depth, project, seams, margin=MARGIN)
    grooves = np.zeros(dims, np.uint8)
    for k, (part, *_) in enumerate(surfaces, 1):
        if part.name.endswith("upper cap"):
            first, last = 12, 13
        elif part.name.endswith("bottom cap"):
            first, last = 5, 6
        else:
            continue
        # Use the valleys of the actual knurl. Test depth at each sample so
        # the far flank and the fingers of the trigger never receive its marks.
        tips = part.rings[[first, last], 2::4]
        for a, b in tips.transpose(1, 0, 2):
            pts = a + np.linspace(0.10, 0.90, 14)[:, None] * (b - a)
            xy = np.rint((project(pts) + MARGIN) * SCALE).astype(int)
            px, py = xy.T
            shown = (ids[py, px] == k) & (pts[:, 2] >= depth[py, px] - 0.70)
            for i in np.flatnonzero(shown[:-1] & shown[1:]):
                cv2.line(grooves, tuple(xy[i]), tuple(xy[i + 1]), 1, 1)
    paths.append(["shade", trace(grooves != 0, MARGIN), 0.37])
    paths.append(["shade", trace(screw_slots != 0, MARGIN), 0.52])
    return paths


def build_model():
    parts = instrument()
    finish = {
        **FINISH,
        "black pad": ([40, 36, 31], 0.02, 0.82),
        "pearl": ([195, 190, 177], 0.14, 0.32),
    }
    return export_model(
        parts,
        parts,
        ASSETS / "flugelhorn.glb",
        "YFH-8310Z",
        finish,
        valve_joint_light(parts),
    )


def build():
    surfaces = build_model()
    paths = illustration(surfaces)
    (HERE / "plate.json").write_text(
        "[\n"
        + ",\n".join("  " + json.dumps(p, separators=(",", ":")) for p in paths)
        + "\n]\n"
    )
    print(f"{len(surfaces)} surfaces, {len(paths)} vector layers")


if __name__ == "__main__":
    build()
