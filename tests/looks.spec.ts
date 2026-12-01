// How the page looks, compared with tests/screenshots: the home page, by family and by register; the Instrument view (its top; every instrument's drawing
// beside its diagram, two in the dark theme; a note fingered on both), the Fingerings view (its top, and a
// register of each family's, where they differ most), the Overview (whole, a register of each family's, large
// cards), a note's card opened from it, a few of the controls' choices, the dark theme, and each view on a
// phone. After a change meant to change them: `pnpm test:update`, then look at the new ones before committing.
import type { Page } from "@playwright/test";
import { test, expect, open, openChart, openHome, by, register, choose, size, card, dialog, noteSelect, KEYS } from "./app";

const TALL = { stylePath: "tests/screenshot.css" }; // (see the file)
const settle = async (page: Page) => { await page.mouse.move(0, 0); await page.evaluate(() => document.fonts.ready); };
// Another instrument or view, by its address (a new page each time: nothing carried over).
const go = async (page: Page, id: string, view: "instrument" | "fingerings" | "overview") => {
  await page.goto(`/?instrument=${id}&view=${view}`);
  await expect(page.locator("main .view")).toBeVisible();
  await settle(page);
};

test("look home", async ({ page }) => {
  await openHome(page, { [KEYS.instrument]: "alto-sax" });
  await settle(page);
  await expect(page).toHaveScreenshot("home.png", { fullPage: true });
  await page.emulateMedia({ colorScheme: "dark" });
  await settle(page);
  await expect(page).toHaveScreenshot("home-dark.png");
});

test("look home by register", async ({ page }) => {
  await openHome(page, { [KEYS.by]: "register" });
  await settle(page);
  await expect(page).toHaveScreenshot("home-registers.png", { fullPage: true });
  await page.emulateMedia({ colorScheme: "dark" });
  await settle(page);
  await expect(page.locator(".ranges-scroll")).toHaveScreenshot("home-registers-dark.png", TALL);
});

test("look instrument", async ({ page }) => {
  await open(page);
  await settle(page);
  await expect(page).toHaveScreenshot("instrument.png");
  await expect(page.locator("#registers")).toHaveScreenshot("instrument-registers.png", TALL);
  await go(page, "bb-clarinet", "instrument");
  await expect(page.locator("footer")).toHaveScreenshot("sources-clarinets.png", TALL);
});

test("look drawings", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1600 }); // (a clarinet's drawing is taller than the usual window: whole in it)
  await open(page);
  for (const id of ["flute", "piccolo", "bb-clarinet", "bass-clarinet", "bb-clarinet-german", "bass-clarinet-german", "soprano-sax", "alto-sax", "tenor-sax", "baritone-sax",
    "bb-trumpet", "piccolo-trumpet", "cornet", "flugelhorn", "mellophone", "tenor-horn", "baritone-horn", "euphonium"]) {
    await go(page, id, "instrument");
    await expect(page.locator(".mapping")).toHaveScreenshot(`key-${id}.png`, TALL);
  }
  await page.emulateMedia({ colorScheme: "dark" });
  await settle(page);
  await expect(page.locator(".mapping")).toHaveScreenshot("key-euphonium-dark.png", TALL);
  await go(page, "bb-clarinet", "instrument");
  await expect(page.locator(".mapping")).toHaveScreenshot("key-bb-clarinet-dark.png", TALL);
});

test("look a note fingered on the instrument", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1600 });
  await open(page, {}, "/?instrument=alto-sax");
  await noteSelect(page).selectOption({ label: "C5" });
  await settle(page);
  await expect(page.locator("#legend")).toHaveScreenshot("legend-sax-fingered.png", TALL);
  await go(page, "bass-clarinet", "instrument");
  await noteSelect(page).selectOption({ label: "E6" }); // (its half-hole)
  await settle(page);
  await expect(page.locator(".mapping")).toHaveScreenshot("key-bass-clarinet-fingered.png", TALL);
});

