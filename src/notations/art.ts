// An instrument drawn, for the guide: traced by hand from a photo of it (art/: each drawing's file says whose),
// every key or valve the diagrams use labelled where it is on the real instrument, so that the cards'
// simplified diagrams can be read against it. Its labels are keys like the diagrams' (g.key, with the same
// data-key), so a fingering can be shown on it too: press().
//
// A drawing is its parts, back to front, in its photo's pixels: a tube (its centre line and width: drawn as two
// lines, the page's colour between, so what's in front hides what's behind), a shape (filled with the page's
// colour, with an optional outline weight), an open shape (filled, outlined but for its closing edge, where a tube joins it), a line
// (its width, if given, a share of the outline's), a fill (in the ink's colour: a hole, a dark pad), a shade
// (a translucent ink wash), a finish (a tonal gradient in the local bounds of a metal or pearl surface),
// and a hidden part (a dashed line for a key on the far side).
// Then its labels, in the same pixels: marks (a key's: its finger's number in a circle, as on the cards, or its name in a pill, with a line to it),
// notes (words, with a line to what they name, if it isn't plain) and insets (a part of the drawing shown bigger,
// in a circle, with its own marks), and the box the drawing's shown in. scale makes its pixels the page's.
import { addInk, type InkPreview } from "./ink-preview";
import { el, text } from "../lib/dom";

export type Point = [number, number];
type Finish = "shaft" | "bar" | "bearing" | "pearl" | "cup" | "guard" | "flare" | "bore" | "ebonite";
export type Part = ["tube", string, number] | ["shape", string, number?] | ["open", string] | ["line", string, number?] | ["fill", string] | ["shade", string, number] | ["finish", string, Finish] | ["hidden", string];
export type Mark = { key: string; n?: number; text?: string; at: Point; to: Point; minor?: boolean };
export type Note = { at: Point; text: string[]; anchor?: "start" | "middle" | "end"; to?: Point; hand?: boolean };
// An alternate view uses upright coordinates from its own reference. The
// lens is framed around center. Its labelled touches are interactive keys.
type Detail = { center: Point; ry?: number; touchWidth?: number; parts: Part[]; foreground?: Part[]; touches: { key: string; text: string; at: Point; d: string; bevel?: string; opening?: string }[] };
export type Inset = { detail?: Detail; from: Point; r: number; at: Point; zoom: number; marks?: Mark[]; notes?: Note[] };
type Labels = { box: [number, number, number, number]; marks: Mark[]; notes: Note[]; insets?: Inset[] };
export type Art = Labels & {
  width: number; height: number; scale: number; outline?: number; wide?: boolean; parts: Part[];
  sketchMargin?: number; // room for an outline reconstructed beyond the photograph
  turned?: boolean; // (stood up on every screen: a clarinet, as it's played and charted)
  portrait?: Labels; // (a wide one's, for a narrow screen: see drawArt)
};

const LINE = 1.4; // the outline, at the page's size
const R = 8.5; // a finger's or valve's circle
let drawn = 0; // (for the insets' clip paths' ids: one per drawing made)

// A fingering shown on a drawing (or on anything holding diagrams): each key named in `keys` pressed (.down; a
// half-holed one .half, half filled), the others up; and where each pressed key is on the instrument, its
// label's pin and line, marked (.on).
export function press(root: Element, keys: Map<string, "down" | "half">) {
  for (const g of root.querySelectorAll<SVGGElement>(".key[data-key]")) {
    const state = keys.get(g.dataset.key!);
    g.classList.toggle("down", state === "down");
    g.classList.toggle("half", state === "half");
    g.querySelector(".half-fill")?.remove();
    const c = g.querySelector("circle");
    if (state === "half" && c) {
      const cx = Number(c.getAttribute("cx")), cy = Number(c.getAttribute("cy")), r = Number(c.getAttribute("r"));
      c.after(el("path", { d: `M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx} ${cy + r}Z`, class: "half-fill" }));
    }
  }
  for (const e of root.querySelectorAll<SVGElement>("[data-for]")) e.classList.toggle("on", keys.has(e.dataset.for!));
}
// The keys a diagram has pressed, as press() takes them.
export const pressed = (diagram: Element) => new Map([...diagram.querySelectorAll<SVGGElement>(".key.down, .key.half")].map((g) => [g.dataset.key!, g.classList.contains("half") ? "half" as const : "down" as const]));

