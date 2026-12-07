// The cornets: the E♭ soprano, the C, the B♭ (the usual one) and the A: their own instrument, not a trumpet (a conical bore, a compact shape, a
// mellower sound, and their own parts in brass and concert bands), but fingered like the trumpet for the same
// written notes. The others are drawn as the B♭.
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { AT_WRITTEN_PITCH, define, type Group } from "../instrument";
import { ALIKE, HARMONICS, THREE, TIP, DRAWN, LIKE_TRUMPET } from "./brass";
import { threeValves } from "./three-valves";
import { MOUTHPIPE_TUNING, PLAYING, RING, SLIDE_TUNING, THUMB, TUNING_SOURCES } from "../tuning";

// The 1st valve slide's hook and the 3rd's ring, moved as it's played (an E♭ soprano's 1st, a trigger); the E♭
// soprano tuned at its mouthpipe, the others at the main tuning slide.
const SLIDES = [THUMB, RING], SOPRANO = [{ valve: 1 as const, by: "the left thumb, on its trigger" }, RING];
const TUNED = SLIDE_TUNING(PLAYING.both);

export const CORNET: Group = {
  id: "cornet",
  name: "Cornets",
  section: "Brass",
  default: "cornet",
  sources: [...LIKE_TRUMPET("cornet", "Cornet", "Soprano_cornet"), TUNING_SOURCES.cornets, DRAWN("YCR-6330II cornet", "Yamaha Cornet YCR-6330II.tif")],
  instruments: [
    define({
      id: "soprano-cornet", group: "cornet", name: "soprano cornet", kind: "E♭ soprano", clef: "treble", transposition: { steps: 2, semitones: 3 }, options: { ...THREE, bell: "cornet", slides: SOPRANO, drawing: "cornet", drawnAs: "a B♭ cornet (the soprano cornet is smaller, its valves and slides laid out the same)" },
      facts: [
        "<b>A fourth above the B♭ cornet</b>: a brass band has one, for its highest part. The chart names the notes as written, and each card says what you'll hear.",
        "<b>Fingered like the B♭ cornet</b> and the trumpet: the same written note takes the same valves.",
        HARMONICS,
      ],
      tip: TIP, tuning: MOUTHPIPE_TUNING(PLAYING.both),
    }, VALVES_NOTATION, threeValves(SOPRANO, "cornet", 3)),
    define({
      id: "a-cornet", group: "cornet", name: "A cornet", kind: "A", clef: "treble", transposition: { steps: -2, semitones: -3 }, options: { ...THREE, bell: "cornet", slides: SLIDES, drawing: "cornet", drawnAs: "a B♭ cornet (the A cornet is a little longer, its valves and slides laid out the same)" },
      facts: [
        "<b>Less common than the B♭.</b> The chart names the notes as written, and each card says what you'll hear.",
        "<b>Fingered like the B♭ cornet</b> and the trumpet: the same written note takes the same valves.",
        HARMONICS,
      ],
      tip: TIP, tuning: TUNED,
    }, VALVES_NOTATION, threeValves(SLIDES, "cornet", -3)),
    define({
      id: "c-cornet", group: "cornet", name: "C cornet", kind: "C", clef: "treble", transposition: { steps: 0, semitones: 0 }, options: { ...THREE, bell: "cornet", slides: SLIDES, drawing: "cornet", drawnAs: "a B♭ cornet (the C cornet is a little shorter, its valves and slides laid out the same)" },
      facts: [
        "<b>Less common than the B♭.</b> It reads concert pitch: the note on the page is the note you hear.",
        "<b>Fingered like the B♭ cornet</b> and the trumpet: the same written note takes the same valves.",
        HARMONICS,
      ],
      tip: TIP, tuning: TUNED,
    }, VALVES_NOTATION, threeValves(SLIDES, "cornet", 0)),
    define({
      id: "cornet", group: "cornet", name: "cornet", kind: "B♭", title: "The usual one", clef: "treble", transposition: { steps: -1, semitones: -2 }, options: { ...THREE, bell: "cornet", slides: SLIDES, drawing: "cornet" },
      facts: [
        AT_WRITTEN_PITCH,
        `${ALIKE(", at the same pitch")} Its bore is conical and its shape more compact, for a mellower sound.`,
        HARMONICS,
      ],
      tip: TIP, tuning: TUNED,
    }, VALVES_NOTATION, threeValves(SLIDES, "cornet", -2)),
  ],
};
