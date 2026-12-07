// The mellophone, in F: the marching band's alto voice, played in place of the French horn, its bell forward;
// fingered like the trumpet.
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { AT_WRITTEN_PITCH, define, type Group } from "../instrument";
import { ALIKE, HARMONICS, THREE, TIP, DRAWN, LIKE_TRUMPET } from "./brass";
import { threeValves } from "./three-valves";
import { PLAYING, SLIDE_TUNING, THUMB, TUNING_SOURCES } from "../tuning";

const SLIDES = [THUMB]; // (the YMP-204M's 1st valve thumb hook, Yamaha's marching brass's)

export const MELLOPHONE: Group = {
  id: "mellophone",
  name: "Mellophone",
  section: "Brass",
  sources: [...LIKE_TRUMPET("mellophone", "Mellophone"), TUNING_SOURCES.mellophone, DRAWN("YMP-204MS mellophone", "Yamaha Mellophone YMP-204MS.tiff")],
  instruments: [
    define({
      id: "mellophone", group: "mellophone", name: "mellophone", kind: "Mellophone", clef: "treble", transposition: { steps: -4, semitones: -7 }, options: { ...THREE, bell: "mellophone", slides: SLIDES, drawing: "mellophone" },
      facts: [
        AT_WRITTEN_PITCH,
        `${ALIKE("")} It's played in marching bands in place of the French horn, its bell forward.`,
        HARMONICS,
      ],
      tip: TIP, tuning: SLIDE_TUNING(PLAYING.first),
    }, VALVES_NOTATION, threeValves(SLIDES, "mellophone")),
  ],
};
