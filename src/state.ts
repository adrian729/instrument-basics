// The page's choices, in one place: the home page or an instrument's (the address's: an instrument named in it
// is that instrument's page), the instrument and the view, how notes are named, the alternatives folded or
// shown, and each chart view's card size. Changed only through set() (a link: open(), leave(), follow()), each
// saved as it's made; what shows them watches them (watch()).
import { defaultOf, GROUPS, INSTRUMENTS, instrument, type GroupId, type InstrumentId } from "./data/instruments";
import { modelOf } from "./data/models";
import type { Names } from "./lib/notes";

// The page's views: the instrument itself (what to know, its drawing, how the diagrams map to it), every note's
// card in full, or every note's standard fingering, small, for an overview; and, for an instrument that has
// one, its 3D model.
export type View = "instrument" | "fingerings" | "overview" | "model";
export type ChartView = "fingerings" | "overview";
export const isChart = (view: View): view is ChartView => view === "fingerings" || view === "overview";
export type Alternatives = "folded" | "open"; // under each note: folded away, or shown
export type By = "family" | "register"; // the home page's instruments: cards by family, or their ranges by register
export type Axis = "up" | "across"; // the register chart's pitch: up the page, the instruments side by side; or across it, a row each
export type Coverage = "standard" | "extended";
export type Choices = { coverage: Coverage; home: boolean; instrument: InstrumentId; view: View; names: Names; alternatives: Alternatives; by: By; axis: Axis; sizeFingerings: number; sizeOverview: number };
type Kept = Exclude<keyof Choices, "home" | "coverage">; // (what's remembered: where the page is isn't, the address says)

// Each switch's choices, the first its default.
export const VALUES = {
  instrument: INSTRUMENTS.map((i) => i.id),
  view: ["instrument", "fingerings", "overview", "model"] as View[],
  names: ["letters", "solfege"] as Names[],
  alternatives: ["folded", "open"] as Alternatives[],
  by: ["family", "register"] as By[],
  axis: ["up", "across"] as Axis[],
};
// A card's least width in each chart view, in rem: what the size sliders choose between.
export const SIZES = {
  sizeFingerings: { min: 12, max: 32, step: 0.5, initial: 19.5 },
  sizeOverview: { min: 3, max: 10, step: 0.25, initial: 4.5 },
};

const KEY: Record<Kept, string> = {
  instrument: "instrument-basics-instrument", view: "instrument-basics-view", names: "instrument-basics-names", alternatives: "instrument-basics-alternatives", by: "instrument-basics-by", axis: "instrument-basics-axis",
  sizeFingerings: "instrument-basics-size-fingerings", sizeOverview: "instrument-basics-size-overview",
};
const OLD_VIEWS: Record<string, View> = { full: "fingerings", compact: "overview" }; // (the view's names before there were three)

const stored = (key: string): string | null => { try { return localStorage.getItem(key); } catch { return null; } };
const store = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch {} };
type Listed = keyof typeof VALUES;
const valid = <K extends Listed>(key: K, v: string | null): v is Choices[K] => (VALUES[key] as string[]).includes(v ?? "");
const read = <K extends Listed>(key: K): Choices[K] => {
  const v = stored(KEY[key]);
  return valid(key, v) ? v : (VALUES[key][0] as Choices[K]);
};
const readSize = (key: keyof typeof SIZES) => {
  const { min, max, initial } = SIZES[key], v = Number(stored(KEY[key]) ?? NaN);
  return v >= min && v <= max ? v : initial;
};

// The id the address's fragment names ("" if none, or if it's malformed: "#%").
export const hashId = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; } };
const param = (name: "instrument" | "view") => new URLSearchParams(location.search).get(name);

// The address's instrument and view win, and are remembered; one that isn't (misspelled, or an old link's),
// taken out of it, so that a copy of the address doesn't name it.
for (const name of ["instrument", "view"] as const) {
  const v = param(name);
  if (valid(name, v)) store(KEY[name], v);
  else if (v !== null) {
    const url = new URL(location.href);
    url.searchParams.delete(name);
    history.replaceState(history.state, "", url);
  }
}
// The Instrument view's parts (their ids: its links', and an old link's "#legend").
export const GUIDE_PARTS = ["legend", "about", "tuning", "registers"];
// The 3D model was the Instrument view's last part: a link to it there ("#model") is to its view now.
const toModel = (view: string | null) => (view === null || view === "instrument") && hashId() === "model";
// The view, when the address names none: the one its fragment is in (the Instrument view's parts; a register:
// a chart, the one remembered if it's one), else the one remembered, else the first.
function openingView(id: InstrumentId): View {
  const remembered = OLD_VIEWS[stored(KEY.view) ?? ""] ?? read("view");
  if (toModel(null)) return "model";
  if (GUIDE_PARTS.includes(hashId())) return "instrument";
  if (!instrument(id).registers.some((r) => r.id === hashId())) return remembered;
  return remembered === "instrument" ? "fingerings" : remembered;
}

// The instrument last opened in this browser, if any: the home page marks its card.
export const lastOpened = (): InstrumentId | null => { const v = stored(KEY.instrument); return valid("instrument", v) ? v : null; };

