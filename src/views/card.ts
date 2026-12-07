// A note's card: in full (its staff, its name, what it sounds, its standard fingering drawn and in words, its
// alternatives folded under it), or small, for the overview (its name and its standard fingering's diagram: a
// button, which opens the full one). A note is named both ways, with letters and in solfège: the styles show the
// one chosen (html[data-names]), so nothing here is made again when it's changed.
import type { Instrument, Shown } from "../data/instruments";
import type { Note, Pitch } from "../data/types";
import { h } from "../lib/dom";
import { nameParts, nameText, soundingText, spoken, type Names } from "../lib/notes";
import { staff } from "./staff";

const NAMINGS: Names[] = ["letters", "solfege"];
// Something said both ways: for each naming, what's seen and what a screen reader says (sharps and flats in
// words: "C-sharp 4", not "C music sharp sign 4").
const named = (each: (names: Names) => [seen: (Node | string)[], said: string]) => NAMINGS.map((names) => {
  const [seen, said] = each(names);
  return h("span", { className: `n-${names}` }, h("span", { ariaHidden: "true" }, ...seen), h("span", { className: "visually-hidden" }, said));
});

// A note's name: its spellings (C♯4 / D♭4, the octave small), the second apart (the overview shows the first).
// Solfège has no octaves (they're counted differently from country to country): said with the letters' too.
const noteName = (p: Pitch) => named((names) => [
  nameParts(p, names).map((part, i) => h("span", { className: i ? "other-name" : "" }, i ? " / " : "", part.name, part.octave && h("sub", {}, part.octave))),
  spoken(names === "letters" ? nameText(p, names) : `${nameText(p, names)} (${nameText(p, "letters")})`),
]);
// The same, short, for the overview: both spellings, the octave once (C♯/D♭4); the second left out where
// the card's too narrow for it (the styles').
export const shortName = (p: Pitch) => named((names) => {
  const [first, second] = nameParts(p, names);
  const seen: (Node | string)[] = [first.name];
  if (second) seen.push(h("span", { className: "other-name" }, `/${second.name}`));
  if (first.octave) seen.push(h("sub", {}, first.octave));
  return [seen,
    spoken(names === "letters" ? nameText(p, names) : `${nameText(p, names)} (${nameText(p, "letters")})`)];
});
// What's heard of it, on this instrument: "Sounds B♭3".
export const sounds = (p: Pitch, i: Instrument) => named((names) => { const t = soundingText(p, names, i.transposition); return [[t], spoken(t)]; });

// A fingering in words: "Left thumb B · 1 2 3   Right 1 2 3".
export const inWords = (f: Shown) => h("p", { className: "in-words" }, ...f.words.map(([label, said]) => h("span", {}, h("b", {}, `${label} `), said)));

// A fingering: its diagram, the same in words, and what it's for.
export function fingering(f: Shown, standard = false) {
  return h("figure", { className: standard ? "fingering standard" : "fingering" },
    f.diagram("card"),
    h("figcaption", {}, inWords(f), f.note && h("p", { className: "comment" }, f.note)));
}

// The note's head: on the staff, its name, what it sounds.
export const noteHead = (n: Note<Shown>, i: Instrument, fit: { low: number; high: number }, heading: "h2" | "h3" = "h3") =>
  h("div", { className: "note-head" }, staff(n.pitch, fit), h("div", {}, h(heading, { className: "note-name" }, ...noteName(n.pitch)), h("p", { className: "sounds" }, ...sounds(n.pitch, i))));

export function fullCard(n: Note<Shown>, i: Instrument, fit: { low: number; high: number }, open: boolean, heading: "h2" | "h3" = "h3") {
  const [first, ...rest] = n.fingerings;
  // The alternatives are drawn when they're first opened: folded, most never are.
  const list = h("div", { className: "alternative-list" });
  const details = rest.length > 0 && h("details", { className: "alternatives", open, ontoggle: () => { if (details && details.open && !list.hasChildNodes()) list.append(...rest.map((f) => fingering(f))); } },
    h("summary", {}, rest.length === 1 ? "1 alternative" : `${rest.length} alternatives`), list);
  if (open) list.append(...rest.map((f) => fingering(f)));
  return h("article", { className: "note", dataset: { note: n.id, fingerings: String(n.fingerings.length) } }, noteHead(n, i, fit, heading), h("div", { className: "note-fingerings" }, first ? fingering(first, true) : h("p", { className: "comment" }, n.missingFingering), details));
}

// The overview's alternatives of a note: each a small card, numbered (a letter after a note would be read as its flat).
export const miniAlternatives = (n: Note<Shown>, onOpen: (n: Note<Shown>) => void) => n.fingerings.slice(1).map((f, k) =>
  h("button", { type: "button", className: "note mini alternative", title: f.note || "Open this note's card", dataset: { note: n.id }, attrs: { "aria-haspopup": "dialog" }, onclick: () => onOpen(n) },
    h("span", { className: "note-name alt-name" }, `alt ${k + 1}`),
    f.diagram("mini")));

export function miniCard(n: Note<Shown>, onOpen: (n: Note<Shown>) => void) {
  const more = n.fingerings.length - 1;
  return h("button", { type: "button", className: "note mini", title: "Open this note's card", dataset: { note: n.id }, attrs: { "aria-haspopup": "dialog" }, onclick: () => onOpen(n) },
    h("span", { className: "note-name" }, ...shortName(n.pitch)),
    n.fingerings[0]?.diagram("mini") ?? h("span", { className: "missing-fingering" }, "Fingering missing"),
    more > 0 && h("span", { className: "more" }, h("span", { ariaHidden: "true" }, `+${more}`), h("span", { className: "visually-hidden" }, more === 1 ? ", 1 alternative" : `, ${more} alternatives`)));
}
