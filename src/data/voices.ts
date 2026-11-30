// The registers instruments are named for, from high to low: the singing voices, and the sopranino (the range
// over the soprano), each with the two octaves the voice usually covers (Wikipedia's "Vocal range" and
// "Sopranino voice").
// An instrument's main register is its family's name for it (the saxophones' own; the E♭ clarinet the
// sopranino, the B♭ and A the soprano clarinets; the piccolo trumpet, the sopranino trumpet), or the voice it
// takes among the brass (trumpet, cornet and flugelhorn the soprano; mellophone and tenor horn, the alto horn
// in the US, the alto); two where it's described both ways (baritone horn and euphonium, tenor- and
// baritone-voiced: the first is where the home page puts them). The flutes aren't named by voice (the
// "soprano flute" is a rare one in E♭): the concert flute is here by its range, the soprano's; the piccolo, an
// octave over it, the range over the soprano's.
// And it covers every other register that it sounds three quarters of or more: 19 or more of the 25 notes of the
// voice's two octaves, among the notes charted here. Its tags are its main ones and each it covers, from high
// to low: a register covered whole, every note of it, is told from one covered in part (a whole dot, half a
// one). A main one is its name, whatever its range (the B♭ trumpet is the soprano brass, a tone short of the
// soprano's top C).
import { midi } from "../lib/notes";
import type { InstrumentId } from "./instrument";
import { parsePitch, type Pitch } from "./types";

export type Voice = "sopranino" | "soprano" | "alto" | "tenor" | "baritone" | "bass";

const RANGES: [id: Voice, name: string, low: string, high: string][] = [
  ["sopranino", "Sopranino", "E4", "E6"],
  ["soprano", "Soprano", "C4", "C6"],
  ["alto", "Alto", "F3", "F5"],
  ["tenor", "Tenor", "C3", "C5"],
  ["baritone", "Baritone", "A2", "A4"],
  ["bass", "Bass", "E2", "E4"],
];
export const VOICES: { id: Voice; name: string; low: Pitch; high: Pitch }[] = RANGES.map(([id, name, low, high]) => ({ id, name, low: parsePitch(low), high: parsePitch(high) }));
export const voice = (id: Voice) => VOICES.find((v) => v.id === id)!;

export const VOICE_OF: Record<InstrumentId, Voice[]> = {
  "piccolo": ["sopranino"], "flute": ["soprano"],
  "eb-clarinet": ["sopranino"], "bb-clarinet": ["soprano"], "a-clarinet": ["soprano"], "bass-clarinet": ["bass"],
  "eb-clarinet-german": ["sopranino"], "bb-clarinet-german": ["soprano"], "a-clarinet-german": ["soprano"],
  "soprano-sax": ["soprano"], "alto-sax": ["alto"], "tenor-sax": ["tenor"], "baritone-sax": ["baritone"],
  "piccolo-trumpet": ["sopranino"], "c-trumpet": ["soprano"], "bb-trumpet": ["soprano"], "cornet": ["soprano"], "flugelhorn": ["soprano"],
  "mellophone": ["alto"], "tenor-horn": ["alto"],
  "baritone-horn": ["tenor", "baritone"], "euphonium": ["tenor", "baritone"],
};
// An instrument's tags, from the notes it sounds (its lowest and highest, as numbers): its main registers, and
// each other it sounds three quarters of the notes of, or more.
export const tagged = (mains: Voice[], low: number, high: number): Voice[] => VOICES.filter((v) => {
  const whole = midi(v.high) - midi(v.low) + 1, sounded = Math.min(high, midi(v.high)) - Math.max(low, midi(v.low)) + 1;
  return mains.includes(v.id) || sounded >= (whole * 3) / 4;
}).map((v) => v.id);
// And those it sounds every note of.
export const whole = (low: number, high: number): Voice[] => VOICES.filter((v) => low <= midi(v.low) && midi(v.high) <= high).map((v) => v.id);
