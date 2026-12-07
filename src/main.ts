// The page: the home page, or an instrument's (the header's picker, the bar of its views and their parts, and
// the view shown), made for what's chosen and made again when that changes; a note's full card, opened from
// the overview or the guide; the footer's sources.
import "./styles.css";
import { namesSwitch, picker } from "./controls";
import { group, instrument, type InstrumentId, type Shown, type Source } from "./data/instruments";
import type { Note } from "./data/types";
import { clearance, h } from "./lib/dom";
import { nameText, spoken } from "./lib/notes";
import { choices, follow, GUIDE_PARTS, hashId, leave, open, traversal, traverse, watch, type View } from "./state";
import { fullCard } from "./views/card";
import { chart } from "./views/chart";
import { guide, type Guide } from "./views/guide";
import { home, type Home } from "./views/home";
import { inPage, parts, tabs, viewName } from "./views/nav";
import { techniqueNote } from "./views/technique";
import { stepsFor } from "./views/staff";

const $ = <E extends HTMLElement>(selector: string) => document.querySelector<E>(selector)!;
const root = document.documentElement, main = $("main");
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

// What's stuck at the top of the page, measured: for what sticks below it, and where a link scrolls to.
const measure = (selector: string, name: string) =>
  new ResizeObserver(([entry]) => root.style.setProperty(name, `${entry.borderBoxSize[0].blockSize}px`)).observe($(selector));
measure("body > header", "--header-height");
measure(".viewbar", "--bar-height");
// Where the view starts, when the page is scrolled to it: under what's stuck.
const viewTop = () => main.getBoundingClientRect().top + scrollY - clearance();

// A note's full card, in a dialog: closed by its button, Escape, or a click outside it.
const dialog = $<HTMLDialogElement>("#note");
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
function openNote(n: Note<Shown>) {
  dialog.ariaLabel = spoken(nameText(n.pitch, "letters"));
  dialog.replaceChildren(
    h("form", { method: "dialog" }, h("button", { className: "close", ariaLabel: "Close", title: "Close" }, "×")),
    fullCard(n, instrument(choices.instrument), stepsFor([n.pitch]), true, "h2"));
  const detail = techniqueNote(instrument(choices.instrument).registers.find(r => r.notes.includes(n)));
  if (detail) dialog.querySelector("article")?.append(detail);
  dialog.showModal();
}

// The page changed, said (for screen readers).
const announce = () => { $("#announce").textContent = choices.home ? "Instrument Basics: every instrument" : spoken(`${cap(instrument(choices.instrument).name)}: ${viewName(choices.view)}`); };

// A view's link followed (a tab; a register's, in the Instrument view): the view shown from its top, or at the
// part linked; a chart's other view, at the register being read (in the address too: the link is to it).
function go(view: View, part = "") {
  const was = choices.view, top = viewTop();
  if (view === was && !part) return;
  if (!part && was !== "instrument" && view !== "instrument") part = links.current();
  follow(view, part);
  const at = part ? document.getElementById(part) : null;
  if (at) at.scrollIntoView({ behavior: "instant" });
  else if (scrollY > top) scrollTo({ top, behavior: "instant" });
  announce();
}
// Another page's link followed (an instrument's card; the site's name, for the home page): shown from its top.
function turn(to: () => void) {
  to();
  scrollTo({ top: 0, behavior: "instant" });
  announce();
}

$(".picker").append(...picker());
$(".header-end").prepend(namesSwitch);
tabs($(".tabs"), go);
const links = parts($(".parts"));
$(".brand").addEventListener("click", (e) => {
  if (!inPage(e)) return;
  e.preventDefault();
  turn(leave);
});

