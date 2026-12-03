// The Instrument view: what the instrument is and what to know about it; then the instrument itself, drawn from
// a photo with its keys named, beside the simplified diagram the cards use, so that one can be read against
// the other (a key pointed at lights up in both; a note picked is fingered on both); how to read the diagrams;
// and its registers on a line, each where it sits in the range and a link into the chart.
import type { Instrument, Shown } from "../data/instruments";
import type { Note } from "../data/types";
import { h } from "../lib/dom";
import { intervalWords, keyOf, midi, nameText, rangeText, soundingRange } from "../lib/notes";
import { press, pressed } from "../notations/art";
import { choices, viewHref } from "../state";
import { inWords, noteHead } from "./card";
import { stepsFor } from "./staff";
import { registerTags } from "./tags";

// The instrument in a few lines: its pitch, its written and sounding ranges, what's charted.
function glance(i: Instrument) {
  const notes = i.registers.flatMap((r) => r.notes), low = notes[0].pitch, high = notes.at(-1)!.pitch, t = i.transposition;
  const rows: [string, string][] = [
    ["Pitch", `In ${keyOf(t)}: it sounds ${t.semitones ? `${intervalWords(t)} than written` : "as written"}`],
    ["Written range", rangeText(low, high)],
    ...(t.semitones ? [["Sounding range", soundingRange(low, high, t)] as [string, string]] : []),
    ["Charted", `${notes.length} notes, ${notes.reduce((sum, n) => sum + n.fingerings.length, 0)} fingerings`],
  ];
  return h("dl", { className: "glance" }, ...rows.map(([name, value]) => h("div", {}, h("dt", {}, name), h("dd", {}, value))));
}

