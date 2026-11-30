// The baritone horn, in B♭, read here in treble clef (as in brass bands): the euphonium's narrower relative,
// with three valves, fingered like the trumpet an octave and a tone lower.
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { define, type Group } from "../instrument";
import { ALIKE, NINTH, THREE, TIP, DRAWN, LIKE_TRUMPET } from "./brass";
import { LIP, threeValves } from "./three-valves";

export const BARITONE_HORN: Group = {
  id: "baritone-horn",
  name: "Baritone horn",
  section: "Brass",
  sources: [...LIKE_TRUMPET("baritone horn", "Baritone_horn"), DRAWN("YBH-301 baritone horn", "Yamaha Baritone horn YBH-301.tif")],
  instruments: [
    define({
      id: "baritone-horn", group: "baritone-horn", name: "baritone horn", kind: "Baritone", title: "The baritone horn, three valves, in B♭ treble clef, sounding a major ninth lower", clef: "treble", transposition: { steps: -8, semitones: -14 }, options: { ...THREE, valvesOnly: true, drawing: "baritone-horn" },
      facts: [
        NINTH("baritone horn"),
        `${ALIKE(", an octave and a tone lower")} Narrower than the euphonium, with a brighter sound.`,
        "<b>Three valves</b>, on most: down to written F♯3. One with a 4th valve plays the euphonium's chart.",
      ],
      tip: TIP,
    }, VALVES_NOTATION, threeValves(LIP)),
  ],
};
