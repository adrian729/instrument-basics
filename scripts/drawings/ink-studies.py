# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["fonttools==4.69.1", "skia-pathops==0.9.2", "numpy==2.3.5", "scipy==1.18.1", "trimesh==5.2.2", "numba==0.62.1", "opencv-python-headless==5.1.0.95"]
# ///
"""Draw visible part contours in the approved studio views. Requires Potrace."""

import argparse
from importlib import import_module
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

import cv2
import numpy as np
import pathops
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.svgLib.path import parse_path

HERE = Path(__file__).resolve().parent
REVIEW = HERE.parents[1] / "public/reviews"
sys.path.insert(0, str(HERE / "brass/ytr8335la"))
from geometry import project as trumpet_project
from gltf import surface_mesh
from model import instrument as trumpet_parts
from plate import MARGIN, SCALE, raster, trace


def path(d):
    result = pathops.Path()
    parse_path(d, result.getPen())
    return result


def stroke(face, width, cap=pathops.LineCap.ROUND_CAP):
    face.stroke(width, cap, pathops.LineJoin.ROUND_JOIN, 4)
    face.convertConicsToQuads(0.1)


def woodwind(original, drawing):
    # Source units vary with each studio photograph. Keep the approved piccolo
    # pen and scale the other nibs to preserve the spaces between parallel rods.
    name = drawing["id"]
    length = max(drawing["assetBox"][2:])
    width, min_part = (5.4, 33) if name == "piccolo" else (length * .0016, length * .006)
    ink = pathops.Path()
    parts = original.findall("{*}g/{*}path")
    for i, part in enumerate(parts):
        kind = part.get("class")
        # On the two B-flat clarinet plates the beak break and the inside lip of
        # the bell are open curves. Both are visible in the realistic drawing.
        if kind == "ink" and name in ("clarinet", "german-clarinet"):
            edge = path(part.attrib["d"])
            x0, y0, x1, y1 = edge.bounds
            if (x1 < 100 and y1 - y0 > 45) or (x0 > 1900 and y1 - y0 > 140):
                stroke(edge, width * .8)
                ink = pathops.op(ink, edge, pathops.PathOp.UNION)
            continue
        # A flute's open finger holes and embouchure have separate bore faces.
        if kind not in ("sheet", "sheet bare", "paper") and not (kind == "solid" and name == "flute"):
            continue
        face = path(part.attrib["d"])
        if kind == "paper":
            stroke(face, float(part.attrib["stroke-width"]), pathops.LineCap.BUTT_CAP)
        face.convertConicsToQuads(0.1)
        x0, y0, x1, y1 = face.bounds
        # On the YCL-622II, the small barrels secure the ligature and the
        # register pad and its pivot all fit inside the return of the neck.
        # Keep their attachments legible with a finer nib in this cluster.
        neck_hardware = name == "bass-clarinet" and x1 < 174 and y1 < 281
        nib = width * .60 if neck_hardware else width
        if max(x1 - x0, y1 - y0) < (3 if neck_hardware else min_part):
            continue
        ink = pathops.op(ink, face, pathops.PathOp.DIFFERENCE)
        if kind == "sheet bare":
            # A tube drawn into its socket only has ink on the two exposed edges.
            face = path(parts[i + 1].attrib["d"])
        stroke(face, nib)
        ink = pathops.op(ink, face, pathops.PathOp.UNION)

    pen = SVGPathPen(None, ntos=lambda n: f"{n:.2f}".rstrip("0").rstrip("."))
    ink.convertConicsToQuads(0.1)
    ink.draw(pen)
    return pen.getCommands()


# Draw seams between functional parts. Treat the pieces making up one fitting
# as a single surface, e.g. the pearl and the rim of a single finger button.
ASSEMBLIES = {
    "bell exterior": r"Bell tail,.*",
    "bell interior": r"Bell bore through return",
    "leadpipe": r"Tapered leadpipe|Leadpipe (bore|joint)",
    "receiver": r"Mouthpiece receiver|Receiver lip",
    "main slide": r"Main tuning slide.*|Main slide (rim|ferrule).*|Main inlet elbow.*|Inlet socket",
    "first slide": r"Slide 1 .*|First (upper|lower) ferrule",
    "second slide upper socket": r"Second slide upper (socket|lip|solder joint)",
    "second slide lower socket": r"Second slide lower (socket|lip|solder joint)",
    "third slide": r"Slide 3 .*|Third (upper|lower) ferrule|Third upper slide receiver ring|Third slide bore",
    "first saddle": r"First saddle foot|Left thumb saddle",
    "third ring": r"Third ring foot|Left ring finger ring",
    "finger hook": r"Little finger hook foot|Right little finger hook",
    "main stay": r"Main tuning bow stay|Main stay .* flange",
}


