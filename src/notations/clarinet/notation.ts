// The Boehm clarinet's notation (every size's: they're fingered alike, the bass clarinet's lowest notes and
// half-hole aside), The Woodwind Fingering Guide's made explicit. Each hand's side of the | has its three
// fingers as 1 2 3 (- for one up; on the left, 0 for the 1st half-holed, as the bass clarinet's altissimo
// does), and any of its keys, once each, in any order:
//   left   T (the thumb hole), R (the register key, also the thumb's), A (the A key) and G# (the side G♯
//          key), both by left 1; Eb (the E♭/B♭ sliver key, between left 2 and 3); E F F# C# (the left
//          pinky's: low E/B, F/C, F♯/C♯ and C♯/G♯); and the bass clarinet's D (its left pinky's low D lever)
//   right  s1 s2 s3 s4 (the side keys, 4 the lowest, by right 1); B (the B/F♯ sliver key, between right 2 and
//          3); E F F# G# (the right pinky's: low E/B, F/C, F♯/C♯ and A♭/E♭); and the bass clarinet's lowEb
//          (the right pinky's), lowD lowC# lowC (the right thumb's, on a low C bass clarinet)
// The same letter is another key on each side (the pinkies' E, F and F♯ are each doubled, one per hand).
// e.g. "T R 123 E | 123": the thumb hole, the register key, all three left fingers, the left pinky's E key,
// all three right fingers: clarion B.
import type { Fingered } from "../../data/types";
import { down, parseHands, sayHands, type Fingers, type Order } from "../hands";
import type { Notation } from "../types";
import { clarinetDiagram } from "./diagram";

const LEFT = { T: "T", R: "R", A: "A", "G#": "G#", Eb: "Eb", E: "lE", F: "lF", "F#": "lF#", "C#": "lC#", D: "lD" } as const;
const RIGHT = { s1: "s1", s2: "s2", s3: "s3", s4: "s4", B: "B", E: "rE", F: "rF", "F#": "rF#", "G#": "rG#", lowEb: "lowEb", lowD: "lowD", "lowC#": "lowC#", lowC: "lowC" } as const;
export type ClarinetKey = (typeof LEFT)[keyof typeof LEFT] | (typeof RIGHT)[keyof typeof RIGHT];
// A finger hole covered, or not; the left 1st may be half-covered.
export type Hole = boolean | "half";
export type ClarinetFingering = Fingered & { left: [Hole, boolean, boolean]; right: Fingers; keys: ClarinetKey[] };

export function parseClarinet(source: string, note = ""): ClarinetFingering {
  const { left, right, keys } = parseHands<ClarinetKey>(source, LEFT, RIGHT, /^[01-][2-][3-]$/);
  const [first, ...rest] = down(left);
  return { left: [left[0] === "0" ? "half" : first, ...rest], right: down(right), keys, note, source };
}

// Each key's name in words and for a screen reader, and the order they're said in.
const NAMES: Record<ClarinetKey, [string, string]> = {
  T: ["thumb", "thumb hole"], R: ["register", "register key"], A: ["A", "A key"], "G#": ["G♯", "side G-sharp key"], Eb: ["sliver E♭", "E-flat sliver key"],
  lE: ["pinky E", "left pinky E key"], lF: ["pinky F", "left pinky F key"], "lF#": ["pinky F♯", "left pinky F-sharp key"], "lC#": ["pinky C♯", "left pinky C-sharp key"], lD: ["pinky low D", "left pinky low D lever"],
  s1: ["side 1", "side key 1"], s2: ["side 2", "side key 2"], s3: ["side 3", "side key 3"], s4: ["side 4", "side key 4"], B: ["sliver B", "B sliver key"],
  rE: ["pinky E", "right pinky E key"], rF: ["pinky F", "right pinky F key"], "rF#": ["pinky F♯", "right pinky F-sharp key"], "rG#": ["pinky G♯", "right pinky G-sharp key"],
  lowEb: ["low E♭", "low E-flat key"], lowD: ["thumb low D", "right thumb low D key"], "lowC#": ["thumb low C♯", "right thumb low C-sharp key"], lowC: ["thumb low C", "right thumb low C key"],
};
const ORDER: Order<ClarinetKey> = {
  left: [["T", "R", "A", "G#"], ["Eb", "lC#", "lE", "lF", "lF#", "lD"]],
  right: [["lowD", "lowC#", "lowC", "s1", "s2", "s3", "s4"], ["B", "rE", "rF", "rF#", "rG#", "lowEb"]],
};
const say = (f: ClarinetFingering) => sayHands(f, NAMES, ORDER, "Nothing pressed, every hole open");

export const CLARINET_NOTATION: Notation<ClarinetFingering> = {
  parse: parseClarinet,
  diagram: (f, options, label) => clarinetDiagram(f, label, options.bass ?? false),
  words: (f) => say(f).words,
  label: (f) => say(f).label,
  blank: "--- | ---",
  keyLabel: (options) => "The keys: the thumb hole and register key under the left thumb; the A and side G-sharp keys by left 1; left 1, 2, the E-flat sliver key and left 3; the left pinky's C-sharp, F, E and F-sharp keys; the side keys 1 to 4 by right 1; right 1, 2, the B sliver key and right 3; the right pinky's F-sharp, G-sharp, E and F keys"
    + (options.bass ? "; the bass clarinet's low E-flat key, by the right pinky, its low D lever, by the left pinky, and low D, C-sharp and C keys, under the right thumb" : ""),
  reading: ({ name, options }) => [
    `The drawing is the ${name} as it is, every key named where it is. The diagram draws the same keys the same way up, simplified, as the usual charts do: the clarinet standing, facing you, the mouthpiece at the top, the left hand's keys and then the right's, each key on its side of the instrument.`,
    "<b>Filled is pressed, outlined is up.</b> The numbers are your fingers: 1 the index, 2 the middle, 3 the ring finger, each covering a hole (in a ring; on a bass clarinet, under a key's plate).",
    "At the top on the left, the left thumb's hole (<b>T</b>) and the register key (<b>reg</b>), which it presses too, for the notes from clarion B up: they're behind the instrument, under the thumb. Above left 1, the <b>A</b> key, and on the right the side <b>G♯</b> key, for the throat notes.",
    "The little fingers' keys, each on its own hand's side: on the right under left 3, the left pinky's <b>C♯</b>, <b>F</b>, <b>E</b> and <b>F♯</b>; on the left at the bottom, the right pinky's <b>G♯</b>, <b>F♯</b>, <b>F</b> and <b>E</b>. E, F and F♯ are on both sides, so that the pinkies can take turns.",
    "On the left between the hands, the four side keys (<b>1</b> to <b>4</b>, 4 the lowest), pressed with the side of right 1. The small keys between 2 and 3 on each hand are the <b>sliver</b> keys: E♭ on the left hand, B on the right.",
    ...(options.bass ? ["The bass clarinet's lowest keys: <b>E♭</b> by the right pinky; and on a low C bass clarinet, a low <b>D</b> lever by the left pinky (in the diagram under its F♯; not named in the drawing, whose photo doesn't show which key it is), and <b>D</b>, <b>C♯</b> and <b>C</b> under the right thumb, behind the instrument, in the diagram on the right by right 1 and 2 (the thumb's D, where there's one, is the alternative). A half-filled left 1 is a <b>half-hole</b>: its key pressed, the small hole in its plate left open, as its altissimo does."] : []),
    "Every Boehm clarinet, E♭ to bass, is fingered alike up to clarion C; the bass clarinet's altissimo is its own.",
  ],
};
