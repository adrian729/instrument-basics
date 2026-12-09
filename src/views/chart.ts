// The chart, for an instrument: a section per register, a card per note. In full (the Fingerings view: each
// note's staff, name, what it sounds, its standard fingering and its alternatives folded under it), or small
// (the Overview: each note's name and its standard fingering's diagram, a button that opens its full card).
// Its head has the instrument's drawing alone beside the words (the home page's card's), set to their far side.
import type { Instrument, Shown } from "../data/instruments";
import type { Note } from "../data/types";
import { alternativesSwitch, coverageSwitch, sizeSliders } from "../controls";
import { ends, h } from "../lib/dom";
import { nameText, rangeText } from "../lib/notes";
import { techniqueNote } from "./technique";
import { choices, type ChartView } from "../state";
import { fullCard, miniAlternatives, miniCard } from "./card";
import { stepsFor } from "./staff";

const LEDE: Record<ChartView, string> = {
  fingerings: "Notes are ordered from low to high at written pitch. Each card shows the usual fingering first, followed by its alternatives.",
  overview: "Select a fingering to open its full card.",
};

// A grid's columns, counted (its wide items put back to one column to count them), and what's laid to them:
// now, and again when they change (the page's width, the card size chosen).
function toColumns(grid: HTMLElement, wide: HTMLElement[], lay: (columns: number) => void) {
  const run = () => {
    for (const e of wide) { e.style.gridColumn = ""; e.style.setProperty("--span", "1"); }
    lay(getComputedStyle(grid).gridTemplateColumns.split(" ").length);
  };
  const sizes = new Map<Element, number>();
  const watcher = new ResizeObserver((entries) => {
    const changed = entries.some((e) => sizes.get(e.target) !== e.contentRect.width);
    for (const e of entries) sizes.set(e.target, e.contentRect.width);
    if (changed) run();
  });
  watcher.observe(grid);
  if (grid.firstElementChild) watcher.observe(grid.firstElementChild); // (the card size chosen changes the columns, not the grid's width)
  return run;
}

// A note whose alternatives are open is as many columns wide as it has fingerings, as far as the row allows:
// each fingering in a column of its own. Laid again when a note is opened or folded.
function spread(grid: HTMLElement) {
  const cards = [...grid.querySelectorAll<HTMLElement>(":scope > .note")];
  grid.addEventListener("toggle", toColumns(grid, cards, (columns) => {
    grid.toggleAttribute("data-single", columns < 2); // (one column: a note's alternatives open under it, not beside it)
    for (const card of cards) {
      const span = card.querySelector<HTMLDetailsElement>(".alternatives")?.open ? Math.min(Number(card.dataset.fingerings), columns) : 1;
      card.style.gridColumn = span > 1 ? `span ${span}` : "";
      card.style.setProperty("--span", String(span));
      card.style.setProperty("--alternatives", String(Math.max(1, span - 1)));
      card.toggleAttribute("data-spread", span > 1);
    }
  }), true);
  return grid;
}

// The overview's notes with alternatives, each a group (its standard card, then its alternatives'): as many
// columns wide as it has cards, as far as the row allows, when they're shown (styles.css: --span).
function groups(grid: HTMLElement) {
  const list = [...grid.querySelectorAll<HTMLElement>(":scope > .mini-group")];
  toColumns(grid, list, (columns) => { for (const g of list) g.style.setProperty("--span", String(Math.min(g.childElementCount, columns))); });
  return grid;
}

// again(): the chart shown again after another view (the page keeps the views it has made: main.ts).
export type Chart = { root: HTMLElement; again(): void };

export function chart(i: Instrument, view: ChartView, open: boolean, onOpen: (n: Note<Shown>) => void): Chart {
  const full = view === "fingerings", picture = i.sketch();
  // The options, at the head's foot: they stay under the bar as the page is scrolled, smaller (their names gone).
  // A mark in the head, as far above its foot as the bar is tall, leaves the window as they stick.
  // The controls are the page's own, one of each (controls.ts): in the bar of the chart shown, so taken back
  // when this one is shown again.
  // (in a row of their own: on a small screen it's scrolled sideways, over the bar's surface)
  const row = ends(h("div", { className: "options-row" }));
  const options = h("div", { className: "options-bar" }, row);
  const again = () => row.replaceChildren(alternativesSwitch, coverageSwitch, sizeSliders[view]);
  again();
  const mark = h("div", { className: "stick-mark", ariaHidden: "true" });
  // The picture is beside the head's words and as tall as they are (the styles: no shorter than its least), without
  // being in the head: beside short words it reaches down beside the options, which needn't wait under it.
  const words = h("div", { className: "view-words" },
    h("h1", {}, `Fingerings for the ${i.chartName ?? i.name}`),
    h("p", { className: "lede" }, LEDE[view]),
    full && h("p", { className: "lede", html: i.tip }),
    full && i.rangeNote && h("p", { className: "lede" }, i.rangeNote),
    full && !!i.options.slides?.length && h("p", { className: "lede" }, "A slide drawn by a valve, with an arrow: push that valve slide out as you play the note."));
  const pictured = h("div", { className: "view-picture" }, picture);
  new ResizeObserver(([e]) => pictured.style.setProperty("--words", `${e.contentRect.height}px`)).observe(words);
  new IntersectionObserver((seen) => { const e = seen.at(-1)!; options.classList.toggle("stuck", !e.isIntersecting && e.boundingClientRect.top < 0); }).observe(mark); // (the mark: the head down to where the options stick)
  const root = h("div", { className: `view chart ${view}` },
    h("header", { className: "view-head pictured" },
      words, mark),
    options,
    pictured, // (after the options: over their surface)
    ...i.registers.filter(r => choices.coverage === "extended" || !r.technique).map((r) => {
      const fit = stepsFor(r.notes.map((n) => n.pitch)); // (a register's staves at one height)
      return h("section", { className: "register", id: r.id, attrs: { "aria-labelledby": `${r.id}-title` } },
        h("header", { className: "register-head" },
          h("p", { className: "range" }, rangeText(r.notes[0].pitch, r.notes.at(-1)!.pitch)),
          h("h2", { id: `${r.id}-title` }, r.name),
          full && h("p", { className: "about" }, r.about), full && techniqueNote(r)),
        full ? spread(h("div", { className: "notes" }, ...r.notes.map((n) => fullCard(n, i, fit, open)))) : groups(h("div", { className: "notes" }, ...r.notes.map((n) => n.fingerings.length > 1
          ? h("div", { className: "mini-group", role: "group", ariaLabel: `${nameText(n.pitch, "letters")} and its alternatives` }, miniCard(n, onOpen), ...miniAlternatives(n, onOpen))
          : miniCard(n, onOpen)))));
    }));
  return { root, again };
}
