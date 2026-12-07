# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "numba==0.62.1", "opencv-python-headless==5.1.0.95", "fonttools==4.69.1", "pillow>=12,<13"]
# ///
"""uv run this file, then node scripts/drawings/build.mjs piccolo-trumpet."""

import json
from pathlib import Path
import sys
import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
# Share the mesh, solder, water-key and engraving tools with the three-valve Yamaha.
sys.path.insert(0, str(HERE.parent / "ytr8335la"))
from gltf import FINISH, export_model
from geometry import unit, X
from plate import engrave, raster, MARGIN, SCALE
from piccolo import (
    SCREW_AXIS,
    PADDLE_WIDTH,
    SIGHT,
    UP,
    FOCAL,
    PRINCIPAL,
    project,
    instrument,
)

ASSETS = HERE.parents[3] / "public/reviews/instruments/assets"


def illustration(surfaces):
    dims = ((596 + 2 * MARGIN) * SCALE, (1400 + 2 * MARGIN) * SCALE)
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
    # The long dark card below the studio lights reflects along the silver pipe.
    # It bends around the flare. Below, clean studio bands are registered
    # to this surface while the engraving and the reflected valve block are removed.
    tone = 0.073 + 0.12 * (1 - abs(n[:, :, 2])) ** 1.3 + 0.12 * np.maximum(0, -up)
    tone += 0.64 * np.exp(-(((up + 0.20) / 0.102) ** 2)) + 0.18 * np.exp(
        -(((up + 0.41) / 0.21) ** 2)
    )
    tone += 0.18 * np.exp(-(((refl[:, :, 0] - 0.72) / 0.18) ** 2))
    tone += 0.16 * np.exp(-(((refl[:, :, 0] + 0.76) / 0.19) ** 2))
    img = cv2.imread(str(ASSETS / "piccolo-trumpet-photo.webp"), cv2.IMREAD_GRAYSCALE)
    observed = (
        1
        - cv2.resize(
            img, (1400 * SCALE, 596 * SCALE), interpolation=cv2.INTER_CUBIC
        ).astype(np.float32)
        / 255
    )
    observed = cv2.copyMakeBorder(
        observed, *(4 * [MARGIN * SCALE]), cv2.BORDER_REPLICATE
    )
    broad = cv2.GaussianBlur(observed, (0, 0), 2.6 * SCALE)
    for k, (part, *_) in enumerate(surfaces, 1):
        m = ids == k
        if not m.any():
            continue
        if part.material == "felt" or part.material == "recess":
            tone[m] = 0.84
        elif part.material == "pearl":
            tone[m] = 0.045 + 0.15 * (1 - n[m, 1])
        elif part.material == "cork":
            tone[m] = 0.33 + 0.18 * tone[m]
        elif part.name == "Bell tail and flare":
            # Use broad silver bands from the same portion of the flare.
            # Sample by fractional height between its edges. Across the engraved
            # patch, blend clean metal from the two neighbouring blank columns.
            lo, hi = 600, 1399
            small = (
                cv2.resize(img, (1400, 596), interpolation=cv2.INTER_AREA).astype(float)
                / 255
            )
            columns = []
            for col in range(lo, hi + 1):
                ys = np.flatnonzero(small[:365, col] < 0.92)
                if len(ys):
                    vals = 1 - np.interp(
                        np.linspace(ys[0], ys[-1], 256), np.arange(596), small[:, col]
                    )
                else:
                    vals = np.zeros(256)
                columns.append(vals)
            bands = np.array(columns).T.copy()
            # This section is behind casings and the hooked finger rest in the
            # photo. Continue the nearest unobstructed cylindrical reflection.
            bands[:, : 820 - lo] = bands[:, 820 - lo, None]
            left, right = 1130, 1210
            t = np.linspace(0, 1, right - left + 2)[1:-1]
            bands[:96, left - lo : right - lo] = (1 - t) * bands[
                :96, left - 1 - lo, None
            ] + t * bands[:96, right - lo, None]
            # The near lip reflects the entire valve block as a tiny dark image.
            # Reconstruct the unengraved silver reflection over that narrow strip.
            for col in range(1338, hi + 1):
                bands[98:188, col - lo] = np.linspace(
                    bands[97, col - lo], bands[188, col - lo], 90
                )
            bands = cv2.GaussianBlur(bands, (0, 0), 1.6)
            yy, xx = np.where(m)
            valid = xx >= (lo + MARGIN) * SCALE
            cols = xx[valid]
            silhouette = ids == k
            # Ignore narrow occlusion by the finger hook near the start of the sample.
            first = np.argmax(silhouette, axis=0)
            last = len(ids) - 1 - np.argmax(silhouette[::-1], axis=0)
            pos = np.clip(
                255
                * (yy[valid] - first[cols])
                / np.maximum(last[cols] - first[cols], 1),
                0,
                255,
            ).astype(int)
            band = bands[pos, np.clip(cols // SCALE - MARGIN - lo, 0, hi - lo)]
            strength = 0.86 * np.clip((cols / SCALE - MARGIN - lo) / 18, 0, 1)
            tone[yy[valid], cols] = (1 - strength) * tone[
                yy[valid], cols
            ] + strength * np.minimum(0.93, 1.22 * band)
        elif part.name in ("Rolled bell bead", "Bell bore through return"):
            continue
        elif part.name.endswith(" stem"):
            q = n[m, 0]
            tone[m] = (
                0.14
                + 0.17 * abs(q) ** 2
                + 0.29 * np.exp(-(((q + 0.72) / 0.19) ** 2))
                + 0.18 * np.exp(-(((q - 0.66) / 0.14) ** 2))
            )
        elif part.name == "Leadpipe thumb screw paddle":
            # The bevel reflects a different card from the two nearly planar faces.
            q = abs(n[m] @ np.cross(SCREW_AXIS, PADDLE_WIDTH))
            tone[m] = 0.11 + 0.43 * (1 - q) ** 1.25 + 0.23 * tone[m]
        elif part.name.endswith("casing"):
            # A broad band follows the axis, including across areas with stamped numbers.
            q = n[m, 0]
            tone[m] = (
                0.09
                + 0.18 * abs(q) ** 2
                + 0.29 * np.exp(-(((q + 0.78) / 0.19) ** 2))
                + 0.12 * np.exp(-(((q - 0.73) / 0.18) ** 2))
            )
        else:
            interior = cv2.erode(m.astype("uint8"), np.ones((7, 7), np.uint8))
            blend = (
                cv2.GaussianBlur(interior.astype(np.float32), (0, 0), 1.85 * SCALE)[m]
                * 0.47
            )
            tone[m] = (1 - blend) * tone[m] + blend * broad[m]

    def seams(part):
        if part.name == "Mouthpiece cup and backbore":
            return [4, 9, 16, 20, 24]
        if part.name.endswith("casing"):
            return [2, 5, 10, 12]
        if part.name.endswith("upper cap"):
            return [2, 5, 8, 10]
        if part.name.endswith("finger button"):
            return [4, 6, 9]
        if part.name.endswith("Elbow ferrule"):
            return [2, 5]
        if part.name == "Leadpipe screw boss":
            return [3, 5]
        if part.name == "Receiver side screw":
            return [2, 3]
        if part.name.endswith("slide pull button"):
            return [8]
        return []

    return engrave(surfaces, tone, ids, depth, project, seams)


def build_model():
    parts = instrument()
    silver = {
        "brass": FINISH["silver"],
        "bell interior": FINISH["silver"],
    }
    return export_model(
        parts, parts, ASSETS / "piccolo-trumpet.glb", "YTR-9835", {**FINISH, **silver}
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
