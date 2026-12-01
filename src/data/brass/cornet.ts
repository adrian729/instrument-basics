// The cornets: the E♭ soprano, the C, the B♭ (the usual one) and the A: their own instrument, not a trumpet (a conical bore, a compact shape, a
// mellower sound, and their own parts in brass and concert bands), but fingered like the trumpet for the same
// written notes. The others are drawn as the B♭.
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { define, type Group } from "../instrument";
import { ALIKE, HARMONICS, THREE, TIP, DRAWN, LIKE_TRUMPET } from "./brass";
import { LIP, threeValves } from "./three-valves";

const CHART = threeValves(LIP);

export const CORNET: Group = {
  id: "cornet",
  name: "Cornets",
  section: "Brass",
  default: "cornet",
  sources: [...LIKE_TRUMPET("cornet", "Cornet", "Soprano_cornet"), DRAWN("YCR-6330II cornet", "Yamaha Cornet YCR-6330II.tif")],
  instruments: [
    define({
      id: "soprano-cornet", group: "cornet", name: "soprano cornet", kind: "E♭ soprano", title: "The E♭ soprano cornet, sounding a minor third higher", clef: "treble", transposition: { steps: 2, semitones: 3 }, options: { ...THREE, bell: "cornet", drawing: "cornet", drawnAs: "a B♭ cornet (the soprano cornet is smaller, its valves and slides laid out the same)" },
      facts: [
        "<b>It sounds a minor third higher.</b> The soprano cornet is in E♭, a fourth above the B♭ cornet: a written C sounds the E♭ above. A brass band has one, its highest part. The chart names written notes, and each card says what you'll hear.",
        "<b>Fingered like the B♭ cornet</b> and the trumpet: the same written note takes the same valves.",
        HARMONICS,
      ],
      tip: TIP,
    }, VALVES_NOTATION, CHART),
    define({
      id: "a-cornet", group: "cornet", name: "A cornet", kind: "A", title: "The A cornet, sounding a minor third lower", clef: "treble", transposition: { steps: -2, semitones: -3 }, options: { ...THREE, bell: "cornet", drawing: "cornet", drawnAs: "a B♭ cornet (the A cornet is a little longer, its valves and slides laid out the same)" },
      facts: [
        "<b>It sounds a minor third lower.</b> The A cornet, less common than the B♭, is in A: a written C sounds the A below. The chart names written notes, and each card says what you'll hear.",
        "<b>Fingered like the B♭ cornet</b> and the trumpet: the same written note takes the same valves.",
        HARMONICS,
      ],
      tip: TIP,
    }, VALVES_NOTATION, CHART),
    define({
      id: "c-cornet", group: "cornet", name: "C cornet", kind: "C", title: "The C cornet, sounding as written", clef: "treble", transposition: { steps: 0, semitones: 0 }, options: { ...THREE, bell: "cornet", drawing: "cornet", drawnAs: "a B♭ cornet (the C cornet is a little shorter, its valves and slides laid out the same)" },
      facts: [
        "<b>It sounds as written.</b> The C cornet, less common than the B♭, is in C: the note on the page is the note you hear. The chart names written notes, and each card says what you'll hear.",
        "<b>Fingered like the B♭ cornet</b> and the trumpet: the same written note takes the same valves.",
        HARMONICS,
      ],
      tip: TIP,
    }, VALVES_NOTATION, CHART),
    define({
      id: "cornet", group: "cornet", name: "cornet", kind: "B♭", title: "The B♭ cornet, sounding a tone lower", clef: "treble", transposition: { steps: -1, semitones: -2 }, options: { ...THREE, bell: "cornet", drawing: "cornet" },
      facts: [
        "<b>It sounds a tone lower.</b> The cornet is in B♭: a written C sounds B♭. The chart names written notes, and each card says what you'll hear.",
        `${ALIKE(", at the same pitch")} Its bore is conical and its shape more compact, for a mellower sound.`,
        HARMONICS,
      ],
      tip: TIP,
    }, VALVES_NOTATION, CHART),
  ],
};
