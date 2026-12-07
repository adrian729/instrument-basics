// The baritone horn, in B♭, read here in treble clef (as in brass bands): the euphonium's narrower relative,
// with three valves, fingered like the trumpet an octave and a tone lower.
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { define, type Group } from "../instrument";
import { ALIKE, NINTH, THREE, TIP, DRAWN, LIKE_TRUMPET } from "./brass";
import { threeValves } from "./three-valves";
import { PLAYING, SLIDE_TUNING, TUNING_SOURCES } from "../tuning";

export const BARITONE_HORN: Group = {
  id: "baritone-horn",
  name: "Baritone horn",
  section: "Brass",
  sources: [...LIKE_TRUMPET("baritone horn", "Baritone_horn"), TUNING_SOURCES.lowBrass, DRAWN("YBH-301 baritone horn", "Yamaha Baritone horn YBH-301.tif")],
  instruments: [
    define({
      id: "baritone-horn", group: "baritone-horn", name: "baritone horn", kind: "Baritone", title: "Three valves, read in treble clef", clef: "treble", transposition: { steps: -8, semitones: -14 }, options: { ...THREE, valvesOnly: true, drawing: "baritone-horn" },
      facts: [
        NINTH("baritone horn"),
        `${ALIKE(", an octave and a tone lower")} Narrower than the euphonium, with a brighter sound.`,
        "<b>Three valves</b> take the standard register down to written F♯3. Everett’s chart gives pedal fingerings from written F♯2 through C3 on the three-valve baritone.",
      ],
      tip: TIP, tuning: SLIDE_TUNING(PLAYING.none),
    }, VALVES_NOTATION, threeValves([], "baritone-horn")),
  ],
};
