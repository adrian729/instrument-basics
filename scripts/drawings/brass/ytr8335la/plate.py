"""Engrave the studio view from the same surfaces exported to glTF.

A per-sample depth buffer resolves interleaved tubing. Silhouettes, seams
and bands of reflected studio light are traced into resolution-independent
paths for the app's two ink colours, including dark mode.
"""

import xml.etree.ElementTree as ET
import cv2
import numpy as np
import subprocess
from numba import njit
from fontTools.misc.transform import Transform
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
from geometry import FOCAL, PRINCIPAL, SIGHT, UP, X, project, unit

SCALE = 3
MARGIN = 9


@njit(cache=True)
def raster(xy, z, normals, triangles, k, depth, ids, normal):
    h, w = ids.shape
    for i, j, l in triangles:
        x0, y0 = xy[i]
        x1, y1 = xy[j]
        x2, y2 = xy[l]
        d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(d) < 1e-8:
            continue
        for y in range(max(0, int(np.ceil(min(y0, y1, y2)))), min(h, int(max(y0, y1, y2)) + 1)):
            for x in range(max(0, int(np.ceil(min(x0, x1, x2)))), min(w, int(max(x0, x1, x2)) + 1)):
                a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d
                b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d
                c = 1 - a - b
                if min(a, b, c) < -1e-6:
                    continue
                at = a * z[i] + b * z[j] + c * z[l]
                if at <= depth[y, x]:
                    continue
                depth[y, x] = at
                ids[y, x] = k
                for n in range(3):
                    normal[y, x, n] = a * normals[i, n] + b * normals[j, n] + c * normals[l, n]


def trace(mask, margin=MARGIN):
    height, width = mask.shape
    bitmap = f"P4\n{width} {height}\n".encode() + np.packbits(mask, axis=1).tobytes()
    # Potrace joins shallow runs into long Beziers, including the highlights
    # along a straight pipe. Its default SVG coordinates are tenths of a pixel.
    data = subprocess.run(
        [
            "potrace",
            "-s",
            "--flat",
            "--unit",
            "10",
            "--opttolerance",
            ".42",
            "--turdsize",
            "8",
            "-o",
            "-",
            "-",
        ],
        input=bitmap,
        capture_output=True,
        check=True,
    )
    svg = ET.fromstring(data.stdout)
    pen = SVGPathPen(None, ntos=lambda x: f"{x:.2f}".rstrip("0").rstrip("."))
    out = TransformPen(
        pen, Transform(0.1 / SCALE, 0, 0, -0.1 / SCALE, -margin, height / SCALE - margin)
    )
    for p in svg.iter("{http://www.w3.org/2000/svg}path"):
        parse_path(p.attrib["d"], out)
    return pen.getCommands()


