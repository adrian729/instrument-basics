// A German-system (Oehler) clarinet fingering's diagram, laid out as the Boehm clarinet's (../clarinet/diagram.ts):
// the clarinet standing, facing you, the mouthpiece at the top, the left hand's keys and then the right's down
// it. The finger holes are circles with their numbers, the sliver keys small ones between them (F between left
// 1 and 2, E♭ between left 2 and 3, B♭ between right 2 and 3), the other keys pills with their names, each on
// the side it's on (as the photo the key's drawing is traced from has them): on the right (the player's left),
// the side G♯ key and the left pinky's (C♯ the topmost, then E and F♯ further out, then its B♭ and G♯ levers,
// dashed: only some models have them; as The Woodwind Fingering Guide's key pictures have them); on the left (the player's right), the four side keys, 1 the topmost, and
// the right pinky's (G♯, F under it). The A key on the front, above left 1; the thumb's hole and register key,
// behind, drawn on the left at the top; the bass clarinet's right thumb keys (low E♭, D, C♯ and C), behind too,
// on the right by right 1 and 2. Filled is pressed; a half-holed left 1 half filled.
import type { OehlerFingering, OehlerKey } from "./notation";
import { clarinetFrame, FAR, NEAR, ROW } from "../clarinet/diagram";

export function oehlerDiagram(f: OehlerFingering, label: string, bass: boolean): SVGSVGElement {
  const on = (k: OehlerKey) => f.keys.includes(k);
  const { svg, sliver, pill } = clarinetFrame(label, 310, f.left, f.right, on);
  // The left hand's own: the slivers, the pinky's keys and levers.
  sliver("sliver-f", 74, on("sF"));
  sliver("sliver-e-flat", 110, on("Eb"));
  pill("left-c-sharp", NEAR.right, 134, 22, "C♯", on("lC#"));
  pill("left-e", NEAR.right, 134 + ROW, 22, "E", on("lE"));
  pill("left-f-sharp", FAR.right, 134 + ROW, 22, "F♯", on("lF#"));
  pill("lever-b-flat", NEAR.right, 134 + 2 * ROW, 22, "B♭", on("levBb"), true);
  pill("lever-g-sharp", FAR.right, 134 + 2 * ROW, 22, "G♯", on("levG#"), true);
  // The right hand's: the B♭ sliver, the pinky's.
  sliver("sliver-b-flat", 248, on("Bb"));
  pill("right-g-sharp", NEAR.left, 274, 22, "G♯", on("rG#"));
  pill("right-f", NEAR.left, 274 + ROW, 22, "F", on("rF"));
  if (bass) {
    pill("low-e-flat", NEAR.right, 186, 22, "E♭", on("lowEb"));
    pill("low-d", NEAR.right, 186 + ROW, 18, "D", on("lowD"));
    pill("low-c-sharp", NEAR.right, 186 + 2 * ROW, 22, "C♯", on("lowC#"));
    pill("low-c", NEAR.right, 186 + 3 * ROW, 18, "C", on("lowC"));
  }
  return svg;
}
