// The opt-in drawing study uses the same coordinate system as the real plate.
// Its transparent ink can also be tinted to the guide's current theme.
import { el } from "../lib/dom";
import type { Art } from "./art";
import type { ArtId } from "./art/index";

export type InkPreview = { id: ArtId; underlay: number };

export function inkPreview(id: ArtId): InkPreview | undefined {
  const query = new URLSearchParams(location.search);
  const mode = query.get("drawing");
  if (mode !== "outline" && mode !== "ink" && mode !== "overlay") return;
  const tone = Number(query.get("tone") ?? 45);
  const underlay = mode === "overlay" ? (Number.isFinite(tone) ? Math.min(100, Math.max(0, tone)) : 45) / 100 : 0;
  return { id, underlay };
}

let layerId = 0;
export function addInk(g: SVGGElement, art: Art, preview: InkPreview) {
  const bleed = art.sketchMargin ?? (preview.id === "trumpet" || preview.id === "piccolo-trumpet" ? 8 : 0);
  const bounds = { x: -bleed, y: -bleed, width: art.width + 2 * bleed, height: art.height + 2 * bleed };
  const id = "ink-study-" + ++layerId;
  const mask = el("mask", { id, maskUnits: "userSpaceOnUse", "mask-type": "alpha", ...bounds }, el("defs", {}, g));
  el("image", { ...bounds, href: "./reviews/sketches/" + preview.id + "-ink.svg" }, mask);
  el("rect", { ...bounds, fill: "var(--fg)", mask: "url(#" + id + ")", "pointer-events": "none" }, g);
}
