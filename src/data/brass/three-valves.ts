// Every note of a three-valve brass instrument read in treble clef, written F♯3 to C6: the trumpet's standard
// range, and the cornet's, flugelhorn's, mellophone's, tenor horn's and baritone horn's (Wikipedia's articles
// on each), all fingered alike: the same written note, the same valves. Each note's first fingering is the
// standard one; the rest are alternatives, for tuning or an easier passage. From Yamaha's trumpet fingering
// chart (yamaha.com/en/musical_instrument_guide/common/images/trumpet/fingering.pdf), standard and
// alternatives alike; the tuning advice from Wikipedia's "Trumpet" (Fingering). Made for an instrument with
// what to do about the sharp fingerings on it: the slides it moves as it's played (its options' slides), or
// its lips. Which notes want which slide: Brass Techniques and Pedagogy, UTC's trumpet studio, the Trumpet
// Pedagogy Project and Jim Buckner (data/tuning.ts): the 3rd for low D and C♯; the 1st for the A's, low E and
// top-line F; low G and F♯ often not sharp at all. (The notation: notations/valves.)
import { parseValves, type ValveFingering } from "../../notations/valves/notation";
import { threeValveExtensions } from "./extensions";
import { brassTransposition } from "./models";
import type { Slide } from "../instrument";
import { rows, type Note, type Register } from "../types";

const THIRD = "The 3rd valve alone is as long as 1 and 2 together: a choice for tuning.";
const OTHER = "The same note on another harmonic: for tuning, or an easier passage.";
const LOWEST = "1–3 and 1–2–3 are sharp, but this low the note often isn't: check it with a tuner before moving anything.";
// Extra written positions printed for B-flat trumpet in Notes of the Trumpet, pp. 2–3.
const bbAlternates: Record<string, string[]> = {
  "A#4": ["123"], B4: ["13"], "C#5": ["3"], "F#5": ["123"], "G#5": ["1"],
  "A#5": ["123", "0"], B5: ["13", "12"], C6: ["1"],
};

// The slide each note's standard fingering wants pushed out: shown on an instrument that moves it.
const SLID: Record<string, number> = { "C#4": 3, D4: 3, A3: 1, E4: 1, A4: 1, F5: 1, A5: 1 };
const slid = (notes: Note<ValveFingering>[]) => notes.map((n) => (SLID[n.id] ? { ...n, fingerings: [{ ...n.fingerings[0], slides: [SLID[n.id]] }, ...n.fingerings.slice(1)] } : n));

// For an instrument with these slides to move as it's played (none: its lips do it).
export const threeValves = (slides: Slide[] = [], model: Parameters<typeof threeValveExtensions>[0] = "trumpet", shift = brassTransposition[model]): Register<ValveFingering>[] => {
  const has = (v: number) => slides.some((s) => s.valve === v);
  const LIP = "Sharp: lip it down, or move a valve slide, if yours has a ring or trigger for it.";
  const third = (more = "") => (has(3) ? `Sharp: push the 3rd valve slide out${more}.` : LIP);
  const first = (much = false) => (has(1) ? (much ? "Sharp: push the 1st valve slide out." : "A little sharp: push the 1st valve slide out a little.") : "");
  const said = (source: string, note: string): string | [string, string] => (note ? [source, note] : source);
  const registers = [
  {
    id: "low", name: "Low register", nav: "Low",
    about: "Below the staff and up its first notes: the 2nd and 3rd harmonics, with every valve combination. The lowest notes use 1–3 and 1–2–3; low D and C♯ are sharp.",
    notes: slid(rows(parseValves, [
      ["F#3", ["123", `The lowest standard note. ${LOWEST}`]],
      ["G3", ["13", LOWEST]],
      ["G#3", "23"],
      ["A3", said("12", first()), ["3", THIRD]],
      ["A#3", "1"],
      ["B3", "2"],
      ["C4", "0"],
      ["C#4", ["123", third(", further than for low D")]],
      ["D4", ["13", third()]],
      ["D#4", "23"],
      ["E4", said("12", first()), ["3", THIRD]],
      ["F4", "1"],
      ["F#4", "2"],
    ])),
  },
  {
    id: "middle", name: "Middle register", nav: "Middle",
    about: "The staff's middle: from open G (the 3rd harmonic) up through the 4th, 5th and 6th, closer together, so that several notes share a fingering and some have two or more.",
    notes: slid(rows(parseValves, [
      ["G4", "0", ["13", OTHER]],
      ["G#4", "23"],
      ["A4", said("12", first()), ["3", THIRD]],
      ["A#4", "1"],
      ["B4", "2"],
      ["C5", "0", ["23", OTHER]],
      ["C#5", "12"],
      ["D5", "1", ["13", OTHER]],
      ["D#5", "2", ["23", OTHER]],
      ["E5", ["0", "Flat, the open E: lip it up."], ["12", OTHER], ["3", OTHER]],
      ["F5", said("1", first())],
      ["F#5", "2"],
    ])),
  },
  {
    id: "high", name: "High register", nav: "High",
    about: "Up to high C, the top of the standard range: firm lips and fast air.",
    notes: slid(rows(parseValves, [
      ["G5", "0", ["13", OTHER]],
      ["G#5", "23"],
      ["A5", said("12", first(true)), ["3", THIRD]],
      ["A#5", "1"],
      ["B5", "2"],
      ["C6", ["0", "High C."]],
    ])),
  },
  ...threeValveExtensions(model, shift),
  ];
  if (model === "trumpet" && shift === -2) for (const register of registers) for (const note of register.notes) {
    for (const position of bbAlternates[note.id] ?? []) {
      const advice = position === "0" ? "Open seventh harmonic. It runs about 31 cents flat, so raise the pitch to tune it." : OTHER;
      note.fingerings.push(parseValves(position, advice));
    }
  }
  return registers;
};