// Its registers on a line: the written range from the lowest note to the highest, a semitone a step, each
// octave's C marked. The whole range first, in its registers; then each register on a row of its own, where it
// sits on that line: its name (a link into the chart, at that register), its notes, its stretch of the line.
function ladder(i: Instrument) {
  const notes = i.registers.flatMap((r) => r.notes), low = midi(notes[0].pitch), span = midi(notes.at(-1)!.pitch) - low + 1;
  const stretch = (r: Instrument["registers"][number], n: number) => h("span", {
    className: "rung-bar",
    style: `--from: ${midi(r.notes[0].pitch) - low}; --to: ${midi(r.notes.at(-1)!.pitch) - low + 1}; --shade: ${i.registers.length > 1 ? n / (i.registers.length - 1) : 1}`,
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

export type Guide = { root: HTMLElement; renamed(): void };

export function guide(i: Instrument, onOpen: (n: Note<Shown>) => void): Guide {
  const notes = i.registers.flatMap((r) => r.notes.map((n) => ({ n, fit: stepsFor(r.notes.map((x) => x.pitch)) })));

  // The instrument and its diagram, side by side; and the note fingered on them, if one is picked.
  const drawing = h("figure", { className: "real" }, h("figcaption", { className: "caption" }, "The instrument"), i.drawing());
  const diagram = h("figure", { className: "simple" });
  const shown = h("div", { className: "shown", ariaLive: "polite" }); // (the note picked, said)
  const select = h("select", { ariaLabel: "Note", onchange: () => show(Number(select.value)) });
  const step = (by: number, label: string, sign: string) => h("button", { type: "button", className: "step", ariaLabel: label, title: label, onclick: () => show(Math.max(-1, Math.min(notes.length - 1, Number(select.value) + by))) }, sign);
  const back = step(-1, "The note below", "‹"), on = step(1, "The note above", "›");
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

  // The select's notes, by register, in the naming chosen (solfège has no octaves: the letters' beside it).
  function fill() {
    const picked = select.value || "-1";
    let at = 0;
    select.replaceChildren(h("option", { value: "-1" }, "No note: every key named"),
      ...i.registers.map((r) => h("optgroup", { label: r.name }, ...r.notes.map((n) => h("option", { value: String(at++) },
        choices.names === "letters" ? nameText(n.pitch, "letters") : `${nameText(n.pitch, "solfege")} (${nameText(n.pitch, "letters")})`)))));
    select.value = picked;
  }
  // A note's standard fingering on both (-1: none, every key up and named).
  function show(index: number) {
    const focused = document.activeElement;
    select.value = String(index);
    back.disabled = index < 0;
    on.disabled = index === notes.length - 1;
    if ((focused === back && back.disabled) || (focused === on && on.disabled)) select.focus(); // (a button that's just gone dead can't keep the keyboard)
    const note = notes[index], f = note ? note.n.fingerings[0] : i.blank, svg = f.diagram("key");
    diagram.replaceChildren(h("figcaption", { className: "caption" }, "Its diagram, as on every card"), svg);
    press(drawing, pressed(svg));
    const more = note ? note.n.fingerings.length - 1 : 0;
    const said = note ? h("div", {},
      noteHead(note.n, i, note.fit),
      inWords(f),
      f.note && h("p", { className: "comment" }, f.note),
      h("button", { type: "button", className: "link", onclick: () => onOpen(note.n) }, more ? `Its card, with ${more === 1 ? "1 alternative" : `${more} alternatives`}` : "Its card"))
      : h("div", {}, h("p", { className: "comment" }, "Point at a key, or tap it, to find it on both. Pick a note to see its standard fingering on the instrument."));
    shown.replaceChildren(...said.childNodes);
    light(stuck); // (the key tapped, lit on the new diagram too)
  }
  fill();
  show(-1);

  const piccolo = i.options.drawing === "piccolo-trumpet";
  const modelUrl = "./reviews/trumpet-model.html" + (piccolo ? "?instrument=piccolo-trumpet" : "");
  const modelName = piccolo ? "piccolo trumpet" : "B♭ trumpet";
  const root = h("div", { className: "view guide" },
    h("header", { className: "view-head" },
      h("div", { className: "view-title" },
        h("h1", {}, `The ${i.name}`),
        registerTags(i, false)),
      h("p", { className: "lede" }, `${i.title}.`)),
    h("section", { className: "know", id: "about", attrs: { "aria-labelledby": "about-title" } },
      h("h2", { id: "about-title" }, "What to know"),
      glance(i),
      h("ul", { className: "facts" }, ...i.facts.map((fact) => h("li", { html: fact })))),
    h("section", { className: "legend", id: "legend", attrs: { "aria-labelledby": "legend-title" } },
      h("h2", { id: "legend-title" }, "Its keys, and how the diagrams show them"),
      h("div", { className: "stepper", role: "group", ariaLabel: "A note's fingering, on the instrument and its diagram" },
        h("span", { className: "field-name" }, "Finger a note"), back, h("span", { className: "select" }, select), on),
      mapping,
      h("div", { className: "reading" },
        h("h3", {}, "Reading the diagrams"),
        h("ul", {}, ...i.reading.map((line) => h("li", { html: line }))))),
    h("section", { className: "registers", id: "registers", attrs: { "aria-labelledby": "registers-title" } },
      h("h2", { id: "registers-title" }, "Its registers"),
      h("p", { className: "about" }, "Its written range on a line, from the lowest note to the highest, and where each register sits on it. A register opens its fingerings."),
      ladder(i)),
    (piccolo || i.options.drawing === "trumpet") && h("section", { id: "model", attrs: { "aria-labelledby": "model-title" } },
      h("h2", { id: "model-title" }, `The ${modelName} in 3D`),
      h("p", { className: "about" }, piccolo ? "Yamaha YTR-9835 with its B♭ leadpipe. Rotate the model to follow the four valve slides." : "Yamaha YTR-8335LA. Rotate the model to follow the tubing around the three valves."),
      h("iframe", { src: modelUrl, title: `Rotatable Yamaha ${modelName}`, loading: "lazy",
        style: "display:block; width:100%; height:clamp(23rem,55vh,37rem); border:1px solid var(--line); margin:1rem 0" }),
      h("a", { href: modelUrl }, "Open large view")));
  return { root, renamed: fill };
}
