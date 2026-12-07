import { parseValves, type ValveFingering } from "../../notations/valves/notation";
import { everett, upperLowBrass, euphoniumPedals } from "./extensions";
import { rows, type Register, type Row } from "../types";

export const EVERETT = everett.url;

const LOW = "Use the noncompensating fourth-valve combination and adjust the pitch with the lips.";
const FOURTH = "The 4th valve, in place of 1 and 3: better in tune.";
const FOURTH2 = "The 4th valve with the 2nd, in place of 1, 2 and 3: better in tune.";
const SHARP = "Without the 4th valve: sharp.";
const THIRD = "The 3rd valve alone is as long as 1 and 2 together: a choice for tuning.";
const OTHER = "The same note on another harmonic: for tuning, or an easier passage.";

// Everett prints these two octaves separately, with the same positions for
// each system. Written C♯3 is a regular second partial only with compensation.
function lowPositions(octave: 2 | 3, compensating: boolean): Row[] {
  if (compensating) return [
    ["C#" + octave, "1234"], ["D" + octave, "134"], ["D#" + octave, "234"], ["E" + octave, "124"], ["F" + octave, "14"],
  ];
  const fingering = (valves: string): string | [string, string] => octave === 3 ? [valves, LOW] : valves;
  return [
    ["D" + octave, fingering("1234")], ["D#" + octave, fingering("134")], ["E" + octave, fingering("234")], ["F" + octave, fingering("124"), fingering("14")],
  ];
}

const falseTone: Register<ValveFingering> = {
  id: "false-tone", name: "Low false tone", nav: "False tone",
  about: "On a four-valve noncompensating euphonium, all four valves give written D3.",
  technique: "Keep all four valves down and lip D3 down another semitone to center C♯3.",
  reference: everett, notes: rows(parseValves, [["C#3", "1234"]]),
};

function lowRegister(compensating: boolean): Register<ValveFingering> {
  return {
    id: "low", name: "Low register", nav: "Low",
    about: compensating
      ? "Below written F♯3, the fourth valve routes air back through the valve block. Each depressed upper valve adds its compensating loop."
      : "Below written F♯3, combine the fourth valve with the upper valves and adjust the pitch with the lips.",
    notes: rows(parseValves, [
      ...lowPositions(3, compensating),
      ["F#3", ["24", FOURTH2], ["123", SHARP]],
      ["G3", ["4", FOURTH], ["13", SHARP]],
      ["G#3", "23"],
      ["A3", "12", ["3", THIRD]],
      ["A#3", "1"],
      ["B3", "2"],
      ["C4", "0", ["14", OTHER]],
    ]),
  };
}

const sharedRegisters: Register<ValveFingering>[] = [
  {
    id: "middle", name: "Middle register", nav: "Middle",
    about: "The staff: the 3rd and 4th harmonics, the 4th valve again for 1–3 and 1–2–3.",
    notes: rows(parseValves, [
      ["C#4", ["24", FOURTH2], ["123", SHARP]],
      ["D4", ["4", FOURTH], ["13", SHARP]],
      ["D#4", "23"],
      ["E4", "12", ["3", THIRD]],
      ["F4", "1"],
      ["F#4", "2", ["24", OTHER], ["123", OTHER]],
      ["G4", "0", ["4", OTHER], ["13", OTHER]],
      ["G#4", "23"],
      ["A4", "12", ["3", THIRD]],
      ["A#4", "1"],
      ["B4", "2"],
      ["C5", "0", ["23", OTHER]],
    ]),
  },
  {
    id: "high", name: "High register", nav: "High",
    about: "Above the staff, the harmonics draw closer together and many notes have alternate fingerings.",
    notes: rows(parseValves, [
      ["C#5", "12", ["24", OTHER], ["123", OTHER]],
      ["D5", "1", ["4", OTHER], ["13", OTHER]],
      ["D#5", "2", ["23", OTHER]],
      ["E5", "0", ["12", OTHER]],
      ["F5", "1"],
      ["F#5", "2"],
      ["G5", "0"],
      ["G#5", "23"],
      ["A5", "12"],
      ["A#5", "1"],
      ["B5", "2"],
      ["C6", "0", ["1", OTHER]],
    ]),
  },
  upperLowBrass(true),
];

export function euphoniumChart(compensating: boolean): Register<ValveFingering>[] {
  return [
    euphoniumPedals(lowPositions(2, compensating)),
    ...(compensating ? [] : [falseTone]),
    lowRegister(compensating),
    ...sharedRegisters,
  ];
}
