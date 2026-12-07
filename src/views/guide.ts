// The Instrument view: what the instrument is and what to know about it; then the instrument itself, drawn from
// a photo with its keys named, beside the simplified diagram the cards use, so that one can be read against
// the other (a key pointed at lights up in both; a note picked is fingered on both); how to read the diagrams;
// and its registers on a line, each where it sits in the range and a link into the chart.
import { concertFluteModel, piccoloModel } from "../data/woodwinds/flutes";
import { brassModel } from "../data/brass/models";
import type { Instrument, Shown } from "../data/instruments";
import type { Note, Pitch } from "../data/types";
import { h } from "../lib/dom";
import { intervalWords, keyOf, midi, nameText, rangeText, soundingRange } from "../lib/notes";
import { press, pressed } from "../notations/art";
import { viewHref } from "../state";
import { inWords, noteHead, shortName } from "./card";
import { stepsFor } from "./staff";
import { registerTags } from "./tags";

// The instrument in a few lines: its pitch, its written and sounding ranges, what's charted.
function glance(i: Instrument) {
  const notes = i.registers.flatMap((r) => r.notes), t = i.transposition;
  const ranges = (extended: boolean, sounding = false) => i.bands.filter(b => b.extended === extended).map(b => sounding ? soundingRange(b.low, b.high, t) : rangeText(b.low, b.high)).join(", ");
  const rows: [string, string][] = [
    ["Pitch", `In ${keyOf(t)}: it sounds ${t.semitones ? `${intervalWords(t)} than written` : "as written"}`],
    [i.rangeNote ? "Charted standard written range" : "Standard written range", ranges(false)],
    ...(t.semitones ? [[i.rangeNote ? "Charted standard sounding range" : "Standard sounding range", ranges(false, true)] as [string, string]] : []),
    ...(ranges(true) ? [["Extended · written", ranges(true)] as [string, string]] : []),
    ...(ranges(true) && t.semitones ? [["Extended · sounding", ranges(true, true)] as [string, string]] : []),
    ["Charted", `${notes.length} notes, ${notes.reduce((sum, n) => sum + n.fingerings.length, 0)} fingerings`],
  ];
  const table = h("dl", { className: "glance" }, ...rows.map(([name, value]) => h("div", {}, h("dt", {}, name), h("dd", {}, value))));
  return i.rangeNote ? h("div", {}, table, h("p", {className:"about"}, i.rangeNote)) : table;
}

// Its registers on a line: the written range from the lowest note to the highest, a semitone a step, each
// octave's C marked. The whole range first, in its registers; then each register on a row of its own, where it
// sits on that line: its name (a link into the chart, at that register), its notes, its stretch of the line.
function ladder(i: Instrument) {
  const notes = i.registers.flatMap((r) => r.notes), low = midi(notes[0].pitch), span = midi(notes.at(-1)!.pitch) - low + 1;
  const stretch = (r: Instrument["registers"][number], n: number) => h("span", {
    className: r.technique ? "rung-bar extended" : "rung-bar",
    style: `--from: ${midi(r.notes[0].pitch) - low}; --to: ${midi(r.notes.at(-1)!.pitch) - low + 1}; --tone: var(--accent-${[80, 65, 50, 35, 20][i.registers.length > 1 ? Math.round(n / (i.registers.length - 1) * 4) : 4]})`,
  });
  const row = (name: HTMLElement, from: Note<Shown>, to: Note<Shown>, ...bars: HTMLElement[]) => h("li", { className: "rung" },
    name, h("span", { className: "range" }, rangeText(from.pitch, to.pitch)), h("span", { className: "rung-lane" }, ...bars));
  return h("div", { className: "ladder", style: `--span: ${span}` },
    h("div", { className: "ladder-axis", ariaHidden: "true" }, ...notes.filter((n) => n.pitch.letter === "C" && !n.pitch.sharp)
      .map((n) => h("span", { className: "ladder-octave", style: `--at: ${midi(n.pitch) - low}` }, nameText(n.pitch, "letters")))),
    h("ol", { className: "rungs" },
      row(h("span", { className: "rung-name whole" }, "Whole range"), notes[0], notes.at(-1)!, ...i.registers.map(stretch)),
      ...i.registers.map((r, n) => row(
        h("a", { className: "rung-name", href: viewHref("fingerings", r.id), title: r.about, dataset: { register: r.id } }, r.name),
        r.notes[0], r.notes.at(-1)!, stretch(r, n)))));
}