test("look fingerings", async ({ page }) => {
  await openChart(page);
  await settle(page);
  await expect(page).toHaveScreenshot("fingerings.png");
  await expect(register(page, "low")).toHaveScreenshot("low.png", TALL);
  for (const [id, part, name] of [["piccolo", "high", "piccolo-high"], ["bb-trumpet", "low", "trumpet-low"], ["piccolo-trumpet", "low", "piccolo-trumpet-low"],
    ["alto-sax", "high", "sax-high"], ["baritone-sax", "low", "baritone-low"], ["bb-clarinet", "throat", "clarinet-throat"],
    ["bass-clarinet", "altissimo", "bass-clarinet-altissimo"], ["bb-clarinet-german", "chalumeau", "german-clarinet-chalumeau"], ["euphonium", "low", "euphonium-low"]]) {
    await go(page, id, "fingerings");
    await expect(register(page, part)).toHaveScreenshot(`${name}.png`, TALL);
  }
});

test("look alternatives open, solfège, small cards", async ({ page }) => {
  await openChart(page);
  await choose(page, "alternatives", "open");
  await choose(page, "names", "solfege");
  await settle(page);
  await expect(register(page, "high")).toHaveScreenshot("high-open-solfege.png", TALL);
  await choose(page, "alternatives", "folded");
  await size(page).fill("12");
  await settle(page);
  await expect(register(page, "middle")).toHaveScreenshot("middle-small.png", TALL);
});

test("look overview", async ({ page }) => {
  await openChart(page, "overview");
  await settle(page);
  await expect(page).toHaveScreenshot("overview.png", { fullPage: true });
  for (const id of ["bb-clarinet", "alto-sax", "bb-trumpet", "euphonium"]) {
    await go(page, id, "overview");
    await expect(page.locator(".register").nth(1)).toHaveScreenshot(`overview-${id}.png`, TALL);
  }
  await go(page, "bb-clarinet", "overview");
  await size(page).fill("8");
  await settle(page);
  await expect(page.locator(".register").nth(1)).toHaveScreenshot("overview-large-clarinet.png", TALL);
});

test("look a note's card, opened", async ({ page }) => {
  await openChart(page, "overview");
  await card(page, "A#4").click();
  await expect(dialog(page)).toBeVisible();
  await settle(page);
  await expect(page).toHaveScreenshot("note-card.png");
});

test("look dark", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await openChart(page);
  await settle(page);
  await expect(page).toHaveScreenshot("fingerings-dark.png");
  await go(page, "alto-sax", "overview");
  await expect(page).toHaveScreenshot("overview-dark.png");
});

test("look phone @phone", async ({ page }) => {
  await openHome(page);
  await settle(page);
  await expect(page).toHaveScreenshot("phone-home.png");
  await by(page, "By register").click();
  await settle(page);
  await expect(page).toHaveScreenshot("phone-home-registers.png");
  await go(page, "flute", "instrument");
  await expect(page).toHaveScreenshot("phone-instrument.png");
  await go(page, "flute", "fingerings");
  await expect(page).toHaveScreenshot("phone-fingerings.png");
  await expect(card(page, "C4")).toHaveScreenshot("phone-flute-card.png", TALL);
  await go(page, "bb-clarinet", "overview");
  await expect(page).toHaveScreenshot("phone-overview.png");
  await card(page, "E3").tap();
  await expect(dialog(page)).toBeVisible();
  await settle(page);
  await expect(page).toHaveScreenshot("phone-note-card.png");
});

test("look phone drawings @phone", async ({ page }) => { // a long instrument stood up, its own layout
  await open(page);
  for (const id of ["flute", "piccolo", "bass-clarinet", "bass-clarinet-german", "bb-trumpet"]) {
    await go(page, id, "instrument");
    await expect(page.locator(".mapping")).toHaveScreenshot(`key-${id}.png`, TALL);
  }
});

test("look phone picker and a trumpet's card @phone", async ({ page }) => {
  await openChart(page, "fingerings", { [KEYS.instrument]: "bb-clarinet-german" });
  await settle(page);
  await expect(page.locator("body > header")).toHaveScreenshot("phone-picker.png");
  await go(page, "piccolo-trumpet", "fingerings");
  await expect(register(page, "low").locator("article.note").first()).toHaveScreenshot("phone-trumpet-card.png", TALL);
});
