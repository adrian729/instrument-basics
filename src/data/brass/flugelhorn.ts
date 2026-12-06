// The flugelhorns, in B♭ (the usual one) and E♭: valved bugles, not trumpets (a wide conical bore, a darker
// sound), fingered like the trumpet for the same written notes. The E♭ is drawn as the B♭.
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { AT_WRITTEN_PITCH, define, type Group } from "../instrument";
import { ALIKE, THREE, TIP, DRAWN, LIKE_TRUMPET } from "./brass";
import { threeValves } from "./three-valves";
import { MOUTHPIPE_TUNING, PLAYING, TRIGGER, TUNING_SOURCES } from "../tuning";

// Both tuned at the mouthpipe; the B♭'s 3rd valve slide moved as it's played, on its trigger (the YFH-8310Z's: the
// E♭'s, unknown).
const SLIDES = [TRIGGER];

export const FLUGELHORN: Group = {
  id: "flugelhorn",
  name: "Flugelhorns",
  section: "Brass",
  sources: [...LIKE_TRUMPET("flugelhorn", "Flugelhorn"), TUNING_SOURCES.flugelhorns, DRAWN("YFH-8310Z flugelhorn", "Yamaha Flugelhorn YFH-8310Z.tif")],
  instruments: [
    define({
      id: "flugelhorn", group: "flugelhorn", name: "flugelhorn", kind: "B♭", clef: "treble", transposition: { steps: -1, semitones: -2 }, options: { ...THREE, bell: "flugelhorn", slides: SLIDES, drawing: "flugelhorn" },
      facts: [
        AT_WRITTEN_PITCH,
        `${ALIKE(" and the cornet, at the same pitch")} Its bore is a bugle's, wide and conical, for a darker sound; its top notes are harder to keep clear and in tune.`,
        "<b>Three valves.</b> Some flugelhorns have a 4th, lowering a fourth, for a few lower notes: the chart is the three-valve one.",
      ],
      tip: TIP, tuning: MOUTHPIPE_TUNING(PLAYING.third),
    }, VALVES_NOTATION, threeValves(SLIDES)),
    define({
      id: "eb-flugelhorn", group: "flugelhorn", name: "E♭ flugelhorn", kind: "E♭", clef: "treble", transposition: { steps: 2, semitones: 3 }, options: { ...THREE, bell: "flugelhorn", drawing: "flugelhorn", drawnAs: "a B♭ flugelhorn (the E♭ flugelhorn is smaller, its valves laid out the same)" },
      facts: [
        "<b>Rare.</b> Dutch and Belgian fanfare orchestras occasionally add an E♭ solo part, often played on a soprano cornet. The chart names written notes, and each card says what you'll hear.",
        "<b>Fingered like the B♭ flugelhorn</b> and the trumpet: the same written note takes the same valves.",
        "<b>Its bore is a bugle's</b>, wide and conical, for a darker sound.",
      ],
      tip: TIP, tuning: MOUTHPIPE_TUNING(PLAYING.none),
    }, VALVES_NOTATION, threeValves()),
  ],
};
