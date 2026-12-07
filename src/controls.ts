// The page's controls, each made once and following the choices (state.ts): the instrument's picker and how
// notes are named (the header's), the alternatives folded or shown, and each chart view's card size (the views
// put those two where they belong).
import { GROUPS, SECTIONS, instrument, type GroupId, type InstrumentId } from "./data/instruments";
import { h } from "./lib/dom";
import { spoken } from "./lib/notes";
import { choices, chooseGroup, set, SIZES, watch } from "./state";

type Choice = { value: string; text: string; title: string };

// A control with its name: "CARD SIZE", then the slider (named by it, for a screen reader). Under it in a view
// (.field); beside it in the header (.pick), where there's room for the name.
const field = (name: string, id: string, control: HTMLElement, labelled: HTMLElement = control, className = "field") => {
  labelled.setAttribute("aria-labelledby", id);
  return h("div", { className }, h("span", { className: "field-name", id }, name), control);
};

// A segmented switch for one of a few choices: the one chosen pressed.
function switchFor(key: "coverage" | "names" | "alternatives" | "by" | "axis", list: Choice[]) {
  const buttons = list.map((c) => h("button", { type: "button", title: c.title, dataset: { [key]: c.value }, onclick: () => set(key, c.value as never) }, c.text));
  watch([key], () => { for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset[key] === choices[key])); });
  return h("div", { className: "switch", role: "group" }, ...buttons);
}

// How notes are named, in every view: at the header's end.
export const namesSwitch = field("Note names", "pick-names", switchFor("names", [
  { value: "letters", text: "C D E", title: "Letter names, with octave numbers (C4 is middle C)" },
  { value: "solfege", text: "Do Re Mi", title: "Solfège names" },
]), undefined, "pick names");
// The Fingerings view's: each note's alternatives folded under it, or all shown.
export const alternativesSwitch = field("Alternatives", "field-alternatives", switchFor("alternatives", [
  { value: "folded", text: "Folded", title: "The alternatives folded under each note, opened one by one" },
  { value: "open", text: "Shown", title: "Every alternative shown" },
]));

export const coverageSwitch = field("Range", "field-range", switchFor("coverage", [
  { value: "standard", text: "Standard", title: "Show standard notes" },
  { value: "extended", text: "Include extended", title: "Show standard and documented extended notes in pitch order" },
]));

// The home page's: its instruments as cards, by family, or as their ranges on a pitch scale, by register.
export const bySwitch = field("Instruments", "field-by", switchFor("by", [
  { value: "family", text: "By family", title: "Every instrument a card, family by family" },
  { value: "register", text: "By register", title: "Every instrument's range on a pitch scale, from the highest register to the lowest" },
]));

// The register chart's: pitch up the page (the instruments side by side), or across it (a row each).
export const axisSwitch = field("Pitch", "axis-name", switchFor("axis", [
  { value: "up", text: "Up", title: "Pitch up the page, the instruments side by side" },
  { value: "across", text: "Across", title: "Pitch across the page, high to low, an instrument a row" },
]), undefined, "field field-axis");

// A chart view's card size: a slider, from small to large (its value a card's least width, in rem: the styles
// fit as many to a row as there's room for).
function sizeSlider(key: keyof typeof SIZES) {
  const { min, max, step } = SIZES[key];
  const input = h("input", { type: "range", min: String(min), max: String(max), step: String(step), oninput: () => set(key, Number(input.value)) });
  watch([key], () => {
    input.value = String(choices[key]);
    input.setAttribute("aria-valuetext", `${choices[key]} rem`);
    document.documentElement.style.setProperty(key === "sizeFingerings" ? "--card-fingerings" : "--card-overview", `${choices[key]}rem`);
  });
  // (a small and a large card, at the slider's ends)
  const end = (size: number) => h("span", { className: "size-end", ariaHidden: "true", style: `--s: ${size}` });
  return field("Card size", `field-${key}`, h("div", { className: "slider" }, end(0.5), input, end(0.8)), input);
}
export const sizeSliders = { fingerings: sizeSlider("sizeFingerings"), overview: sizeSlider("sizeOverview") };

