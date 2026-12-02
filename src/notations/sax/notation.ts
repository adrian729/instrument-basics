// The saxophone's notation (every size's: they're fingered alike), The Woodwind Fingering Guide's made
// explicit. Each hand's side of the | has its three fingers as 1 2 3 (- for one up), and any of its keys,
// once each, in any order:
//   left   T (the thumb's octave key), lowA (the baritone's low A, also the thumb's), pD pEb pF (the palm keys),
//          fF (the front F key, by left 1), bis (the small B♭ key between left 1 and 2), G# lowC# lowB lowBb
//          (the left pinky's)
//   right  sE sC sBb (the side keys), hiF# (the high F♯ key, a fourth side key), altF# (the alternate F♯ key,
//          between right 2 and 3), Eb lowC (the right pinky's)
// e.g. "T 12- | sBb ---": the octave key, left 1 and 2, the side B♭ key: B♭ in the second octave.
import type { Fingered } from "../../data/types";
import { down, parseHands, sayHands, type Fingers, type Order } from "../hands";
import type { Notation } from "../types";
import { saxDiagram } from "./diagram";

const LEFT = ["T", "lowA", "pD", "pEb", "pF", "fF", "bis", "G#", "lowC#", "lowB", "lowBb"] as const;
const RIGHT = ["sE", "sC", "sBb", "hiF#", "altF#", "Eb", "lowC"] as const;
export type SaxKey = (typeof LEFT)[number] | (typeof RIGHT)[number];
export type SaxFingering = Fingered & { left: Fingers; right: Fingers; keys: SaxKey[] };
const table = (keys: readonly SaxKey[]) => Object.fromEntries(keys.map((k) => [k, k])) as Record<string, SaxKey>; // (each key written as it's named)

export function parseSax(source: string, note = ""): SaxFingering {
  const { left, right, keys } = parseHands(source, table(LEFT), table(RIGHT));
  return { left: down(left), right: down(right), keys, note, source };
}

// Each key's name in words and for a screen reader, and the order they're said in.
const NAMES: Record<SaxKey, [string, string]> = {
  T: ["octave", "octave key"], lowA: ["low A", "low A key"], pD: ["palm D", "palm D key"], pEb: ["palm E♭", "palm E-flat key"], pF: ["palm F", "palm F key"],
  fF: ["front F", "front F key"], bis: ["bis", "bis key"], "G#": ["G♯", "G-sharp key"], "lowC#": ["low C♯", "low C-sharp key"], lowB: ["low B", "low B key"],
  lowBb: ["low B♭", "low B-flat key"], sE: ["side E", "side E key"], sC: ["side C", "side C key"], sBb: ["side B♭", "side B-flat key"], "hiF#": ["high F♯", "high F-sharp key"],
  "altF#": ["alt F♯", "alternate F-sharp key"], Eb: ["E♭", "E-flat key"], lowC: ["low C", "low C key"],
};
const ORDER: Order<SaxKey> = {
  left: [["T", "lowA", "pD", "pEb", "pF", "fF"], ["bis", "G#", "lowC#", "lowB", "lowBb"]],
  right: [["sE", "sC", "sBb", "hiF#"], ["altF#", "Eb", "lowC"]],
};
const say = (f: SaxFingering) => sayHands(f, NAMES, ORDER, "Nothing pressed");

export const SAX_NOTATION: Notation<SaxFingering> = {
  parse: parseSax,
  diagram: (f, options, label, mode) => saxDiagram(f, label, options.lowA ?? false, mode === "key"),
  words: (f) => say(f).words,
  label: (f) => say(f).label,
  blank: "--- | ---",
  keyLabel: (options) => `The keys, from the neck down: the front F key, the octave key${options.lowA ? " and low A key" : ""} under the left thumb, the palm keys E-flat, D and F; left 1, the bis key, left 2 and 3; the left pinky's G-sharp, low C-sharp, B and B-flat; the side keys E, C and B-flat and the high F-sharp key under them; right 1, 2, the alternate F-sharp key, right 3; the right pinky's E-flat and low C`,
  reading: ({ name, options }) => [
    `The drawing is ${options.drawnAs ?? `the ${name}`}, facing you, with the keys labelled. The diagram draws the same keys as the usual charts do: in a column, the neck at the top, the left hand's keys and then the right's, each in its shape and where it is, without the body. Here its keys are named; on the cards they aren't, as a player knows them by where they are (each fingering's words name them).`,
    "<b>Filled is pressed, outlined is up.</b> The numbers are your fingers: 1 the index, 2 the middle, 3 the ring finger.",
    `In the rear view, settle your left thumb on the round rest and rock the tip onto the octave lever${options.lowA ? ". Roll the thumb down to reach low A" : ""}.`,
    `At the top, the front F key, and beside left 1 the octave key, under the left thumb${options.lowA ? " (the baritone's low A key under it)" : ""}; up on the right, the left palm's <b>E♭</b>, <b>D</b> and <b>F</b> keys.`,
    "On the right under left 3, the left pinky's table: <b>G♯</b>, <b>B</b>, <b>C♯</b> and <b>B♭</b>. On the left by the right hand, its side keys <b>E</b>, <b>C</b> and <b>B♭</b>, and under them the high <b>F♯</b> key most saxophones have; and under right 3, the right pinky's <b>E♭</b> and <b>C</b>.",
    "The small key between left 1 and 2 is the <b>bis</b> B♭ key; the dashed one beside right 2 and 3, the alternate F♯ key. Dashed keys are the few that only some fingerings use.",
    "Every saxophone, soprano to baritone, is fingered alike.",
  ],
};
