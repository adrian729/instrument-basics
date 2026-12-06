# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "numba==0.62.1", "opencv-python-headless==5.1.0.95", "fonttools==4.69.1", "pillow>=12,<13"]
# ///
"""uv run build.py <drawing> [model|drawing]. The drawing uses the same fitted surfaces."""

import argparse
import json
import sys
from importlib import import_module
from pathlib import Path

import cv2
import numpy as np
from scipy.spatial import cKDTree

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "ytr8335la"))
from gltf import export_model, surface_mesh
from plate import SCALE, engrave, raster, trace

ASSETS = HERE.parents[3] / "public/reviews/instruments/assets"
MARGIN = 14


def plate(w, parts, slug):
    dims = ((w.height + 2 * MARGIN) * SCALE, (w.width + 2 * MARGIN) * SCALE)
    depth = np.full(dims, -1e5, np.float32)
    ids = np.zeros(dims, np.int16)
    normals = np.zeros((*dims, 3), np.float32)
    surfaces = [surface_mesh(p) for p in parts.values()]
    for k, (_, v, f, n) in enumerate(surfaces, 1):
        raster((w.project(v) + MARGIN) * SCALE, v[:, 2], n, f, k, depth, ids, normals)
    photo = cv2.imread(str(ASSETS / (slug + "-photo.webp")))
    obs = cv2.resize(
        cv2.cvtColor(photo, cv2.COLOR_BGR2GRAY), (w.width * SCALE, w.height * SCALE)
    )
    obs = cv2.copyMakeBorder(obs, *[MARGIN * SCALE] * 4, cv2.BORDER_REPLICATE)
    # Broad photographic reflections supply lighting only. Hardware edges and
    # their visibility come entirely from the projected meshes.
    obs = 1 - cv2.GaussianBlur(obs.astype("f") / 255, (0, 0), 3.7 * SCALE)
    # Sample the unlettered metal immediately above and below each maker's
    # stamp. This carries the long studio reflection straight through it.
    clean = {
        "tenor-horn": (306, 39, 197, 242),
        "baritone-horn": (510, 73, 313, 390),
        "euphonium": (646, 85, 303, 433),
    }
    if slug in clean:
        center, half, high, low = clean[slug]
        x1, x2 = (center - half + MARGIN) * SCALE, (center + half + MARGIN) * SCALE
        y1, y2 = (high + MARGIN) * SCALE, (low + MARGIN) * SCALE
        mix = np.linspace(0, 1, y2 - y1)[:, None]
        obs[y1:y2, x1:x2] = (1 - mix) * obs[y1, x1:x2] + mix * obs[y2, x1:x2]
    tone = np.zeros(dims, np.float32)
    for k, (p, *_) in enumerate(surfaces, 1):
        y, x = np.where(ids == k)
        if not len(x):
            continue
        n = normals[y, x]
        n /= np.linalg.norm(n, axis=1, keepdims=True).clip(1e-6)
        rx, ry, _rz = (2 * n * n[:, 2:3] - [0, 0, 1]).T
        # Horizontal and vertical dark studio cards interrupt the white
        # environment. Their reflected widths follow the local curvature.
        metal = (
            0.036
            + 0.22 * (1 - abs(n[:, 2])) ** 1.6
            + 0.61 * np.exp(-(((ry + 0.28) / 0.135) ** 2))
            + 0.18 * np.exp(-(((ry + 0.42) / 0.23) ** 2))
            + 0.48 * np.exp(-(((rx + 0.66) / 0.16) ** 2))
            + 0.13 * np.exp(-(((rx - 0.83) / 0.18) ** 2))
        )
        broad = obs[y, x]
        frac = 0.55 if "flare" in p.name or "bell branch" in p.name else 0.20
        if p.name.endswith(("flare", "bell branch")):
            u, v = x / SCALE - MARGIN, y / SCALE - MARGIN
            if slug in clean:
                # The flare reflects the same tall studio card as the stem.
                # Preserve its continuous sweep with broader, quieter highlights.
                cone = (u > clean[slug][0] - 0.24 * w.width) | (v < 0.22 * w.height)
                frac = np.where(cone, 0.86, frac)
            elif slug == "mellophone":
                # Reflected keywork in the wide silver flare resembles an
                # engraved emblem. Describe this patch by the sheet's curvature.
                cover = (
                    np.clip((u - 1040) / 75, 0, 1)
                    * np.clip((v - 220) / 48, 0, 1)
                    * np.clip((488 - v) / 57, 0, 1)
                )
                frac = 0.74 * (1 - cover)
            if slug == "baritone-horn":
                # In the photograph the softbox highlight narrows into the
                # dark vertical reflection. Keep it continuous in the ink plate.
                width = np.clip(103 - 0.62 * v, 13, 105)
                face = np.exp(-(((u - 510) / width) ** 4))
                face *= np.clip((v - 9) / 18, 0, 1) * np.clip((138 - v) / 30, 0, 1)
                broad = broad * (1 - 0.78 * face) + 0.15 * face
        elif p.name.endswith("casing"):
            frac = 0
        if p.name == "Mouthpiece bowl and backbore":
            frac = 0.08
        shade = (1 - frac) * metal + frac * np.clip((broad - 0.025) * 1.45, 0.015, 0.97)
        shade = np.clip(shade, 0.017, 0.94)
        if p.material in ("recess", "deep bore", "felt"):
            shade = 0.77 + 0.14 * metal
        elif p.material == "lining":
            shade = 0.39 + 0.46 * metal
        elif p.material == "cork":
            shade = 0.42 + 0.35 * metal
        elif p.material == "pearl":
            shade = 0.07 + 0.14 * metal
        tone[y, x] = shade

    def shoulders(p):
        if p.name.endswith("top cap"):
            return [2, 3, 5, 8] if slug in ("tenor-horn", "baritone-horn", "euphonium") else [2, 5]
        if p.name.endswith("bottom cap"):
            return [4, 5]
        if p.name.endswith("button"):
            return [4, 6]
        if p.name == "Mouthpiece bowl and backbore":
            if slug == "euphonium":
                return [3, 8, 15, 26, 31, 34, 39]
            if slug == "tenor-horn":
                return [5, 9, 12, 14, 24, 27, 29]
            if slug == "baritone-horn":
                return [3, 6, 9, 12, 15, 22, 24, 27]
            return [4, 6, 15, 17] if w.make.endswith("204MS") else [2, 4, 7, 14, 16, 19]
        if p.name.startswith("Second slide socket "):
            return [-5]
        if p.name == "Tapered leadpipe receiver":
            if slug == "euphonium":
                return [3, 5, 9, 12]
            if slug == "baritone-horn":
                return [3, 5, 8, 10, 14]
            return [2, 4, 6, 9]
        if p.name == "Lyre socket":
            if slug == "euphonium":
                return [1, 6, 8]
            return [-10, -5] if w.make.endswith("204MS") else [1, 11, 13]
        if p.name == "Lyre clamping screw":
            return [5, 7] if slug in ("euphonium", "mellophone") else [3, 5]
        return []

    paths = engrave(surfaces, tone, ids, depth, w.project, shoulders, MARGIN)
    grooves = np.zeros(dims, np.uint8)
    for k, (part, *_) in enumerate(surfaces, 1):
        if part.name.endswith("top cap"):
            rows = [3, 4] if slug in ("tenor-horn", "baritone-horn", "euphonium") else [2, 4]
        elif part.name.endswith(("button", "bottom cap")):
            rows = [4, 5]
        elif part.name == "Lyre clamping screw":
            if slug == "euphonium":
                rows = [5, 6]
            else:
                rows = [5, 7] if w.make.endswith("204MS") else [3, 4]
        else:
            continue
        for a, b in part.rings[rows, ::4].transpose(1, 0, 2):
            pts = a + np.linspace(0.12, 0.88, 13)[:, None] * (b - a)
            xy = np.rint((w.project(pts) + MARGIN) * SCALE).astype(int)
            x, y = xy.T
            visible = (ids[y, x] == k) & (pts[:, 2] >= depth[y, x] - 0.8)
            for i in np.flatnonzero(visible[:-1] & visible[1:]):
                cv2.line(grooves, tuple(xy[i]), tuple(xy[i + 1]), 1, 2)
    if grooves.any():
        paths.append(["shade", trace(grooves != 0, MARGIN), 0.38])
    (HERE / (slug + ".json")).write_text(
        json.dumps(paths, separators=(",", ":")) + "\n"
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "drawing", choices=["mellophone", "tenor-horn", "baritone-horn", "euphonium"]
    )
    parser.add_argument(
        "output", choices=["model", "drawing", "both"], default="both", nargs="?"
    )
    args = parser.parse_args()
    w = import_module(args.drawing.replace("-", "_")).instrument()
    parts = w.finish()
    if args.output != "drawing":
        for name, shade in list(w.shadows.items()):
            p = parts[name]
            if p.drilling:
                v = surface_mesh(p)[1]
                extra = v[len(shade) :]
                if len(extra):
                    near = cKDTree(p.rings.reshape(-1, 3)).query(extra)[1]
                    w.shadows[name] = np.r_[shade, shade[near]]
        export_model(
            parts,
            parts,
            ASSETS / (args.drawing + ".glb"),
            w.make,
            w.finishes,
            w.shadows,
            occluded=w.occluded,
        )
        print(
            w.make,
            len(parts),
            "parts;",
            {k: (v * 0.0004).round(4).tolist() for k, v in w.targets.items()},
            flush=True,
        )
    if args.output != "model":
        plate(w, parts, args.drawing)


if __name__ == "__main__":
    main()
