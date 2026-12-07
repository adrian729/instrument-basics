// The tenor horn, in E♭ (the alto horn, in the US): the brass band's, held upright; fingered like the trumpet.
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { AT_WRITTEN_PITCH, define, type Group } from "../instrument";
import { ALIKE, HARMONICS, THREE, TIP, DRAWN, LIKE_TRUMPET } from "./brass";
import { threeValves } from "./three-valves";
import { PLAYING, SLIDE_TUNING, TUNING_SOURCES } from "../tuning";

export const TENOR_HORN: Group = {
  id: "tenor-horn",
  name: "Tenor horn",
  section: "Brass",
  sources: [...LIKE_TRUMPET("tenor horn", "Tenor_horn", "Mellophone"), TUNING_SOURCES.lowBrass, DRAWN("YAH-203 alto horn", "Yamaha Alto horn YAH-203.tif")],
  instruments: [
    define({
      id: "tenor-horn", group: "tenor-horn", name: "tenor horn", kind: "Tenor horn", title: "The alto horn, in the US", clef: "treble", transposition: { steps: -5, semitones: -9 }, options: { ...THREE, valvesOnly: true, drawing: "tenor-horn" },
      facts: [
        AT_WRITTEN_PITCH,
        `${ALIKE("")} It's held upright, its bell up, and plays the inner parts of a brass band.`,
        HARMONICS,
      ],
      tip: TIP, tuning: SLIDE_TUNING(PLAYING.none),
    }, VALVES_NOTATION, threeValves([], "tenor-horn")),
  ],
};