def illustration(surfaces, photo):
    dims = ((439 + MARGIN * 2) * SCALE, (1400 + MARGIN * 2) * SCALE)
    depth = np.full(dims, -1e5, np.float32)
    ids = np.zeros(dims, np.int16)
    normals = np.zeros((*dims, 3), np.float32)
    for k, (_, vertices, faces, n) in enumerate(surfaces, 1):
        raster(
            (project(vertices) + MARGIN) * SCALE, vertices[:, 2], n, faces, k, depth, ids, normals
        )
    mask = ids != 0
    n = unit(normals)
    y, x = np.ogrid[: dims[0], : dims[1]]
    # Rays are constant along each pixel's line through the perspective camera.
    view = unit(
        SIGHT
        + (PRINCIPAL[0] + MARGIN - x / SCALE)[:, :, None] / FOCAL * X
        + (y / SCALE - MARGIN - PRINCIPAL[1])[:, :, None] / FOCAL * UP
    ).astype(np.float32)
    refl = 2 * np.sum(view * n, axis=2, keepdims=True) * n - view
    up = refl[:, :, 1]
    # A horizontal dark card across the studio is reflected in the middle
    # of each tube; two broad softboxes separate this from the shaded edges.
    tone = 0.11 + 0.18 * np.maximum(-up, 0) ** 1.4 + 0.12 * (1 - np.abs(n[:, :, 2])) ** 1.5
    tone += 0.52 * np.exp(-(((up + 0.05) / 0.135) ** 2)) + 0.18 * np.exp(
        -(((up + 0.23) / 0.25) ** 2)
    )
    tone -= 0.12 * np.exp(-(((up - 0.60) / 0.32) ** 2))
    tone += 0.10 * (1 - refl[:, :, 2]) * 0.5
    tone += 0.20 * np.exp(-(((refl[:, :, 0] - 0.81) / 0.21) ** 2))
    # Broad studio reflections observed on the source, constrained by the
    # projected boundaries. Sample luminance only; engraving and valve numbers
    # are excluded, and narrow changes of light cannot add a hardware edge.
    rgb = cv2.imread(str(photo)).astype(np.float32) / 255
    luma = 0.63 * rgb[:, :, 2] + 0.29 * rgb[:, :, 1] + 0.08 * rgb[:, :, 0]
    observed = cv2.resize(1 - luma, (1400 * SCALE, 439 * SCALE), interpolation=cv2.INTER_AREA)
    observed = cv2.copyMakeBorder(
        observed,
        MARGIN * SCALE,
        MARGIN * SCALE,
        MARGIN * SCALE,
        MARGIN * SCALE,
        cv2.BORDER_REPLICATE,
    )
    # Remove the engraving on the upper flank and the tiny reflected image
    # of the mechanism inside the specular patch at the lip. Inpaint only
    # these local marks so the long horizontal reflection stays continuous.
    erase = np.zeros(dims, np.uint8)

    def ellipse(u, v, rx, ry):
        cv2.ellipse(
            erase,
            (round((u + MARGIN) * SCALE), round((v + MARGIN) * SCALE)),
            (round(rx * SCALE), round(ry * SCALE)),
            0,
            0,
            360,
            1,
            -1,
        )

    ellipse(1131, 121, 42, 6)
    ellipse(1363, 164, 10, 26)
    smooth = cv2.GaussianBlur(observed, (0, 0), 3.7 * SCALE)
    erase[(observed - smooth) < 0.041] = 0
    erase = cv2.dilate(erase, np.ones((4, 4), np.uint8))
    observed = cv2.inpaint(observed.astype(np.float32), erase, 3 * SCALE, cv2.INPAINT_NS)
    # On the engraved upper flank, interpolate plain lacquer from either
    # side at the same distance below the silhouette. This follows the flare.
    left, right = (1086 + MARGIN) * SCALE, (1182 + MARGIN) * SCALE
    top = np.argmax(observed[:, left : right + 1] > 0.075, axis=0)
    for k in range(right - left + 1):
        q = k / (right - left)
        strength = min(1.0, k / (9 * SCALE), (right - left - k) / (9 * SCALE))
        for dy in range(24 * SCALE):
            yy = top[k] + dy
            mix = strength * min(1.0, dy / (2 * SCALE), (24 * SCALE - dy) / (4 * SCALE))
            lacquer = (1 - q) * observed[top[0] + dy, left] + q * observed[top[-1] + dy, right]
            observed[yy, left + k] = (1 - mix) * observed[yy, left + k] + mix * lacquer
    observed = np.clip(1.13 * cv2.GaussianBlur(observed, (0, 0), 1.2 * SCALE), 0, 0.87)
    second = next(s for s, *_ in surfaces if s.name == "Second slide upper socket")
    second_axis = unit(second.rings[-1].mean(axis=0) - second.rings[0].mean(axis=0))
    broad = cv2.GaussianBlur(observed, (0, 0), 4.5 * SCALE)
    for k, (part, *_) in enumerate(surfaces, 1):
        m = ids == k
        if not m.any():
            continue
        if part.material == "felt":
            tone[m] = 0.84
            continue
        if part.material == "recess":
            tone[m] = 0.85
            continue
        if part.material == "cork":
            tone[m] = 0.35 + 0.20 * tone[m]
            continue
        if part.material == "pearl":
            tone[m] = 0.04 + 0.17 * (1 - n[m, 1])
            continue
        if part.material == "bell interior":
            continue
        if part.name.startswith("Valve ") and part.name.endswith("casing"):
            q = n[m, 0]
            metal = 0.15 + 0.18 * abs(q) ** 2 + 0.20 * np.exp(-(((q + 0.72) / 0.18) ** 2))
            metal -= 0.11 * np.exp(-(((q - 0.32) / 0.32) ** 2))
            tone[m] = 0.72 * metal + 0.28 * broad[m]
            continue
        if part.material == "silver":
            q = n[m] @ UP
            metal = 0.10 + 0.29 * abs(q) ** 2 + 0.52 * np.exp(-(((q + 0.09) / 0.115) ** 2))
            tone[m] = 0.75 * metal + 0.25 * observed[m]
            continue
        # On the small valve-block fittings the gold original mirrors the
        # neighbouring pipes almost as sharply as the parts themselves. Shade
        # these cylinders in their own axial frame. The long streaks turn
        # with each elbow and end cleanly at the two soldered sockets.
        if part.name.startswith(
            ("Second slide", "Second valve slide", "1 to 2", "2 to 3")
        ) or part.name.endswith("casing joint"):
            centres = part.rings.mean(axis=1)
            direction = unit(centres[-1] - centres[0])
            if "Second" in part.name:
                # The outer legs of the second slide share a single axis.
                if part.name == "Second valve slide":
                    direction = unit(centres[1] - centres[0])
                else:
                    direction = second_axis
            radial_light = unit(np.cross(direction, SIGHT))
            q = (n[m] @ radial_light).clip(-1, 1)
            metal = 0.14 + 0.14 * (1 - q * q) + 0.21 * np.exp(-(((q + 0.48) / 0.25) ** 2))
            metal += 0.26 * np.exp(-(((q - 0.60) / 0.14) ** 2)) + 0.09 * abs(q) ** 3
            metal -= 0.21 * np.exp(-(((q + 0.04) / 0.28) ** 2))
            tone[m] = 0.83 * metal + 0.17 * tone[m]
            continue
        # Reject the outer pixel of each casting, where a different part
        # can colour the photograph. The light on that edge comes from its normal.
        interior = cv2.erode(m.astype("uint8"), np.ones((7, 7), np.uint8)).astype(bool)
        if "casing" in part.name:
            interior &= ~((y / SCALE - MARGIN > 217) & (y / SCALE - MARGIN < 249))
        blend = cv2.GaussianBlur(interior.astype(np.float32), (0, 0), 2.6 * SCALE)[m] * 0.75
        if part.name.startswith("Bell tail,"):
            blend = np.minimum(0.94, blend * 1.27)
        tone[m] = tone[m] * (1 - blend) + observed[m] * blend
    return engrave(surfaces, tone, ids, depth, project, seam_rows)


