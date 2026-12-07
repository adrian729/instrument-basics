import { parseValves, type ValveFingering } from "../../notations/valves/notation";
import { highTechnique, illinois, piccoloPedal } from "./extensions";
import { threeValves } from "./three-valves";
import { rows, type Note, type Register } from "../types";

const FOURTH = "The 4th valve, which lowers a fourth.";
const SHARP = "Sharp: pull the slides out.";
const OLD = "As on the trumpet, without the 4th valve: sharp, but handy in a passage played without it.";

const OWN = rows(parseValves, [
  ["C#3", ["1234", `All four valves. Webster specifies a slide extension for this note. ${SHARP}`]],
  ["D3", ["134", SHARP]],
  ["D#3", ["234", SHARP]],
  ["E3", ["124", SHARP], ["34", "Webster’s alternate fourth-valve combination."]],
  ["F3", ["14", `${FOURTH} ${SHARP}`]],
  ["F#3", ["24", FOURTH], ["123", OLD]],
  ["G3", ["4", FOURTH], ["13", OLD]],
  ["C#4", ["24", FOURTH], ["123", OLD]],
  ["D4", ["4", FOURTH], ["13", OLD]],
]);
const CHROMATIC = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const semitone = (id: string) => { const m = /^([A-G]#?)(\d)$/.exec(id)!; return Number(m[2]) * 12 + CHROMATIC.indexOf(m[1]); };
// The notes from low to high: the piccolo's own where it has them, else the trumpet's.
const TRUMPET_NOTES = threeValves([], "trumpet", 10).filter(r => !r.technique).flatMap((r) => r.notes);
const notes = (low: string, high: string): Note<ValveFingering>[] => {
  const out: Note<ValveFingering>[] = [];
  for (let s = semitone(low); s <= semitone(high); s++) out.push([...OWN, ...TRUMPET_NOTES].find((n) => semitone(n.id) === s)!);
  return out;
};

export function piccoloTrumpetChart(shift: number): Register<ValveFingering>[] {
  return [
    {
      id: "low", name: "Low register", nav: "Low",
      about: "Down to written C♯3, every valve down: below F♯3 only with the 4th valve. The piccolo's hardest notes to keep full and in tune.",
      notes: notes("C#3", "C4"),
    },
    {
      id: "middle", name: "Middle register", nav: "Middle",
      about: "The staff: the trumpet's fingerings, with the 4th valve for low C♯ and D.",
      notes: notes("C#4", "C5"),
    },
    {
      id: "high", name: "High register", nav: "High",
      about: "Written G5 sounds F6 on the B♭ piccolo trumpet.",
      notes: notes("C#5", "A5"),
    },
    ...(shift === 10 ? [piccoloPedal()] : []),
    ...([5, 7, 9, 10].includes(shift) ? [{
      id: "clarino", name: "Upper clarino register", nav: "Clarino",
      about: "The high clarino register is used in Baroque solo repertoire. The published piccolo valve chart reaches written C6.",
      technique: highTechnique,
      reference: shift === 5 || shift === 7 ? {title: "Bach Stradivarius · F and G soprano trumpets in the Brandenburg repertoire", url: "https://www.klassodern.ch/download/Prospekte-Instrumente/Bach%20Stradivarius%20The%20Sound%20Choisepof%20Professinnals-Trompeten.pdf#page=7"} : illinois,
      fingeringReference: shift === 5 || shift === 7 ? illinois : undefined,
      notes: notes("A#5", "C6"),
    }] : []),
  ];
}
