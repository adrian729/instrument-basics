# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "numba==0.62.1", "opencv-python-headless==5.1.0.95", "fonttools==4.69.1", "pillow>=12,<13"]
# ///
"""Requires Potrace 1.16 on PATH. uv run scripts/drawings/brass/ytr8335la/build.py, then node scripts/drawings/build.mjs trumpet."""

import json
from pathlib import Path
from gltf import export_model
from model import instrument
from joints import finish_joints
from plate import illustration

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parents[3] / "public/reviews/instruments/assets"


def build_model():
    studio = {p.name: p for p in instrument()}
    return export_model(studio, finish_joints(studio), ASSETS / "trumpet.glb", "YTR-8335LA")


def build():
    surfaces = build_model()
    paths = illustration(surfaces, ASSETS / "trumpet-photo.webp")
    (HERE / "plate.json").write_text(
        "[\n"
        + ",\n".join("  " + json.dumps(p, separators=(",", ":")) for p in paths)
        + "\n]\n"
    )
    print(f"{len(surfaces)} surfaces, {len(paths)} vector layers")


if __name__ == "__main__":
    build()