def assembly(name):
    for group, pattern in ASSEMBLIES.items():
        if re.fullmatch(pattern, name):
            return group
    if name.startswith("Valve "):
        _, number, part = name.split(" ", 2)
        if part in ("finger button", "pearl inlay"):
            return f"Valve {number} button"
        if part in ("bottom cap and vent", "piston underside"):
            return f"Valve {number} bottom cap"
        if part in ("upper cap", "felt washer"):
            return f"Valve {number} cap"
    if "brace" in name:
        return name.split()[0] + " brace"
    if re.search(r" (drain|curved hinge|water key|hinge pin|water lever|lever bearing|torsion spring)\b", name):
        return name.split()[0] + " water key"
    return name


MODEL_MODULES = {
    "piccolo-trumpet": ("ytr9835", "piccolo"),
    "cornet": ("ycr6330ii", "cornet"),
    "flugelhorn": ("yfh8310z", "flugelhorn"),
}


def studio_geometry(name):
    if name == "trumpet":
        return trumpet_project, trumpet_parts()
    directory, module = MODEL_MODULES.get(name, ("horns", name.replace("-", "_")))
    sys.path.insert(0, str(HERE / "brass" / directory))
    model = import_module(module)
    workshop = model.instrument()
    if directory == "horns":
        return workshop.project, workshop.finish().values()
    return model.project, workshop.values()


def brass(drawing):
    # Project the same solids with the studio camera and a shared depth buffer.
    # Only boundaries between *visible* assemblies receive an interior line.
    x, y, width, height = drawing["assetBox"]
    # Leave an extra tracing pixel around the two trumpet silhouettes.
    margin = max(-x, MARGIN)
    dims = ((height + 2 * (y + margin)) * SCALE, (width + 2 * (x + margin)) * SCALE)
    project, parts = studio_geometry(drawing["id"])
    depth = np.full(dims, -1e5, np.float32)
    ids = np.zeros(dims, np.int16)
    normals = np.zeros((*dims, 3), np.float32)
    labels = {}
    for part in parts:
        group = labels.setdefault(assembly(part.name), len(labels) + 1)
        _, vertices, faces, normal = surface_mesh(part)
        raster((project(vertices) + margin) * SCALE, vertices[:, 2], normal,
               faces, group, depth, ids, normals)

    seams = np.zeros(dims, np.uint8)
    for axis in (0, 1):
        neighbor = np.roll(ids, 1, axis=axis)
        seams[(ids != neighbor) & (ids != 0) & (neighbor != 0)] = 1
        if drawing["id"] != "trumpet":
            # A single bent branch can cross itself in projection. Detect the
            # depth step across the overlap relative to the slope on both sides.
            step = depth - np.roll(depth, 1, axis=axis)
            before = np.roll(step, 1, axis=axis)
            after = np.roll(step, -1, axis=axis)
            overlap = abs(step) > 5 + 3 * np.maximum(abs(before), abs(after))
            seams[(ids == neighbor) & (ids != 0) & overlap] = 1
    radius = max(1, round(2 * max(width, height) / 1416))
    nib = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * radius + 1,) * 2)
    return trace(cv2.dilate(seams, nib) != 0, margin)


def write(drawing, interior, perimeter=None):
    name = drawing["id"]
    x, y, w, h = drawing["assetBox"]
    svg = ET.Element("svg", xmlns="http://www.w3.org/2000/svg", viewBox=f"{x} {y} {w} {h}",
                     width=str(w), height=str(h))
    ET.SubElement(svg, "title").text = drawing["name"] + " · " + drawing["make"]
    owner = drawing.get("owner", "Yamaha Corporation")
    ET.SubElement(svg, "desc").text = f"Line drawing adapted from the Instrument Basics drawing after {owner}. CC BY-SA 4.0."
    ET.SubElement(svg, "path", d=interior, fill="#363831")
    if perimeter:
        ET.SubElement(svg, "path", d=perimeter, fill="none", stroke="#363831",
                      attrib={"stroke-width": f"{3.35 * max(w, h) / 1416:.2f}", "stroke-linejoin": "round", "stroke-linecap": "round"})
    ET.indent(svg)
    ET.ElementTree(svg).write(REVIEW / f"sketches/{name}-ink.svg", encoding="utf-8")


if __name__ == "__main__":
    catalog = json.loads((REVIEW / "sketches/catalog.json").read_text())
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("drawings", nargs="*", help="Drawing IDs (default: all)")
    requested = set(cli.parse_args().drawings)
    unknown = requested - {drawing["id"] for drawing in catalog}
    if unknown:
        cli.error("Unknown drawings: " + ", ".join(sorted(unknown)))
    for drawing in catalog:
        name = drawing["id"]
        if requested and name not in requested:
            continue
        print(name, flush=True)
        original = ET.parse(REVIEW / f"instruments/assets/{name}-revised.svg")
        if drawing["family"] == "Brass":
            perimeter = original.find("{*}g/{*}path[@class='sheet']").attrib["d"]
            write(drawing, brass(drawing), perimeter)
        else:
            write(drawing, woodwind(original, drawing))
