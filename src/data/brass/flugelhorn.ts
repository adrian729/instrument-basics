// The flugelhorns, in B♭ (the usual one) and E♭: valved bugles, not trumpets (a wide conical bore, a darker
// sound), fingered like the trumpet for the same written notes. The E♭ is drawn as the B♭.
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { define, type Group } from "../instrument";
import { ALIKE, THREE, TIP, DRAWN, LIKE_TRUMPET } from "./brass";
import { LIP, threeValves } from "./three-valves";

export const FLUGELHORN: Group = {
  id: "flugelhorn",
  name: "Flugelhorns",
  section: "Brass",
  sources: [...LIKE_TRUMPET("flugelhorn", "Flugelhorn"), DRAWN("YFH-8310Z flugelhorn", "Yamaha Flugelhorn YFH-8310Z.tif")],
  instruments: [
    define({
      id: "flugelhorn", group: "flugelhorn", name: "flugelhorn", kind: "B♭", title: "The B♭ flugelhorn, sounding a tone lower", clef: "treble", transposition: { steps: -1, semitones: -2 }, options: { ...THREE, bell: "flugelhorn", drawing: "flugelhorn" },
      facts: [
        "<b>It sounds a tone lower.</b> The flugelhorn is in B♭: a written C sounds B♭. The chart names written notes, and each card says what you'll hear.",
        `${ALIKE(" and the cornet, at the same pitch")} Its bore is a bugle's, wide and conical, for a darker sound; its top notes are harder to keep clear and in tune.`,
        "<b>Three valves.</b> Some flugelhorns have a 4th, lowering a fourth, for a few lower notes: the chart is the three-valve one.",
      ],
      tip: TIP,
    }, VALVES_NOTATION, threeValves(LIP)),
    define({
      id: "eb-flugelhorn", group: "flugelhorn", name: "E♭ flugelhorn", kind: "E♭", title: "The E♭ flugelhorn, sounding a minor third higher", clef: "treble", transposition: { steps: 2, semitones: 3 }, options: { ...THREE, bell: "flugelhorn", drawing: "flugelhorn", drawnAs: "a B♭ flugelhorn (the E♭ flugelhorn is smaller, its valves laid out the same)" },
      facts: [
        "<b>It sounds a minor third higher.</b> The E♭ flugelhorn is in E♭: a written C sounds the E♭ above. Rare: Dutch and Belgian fanfare orchestras occasionally add an E♭ solo part, often played on a soprano cornet. The chart names written notes, and each card says what you'll hear.",
        "<b>Fingered like the B♭ flugelhorn</b> and the trumpet: the same written note takes the same valves.",
        "<b>Its bore is a bugle's</b>, wide and conical, for a darker sound.",
      ],
      tip: TIP,
    }, VALVES_NOTATION, threeValves(LIP)),
  ],
};
