// The page as the tests see it: every selector the tests depend on is here, built on what a user sees (roles,
// labels) or the controls' data attributes, so that a change of markup is one change here.
import { test as base, expect, type Locator, type Page } from "@playwright/test";
import { instrument } from "../src/data/instruments";

// Every test fails on a page error or a console error.
export const test = base.extend<{ errors: string[] }>({
  errors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
    await use(errors);
    expect(errors, "page and console errors").toEqual([]);
  }, { auto: true }],
});
export { expect };

export type ViewName = "Instrument" | "Fingerings" | "Overview";
export const KEYS = { instrument: "instrument-basics-instrument", view: "instrument-basics-view", names: "instrument-basics-names", alternatives: "instrument-basics-alternatives", by: "instrument-basics-by" };

// Opens an instrument's page fresh (nothing remembered), or with `saved` in its storage, and waits for its view:
// at `path`, or the flute's (the instrument saved, if one is), in the view saved, or the first.
export async function open(page: Page, saved: Record<string, string> = {}, path = "") {
  await page.addInitScript((saved) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.clear();
    for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, v);
  }, saved);
  await page.goto(path || `/?instrument=${saved[KEYS.instrument] ?? "flute"}`);
  await expect(page.locator("main .view")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}
// The same, on a chart's view.
export const openChart = (page: Page, view: "fingerings" | "overview" = "fingerings", saved: Record<string, string> = {}, path = "") =>
  open(page, { [KEYS.view]: view, ...saved }, path);
// The home page.
export const openHome = (page: Page, saved: Record<string, string> = {}) => open(page, saved, "/");
export const brand = (page: Page) => page.getByRole("link", { name: "Instrument Basics" });
export const tiles = (page: Page) => page.locator("main a.tile");
// The home page's switch: its instruments by family (cards) or by register (their ranges on a pitch scale).
export const by = (page: Page, name: "By family" | "By register") => page.getByRole("group", { name: "Instruments" }).getByRole("button", { name });
export const tile = (page: Page, id: string) => page.locator(`main a.tile[data-instrument="${id}"]`);

export const html = (page: Page) => page.locator("html");
export const stored = (page: Page, key: string) => page.evaluate((k) => localStorage.getItem(k), key);

// The bar: the views' tabs, and the links to the parts of the view shown.
export const tab = (page: Page, name: ViewName) => page.getByRole("navigation", { name: "Views" }).getByRole("link", { name, exact: true });
export const parts = (page: Page) => page.getByRole("navigation", { name: "On this page" });
export async function show(page: Page, name: ViewName) {
  await tab(page, name).click();
  await expect(tab(page, name)).toHaveAttribute("aria-current", "page");
}

// The header's controls.
export const groupSelect = (page: Page) => page.getByRole("combobox", { name: "Instrument", exact: true });
export const kind = (page: Page, id: string) => page.locator(`.picker button[data-instrument="${id}"]`);
export const kinds = (page: Page) => page.locator(".picker button[data-instrument]");
export const system = (page: Page, name: string) => page.locator(`.picker button[data-system="${name}"]`);
export const switchButton = (page: Page, key: "names" | "alternatives", value: string) => page.locator(`button[data-${key}="${value}"]`);
export const size = (page: Page) => page.getByRole("slider", { name: "Card size" });

// Picks an instrument: its group in the list, then its kind, if the group has more than one.
export async function pick(page: Page, group: string, id: string) {
  await groupSelect(page).selectOption(group);
  if (await kind(page, id).count()) await kind(page, id).click();
  await expect(html(page)).toHaveAttribute("data-instrument", id);
}
export async function choose(page: Page, key: "names" | "alternatives", value: string) {
  await switchButton(page, key, value).click();
  await expect(switchButton(page, key, value)).toHaveAttribute("aria-pressed", "true");
}

// A chart: its registers, and its notes' cards (full, or the overview's small ones).
export const register = (page: Page, id: string) => page.locator(`section.register#${id}`);
export const registers = (page: Page) => page.locator("section.register");
export const cards = (page: Page) => page.locator("main .note:not(.alternative)");
export const card = (page: Page, note: string) => page.locator(`main .note[data-note="${note}"]:not(.alternative)`);
// The overview's alternatives: each a small card of its own, beside its note's.
export const miniAlternatives = (page: Page) => page.locator("main .note.mini.alternative");
export const standard = (page: Page, note: string) => card(page, note).locator(".fingering.standard");
export const alternatives = (page: Page, note: string) => card(page, note).locator("details.alternatives");
// A note's name as it's seen (the naming chosen, not what a screen reader is told).
export const nameSeen = (within: Locator) => within.locator(".note-name > span:visible > span[aria-hidden]");
export const soundsSeen = (within: Locator) => within.locator(".sounds > span:visible > span[aria-hidden]");
// The keys a diagram (or a drawing) has pressed, by name.
export const pressed = async (keys: Locator) => [...new Set(await keys.locator(".key.down, .key.half").evaluateAll((els) => els.map((e) => (e as SVGElement).dataset.key!)))].sort();

// A note's full card, opened from the overview or the Instrument view.
export const dialog = (page: Page) => page.getByRole("dialog");

// The Instrument view: the instrument drawn, its diagram, and the note fingered on them.
export const drawing = (page: Page) => page.locator(".real svg.keys:not(.portrait)"); // (a long drawing's phone layout aside)
export const diagram = (page: Page) => page.locator(".simple svg.keys");
// Its note picker: a register's switch (none where there's one register) and a button for each of its notes.
export const registerButtons = (page: Page) => page.getByRole("group", { name: "Register", exact: true }).getByRole("button");
export const noteButtons = (page: Page) => page.locator(".stepper .finger-note");
export const notePressed = (page: Page) => page.locator('.stepper .finger-note[aria-pressed="true"]');
// A note's button (by the note's id: "C#5"), its register shown first.
export async function noteButton(page: Page, note: string) {
  const registers = instrument((await html(page).getAttribute("data-instrument")) as Parameters<typeof instrument>[0]).registers;
  const at = registers.findIndex((r) => r.notes.some((n) => n.id === note));
  if (registers.length > 1) await registerButtons(page).nth(at).click();
  const index = registers.slice(0, at).reduce((sum, r) => sum + r.notes.length, 0) + registers[at].notes.findIndex((n) => n.id === note);
  return page.locator(`.stepper .finger-note[data-index="${index}"]`);
}
// Presses it: the note is fingered (pressed again, it's let go).
export const fingerNote = async (page: Page, note: string) => (await noteButton(page, note)).click();
// A note's name as its button shows it.
export const buttonName = (button: Locator) => button.locator("> span:visible > span[aria-hidden]");
export const shown = (page: Page) => page.locator(".shown");

// What's stuck at the top of the page ends here.
export const stuckBottom = (page: Page) => page.evaluate(() => Math.max(...["body > header", ".viewbar"].map((s) => {
  const e = document.querySelector(s)!;
  return getComputedStyle(e).position === "sticky" ? e.getBoundingClientRect().bottom : 0;
})));
