// The chart, for an instrument: a section per register, a card per note. In full (the Fingerings view: each
// note's staff, name, what it sounds, its standard fingering and its alternatives folded under it), or small
// (the Overview: each note's name and its standard fingering's diagram, a button that opens its full card).
// Its head has the instrument's drawing alone beside the words (the home page's card's), set to their far side.
import type { Instrument, Shown } from "../data/instruments";
import type { Note } from "../data/types";
import { alternativesSwitch, coverageSwitch, sizeSliders } from "../controls";
import { h } from "../lib/dom";
import { rangeText } from "../lib/notes";
import { techniqueNote } from "./technique";
import { choices, type ChartView } from "../state";
import { fullCard, miniCard } from "./card";
import { stepsFor } from "./staff";

const LEDE: Record<ChartView, string> = {
  fingerings: "Notes are ordered from low to high at written pitch. Each card shows the usual fingering first, followed by its alternatives.",
  overview: "Select a fingering to open its full card.",
};

export function chart(i: Instrument, view: ChartView, open: boolean, onOpen: (n: Note<Shown>) => void): HTMLElement {
  const full = view === "fingerings", picture = i.sketch();
  picture.setAttribute("preserveAspectRatio", "xMaxYMid meet");
  return h("div", { className: `view chart ${view}` },
    h("header", { className: "view-head pictured" },
      h("div", { className: "view-words" },
        h("h1", {}, `Fingerings for the ${i.chartName ?? i.name}`),
        h("p", { className: "lede" }, LEDE[view]),
        full && h("p", { className: "lede", html: i.tip }),
        full && i.rangeNote && h("p", { className: "lede" }, i.rangeNote),
        full && !!i.options.slides?.length && h("p", { className: "lede" }, "A slide drawn by a valve, with an arrow: push that valve slide out as you play the note."),
        h("div", { className: "options" }, full && alternativesSwitch, coverageSwitch, sizeSliders[view])),
      h("div", { className: "view-picture" }, picture)),
    ...i.registers.filter(r => choices.coverage === "extended" || !r.technique).map((r) => {
      const fit = stepsFor(r.notes.map((n) => n.pitch)); // (a register's staves at one height)
      return h("section", { className: "register", id: r.id, attrs: { "aria-labelledby": `${r.id}-title` } },
        h("header", { className: "register-head" },
          h("p", { className: "range" }, rangeText(r.notes[0].pitch, r.notes.at(-1)!.pitch)),
          h("h2", { id: `${r.id}-title` }, r.name),
          full && h("p", { className: "about" }, r.about), full && techniqueNote(r)),
        h("div", { className: "notes" }, ...r.notes.map((n) => (full ? fullCard(n, i, fit, open) : miniCard(n, onOpen)))));
    }));
}
