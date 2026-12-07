// What the brass groups share: Yamaha's trumpet chart (the fingerings of every three-valve instrument here),
// the valves as most have them, and the facts and the tip about them.
import { saul, everett } from "./extensions";
import type { Source } from "../instrument";

export const YAMAHA = "https://www.yamaha.com/en/musical_instrument_guide/common/images/trumpet/fingering.pdf";
export const WIKIPEDIA = (article: string, text = article.replaceAll("_", " ")) => `<a href="https://en.wikipedia.org/wiki/${article}">${text}</a>`;
// The credits of an instrument fingered like the trumpet: Yamaha's chart, and the Wikipedia articles that say it
// is and give its range.
const sharedCharts: Record<string, {title: string; url: string}> = {
  cornet: saul, flugelhorn: saul, "baritone horn": everett,
  mellophone: {title: "Colin Dorman’s F mellophone guide", url: "https://colindorman.com/teaching-materials/mellophone-guide/"},
  "tenor horn": {title: "Yamaha’s alto (tenor) horn manual", url: "https://ca.yamaha.com/files/download/other_assets/4/335944/altohorn_fr_om_b0.pdf#page=22"},
};
export const LIKE_TRUMPET = (name: string, ...articles: string[]): Source[] => [
  ["Fingerings", `<a href="${YAMAHA}">Yamaha's three-valve chart</a> and <a href="${sharedCharts[name].url}">${sharedCharts[name].title}</a> document the written valve positions.`],
  ["Range", `Its range, and that it's fingered like the trumpet: Wikipedia's ${articles.map((article) => WIKIPEDIA(article)).join(" and ")}.`],
];
// Three valves, lowering 2, 1 and 3 semitones, on a horn whose lowest harmonic is written C3 (in treble clef,
// every one here: the euphonium's and baritone's an octave and a tone below the trumpet's).
export const THREE = { valves: [2, 1, 3], openHorn: "C3" };
export const HARMONICS = "<b>Three valves, every note.</b> Each fingering plays a series of notes, its harmonics, and the lips choose which: so C, G and the C above are all open.";
export const ALIKE = (others: string) => `<b>Fingered like the trumpet</b>${others}: the same written note takes the same valves.`;
export const NINTH = (name: string) => `<b>Two clefs.</b> Brass bands read the ${name} in treble clef, transposing, as this chart does; in bass clef it's read at concert pitch, the note on the page the note you hear.`;
export const TIP = "Most alternatives are for tuning, or for a passage where another valve combination is easier. Try them with a tuner, and keep what works on yours.";

export { DRAWN } from "../drawn";
