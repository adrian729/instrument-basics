// The German-system (Oehler) clarinet's notation, The Woodwind Fingering Guide's for its Oehler/Albert pages
// made explicit, in the Boehm clarinet's form (../clarinet). Each hand's side of the | has its three fingers as
// 1 2 3 (- for one up; on the left, 0 for the 1st half-holed, as the bass clarinet's altissimo has it) and any
// of its keys, once each, in any order:
//   left   T (the thumb hole), R (the register key, also the thumb's), A (the A key) and G# (the side G♯ key),
//          both by left 1; F (the double F/C sliver key, between left 1 and 2: F4 and C6 with left 1) and Eb
//          (the E♭/B♭ sliver key, between left 2 and 3); C# E F# (the left pinky's: C♯/G♯, low E/B and
//          F♯/C♯) and its two small levers, levG# (G♯/D♯, the "Es-Heber") and levBb (B♭/F, the "F-Heber")
//   right  s1 s2 s3 s4 (the side keys, 4 the lowest, by right 1); Bb (the B♭/F sliver key, between right 2 and
//          3); G# F (the right pinky's: G♯/D♯ and low F/C); and the bass clarinet's lowEb lowD lowC# lowC (the
//          right thumb's four, on a low C bass clarinet)
// Unlike the Boehm clarinet's, its pinkies' keys aren't doubled: low E/B and F♯/C♯ are the left's alone, F/C
// the right's, the pinkies sliding between them on rollers. e.g. "T R 123 E | 123 F": clarion B, both pinkies
// down. (The low E/F correction's bell key, by the right thumb, isn't here: few models have it, the YCL-457II
// drawn above the chart not.)
import type { Fingered } from "../../data/types";
import { down, parseHands, sayHands, type Fingers, type Order } from "../hands";
import type { Hole } from "../clarinet/notation";
import type { Notation } from "../types";
import { oehlerDiagram } from "./diagram";

const LEFT = { T: "T", R: "R", A: "A", "G#": "G#", F: "sF", Eb: "Eb", "C#": "lC#", E: "lE", "F#": "lF#", "levG#": "levG#", levBb: "levBb" } as const;
const RIGHT = { s1: "s1", s2: "s2", s3: "s3", s4: "s4", Bb: "Bb", "G#": "rG#", F: "rF", lowEb: "lowEb", lowD: "lowD", "lowC#": "lowC#", lowC: "lowC" } as const;
export type OehlerKey = (typeof LEFT)[keyof typeof LEFT] | (typeof RIGHT)[keyof typeof RIGHT];
export type OehlerFingering = Fingered & { left: [Hole, boolean, boolean]; right: Fingers; keys: OehlerKey[] };

export function parseOehler(source: string, note = ""): OehlerFingering {
  const { left, right, keys } = parseHands<OehlerKey>(source, LEFT, RIGHT, /^[01-][2-][3-]$/);
  const [first, ...rest] = down(left);
  return { left: [left[0] === "0" ? "half" : first, ...rest], right: down(right), keys, note, source };
}

// Each key's name in words and for a screen reader, and the order they're said in.
const NAMES: Record<OehlerKey, [string, string]> = {
  T: ["thumb", "thumb hole"], R: ["register", "register key"], A: ["A", "A key"], "G#": ["G♯", "side G-sharp key"],
  sF: ["sliver F", "F sliver key"], Eb: ["sliver E♭", "E-flat sliver key"],
  "lC#": ["pinky C♯", "left pinky C-sharp key"], lE: ["pinky E", "left pinky E key"], "lF#": ["pinky F♯", "left pinky F-sharp key"],
  "levG#": ["G♯ lever", "left pinky G-sharp lever"], levBb: ["B♭ lever", "left pinky B-flat lever"],
  s1: ["side 1", "side key 1"], s2: ["side 2", "side key 2"], s3: ["side 3", "side key 3"], s4: ["side 4", "side key 4"],
  Bb: ["sliver B♭", "B-flat sliver key"], "rG#": ["pinky G♯", "right pinky G-sharp key"], rF: ["pinky F", "right pinky F key"],
  lowEb: ["thumb low E♭", "right thumb low E-flat key"], lowD: ["thumb low D", "right thumb low D key"], "lowC#": ["thumb low C♯", "right thumb low C-sharp key"], lowC: ["thumb low C", "right thumb low C key"],
};
const ORDER: Order<OehlerKey> = {
  left: [["T", "R", "A", "G#"], ["sF", "Eb", "lC#", "lE", "lF#", "levG#", "levBb"]],
  right: [["lowEb", "lowD", "lowC#", "lowC", "s1", "s2", "s3", "s4"], ["Bb", "rG#", "rF"]],
};
const say = (f: OehlerFingering) => sayHands(f, NAMES, ORDER, "Nothing pressed, every hole open");