// The note a group tunes to, concert A or B♭, as this instrument reads it: written so many semitones from what
// it sounds, in the octave nearest the staff's middle (written C5).
const CHROMATIC: [Pitch["letter"], boolean][] = [["C", false], ["C", true], ["D", false], ["D", true], ["E", false], ["F", false], ["F", true], ["G", false], ["G", true], ["A", false], ["A", true], ["B", false]];
const pitchOf = (m: number): Pitch => { const [letter, sharp] = CHROMATIC[((m % 12) + 12) % 12]; return { letter, sharp, octave: Math.floor(m / 12) - 1 }; };
const writtenFor = (concert: number, i: Instrument) => { const w = concert - i.transposition.semitones; return pitchOf(w + 12 * Math.round((72 - w) / 12)); };

// How to tune it: which way the part moves (sharp: out, lower; flat: in, higher: a tile each, an arrow the way
// it goes), the steps in order (the note to tune to written as this instrument reads it); and, where its slides
// move as it's played, which notes want which, each a button opening its card.
function tuning(i: Instrument, onOpen: (n: Note<Shown>) => void) {
  const t = i.tuning;
  const way = (out: boolean, word: string, what: string) => h("div", { className: `tune-way ${out ? "out" : "in"}` },
    h("span", { className: "tune-arrow", ariaHidden: "true" }, out ? "↓" : "↑"), h("p", {}, h("b", {}, word), h("span", { html: what })));
  const written = [69, 70].flatMap((m, n) => [n ? " or " : "", ...shortName(writtenFor(m, i))]);
  const concert = [h("span", { className: "n-letters" }, "A or B♭"), h("span", { className: "n-solfege" }, "La or Si♭")];
  const note = i.transposition.semitones
    ? h("span", { className: "tune-note" }, "concert ", ...concert, ", on yours written ", ...written)
    : h("span", { className: "tune-note" }, ...written);
  const step = (html: string) => {
    const li = h("li", { html: html.replace("{note}", '<span data-note=""></span>') });
    li.querySelector("[data-note]")?.replaceWith(note);
    return li;
  };
  const notes = i.registers.flatMap((r) => r.notes);
  const slides = (i.options.slides ?? []).map((s) => ({ s, notes: notes.filter((n) => n.fingerings[0]?.slides.includes(s.valve)) })).filter((x) => x.notes.length);
  return h("section", { className: "tune", id: "tuning", attrs: { "aria-labelledby": "tuning-title" } },
    h("h2", { id: "tuning-title" }, `How to tune it: ${t.part}`),
    h("div", { className: "tune-ways" },
      way(true, "Sharp, too high?", `${t.sharp}: longer, it sounds lower.`),
      way(false, "Flat, too low?", `${t.flat}: shorter, it sounds higher.`)),
    h("ol", { className: "tune-steps" }, ...t.steps.map(step)),
    (slides.length > 0 || !!t.playing) && h("div", { className: "tune-playing" },
      h("h3", {}, "As you play"),
      !!t.playing && h("p", { html: t.playing }),
      slides.length > 0 && h("ul", { className: "tune-slides" }, ...slides.map(({ s, notes }) => h("li", {},
        h("p", {}, h("b", {}, `The ${["", "1st", "", "3rd"][s.valve]} valve slide`), `, with ${s.by}: push it out for`),
        h("div", { className: "tune-chips" }, ...notes.map((n) => h("button", { type: "button", className: "chip", title: "Open this note's card", onclick: () => onOpen(n) }, ...shortName(n.pitch)))))))));
}