// (the address's read from it, not from storage, which may be blocked or full)
const linked = param("instrument"), linkedView = param("view");
const opening = valid("instrument", linked) ? linked : read("instrument");
// A link from before there was a home page, to a part of the page alone ("#legend", "#high"): the instrument
// remembered, at that part, as it was then.
const oldLink = !valid("instrument", linked) && (GUIDE_PARTS.includes(hashId()) || toModel(null) || instrument(opening).registers.some((r) => r.id === hashId()));
function linkedCoverage(id: InstrumentId): Coverage {
  return new URLSearchParams(location.search).get("range") === "extended" || instrument(id).registers.some(r => r.technique && r.id === hashId()) ? "extended" : "standard";
}
export const choices: Choices = {
  coverage: linkedCoverage(opening),
  home: !valid("instrument", linked) && !oldLink,
  instrument: opening, view: toModel(linkedView) ? "model" : valid("view", linkedView) ? linkedView : openingView(opening),
  names: read("names"), alternatives: read("alternatives"), by: read("by"), axis: read("axis"), sizeFingerings: readSize("sizeFingerings"), sizeOverview: readSize("sizeOverview"),
};
// The view shown: the one chosen, or the Instrument view where that's the 3D model's and the instrument has none.
export const hasModel = (id = choices.instrument) => !!modelOf(instrument(id));
export const shownView = (id = choices.instrument, view = choices.view): View => view === "model" && !hasModel(id) ? "instrument" : view;
if (oldLink || toModel(linkedView)) history.replaceState(history.state, "", `?instrument=${choices.instrument}&view=${shownView()}${toModel(linkedView) ? "" : location.hash}`);

// The instrument last chosen in each group, for the picker to come back to; the one the page opened on, too:
// a link's always, a remembered one if its group has none yet. Kept here, and saved when storage allows.
const KINDS = "instrument-basics-kinds";
const readKinds = (): Partial<Record<GroupId, InstrumentId>> => {
  try { const v = JSON.parse(stored(KINDS) ?? "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; }
};
const kinds = readKinds();
// One group's kind set, over what other tabs may have saved since (read again first).
const saveKind = (group: GroupId, id: InstrumentId) => { Object.assign(kinds, readKinds(), { [group]: id }); store(KINDS, JSON.stringify(kinds)); };
const opened = instrument(choices.instrument).group;
if (valid("instrument", linked) || !kinds[opened]) saveKind(opened, choices.instrument);

// What follows the choices: each watcher run now, and again whenever one of its keys changes (in the order
// they were added: what makes the page first, what reads it after); once, for several changed together.
const watchers: { keys: (keyof Choices)[]; run: () => void }[] = [];
export function watch(keys: (keyof Choices)[], run: () => void) {
  watchers.push({ keys, run });
  run();
}
let together: Set<keyof Choices> | null = null;
const changed = (keys: (keyof Choices)[]) => { for (const w of watchers) if (w.keys.some((k) => keys.includes(k))) w.run(); };
// While the page follows the address (back or forward, or a view's link), not a choice made in the page: the
// address is left as it is.
export const traversal = { now: false };

// A choice made (or followed): remembered, and shown by what watches it. An instrument chosen in the page goes
// in the address too, in place of the one there (with the view: the page's link is to what's shown).
export function set<K extends keyof Choices>(key: K, value: Choices[K]) {
  if (choices[key] === value) return;
  choices[key] = value;
  if (key === "coverage" && !traversal.now) {
    const url = new URL(location.href);
    if (value === "extended") url.searchParams.set("range", "extended");
    else url.searchParams.delete("range");
    history.replaceState(history.state, "", url);
  }
  if (key !== "home" && key !== "coverage") store(KEY[key as Kept], String(value));
  if (key === "instrument") saveKind(instrument(choices.instrument).group, choices.instrument);
  if (key === "instrument" && !traversal.now) {
    const url = new URL(location.href);
    url.searchParams.set("instrument", choices.instrument);
    url.searchParams.set("view", shownView());
    history.replaceState(history.state, "", url);
  }
  if (together) together.add(key);
  else changed([key]);
}

// A group chosen: its instrument chosen last, if it's still one of its, else its default.
export function chooseGroup(id: GroupId) {
  const group = GROUPS.find((g) => g.id === id)!;
  set("instrument", group.instruments.find((i) => i.id === kinds[id])?.id ?? defaultOf(group));
}

// Back or forward to an entry whose address names another instrument or view, or none (the home page): that
// shown, the address left as the entry has it.
export function traverse() {
  const id = param("instrument"), view = param("view");
  traversal.now = true;
  together = new Set();
  try {
    if (valid("instrument", id)) set("instrument", id);
    if (valid("view", view)) set("view", view);
    set("coverage", linkedCoverage(choices.instrument));
    set("home", !valid("instrument", id));
    const keys = [...together];
    together = null;
    changed(keys);
  } finally {
    together = null;
    traversal.now = false;
  }
}

// The address for a view of an instrument (the one shown: the tabs' links), at one of its parts.
export const viewHref = (view: View, hash = "", id = choices.instrument) => `?instrument=${id}&view=${shownView(id, view)}${isChart(view) && (choices.coverage === "extended" || instrument(id).registers.some(r => r.technique && r.id === hash)) ? "&range=extended" : ""}${hash ? `#${hash}` : ""}`;
// The entry being left names what it shows (the page's first may not), so that back comes back to it.
const named = () => { if (!choices.home) history.replaceState(history.state, "", viewHref(choices.view) + location.hash); };

// A link followed in the page: a new entry in the history, as for any link. A view's (a tab); an instrument's
// (a card of the home page), in the view last used; the home page's (the site's name).
export function follow(view: View, hash = "") {
  named();
  history.pushState(null, "", viewHref(view, hash));
  traverse();
}
export function open(id: InstrumentId) {
  history.pushState(null, "", viewHref(choices.view, "", id));
  traverse();
}
export function leave() {
  if (choices.home) return;
  named();
  history.pushState(null, "", location.pathname);
  traverse();
}