// The footer's sources, a row each: what for, where from (the data's own text).
const SYMBOLS: Source = ["Music symbols", `<a href="https://github.com/steinbergmedia/bravura">Bravura</a>, the <a href="https://www.smufl.org/">SMuFL</a> reference font.`];
const EVERY: Source[] = [
  ["Fingerings", "From published charts, the comments adapted: The Woodwind Fingering Guide, Yamaha's fingering charts and Micah Everett's euphonium chart. Each instrument's page lists its own."],
  ["Drawings", `Traced by hand from the makers' photos on Wikimedia Commons, and shared like them under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Each instrument's page names its photo.`],
  ["Registers", `The registers' ranges are the voices' they're named for: Wikipedia's <a href="https://en.wikipedia.org/wiki/Vocal_range">Vocal range</a> and <a href="https://en.wikipedia.org/wiki/Sopranino_voice">Sopranino voice</a>. Each instrument's main register, the tag highlighted, is its family's name for it (the saxophones' own; Wikipedia's <a href="https://en.wikipedia.org/wiki/Sopranino">Sopranino</a>, <a href="https://en.wikipedia.org/wiki/E-flat_clarinet">E-flat clarinet</a>, <a href="https://en.wikipedia.org/wiki/Soprano_clarinet">Soprano clarinet</a> and <a href="https://en.wikipedia.org/wiki/Piccolo_trumpet">Piccolo trumpet</a>), its voice among the brass (Yamaha's <a href="https://hub.yamaha.com/winds/brass/the-brass-family-explained/">The brass family explained</a>, Wikipedia's <a href="https://en.wikipedia.org/wiki/Euphonium">Euphonium</a>), or, for the flutes, which aren't named by voice, where its range sits (Wikipedia's <a href="https://en.wikipedia.org/wiki/Western_concert_flute_family">Western concert flute family</a>). Its other tags are the registers it covers, within its standard sounding range: a whole dot where it sounds every note of the register, half a dot where it sounds three quarters of it or more. Frequencies are in equal temperament, A4 at 440 Hz.`],
];
const sources = (name: string, rows: Source[]) => $("footer").replaceChildren(
  h("h2", { id: "sources-title" }, name),
  h("dl", { className: "sources" }, ...[...rows, SYMBOLS].map(([what, from]) => h("div", {}, h("dt", {}, what), h("dd", { html: from })))));

let made = false, shown: Guide | undefined, front: Home | undefined;
watch(["home", "instrument", "view", "coverage"], () => {
  const focused = document.activeElement as HTMLElement | null;
  const i = instrument(choices.instrument), view = choices.view;
  if (dialog.open) dialog.close();
  if (choices.home) {
    delete root.dataset.instrument;
    root.dataset.view = "home";
    document.title = "Instrument Basics | Fingering charts";
    shown = undefined;
    front = home((id: InstrumentId) => turn(() => open(id)));
    main.replaceChildren(front.root);
    links.show([]);
    sources("Sources", EVERY);
    made = true;
    return;
  }
  front = undefined;
  root.dataset.instrument = i.id;
  root.dataset.view = view;
  document.title = `Instrument Basics | ${cap(i.name)} fingering chart`;
  shown = view === "instrument" ? guide(i, openNote) : undefined;
  main.replaceChildren(shown?.root ?? chart(i, view as Exclude<View, "instrument">, choices.alternatives === "open", openNote));
  links.show(view === "instrument"
    ? GUIDE_PARTS.map((id, n) => ({ id, text: ["Keys", "What to know", "Tuning", "Registers", "3D model"][n] }))
        .filter(part => document.getElementById(part.id))
    : i.registers.filter(r => choices.coverage === "extended" || !r.technique).map((r) => ({ id: r.id, text: r.nav })));
  sources(`Sources: ${group(i.group).name.toLowerCase()}`, group(i.group).sources);

  // An address naming what this page hasn't (another instrument's register, another view's part, a malformed
  // "#%"), left without it; and, after an instrument is chosen (not back or forward), one naming a register:
  // it's in another place now.
  const hash = hashId(), chosen = made && !traversal.now;
  if (location.hash && (!hash || !document.getElementById(hash) || (chosen && i.registers.some((r) => r.id === hash))))
    history.replaceState(history.state, "", location.pathname + location.search);
  if (focused?.dataset.coverage && focused.isConnected) focused.focus({preventScroll:true});
  if (chosen) announce();
  made = true;
});
watch(["names"], () => {
  root.dataset.names = choices.names;
  shown?.renamed();
});
watch(["by", "axis"], () => front?.arrange()); // (the home page's instruments, the other way: its head and its switch stay)
watch(["alternatives"], () => {
  root.dataset.alternatives = choices.alternatives; // (the overview's alternatives, shown or not: styles.css)
  for (const d of main.querySelectorAll("details")) d.open = choices.alternatives === "open";
});

// A register's link in the Instrument view: the Fingerings view, at that register.
main.addEventListener("click", (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>("a[data-register]");
  if (!a || !inPage(e)) return;
  e.preventDefault();
  go("fingerings", a.dataset.register);
});
// Back or forward: the entry's page shown.
addEventListener("popstate", traverse);

// Opened at a part's link (#high), there once the page is in.
if (hashId()) document.getElementById(hashId())?.scrollIntoView({ behavior: "instant" });
