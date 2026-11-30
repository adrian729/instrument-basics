// A clarinet fingering's diagram, as the usual charts draw it (Yamaha's, for one): the clarinet standing,
// facing you, the mouthpiece at the top, the left hand's keys and then the right's down it. The finger holes
// are circles with their numbers (the sliver keys small ones between them), the other keys pills with their
// names, each on the side of the instrument it's on: on the right (the player's left), the side G♯ key and the
// left pinky's (C♯ the topmost, F beside it, further out, then E and F♯ under them: the photo's and The
// Woodwind Fingering Guide's; the bass clarinet's low D lever under F♯, though on the instrument it's the lower
// of the two levers that point out to the side, under F: Yamaha's chart for the YCL-622); on the left (the player's right), the
// four side keys, 1 the topmost, between left 3 and right 1, and the right pinky's (G♯ and F♯ further out, then
// F and E under them; the bass clarinet's low E♭ under E). The A key on the front, above left 1; the thumb's
// hole and register key, behind, drawn on the left at the top as the charts draw them, and the bass clarinet's
// right thumb keys (low D, C♯ and C), behind too, on the right by right 1 and 2. Filled is pressed; a
// half-holed left 1 half filled.
import type { ClarinetFingering, ClarinetKey, Hole } from "./notation";
import { el, text } from "../../lib/dom";

export const X = 60; // the body's axis
export const NEAR = { left: 24, right: 76 }, FAR = { left: 0, right: 100 }; // the side keys' columns: by the body, further out
export const ROW = 17;
const LEFT = [56, 92, 128], RIGHT = [194, 230, 266]; // the finger holes' centres, down it

// What both key systems' diagrams share (the German one's: ../oehler/diagram.ts): the body and mouthpiece, the
// finger holes, the thumb's hole and register key, the A and side G♯ keys, the four side keys; and how the
// keys of its own are drawn (a sliver key between two fingers, a pill with its name).
type Shared = "T" | "R" | "A" | "G#" | "s1" | "s2" | "s3" | "s4";
export function clarinetFrame(label: string, end: number, left: Hole[], right: Hole[], on: (k: Shared) => boolean) {
  const svg = el("svg", { viewBox: `-4 0 130 ${end + 4}`, class: "keys standing", role: "img", "aria-label": label });
  el("rect", { x: X - 10, y: 20, width: 20, height: end - 20, rx: 6, class: "body" }, svg);
  el("path", { d: `M${X - 5} 3H${X + 5}L${X + 7} 21H${X - 7}Z`, class: "mouth" }, svg);

  const hole = (cy: number, n: number, down: Hole, hand: string) => {
    const g = el("g", { class: down === true ? "key down" : down === "half" ? "key half" : "key", "data-key": `${hand}${n}` }, svg);
    el("circle", { cx: X, cy, r: 12 }, g);
    if (down === "half") el("path", { d: `M${X} ${cy - 12}A12 12 0 0 1 ${X} ${cy + 12}Z`, class: "half-fill" }, g);
    text(g, X, cy + 0.5, String(n));
  };
  const sliver = (key: string, cy: number, down: boolean) => {
    el("circle", { cx: X, cy, r: 5 }, el("g", { class: `key small${down ? " down" : ""}`, "data-key": key }, svg));
  };
  const pill = (key: string, x: number, y: number, w: number, name: string, down: boolean, minor = false) => {
    const g = el("g", { class: `key small${down ? " down" : ""}${minor ? " minor" : ""}`, "data-key": key }, svg);
    el("rect", { x, y, width: w, height: 15, rx: 7.5 }, g);
    text(g, x + w / 2, y + 8, name);
  };

  pill("register", 16, 26, 28, "reg", on("R"));
  const t = el("g", { class: on("T") ? "key small down" : "key small", "data-key": "thumb" }, svg);
  el("circle", { cx: 30, cy: 54, r: 7.5 }, t);
  text(t, 30, 54.5, "T");
  pill("a-key", X - 10, 24, 20, "A", on("A"));
  pill("g-sharp", NEAR.right, 30, 22, "G♯", on("G#"));
  LEFT.forEach((cy, i) => hole(cy, i + 1, left[i], "left"));
  for (let i = 0; i < 4; i++) pill(`side${i + 1}`, 26, 138 + i * ROW, 19, String(i + 1), on(`s${i + 1}` as Shared));
  RIGHT.forEach((cy, i) => hole(cy, i + 1, right[i], "right"));
  return { svg, sliver, pill };
}

export function clarinetDiagram(f: ClarinetFingering, label: string, bass: boolean): SVGSVGElement {
  const on = (k: ClarinetKey) => f.keys.includes(k);
  const { svg, sliver, pill } = clarinetFrame(label, bass ? 326 : 310, f.left, f.right, on);
  // The left hand's own: the E♭ sliver, the pinky's.
  sliver("sliver-e-flat", 110, on("Eb"));
  pill("left-c-sharp", NEAR.right, 134, 22, "C♯", on("lC#"));
  pill("left-f", FAR.right, 134, 22, "F", on("lF"));
  pill("left-e", NEAR.right, 134 + ROW, 22, "E", on("lE"));
  pill("left-f-sharp", FAR.right, 134 + ROW, 22, "F♯", on("lF#"));
  // The right hand's: the B sliver, the pinky's (and the bass clarinet's lowest).
  sliver("sliver-b", 248, on("B"));
  pill("right-g-sharp", NEAR.left, 274, 22, "G♯", on("rG#"));
  pill("right-f-sharp", FAR.left, 274, 22, "F♯", on("rF#"));
  pill("right-f", NEAR.left, 274 + ROW, 22, "F", on("rF"));
  pill("right-e", FAR.left, 274 + ROW, 22, "E", on("rE"));
  if (bass) {
    pill("low-e-flat", FAR.left, 274 + 2 * ROW, 22, "E♭", on("lowEb"));
    pill("left-low-d", FAR.right, 134 + 2 * ROW, 18, "D", on("lD"));
    pill("low-d", NEAR.right, 186, 18, "D", on("lowD"));
    pill("low-c-sharp", NEAR.right, 186 + ROW, 22, "C♯", on("lowC#"));
    pill("low-c", NEAR.right, 186 + 2 * ROW, 18, "C", on("lowC"));
  }
  return svg;
}