// The drawing, labelled. A photo taken lying down can be drawn stood up, turned a quarter clockwise (its left
// end at the top): its parts and its marks' and insets' points are the photo's, turned; its labels', its insets'
// places and its box are in the turned drawing's pixels (x across from the left, y down from the top). A
// clarinet is always drawn so (turned); a wide one (a flute) may have it as a second layout, for a narrow
// screen (portrait), the page showing one or the other (styles.css).
export function drawArt(a: Art, label: string, preview?: InkPreview): SVGSVGElement | HTMLElement {
  const main = render(a, a, a.turned ?? false, label, a.portrait ? "landscape" : "", preview);
  if (!a.portrait) return main;
  const both = document.createElement("div");
  both.className = "art-layouts";
  both.append(main, render(a, a.portrait, true, label, "portrait", preview));
  return both;
}

function render(a: Art, l: Labels, turned: boolean, label: string, layout: string, preview?: InkPreview): SVGSVGElement {
  const s = a.scale;
  const [x0, y0, x1, y1] = l.box;
  const svg = el("svg", {
    viewBox: `${x0 * s} ${y0 * s} ${(x1 - x0) * s} ${(y1 - y0) * s}`, class: `keys drawing${a.wide && !a.turned ? " wide" : ""}${layout ? ` ${layout}` : ""}`, role: "img", "aria-label": label,
    style: `--w: ${Math.round((x1 - x0) * s)}`, // (its natural width, in pixels at the usual text size: the styles size it from it)
  });
  // A point of the drawing's in the layout: turned, a quarter clockwise, (x, y) is (height − y, x).
  const turn = (p: Point): Point => (turned ? [a.height - p[1], p[0]] : p);
  const spin = turned ? ` translate(${a.height} 0) rotate(90)` : "";
  paintPlate(el("g", { transform: `scale(${s})${spin}`, class: "art" }, svg), a, s, a.outline, preview);
  const id = `inset-${++drawn}`;
  (l.insets ?? []).forEach((inset, i) => {
    const k = s * inset.zoom, [fx, fy] = turn(inset.from), [ax, ay] = inset.at, big = inset.r * inset.zoom;
    // The lens on the drawing, a line to the inset, and the inset: the drawing again, bigger, in a circle.
    const tall = (inset.detail?.ry ?? inset.r) * inset.zoom;
    const dx = ax - fx, dy = ay - fy, len = Math.hypot(dx, dy);
    const edge = len / (Math.hypot(dx / big, dy / tall) || 1);
    if (len > inset.r + edge) el("path", { d: `M${(fx + (dx / len) * inset.r) * s} ${(fy + (dy / len) * inset.r) * s}L${(ax - (dx / len) * edge) * s} ${(ay - (dy / len) * edge) * s}`, class: "lens" }, svg);
    el("circle", { cx: fx * s, cy: fy * s, r: inset.r * s, class: "lens" }, svg);
    const clip = el("clipPath", { id: `${id}-${i}` }, el("defs", {}, svg));
    const frame = { cx: ax * s, cy: ay * s, rx: big * s, ry: tall * s };
    el("ellipse", frame, clip);
    el("ellipse", { ...frame, class: "inset-ground" }, svg);
    const g = el("g", { "clip-path": `url(#${id}-${i})` }, svg);
    const [ox, oy] = inset.detail?.center ?? [fx, fy];
    const lens = el("g", { transform: `translate(${ax * s} ${ay * s}) scale(${k}) translate(${-ox} ${-oy})` }, g);
    if (inset.detail) {
      const tone = preview?.underlay ?? 1;
      const paintDetail = (parts: Part[]) => {
        if (tone < 1) {
          const contours = parts.filter(([kind]) => kind === "shape" || kind === "tube" || kind === "open");
          paint(el("g", { class: "art" }, lens), contours, k, LINE * 1.2);
        }
        if (tone) paint(el("g", { class: "art", opacity: tone }, lens), parts, k);
      };
      paintDetail(inset.detail.parts);
      for (const touch of inset.detail.touches) {
        const key = el("g", { class: "key", "data-key": touch.key }, lens);
        if (inset.detail.touchWidth) el("path", { d: touch.d, class: "touch-target", "stroke-width": inset.detail.touchWidth, "vector-effect": "non-scaling-stroke" }, key);
        el("path", { d: touch.d, class: "touch", "vector-effect": "non-scaling-stroke" }, key);
        if (touch.bevel && tone) {
          const bevel = el("g", { opacity: tone, "pointer-events": "none" }, key);
          el("path", { d: touch.bevel, class: "touch-bevel" }, bevel);
        }
        if (touch.opening) el("path", { d: touch.opening, class: "touch-opening", "pointer-events": "none" }, key);
        if (touch.text) text(key, touch.at[0], touch.at[1], touch.text, { style: `font-size:${10.5 / k}px` });
      }
      if (inset.detail.foreground) paintDetail(inset.detail.foreground);
    } else {
      paintPlate(el("g", { transform: spin, class: "art" }, lens), a, k, a.outline, preview);
    }
    el("ellipse", { ...frame, class: "inset-edge" }, svg);
  });
  // Where a point on the drawing is on the page: in an inset, through its zoom.
  const place = (p: Point, inset?: Inset): Point => {
    const [x, y] = inset?.detail ? p : turn(p);
    if (!inset) return [x * s, y * s];
    const [fx, fy] = inset.detail?.center ?? turn(inset.from);
    return [(inset.at[0] + (x - fx) * inset.zoom) * s, (inset.at[1] + (y - fy) * inset.zoom) * s];
  };
  const notes = (list: Note[], inset?: Inset) => list.forEach((n) => {
    const [x, y] = [n.at[0] * s, n.at[1] * s];
    if (n.to) { // (from the words' edge nearest what they name: above or below them, or beside)
      const [tx, ty] = place(n.to, inset), half = (n.text.length * 11) / 2 + 2;
      const wide = Math.max(...n.text.map((t) => t.length)) * 2.7 + 3; // (half the words' width: DM Mono's 0.6em at 9px)
      const [sx, sy] = Math.abs(ty - y) > half ? [x, ty < y ? y - half : y + half] : [n.anchor === "start" ? x - 3 : n.anchor === "end" ? x + 3 : tx > x ? x + wide : x - wide, y];
      el("path", { d: `M${sx} ${sy}L${tx} ${ty}`, class: "leader" }, svg);
      el("circle", { cx: tx, cy: ty, r: 1.3, class: "pin" }, svg);
    }
    n.text.forEach((t, i) => text(svg, x, y + (i - (n.text.length - 1) / 2) * 11, t, { class: n.hand ? "hand-name" : "callout", "text-anchor": n.anchor ?? "middle", "dominant-baseline": "central" }));
  });
  const marks = (list: Mark[], inset?: Inset) => {
    for (const m of list) { // the lines first, under every label
      const [ax, ay] = place(m.at, inset);
      el("path", { d: `M${ax} ${ay}L${m.to[0] * s} ${m.to[1] * s}`, class: "leader", "data-for": m.key }, svg);
      el("circle", { cx: ax, cy: ay, r: 1.3, class: "pin", "data-for": m.key }, svg);
    }
    for (const m of list) {
      const [x, y] = [m.to[0] * s, m.to[1] * s];
      const g = el("g", { class: `key${m.n ? "" : " small"}${m.minor ? " minor" : ""}`, "data-key": m.key }, svg);
      if (m.n) {
        el("circle", { cx: x, cy: y, r: R }, g);
        text(g, x, y + 0.5, String(m.n));
      } else {
        const w = [...m.text!].length * 5.8 + 9;
        el("rect", { x: x - w / 2, y: y - 7, width: w, height: 14, rx: 7 }, g);
        text(g, x, y + 0.5, m.text!);
      }
    }
  };
  notes(l.notes);
  (l.insets ?? []).forEach((inset) => notes(inset.notes ?? [], inset));
  marks(l.marks);
  (l.insets ?? []).forEach((inset) => marks(inset.marks ?? [], inset));
  return svg;
}