export const OEHLER_NOTATION: Notation<OehlerFingering> = {
  parse: parseOehler,
  diagram: (f, options, label) => oehlerDiagram(f, label, options.bass ?? false),
  words: (f) => say(f).words,
  label: (f) => say(f).label,
  blank: "--- | ---",
  keyLabel: (options) => `The keys: the thumb ${options.bass ? "plate" : "hole"} and register key under the left thumb; the A and side G-sharp keys by left 1; left 1, the F sliver key, left 2, the E-flat sliver key and left 3; the left pinky's C-sharp, E and F-sharp keys and its G-sharp and B-flat levers; the side keys 1 to 4 by right 1; right 1, 2, the B-flat sliver key and right 3; the right pinky's G-sharp and F keys`
    + (options.bass ? "; the bass clarinet's low E-flat, D, C-sharp and C keys, under the right thumb" : ""),
  reading: ({ name, options }) => [
    `The drawing is ${options.drawnAs ?? `the ${name}`} as it is, every key named where it is. The diagram draws the same keys the same way up, simplified, as the usual charts do: the clarinet standing, facing you, the mouthpiece at the top, the left hand's keys and then the right's, each key on its side of the instrument.`,
    options.bass ? "<b>Filled is pressed, outlined is up.</b> The numbers match your fingers. Put 1 (index), 2 (middle) and 3 (ring) on the three main plates of each hand." :
    "<b>Filled is pressed, outlined is up.</b> The numbers are your fingers: 1 the index, 2 the middle, 3 the ring finger, each covering a hole (in a ring).",
    options.bass ? "On the upper joint, find the thumb plate on the back. Close it with the pad of your left thumb for <b>T</b>. When both <b>T</b> and <b>reg</b> are filled, keep the plate down and roll the edge of your thumb onto the register lever just above it. The <b>A</b> and side <b>G♯</b> keys sit by your left index finger for the throat notes." :
    "At the top on the left, the left thumb's hole (<b>T</b>) and the register key (<b>reg</b>), which it presses too, for the notes from clarion B up: they're behind the instrument, under the thumb. Above left 1, the <b>A</b> key, and on the right the side <b>G♯</b> key, for the throat notes.",
    "The small keys between the fingers are the <b>sliver</b> keys: <b>F</b> between left 1 and 2 (the double F/C key), <b>E♭</b> between left 2 and 3, <b>B♭</b> between right 2 and 3.",
    "The little fingers' keys are each on one side only: on the right under left 3, the left pinky's <b>C♯</b>, <b>E</b> and <b>F♯</b>; on the left at the bottom, the right pinky's <b>G♯</b> and <b>F</b>, the pinkies sliding between them on rollers. Under the left pinky's keys, its two small levers, dashed, give <b>B♭</b> and <b>G♯</b> to the left hand too.",
    "On the left between the hands, the four side keys (<b>1</b> to <b>4</b>, 4 the lowest), pressed with the side of right 1.",
    ...(options.bass ? [
      "<b>Find the right-thumb keys.</b> Hold the bass upright with the thumb rest facing you. Find its curved shelf, then the four moving paddles below it. The back view shows the Uebel 740 keywork with a traditional note layout. Select a note from low C to E♭ to see its paddle light up.",
      "<b>Check the layout on your bass.</b> Finger low E with both pinkies down and the register key up. Keep that fingering and press one paddle at a time with your right thumb. Match a concert-pitch tuner to the sounding note on the card. Paddle positions can vary.",
      "From altissimo C♯ up, left 1 is usually half-holed (<b>half filled</b>). Press the plate while leaving its small vent hole open.",
    ] : []),
    "Models differ in their extra keys: the double F/C key and the levers are not on every German clarinet.",
  ],
};