def seam_rows(part):
    if part.material == "silver":
        return [4, 9, 17, 21, 24]
    if part.name.startswith("Valve ") and part.name.endswith("casing"):
        return [2, 9, 11]
    if part.name.endswith("slide pull button"):
        return [9]
    return []


def engrave(surfaces, tone, ids, depth, project, seam_rows, margin=MARGIN):
    mask = ids != 0
    dims = mask.shape
    tone[~mask] = 0
    tone = cv2.GaussianBlur(tone, (0, 0), 0.55 * SCALE)
    # A shared ink line around the full silhouette and a finer line on each
    # actual change of surface. Coplanar reflections never create outlines.
    edges = np.zeros(dims, np.uint8)
    for axis in [0, 1]:
        neighbor = np.roll(ids, 1, axis=axis)
        edges[(ids != neighbor) & mask & (neighbor != 0)] = 1
    edges = cv2.dilate(edges, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    # The outer profile and the shading describe most fittings. On a
    # turned piece also engrave its actual machined shoulders, following
    # the ring in perspective and only where that part is visible.
    seams = np.zeros(dims, np.uint8)
    for k, (part, *_) in enumerate(surfaces, 1):
        for row in seam_rows(part):
            ring = part.rings[row]
            following = np.roll(ring, -1, axis=0)
            q = np.linspace(0, 1, 6, endpoint=False)[None, :, None]
            pts = ((1 - q) * ring[:, None, :] + q * following[:, None, :]).reshape(-1, 3)
            xy = np.rint((project(pts) + margin) * SCALE).astype(int)
            px, py = xy.T
            front = (ids[py, px] == k) & (pts[:, 2] >= depth[py, px] - 1.0)
            for i in np.flatnonzero(front & np.roll(front, 1)):
                cv2.line(seams, tuple(xy[i - 1]), tuple(xy[i]), 1, 2)
    paths = [["shape", trace(mask, margin), 0.76]]
    last = 0.0
    for level in [0.095, 0.15, 0.22, 0.30, 0.39, 0.49, 0.59, 0.70, 0.80]:
        # Each successive glaze raises the cumulative opacity to this level.
        d = trace((tone > level - 0.027) & mask, margin)
        if d:
            paths.append(["shade", d, round((level - last) / (1 - last), 3)])
        last = level
    paths.append(["shade", trace(seams != 0, margin), 0.42])
    paths.append(["shade", trace(edges != 0, margin), 0.78])
    return paths