// The instrument: its group from a list in sections (a native select, which can grow long), then which of the
// group's it is, if it has more than one, and its key system, where the group has two (the clarinets' Boehm
// and German); each with its name beside it. A group's buttons are made once and kept while it's shown (the one
// pressed keeps the keyboard), each then set for the instrument shown.
export function picker(): HTMLElement[] {
  const select = h("select", { onchange: () => chooseGroup(select.value as GroupId) },
    ...SECTIONS.map((s) => h("optgroup", { label: s.name }, ...s.groups.map((g) => h("option", { value: g.id }, g.name)))));
  const kinds = h("div", { className: "switch", role: "group" }), systems = h("div", { className: "switch", role: "group" });
  const fields = [
    field("Instrument", "pick-group", h("span", { className: "select" }, select), select, "pick"),
    field("Type", "pick-kind", kinds, kinds, "pick"),
    field("System", "pick-system", systems, systems, "pick"),
  ];
  // (a kind's button names its instrument; a system's, the one it leads to)
  const choose = (e: Event) => { const d = (e.currentTarget as HTMLElement).dataset, id = d.instrument || d.to; if (id) set("instrument", id as InstrumentId); };
  const buttons = (n: number) => Array.from({ length: n < 2 ? 0 : n }, () => h("button", { type: "button", onclick: choose }));
  let made = "";

  watch(["instrument"], () => {
    const shown = instrument(choices.instrument), all = GROUPS.find((g) => g.id === shown.group)!.instruments;
    select.value = shown.group;
    // Each kind once, in the system shown if it has it (the bass clarinet is Boehm's alone); each system the
    // group has, its button the kind shown in it, if there is one.
    const each = [...new Set(all.map((i) => i.kind))].map((k) => all.find((i) => i.kind === k && i.system === shown.system) ?? all.find((i) => i.kind === k)!);
    const names = [...new Set(all.flatMap((i) => (i.system ? [i.system] : [])))];
    // (another group's buttons, made: the keyboard, if it was on one of the last group's, on the kind pressed)
    const held = made !== shown.group && (kinds.contains(document.activeElement) || systems.contains(document.activeElement));
    if (made !== shown.group) {
      made = shown.group;
      kinds.replaceChildren(...buttons(each.length));
      systems.replaceChildren(...buttons(names.length));
      fields[1].hidden = each.length < 2;
      fields[2].hidden = names.length < 2;
    }
    [...kinds.children].forEach((b, n) => {
      const i = each[n];
      Object.assign(b as HTMLButtonElement, { textContent: i.kind, title: i.title, ariaLabel: spoken(i.kind) });
      (b as HTMLElement).dataset.instrument = i.id;
      b.setAttribute("aria-pressed", String(i.id === shown.id));
    });
    [...systems.children].forEach((b, n) => {
      const to = all.find((i) => i.kind === shown.kind && i.system === names[n]);
      Object.assign(b as HTMLButtonElement, { textContent: names[n], title: to ? to.title : `No ${names[n]}-system ${shown.name} here`, disabled: !to });
      Object.assign((b as HTMLElement).dataset, { system: names[n], to: to?.id ?? "" });
      b.setAttribute("aria-pressed", String(shown.system === names[n]));
    });
    if (held) kinds.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    // (a row scrolled sideways, on a phone: the kind shown brought into it)
    requestAnimationFrame(() => {
      const on = kinds.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (on && kinds.scrollWidth > kinds.clientWidth) kinds.scrollLeft += on.getBoundingClientRect().left - kinds.getBoundingClientRect().left - (kinds.clientWidth - on.offsetWidth) / 2;
    });
  });
  return fields;
}