// The drawing alone, small, for the home page's cards: no labels, no insets, nothing of the far side. It's made
// to fit a picture of ROOM's shape; a long, thin instrument (a clarinet, a flute, a straight saxophone) is laid
// along its diagonal, the mouthpiece up, where lying flat or standing it would be a hairline.
const ROOM = { width: 224, height: 168 };
const TINY = { width: 34, height: 44 }; // (the room over its bar in the home page's chart: a thinner line)
export function drawSketch(a: Art, tiny = false, preview?: InkPreview): SVGSVGElement {
  const room = tiny ? TINY : ROOM;
  const shape = a.width / a.height;
  // Long instruments run diagonally across the card in either source orientation.
  const angle = shape >= 3.5 ? 35 : shape <= 1 / 3.5 ? -55 : 0;
  const t = (angle * Math.PI) / 180, cos = Math.cos(t), sin = Math.sin(t);
  const corners = [[0, 0], [a.width, 0], [a.width, a.height], [0, a.height]].map(([x, y]) => [x * cos - y * sin, x * sin + y * cos]);
  const xs = corners.map((c) => c[0]), ys = corners.map((c) => c[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const k = Math.min(room.width / w, room.height / h), pad = Math.max(2 / k, a.sketchMargin ?? 0);
  const svg = el("svg", { viewBox: `${x0 - pad} ${y0 - pad} ${w + 2 * pad} ${h + 2 * pad}`, class: "keys sketch", "aria-hidden": "true" });
  paintPlate(el("g", { transform: `rotate(${angle})`, class: "art" }, svg), a, k, tiny ? 0.5 : 0.9, preview, a.parts.filter(([kind]) => kind !== "hidden"));
  return svg;
}

function paintPlate(g: SVGGElement, art: Art, scale: number, weight: number | undefined, preview?: InkPreview, parts = art.parts) {
  if (!preview) return paint(g, parts, scale, weight);
  if (preview.underlay) paint(el("g", { opacity: preview.underlay }, g), parts, scale, weight);
  addInk(g, art, preview);
}

// The parts, at a scale of k page pixels to the drawing's (the outline the same width at any).
// A transparent ink wash over the existing surface. Each profile is in the
// part's bounding box, so magnified keys and dark-mode drawings use the same light.
const finishes: Record<Finish, [number, number][]> = {
  ebonite: [[0,.27],[.30,.16],[.60,.07],[.88,0],[1,.09]],
  shaft: [[0,.36],[.18,.13],[.33,0],[.5,.04],[.72,.27],[.88,.45],[1,.19]],
  bar: [[0,.32],[.19,.08],[.36,0],[.55,.07],[.83,.41],[1,.23]],
  bearing: [[0,0],[.25,.04],[.63,.18],[.88,.50],[1,.34]],
  pearl: [[0,.02],[.50,0],[.79,.035],[1,.21]],
  cup: [[0,0],[.47,.025],[.75,.13],[.92,.29],[1,.36]],
  guard: [[0,.26],[.18,.05],[.34,0],[.56,.10],[.78,.34],[1,.12]],
  bore: [[0,.71],[.38,.66],[.70,.47],[.89,.23],[1,.09]],
  flare: [[0,.04],[.29,0],[.59,.07],[.83,.25],[1,.38]],
};
let finishGroup = 0;
function paint(g: SVGGElement, parts: Part[], k: number, weight = LINE) {
  const line = weight / k;
  const ids = new Map<Finish, string>();
  let defs: SVGDefsElement | undefined;
  for (const [kind, path, size] of parts) {
    if (kind === "finish") {
      if (!defs) {
        defs = el("defs", {}, g);
        finishGroup++;
      }
      if (!ids.has(size)) {
        const id = `metal-${finishGroup}-${size}`;
        ids.set(size, id);
        const radial = size === "ebonite" || size === "bearing" || size === "cup" || size === "pearl" || size === "flare" || size === "bore";
        const gradient = radial
          ? el("radialGradient", { id, cx: size === "bore" ? ".53" : ".33", cy: size === "bore" ? ".72" : ".27", r: ".81" }, defs)
          : el("linearGradient", { id, x2: size === "bar" ? 0 : 1, y2: size === "bar" ? 1 : size === "guard" ? ".25" : 0 }, defs);
        for (const [offset, opacity] of finishes[size]) el("stop", { offset, "stop-color": size === "ebonite" ? "#d9d9d2" : "currentColor", "stop-opacity": opacity }, gradient);
      }
      el("path", { d: path, fill: `url(#${ids.get(size)})`, "pointer-events": "none" }, g);
    } else if (kind === "tube") {
      el("path", { d: path, class: "ink", "stroke-width": size! + 2 * line }, g);
      el("path", { d: path, class: "paper", "stroke-width": size! }, g);
    } else if (kind === "shape") el("path", { d: path, class: "sheet", "stroke-width": line * (size ?? 1) }, g);
    else if (kind === "open") {
      el("path", { d: `${path}Z`, class: "sheet bare" }, g);
      el("path", { d: path, class: "ink", "stroke-width": line }, g);
    } else if (kind === "fill") el("path", { d: path, class: "solid" }, g);
    else if (kind === "shade") el("path", { d: path, fill: "currentColor", "fill-opacity": size! }, g);
    else if (kind === "hidden") el("path", { d: path, class: "ink", "stroke-width": line * 0.9, "stroke-dasharray": `${3 / k} ${2.2 / k}` }, g);
    else el("path", { d: path, class: "ink", "stroke-width": line * (size ?? 1) }, g);
  }
}