export type Guide = { root: HTMLElement; renamed(): void };

export function guide(i: Instrument, onOpen: (n: Note<Shown>) => void): Guide {
  const notes = i.registers.flatMap((r) => r.notes.map((n) => ({ n, fit: stepsFor(r.notes.map((x) => x.pitch)) })));

  // The instrument and its diagram, side by side; and the note fingered on them, if one is picked.
  const drawing = i.id === "euphonium-compensating"
    ? h("figure", { className: "real caption-beside" }, i.drawing(), h("figcaption", {},
      h("span", { role: "img", ariaLabel: "Warning" }, "⚠️"), " Noncompensating euphonium shown."))
    : h("figure", { className: "real" }, h("figcaption", { className: "caption" }, "The instrument"), i.drawing());
  const diagram = h("figure", { className: "simple" });
  const shown = h("div", { className: "shown", ariaLive: "polite" }); // (the note picked, said)
  // The note picker: the register chosen, and a button for each of its notes (pressed again, it lets go).
  const starts = i.registers.map((_, n) => i.registers.slice(0, n).reduce((sum, r) => sum + r.notes.length, 0));
  let picked = -1, register = i.registers.findIndex(r => !r.technique);
  const switchBar = h("div", { className: "switch", role: "group", ariaLabel: "Register" });
  let extendedRun: HTMLDivElement | undefined;
  const registerButtons = i.registers.map((r, n) => {
    const button = h("button", {
      type: "button", ariaLabel: r.technique ? r.nav + " · extended range" : r.nav,
      onclick: () => { register = n; fill(); },
    }, r.nav);
    if (r.technique) {
      extendedRun ??= switchBar.appendChild(h("div", { className: "extended-run" }));
      extendedRun.append(button);
    } else {
      extendedRun = undefined;
      switchBar.append(button);
    }
    return button;
  });
  const registerSwitch = h("div", { className: "register-picker", hidden: i.registers.length < 2 },
    switchBar,
    i.registers.some(r => r.technique) && h("span", { className: "register-key" },
      h("span", { className: "register-key-swatch", ariaHidden: "true" }), "Extended range"));
  const noteRow = h("div", { className: "finger-notes", role: "group", ariaLabel: "Note" });
  const mapping = h("div", { className: `mapping${drawing.querySelector(".wide") ? " wide" : ""}` }, drawing, h("div", { className: "mapping-panel" }, diagram, shown));

  // A key pointed at (or tapped: it stays, until another tap) lit on the drawing and the diagram, the rest dimmed.
  let stuck = "";
  const light = (key: string) => {
    mapping.classList.toggle("linking", !!key);
    for (const e of mapping.querySelectorAll<SVGElement>("[data-key], [data-for]")) e.classList.toggle("lit", !!key && (e.dataset.key ?? e.dataset.for) === key);
  };
  const keyAt = (e: Event) => {
    const target = (e.target as Element).closest<SVGElement>("[data-key], .pin[data-for]");
    return target?.dataset.key ?? target?.dataset.for ?? "";
  };
  mapping.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") light(keyAt(e) || stuck); });
  mapping.addEventListener("pointerleave", () => light(stuck));
  mapping.addEventListener("click", (e) => { const key = keyAt(e); stuck = key === stuck ? "" : key; light(stuck); });

  // The register's notes, in the naming chosen.
  function fill() {
    registerButtons.forEach((button, n) => button.setAttribute("aria-pressed", String(n === register)));
    noteRow.replaceChildren(...i.registers[register].notes.map((n, at) => {
      const index = starts[register] + at;
      return h("button", { type: "button", className: "finger-note", dataset: { index: String(index) }, attrs: { "aria-pressed": String(index === picked) }, onclick: () => show(index === picked ? -1 : index) }, ...shortName(n.pitch));
    }));
  }
  // A note's standard fingering on both (-1: none, every key up and named).
  function show(index: number) {
    picked = index;
    for (const b of noteRow.querySelectorAll<HTMLElement>(".finger-note")) b.setAttribute("aria-pressed", String(Number(b.dataset.index) === index));
    const note = notes[index], f = note ? note.n.fingerings[0] : i.blank, svg = f?.diagram("key");
    diagram.replaceChildren();
    if (svg) diagram.append(h("figcaption", { className: "caption" }, "Its diagram, as on every card"), svg);
    press(drawing, svg ? pressed(svg) : new Map());
    const more = note ? Math.max(0, note.n.fingerings.length - 1) : 0;
    const said = note ? h("div", {},
      noteHead(note.n, i, note.fit),
      f ? inWords(f) : h("p", { className: "comment" }, note.n.missingFingering),
      f?.note && h("p", { className: "comment" }, f.note),
      h("button", { type: "button", className: "link", onclick: () => onOpen(note.n) }, more ? `Its card, with ${more === 1 ? "1 alternative" : `${more} alternatives`}` : "Its card"))
      : h("div", {}, h("p", { className: "comment" }, "Point at a key, or tap it, to find it on both. Press a note to see its standard fingering on the instrument; press it again to let go."));
    shown.replaceChildren(...said.childNodes);
    light(stuck); // (the key tapped, lit on the new diagram too)
  }
  fill();
  show(-1);

  // (a model is shared as a drawing is: the alto flute has the concert flute's, the D♭ piccolo the C piccolo's, as the brass share theirs)
  const model = i.options.drawing === "flute" ? concertFluteModel : i.options.drawing === "piccolo" ? piccoloModel : brassModel(i.options.drawing, i.transposition.semitones, i.options.slides, i.system);
  const modelUrl = model && (i.id === "alto-flute" || i.id === "db-piccolo" ? model.url + "?instrument=" + i.id : model.url);
  const root = h("div", { className: "view guide" },
    h("header", { className: "view-head" },
      h("div", { className: "view-title" },
        h("h1", {}, `The ${i.name}`),
        registerTags(i, false)),
      h("p", { className: "lede" }, `${i.title}.`)),
    h("section", { className: "legend", id: "legend", attrs: { "aria-labelledby": "legend-title" } },
      h("h2", { id: "legend-title" }, "The instrument, its keys, and how the diagrams show them"),
      h("div", { className: "stepper", role: "group", ariaLabel: "A note's fingering, on the instrument and its diagram" },
        h("span", { className: "field-name" }, "Finger a note"), registerSwitch, noteRow),
      mapping,
      h("div", { className: "reading" },
        h("h3", {}, "Reading the diagrams"),
        h("ul", {}, ...i.reading.map((line) => h("li", { html: line }))))),
    h("section", { className: "know", id: "about", attrs: { "aria-labelledby": "about-title" } },
      h("h2", { id: "about-title" }, "What to know"),
      glance(i),
      h("ul", { className: "facts" }, ...i.facts.map((fact) => h("li", { html: fact })))),
    tuning(i, onOpen),
    h("section", { className: "registers", id: "registers", attrs: { "aria-labelledby": "registers-title" } },
      h("h2", { id: "registers-title" }, "Its registers"),
      h("p", { className: "about" }, "Its written range on a line, from the lowest note to the highest, and where each register sits on it. A register opens its fingerings."),
      ladder(i)),
    model && h("section", { id: "model", attrs: { "aria-labelledby": "model-title" } },
      h("h2", { id: "model-title" }, `The ${model.name} in 3D`),
      h("p", { className: "about" }, `${model.make}. ${model.description}`),
      h("iframe", { src: modelUrl, title: `Rotatable Yamaha ${model.name}`, loading: "lazy",
        style: "display:block; width:100%; height:clamp(28rem,80svh,44rem); border:1px solid var(--line); border-radius:10px; margin:1rem 0" }),
      h("a", { href: modelUrl }, "Open large view")));
  return { root, renamed: fill };
}
