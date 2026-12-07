# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "numba==0.62.1", "opencv-python-headless==5.1.0.95", "fonttools==4.69.1", "pillow>=12,<13"]
# ///
"""uv run this file, then node scripts/drawings/build.mjs cornet."""

from pathlib import Path
import sys
import json
import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "ytr8335la"))
from cornet import FOCAL, PRINCIPAL, SIGHT, UP, instrument, project
from geometry import X, unit
from gltf import FINISH, export_model
from plate import SCALE, engrave, raster

ASSETS = HERE.parents[3] / "public/reviews/instruments/assets"
WIDTH, HEIGHT, MARGIN = 1420, 744, 22


def illustrate(surfaces):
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
    tone = 0.11 + 0.14 * (1 - abs(n[:, :, 2])) ** 1.5 + 0.15 * np.maximum(-up, 0) ** 1.4
    tone += 0.58 * np.exp(-(((up + 0.20) / 0.126) ** 2)) + 0.18 * np.exp(
        -(((up + 0.39) / 0.22) ** 2)
    )
    tone += 0.17 * np.exp(-(((abs(refl[:, :, 0]) - 0.76) / 0.19) ** 2))
    source = cv2.resize(
        cv2.imread(str(ASSETS / "cornet-photo.webp")),
        (WIDTH, HEIGHT),
        interpolation=cv2.INTER_AREA,
    )
    # The red and green channels keep the brass highlights light on paper.
    light = (0.65 * source[:, :, 2] + 0.35 * source[:, :, 1]) / 255
    obs = cv2.resize(1 - light, (WIDTH * SCALE, HEIGHT * SCALE)).astype(np.float32)
    obs = cv2.copyMakeBorder(obs, *(4 * [MARGIN * SCALE]), cv2.BORDER_REPLICATE)
    broad = cv2.GaussianBlur(obs, (0, 0), 2.1 * SCALE)
    for k, (part, *_) in enumerate(surfaces, 1):
        m = ids == k
        if not m.any():
            continue
        if part.material in ("recess", "felt"):
            tone[m] = 0.84
        elif part.material == "pearl":
            tone[m] = 0.035 + 0.19 * (1 - n[m, 1])
        elif part.material == "cork":
            tone[m] = 0.34 + 0.16 * tone[m]
        elif part.name.endswith("casing") or part.name.endswith(" stem"):
            q = n[m, 0]
            tone[m] = (
                0.10
                + 0.17 * abs(q) ** 2
                + 0.29 * np.exp(-(((q + 0.77) / 0.19) ** 2))
                + 0.14 * np.exp(-(((q - 0.68) / 0.17) ** 2))
            )
        elif part.name == "Bell branch and flare":
            # Sample only the unmarked metal. Tracing the photograph directly
            # would turn the engraving and the reflection of the valves in the
            # lip into hardware. Profiles are fractions of the round section.
            stations = [358, 485, 794, 947, 996, 1092, 1160, 1220, 1280, 1322]
            # Upper/lower silhouette in the photograph. A white studio card
            # runs along the brass; brightness alone cannot locate its edges.
            bounds = [
                (187, 259),
                (184, 264),
                (175, 274),
                (168, 281),
                (165, 284),
                (158, 293),
                (149, 301),
                (138, 314),
                (116, 335),
                (89, 361),
            ]
            bands = []
            for col, (top, bottom) in zip(stations, bounds):
                ysource = np.linspace(top + 1, bottom - 1, 240)
                bands.append(1 - np.interp(ysource, np.arange(HEIGHT), light[:, col]))
            bands = cv2.GaussianBlur(np.array(bands).T, (1, 0), 1.25)
            yy, xx = np.where(m)
            u = xx / SCALE - MARGIN
            # Obtain both edges before any occlusion from the finger hook or
            # pistons. Project real circumferences, including their near sides.
            rings = part.rings[80:]
            along = project(rings.reshape(-1, 3)).reshape(*rings.shape[:2], 2)
            high = along[np.arange(len(along)), along[:, :, 1].argmin(axis=1)]
            low = along[np.arange(len(along)), along[:, :, 1].argmax(axis=1)]

            def envelope(points):
                order = np.argsort(points[:, 0])
                return np.interp(u, points[order, 0], points[order, 1])

            top, bottom = envelope(high), envelope(low)
            frac = np.clip(
                (yy / SCALE - MARGIN - top) / np.maximum(1, bottom - top), 0, 1
            )
            row = np.rint(frac * 239).astype(int)
            pos = np.interp(u, stations, np.arange(len(stations)))
            left = pos.astype(int)
            right = np.minimum(left + 1, len(stations) - 1)
            value = (1 - (pos - left)) * bands[row, left] + (pos - left) * bands[
                row, right
            ]
            # Continue the reflection into the lip using the turning normals
            # beyond the last unobstructed strip of studio light.
            blend = (
                0.89 * np.clip((u - 277) / 70, 0, 1) * np.clip((1400 - u) / 67, 0, 1)
            )
            tone[m] = (1 - blend) * tone[m] + blend * np.clip(
                0.065 + 1.12 * value, 0, 0.89
            )
        elif part.name.endswith(" stay"):
            centers = part.rings.mean(axis=1)
            axis = unit(centers[-1] - centers[0])
            q = n[m] @ unit(np.cross(axis, SIGHT))
            tone[m] = (
                0.28 * tone[m]
                + 0.10
                + 0.12 * q**2
                + 0.27 * np.exp(-(((q - 0.56) / 0.24) ** 2))
                + 0.12 * np.exp(-(((q + 0.68) / 0.19) ** 2))
            )
        elif part.material not in ("deep bore", "bell interior"):
            interior = cv2.erode(m.astype("uint8"), np.ones((9, 9), np.uint8))
            blend = (
                0.78
                * cv2.GaussianBlur(interior.astype(np.float32), (0, 0), 1.6 * SCALE)[m]
            )
            tone[m] = (1 - blend) * tone[m] + blend * np.clip(
                0.06 + 1.23 * broad[m], 0.065, 0.89
            )

    def seams(part):
        if part.name == "Mouthpiece cup and backbore":
            return [5, 8, 13, 16, 23, 27]
        if part.name.endswith("casing"):
            return [2, 5, 8, 10]
        if part.name.endswith("upper cap"):
            return [2, 5, 7]
        if part.name.endswith("finger button"):
            return [4, 6, 8]
        if part.name in (
            "Third slide to main return stay",
            "Second casing to tuning tube stay",
            "First casing to tuning tube stay",
            "Leadpipe to middle casing stay",
        ):
            # The first and last shank-size sections are the two turned
            # shoulders. The engraver clips their far halves against the mesh.
            centers = part.rings.mean(axis=1)
            radius = np.linalg.norm(part.rings[:, 0] - centers, axis=1)
            shank = np.flatnonzero(radius < radius.min() * 1.05)
            return [shank[0], shank[-1]]
        if part.name == "Third slide stop screw":
            return [3, 5]
        if part.name == "Second slide pull stud":
            # The neck and the turn onto the end face read separately even
            # where the polished button reflects the larger bend behind it.
            return [-8, -3]
        return []

    return engrave(surfaces, tone, ids, depth, project, seams, margin=MARGIN)


def build_model():
    parts = instrument()
    finish = {**FINISH, "rose brass": ([215, 154, 115], 0.94, 0.18)}
    return export_model(parts, parts, ASSETS / "cornet.glb", "YCR-6330II", finish)


def build():
    surfaces = build_model()
    paths = illustrate(surfaces)
    (HERE / "plate.json").write_text(
        "[\n"
        + ",\n".join("  " + json.dumps(p, separators=(",", ":")) for p in paths)
        + "\n]\n"
    )
    print(f"{len(surfaces)} surfaces, {len(paths)} vector layers")


if __name__ == "__main__":
    build()
