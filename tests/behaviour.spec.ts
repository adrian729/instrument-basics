// What the page does: its views (the instrument, its fingerings in full, their overview, its 3D model), the
// controls and what they remember (the instrument and the view in the address too), the instrument's keys
// fingered on its drawing, and the links to the parts of a view. (The data itself: data.spec.ts.)
// Only what would be missed is tested: no test of a colour, a size or a place on the page, which change.
import type { Locator } from "@playwright/test";
import { defaultOf, GROUPS, INSTRUMENTS, SECTIONS, instrument } from "../src/data/instruments";
import { rangeText } from "../src/lib/notes";
import {
  test, expect, open, openChart, openHome, brand, by, tile, tiles, html, stored, tab, parts, show, groupSelect, kind, kinds, system, switchButton, size, pick, choose,
  register, registers, cards, card, standard, alternatives, nameSeen, soundsSeen, pressed, dialog, drawing, diagram, shown, stuckBottom, KEYS,
  miniAlternatives, registerButtons, noteButtons, notePressed, noteButton, fingerNote, buttonName,
} from "./app";

const FLUTE = instrument("flute"), PICCOLO = instrument("piccolo");
const notesOf = (i: typeof FLUTE, extended = false) => i.registers.filter(r => extended || !r.technique).flatMap((r) => r.notes);
const part = (page: import("@playwright/test").Page, name: string) => parts(page).getByRole("link", { name, exact: true });

test.describe("the home page", () => {
  test("every instrument a card, by section and family: its drawing alone, its name, what it's in", async ({ page }) => {
    await openHome(page);
    await expect(html(page)).toHaveAttribute("data-view", "home");
    await expect(page).toHaveTitle("Instrument Basics | Fingering charts");
    await expect(page.locator("h1")).toHaveText("Fingering charts for woodwinds and brass");
    await expect(page.locator(".shelf > h2")).toHaveText(SECTIONS.map((s) => s.name));
    await expect(page.locator(".family-name")).toHaveText(["Flutes", "Clarinets, Boehm system", "Clarinets, German system", "Saxophones", "Sopranino register", "Soprano register", "Alto register", "Tenor register"]);
    await expect(tiles(page)).toHaveCount(INSTRUMENTS.length);
    // Its registers, a tag each, from high to low: its main one (two, where it's described both ways), filled with the register's colour, and each other it sounds three quarters of or more, a dot of its colour.
    await expect(tile(page, "bb-clarinet")).toHaveText("B♭ clarinetIn B♭, sounding a tone lowerRegisters: SopraninoSoprano (main)AltoTenorBaritone");
    await expect(tile(page, "eb-clarinet").locator(".voice")).toHaveText(["Sopranino (main)", "Soprano", "Alto"]);
    await expect(tile(page, "bass-clarinet").locator(".voice")).toHaveText(["Alto", "Tenor", "Baritone", "Bass (main)"]);
    await expect(tile(page, "euphonium").locator(".voice")).toHaveText(["Tenor (main)", "Baritone (main)", "Bass"]);
    await expect(tile(page, "baritone-sax").locator(".voice")).toHaveText(["Tenor", "Baritone (main)", "Bass"]);
    await expect(tile(page, "piccolo").locator(".voice")).toHaveText(["Sopranino (main)"]);
    for (const i of INSTRUMENTS) await expect(tile(page, i.id).locator(".voice.main"), i.id).toHaveCount(i.mains.length);
    // A register covered in part: half a dot (the bass clarinet's sopranino, three notes short); every note of it: a whole one.
    await expect(tile(page, "bb-trumpet").locator(".voice.part")).toHaveText(["Sopranino", "Tenor"]);
    await expect(tile(page, "bb-trumpet").locator(".voice")).toHaveText(["Sopranino", "Soprano (main)", "Alto", "Tenor"]);
    await expect(tile(page, "bb-trumpet").locator(".voice:not(.part)")).toHaveText(["Soprano (main)", "Alto"]);
    expect(await tile(page, "bb-trumpet").locator(".voice.part").first().evaluate((e) => getComputedStyle(e, "::before").backgroundImage)).toContain("linear-gradient");
    const colour = (l: Locator, pseudo?: string) => l.evaluate((e, p) => getComputedStyle(e, p).backgroundColor, pseudo);
    const tag = (id: string, name: string) => tile(page, id).locator(".voice", { hasText: name });
    const filled = await Promise.all(["Sopranino", "Soprano", "Alto", "Tenor", "Baritone", "Bass"].map((name, n) => colour(tag(["piccolo", "flute", "alto-sax", "tenor-sax", "baritone-sax", "bass-clarinet"][n], name))));
    expect(new Set(filled).size, "a colour for each register").toBe(6);
    expect(await colour(tag("bass-clarinet", "Alto"), "::before"), "a register covered: a dot of its colour").toBe(filled[2]);
    const tint = await colour(tag("bass-clarinet", "Alto"));
    expect(tint, "and a light tint of it, not its fill").not.toBe(filled[2]);
    expect(tint).not.toBe("rgba(0, 0, 0, 0)");
    expect(await colour(tag("bb-clarinet", "Soprano")), "the same register, the same colour").toBe(filled[1]);
    // A register's row, among the brass: its colour before its name.
    expect(await colour(page.locator(".family-name", { hasText: "Alto register" }), "::before")).toBe(filled[2]);
    await expect(tile(page, "bb-clarinet-german").locator(".tile-name")).toHaveText("B♭ clarinet"); // (its row says which system)
    await expect(tile(page, "flute")).toHaveText("FluteIn C, sounding as writtenRegisters: SopraninoSoprano (main)Alto");
    await expect(tile(page, "euphonium").locator(".tile-name")).toHaveText("Noncompensating euphonium");
    // The drawing alone: no key named, no inset.
    await expect(tiles(page).locator("img.sketch")).toHaveCount(INSTRUMENTS.length);
    // The site's name alone in the header, and no bar: the rest is an instrument's.
    for (const out of [".picker", ".pick.names", ".viewbar"]) await expect(page.locator(out)).toBeHidden();
    await expect(brand(page)).toHaveText("Instrument Basics");
    // A paragraph alone is as wide as the page, as the rows of cards under it are.
    const wide = (selector: string) => page.locator(selector).first().evaluate((e) => Math.round(e.getBoundingClientRect().width));
    expect(await wide(".home .lede")).toBe(await wide(".shelf"));
    await expect(page.locator(".tile-tag")).toHaveCount(0);
    await expect(page.locator("footer .sources dt")).toHaveText(["Fingerings", "Drawings", "Registers", "Music symbols"]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test("a card opens its instrument; the site's name comes back, the instrument marked; back and forward follow", async ({ page }) => {
    await openHome(page);
    await tile(page, "bb-clarinet").click();
    await expect(page).toHaveURL(/\?instrument=bb-clarinet&view=instrument$/);
    await expect(page.locator("h1")).toHaveText("The B♭ clarinet");
    await expect(kind(page, "bb-clarinet")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#announce")).toHaveText("B-flat clarinet: Instrument");
    await show(page, "Fingerings");
    await page.keyboard.press("End");
    await expect.poll(() => page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1)).toBe(true); // (the key's scroll, done)
    await brand(page).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(html(page)).toHaveAttribute("data-view", "home");
    await expect(page.locator("#announce")).toHaveText("Instrument Basics: every instrument");
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(tile(page, "bb-clarinet").locator(".tile-tag")).toHaveText("Last opened");
    await expect(page.locator(".tile-tag")).toHaveCount(1);
    // A card's link is to the view used last.
    await expect(tile(page, "alto-sax")).toHaveAttribute("href", "?instrument=alto-sax&view=fingerings");
    await page.goBack();
    await expect(html(page)).toHaveAttribute("data-instrument", "bb-clarinet");
    await expect(tab(page, "Fingerings")).toHaveAttribute("aria-current", "page");
    await page.goBack();
    await expect(tab(page, "Instrument")).toHaveAttribute("aria-current", "page");
    await page.goBack();
    await expect(html(page)).toHaveAttribute("data-view", "home");
    await page.goForward();
    await expect(page.locator("h1")).toHaveText("The B♭ clarinet");
    await page.reload();
    await expect(page.locator("h1")).toHaveText("The B♭ clarinet");
  });

  test("the address alone is the home page, whatever is remembered; but an old link to a part of the page still opens it", async ({ page }) => {
    await openHome(page, { [KEYS.instrument]: "tenor-sax", [KEYS.view]: "overview" });
    await expect(html(page)).toHaveAttribute("data-view", "home");
    await expect(tile(page, "tenor-sax").locator(".tile-tag")).toBeVisible();
    await page.goto("/#legend"); // (from before there was a home page: the key, of the instrument remembered)
    await page.reload(); // (the same page with a fragment: loaded again, as a link opened would be)
    await expect(html(page)).toHaveAttribute("data-instrument", "tenor-sax");
    await expect(html(page)).toHaveAttribute("data-view", "instrument");
    await expect(page).toHaveURL(/\?instrument=tenor-sax&view=instrument#legend$/);
    await expect(page.locator("#legend h2")).toBeInViewport();
    await page.goto("/#nothing-here");
    await page.reload();
    await expect(html(page)).toHaveAttribute("data-view", "home");
  });

  test("by register: the registers, a pitch scale with its frequencies, and every instrument's range from the highest register to the lowest", async ({ page }) => {
    await openHome(page);
    await expect(by(page, "By family")).toHaveAttribute("aria-pressed", "true");
    await by(page, "By register").focus();
    await page.keyboard.press("Enter");
    await expect(by(page, "By register")).toHaveAttribute("aria-pressed", "true");
    await expect(by(page, "By register")).toBeFocused(); // (the switch stays: only what's under it changes)
    await expect(tiles(page).first()).toBeHidden(); // (the cards are kept, put away)
    expect(await stored(page, KEYS.by)).toBe("register");
    // The registers, each over its voice's two octaves; the scale, each octave's C and its frequency.
    await expect(page.locator(".voices-part .reach-name")).toHaveText(["Sopranino", "Soprano", "Alto", "Tenor", "Baritone", "Bass"]);
    await expect(page.locator(".voices-part li").nth(1)).toHaveAttribute("title", "Soprano: C4 – C6, 262–1047 Hz");
    await expect(page.locator(".scale-mark")).toHaveText(["C1 33 Hz", "C2 65 Hz", "C3 131 Hz", "C4 262 Hz", "C5 523 Hz", "C6 1047 Hz", "C7 2093 Hz", "C8 4186 Hz"]);
    // The instruments, by register, each from the highest: a bar from the lowest note it sounds to the highest, under its drawing alone.
    await expect(page.locator(".ranges-groups .ranges-label")).toHaveText(["Sopranino", "Soprano", "Alto", "Tenor", "Baritone", "Bass"]);
    // Each register in its colour: its bar, and the rule over its instruments.
    const bars = await page.locator(".voices-part .reach").evaluateAll((all) => all.map((b) => getComputedStyle(b).backgroundColor));
    expect(new Set(bars).size).toBe(6);
    expect(await page.locator(".ranges-groups .ranges-label").evaluateAll((all) => all.map((l) => getComputedStyle(l).borderTopColor))).toEqual(bars);
    await expect(page.locator(".ranges-groups img.sketch")).toHaveCount(INSTRUMENTS.length); // (a drawing each, those of one instrument in two key systems stacked in one column)
    const column = (id: string) => page.locator(`.ranges-groups a.range-of[data-instrument="${id}"]`);
    await expect(column("bb-clarinet")).toHaveAttribute("title", "B♭ clarinet: sounding pitch. Standard D3 – F6. Extended F♯6 – G7. 147–3136 Hz");
    await expect(column("bb-clarinet").locator(".reach-end")).toHaveText(["D3", "G7"]);
    await expect(column("piccolo")).toHaveAttribute("title", "Piccolo: sounding pitch. Standard D5 – C8. Extended C♯8 – D8. 587–4699 Hz");
    // To scale: a semitone the same step everywhere, an instrument's bar against the scale's marks and the registers' bars.
    const box = async (selector: string) => (await page.locator(selector).first().boundingBox())!;
    const step = ((await box(".scale-mark:nth-child(3)")).y - (await box(".scale-mark:nth-child(4)")).y) / 12; // (C4 to C5)
    expect(step).toBeGreaterThan(4);
    const clarinet = await box('.range-of[data-instrument="bb-clarinet"] .reach'), trumpet = await box('.range-of[data-instrument="bb-trumpet"] .reach'), soprano = await box(".voices-part li:nth-child(2) .reach");
    expect(Math.abs(clarinet.height - 54 * step)).toBeLessThanOrEqual(2); // (D3 to G7: 54 notes)
    expect(Math.abs((trumpet.y + trumpet.height) - (clarinet.y + clarinet.height) - 10 * step)).toBeLessThanOrEqual(2); // (pedal E2 lies ten semitones below D3)
    expect(Math.abs(soprano.height - 25 * step)).toBeLessThanOrEqual(2); // (C4 to C6)
    expect(Math.abs((soprano.y + soprano.height) - (clarinet.y + clarinet.height) + 10 * step)).toBeLessThanOrEqual(2); // (C4, ten over D3)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    // Remembered; a bar opens its instrument; and the other way round is a click away.
    await page.reload();
    await expect(page.locator(".ranges:not(.across)")).toBeVisible();
    await column("tenor-horn").click();
    await expect(page.locator("h1")).toHaveText("The tenor horn");
    await expect(page.locator(".view-title .voice")).toHaveText(["Alto (main)", "Tenor", "Baritone", "Bass"]);
    await brand(page).click();
    await by(page, "By family").click();
    await expect(tiles(page)).toHaveCount(INSTRUMENTS.length);
    await expect(tiles(page).first()).toBeVisible();
    await expect(page.locator(".ranges:not(.across)")).toBeHidden();
  });

  test("by register on a phone: the chart scrolls sideways in its place, the page no wider than the screen @phone", async ({ page }) => {
    await openHome(page, { [KEYS.by]: "register" });
    await expect(page.locator(".ranges:not(.across)")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(await page.locator(".ranges-scroll").evaluate((e) => e.scrollWidth - e.clientWidth)).toBeGreaterThan(0);
    await page.locator('.ranges-groups .range-of[data-instrument="bass-clarinet"]').tap();
    await expect(page.locator("h1")).toHaveText("The bass clarinet");
  });
});

test.describe("an instrument's page", () => {
  test("the Instrument view of the flute: what to know, its drawing and its diagram, how to read them, its registers", async ({ page }) => {
    await open(page);
    await expect(html(page)).toHaveAttribute("data-instrument", "flute");
    await expect(html(page)).toHaveAttribute("data-view", "instrument");
    await expect(page).toHaveTitle("Instrument Basics | Flute fingering chart");
    await expect(tab(page, "Instrument")).toHaveAttribute("aria-current", "page");
    await expect(page.locator("h1")).toHaveText("The flute");
    const notes = notesOf(FLUTE, true);
    await expect(page.locator(".glance dt")).toHaveText(["Pitch", "Standard written range", "Extended · written", "Charted"]);
    await expect(page.locator(".glance dd")).toHaveText(["In C: it sounds as written", "B3 – C7", "C♯7 – G♯7", `${notes.length} notes, ${notes.reduce((sum, n) => sum + n.fingerings.length, 0)} fingerings`]);
    await expect(page.locator(".facts li")).toHaveCount(FLUTE.facts.length);
    await expect(page.locator(".facts")).toContainText("The foot joint");
    await expect(drawing(page)).toHaveAttribute("aria-label", "A drawing of the flute, its keys named");
    await expect(diagram(page)).toBeVisible();
    await expect(page.locator(".reading li")).toHaveCount(FLUTE.reading.length);
    await expect(page.locator(".reading")).toContainText("Filled is pressed, outlined is up.");
    await expect(page.locator(".view-title .voice")).toHaveText(["Sopranino", "Soprano (main)", "Alto"]);
    await expect(page.getByRole("list", { name: "Registers" }).getByRole("listitem")).toHaveCount(3);
    // Its registers on a line: the whole range, then each where it sits, one after the other, the octaves marked.
    await expect(page.locator(".rung-name")).toHaveText(["Whole range", ...FLUTE.registers.map((r) => r.name)]);
    await expect(page.locator(".rung .range").first()).toHaveText(rangeText(notes[0].pitch, notes.at(-1)!.pitch));
    await expect(page.locator(".rung").first().locator(".rung-bar")).toHaveCount(FLUTE.registers.length);
    await expect(page.locator(".ladder-octave")).toHaveText(["C4", "C5", "C6", "C7"]);
    const bars = await page.locator(".rung:not(:first-child) .rung-bar").evaluateAll((all) => all.map((b) => b.getBoundingClientRect()).map((r) => ({ left: r.left, right: r.right })));
    for (let n = 1; n < bars.length; n++) expect(Math.abs(bars[n].left - bars[n - 1].right), `register ${n + 1} starts where ${n} ends`).toBeLessThanOrEqual(3);
    const lane = (await page.locator(".rung-lane").first().boundingBox())!;
    expect(Math.abs(bars[0].left - lane.x)).toBeLessThanOrEqual(2);
    expect(Math.abs(bars.at(-1)!.right - (lane.x + lane.width))).toBeLessThanOrEqual(2);
    await expect(part(page, "Keys")).toBeVisible();
    await expect(parts(page).getByRole("link")).toHaveText(["Keys", "What to know", "Tuning", "Registers"]);
    await expect(page.locator("footer h2")).toHaveText("Sources: flutes");
    await expect(page.locator("footer .sources")).toContainText("Woodwind Fingering Guide");
  });

  test("the Fingerings view: the registers in order, every note a card, letters and the alternatives folded", async ({ page }) => {
    await open(page);
    await show(page, "Fingerings");
    await expect(page).toHaveURL(/\?instrument=flute&view=fingerings$/);
    await expect(page.locator("h1")).toHaveText("Fingerings for the flute");
    await expect(registers(page).locator("h2")).toHaveText(FLUTE.registers.filter(r => !r.technique).map((r) => r.name));
    await expect(parts(page).getByRole("link")).toHaveText(FLUTE.registers.filter(r => !r.technique).map((r) => r.nav));
    expect(await cards(page).evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.note))).toEqual(notesOf(FLUTE).map((n) => n.id));
    await expect(nameSeen(card(page, "D4"))).toHaveText("D4");
    await expect(nameSeen(card(page, "C#4"))).toHaveText("C♯4 / D♭4");
    await expect(soundsSeen(card(page, "C#4"))).toHaveText("Sounds as written");
    await expect(page.getByRole("heading", { name: "C-sharp 4 / D-flat 4" })).toBeVisible(); // (as a screen reader says it)
    await expect(page.locator("details.alternatives[open]")).toHaveCount(0);
    await expect(switchButton(page, "names", "letters")).toHaveAttribute("aria-pressed", "true");
    await expect(switchButton(page, "alternatives", "folded")).toHaveAttribute("aria-pressed", "true");
  });

  test("a diagram presses what its fingering says", async ({ page }) => {
    await openChart(page);
    const keys = standard(page, "G#4").locator("svg.keys");
    await expect(keys).toHaveAttribute("aria-label", "Press: B thumb key, left 1, left 2, left 3, G-sharp key, E-flat key");
    expect(await pressed(keys)).toEqual(["e-flat", "g-sharp", "left1", "left2", "left3", "thumb-b"]);
    await expect(standard(page, "G#4").locator(".in-words")).toHaveText("Left thumb B · 1 2 3 · G♯Right E♭");
    // The foot joint's keys.
    await expect(standard(page, "C4").locator('[data-key="low-c"]')).toHaveClass(/down/);
    await expect(standard(page, "C4").locator('[data-key="e-flat"]')).not.toHaveClass(/down/);
    await expect(standard(page, "C4").locator(".in-words")).toHaveText("Left thumb B · 1 2 3Right 1 2 3 · low C");
    await expect(standard(page, "B3").locator("svg.keys")).toHaveAttribute("aria-label", /low B key$/);
    // A trill key, pressed; the side lever and the gizmo drawn only where they're used.
    await expect(standard(page, "A#6").locator('[data-key="tr-d"]')).toHaveClass(/down/);
    await expect(standard(page, "G4").locator('[data-key="side"], [data-key="gizmo"]')).toHaveCount(0);
    await alternatives(page, "C7").locator("summary").click();
    await expect(alternatives(page, "C7").locator('[data-key="gizmo"].down')).toHaveCount(1);
  });
});

test.describe("the overview", () => {
  test("every note small: its name, its standard fingering stood up, how many alternatives it has", async ({ page }) => {
    await openChart(page, "overview");
    await expect(page.locator("h1")).toHaveText("Fingerings for the flute");
    await expect(registers(page).locator("h2")).toHaveText(FLUTE.registers.filter(r => !r.technique).map((r) => r.name));
    await expect(page.locator("main button.note.mini:not(.alternative) > svg.keys")).toHaveCount(notesOf(FLUTE).length);
    await expect(page.locator("main .fingering, main .staff, main details")).toHaveCount(0);
    await expect(nameSeen(card(page, "C#4"))).toHaveText("C♯/D♭4");
    for (const n of notesOf(FLUTE).slice(0, 16)) {
      const more = n.fingerings.length - 1;
      if (more) await expect(card(page, n.id).locator(".more")).toHaveText(`+${more}, ${more === 1 ? "1 alternative" : `${more} alternatives`}`);
      else await expect(card(page, n.id).locator(".more")).toHaveCount(0);
    }
    // The same keys pressed as on the full card; taller than wide (the flute stood up).
    expect(await pressed(card(page, "G#4"))).toEqual(["e-flat", "g-sharp", "left1", "left2", "left3", "thumb-b"]);
    const box = (await card(page, "G#4").locator("svg.keys").boundingBox())!;
    expect(box.height).toBeGreaterThan(box.width * 2);
    await expect(page.locator(".view-head")).not.toContainText("The diagram stands up");
  });

  test("its alternatives, shown by the switch: each a small card beside its note's, numbered, the count gone", async ({ page }) => {
    await openChart(page, "overview");
    const all = notesOf(FLUTE).reduce((sum, n) => sum + n.fingerings.length - 1, 0);
    await expect(miniAlternatives(page)).toHaveCount(all);
    await expect(page.locator("main .note.mini.alternative:visible")).toHaveCount(0);
    await choose(page, "alternatives", "open");
    await expect(page.locator("main .note.mini.alternative:visible")).toHaveCount(all);
    const note = notesOf(FLUTE).find((n) => n.id === "C#5")!, group = page.locator('.mini-group:has(.note[data-note="C#5"])');
    await expect(group.locator(".alt-name")).toHaveText(note.fingerings.slice(1).map((_, k) => `alt ${k + 1}`));
    await expect(card(page, "C#5").locator(".more")).toBeHidden();
    // An alternative opens its note's card, as the note does.
    await group.locator(".alternative").first().click();
    await expect(nameSeen(dialog(page))).toHaveText("C♯5 / D♭5");
  });

  test("a note opens its full card: closed by Escape, its button or a click outside, the keyboard back on the note", async ({ page }) => {
    await openChart(page, "overview");
    await card(page, "C#5").click();
    await expect(dialog(page)).toBeVisible();
    await expect(nameSeen(dialog(page))).toHaveText("C♯5 / D♭5");
    await expect(dialog(page).locator("svg.staff")).toBeVisible();
    await expect(dialog(page).locator(".fingering")).toHaveCount(instrument("flute").registers[0].notes.find((n) => n.id === "C#5")!.fingerings.length);
    await expect(dialog(page).locator(".fingering.standard .in-words")).toContainText("Left");
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();
    await expect(card(page, "C#5")).toBeFocused();
    await card(page, "D4").click();
    await expect(nameSeen(dialog(page))).toHaveText("D4");
    await dialog(page).getByRole("button", { name: "Close" }).click();
    await expect(dialog(page)).toBeHidden();
    await card(page, "D4").click();
    await page.mouse.click(5, 5);
    await expect(dialog(page)).toBeHidden();
  });
});

test.describe("the instrument's keys", () => {
  test("a note picked is fingered on the instrument and on its diagram; another takes its place; pressed again, it's let go; its card", async ({ page }) => {
    await open(page, {}, "/?instrument=alto-sax");
    expect(await pressed(diagram(page))).toEqual([]);
    expect(await pressed(drawing(page))).toEqual([]);
    await expect(shown(page)).toContainText("Point at a key");
    await expect(notePressed(page)).toHaveCount(0);
    await fingerNote(page, "C5");
    await expect(await noteButton(page, "C5")).toHaveAttribute("aria-pressed", "true");
    await expect(nameSeen(shown(page))).toHaveText("C5");
    await expect(soundsSeen(shown(page))).toHaveText("Sounds E♭4");
    await expect(shown(page).locator(".in-words")).toHaveText("Left 2Right nothing");
    expect(await pressed(diagram(page))).toEqual(["left2"]);
    expect(await pressed(drawing(page))).toEqual(["left2"]);
    expect(await drawing(page).locator(".pin.on, .leader.on").evaluateAll((els) => [...new Set(els.map((e) => (e as SVGElement).dataset.for))])).toEqual(["left2"]);
    await fingerNote(page, "C#5");
    await expect(nameSeen(shown(page))).toHaveText("C♯5 / D♭5");
    expect(await pressed(drawing(page))).toEqual([]); // (open C♯)
    await expect(notePressed(page)).toHaveCount(1); // (one note at a time)
    await fingerNote(page, "B4");
    await expect(nameSeen(shown(page))).toHaveText("B4");
    expect(await pressed(drawing(page))).toEqual(["left1"]);
    // Its card, with its alternatives.
    await fingerNote(page, "C5");
    await shown(page).getByRole("button", { name: "Its card, with 2 alternatives" }).click();
    await expect(dialog(page).locator(".fingering")).toHaveCount(3);
    await page.keyboard.press("Escape");
    // No note again (its button pressed again): every key up.
    await fingerNote(page, "C5");
    await expect(notePressed(page)).toHaveCount(0);
    await expect(shown(page)).toContainText("Point at a key");
    expect(await pressed(drawing(page))).toEqual([]);
  });

  test("a register's notes at a time, a button each: the register switched, the note fingered kept until another is", async ({ page }) => {
    await open(page);
    await expect(registerButtons(page)).toHaveText(FLUTE.registers.map(r => r.nav));
    await expect(registerButtons(page).first()).toHaveAttribute("aria-pressed", "true");
    await expect(noteButtons(page)).toHaveCount(FLUTE.registers[0].notes.length);
    const lowest = notesOf(FLUTE)[0], highest = notesOf(FLUTE, true).at(-1)!;
    await fingerNote(page, lowest.id);
    await expect(nameSeen(shown(page))).toHaveText("B3");
    // Another register: its notes, none of them pressed; the note fingered still shown.
    await registerButtons(page).last().click();
    await expect(noteButtons(page)).toHaveCount(FLUTE.registers.at(-1)!.notes.length);
    await expect(notePressed(page)).toHaveCount(0);
    await expect(nameSeen(shown(page))).toHaveText("B3");
    await fingerNote(page, highest.id);
    await expect(nameSeen(shown(page))).toHaveText("G♯7 / A♭7");
    await expect(await noteButton(page, lowest.id)).toHaveAttribute("aria-pressed", "false"); // (back in its register: let go)
    // An instrument of one register: no switch.
    const single = INSTRUMENTS.map((i) => instrument(i.id)).find((i) => i.registers.length === 1);
    if (single) {
      await page.goto(`/?instrument=${single.id}`);
      await expect(noteButtons(page)).toHaveCount(single.registers[0].notes.length);
      await expect(registerButtons(page)).toHaveCount(0);
    }
  });

  test("every note of every instrument, fingered on its drawing: the keys its diagram presses", async ({ page }) => {
    test.slow();
    await open(page);
    for (const i of INSTRUMENTS) {
      await page.goto(`/?instrument=${i.id}`);
      await expect(drawing(page)).toBeVisible();
      const { odd, fingered } = await page.evaluate(() => {
        const keys = (sel: string) => [...new Set([...document.querySelectorAll<SVGElement>(sel)].map((e) => e.dataset.key! + (e.classList.contains("half") ? " (half)" : "")))].sort().join(", ");
        const names = (sel: string) => new Set([...document.querySelectorAll<SVGElement>(sel)].map((e) => e.dataset.key!));
        const odd: string[] = [];
        let fingered = 0;
        // Every key the diagram draws is named on the drawing.
        const real = names(".real svg:not(.portrait) .key[data-key]");
        for (const k of names(".simple .key[data-key]")) if (!real.has(k)) odd.push(`not on the drawing: ${k}`);
        // Every note's button, register by register (a register's buttons are made when it's chosen).
        const registers = document.querySelectorAll(".stepper .switch button").length;
        for (let r = 0; r < registers; r++) {
          document.querySelectorAll<HTMLElement>(".stepper .switch button")[r].click();
          for (const button of document.querySelectorAll<HTMLElement>(".stepper .finger-note")) {
            button.click();
            fingered++;
            const on = keys(".real svg:not(.portrait) .key:is(.down, .half)"), simple = keys(".simple .key:is(.down, .half)");
            if (on !== simple) odd.push(`${button.textContent}: ${simple} ≠ ${on}`);
          }
        }
        return { odd, fingered };
      });
      expect(odd, i.id).toEqual([]);
      expect(fingered, `${i.id}: a button for every note`).toBe(notesOf(instrument(i.id), true).length);
    }
  });

  test("a key pointed at is lit on the instrument and on its diagram, the rest dimmed; tapped, it stays", async ({ page }) => {
    await open(page, {}, "/?instrument=bb-trumpet");
    const mapping = page.locator(".mapping");
    await diagram(page).locator('[data-key="valve2"]').hover();
    await expect(mapping).toHaveClass(/linking/);
    await expect(drawing(page).locator('.key[data-key="valve2"]')).toHaveClass(/lit/);
    await expect(drawing(page).locator('.key[data-key="valve1"]')).not.toHaveClass(/lit/);
    await expect(drawing(page).locator('.key[data-key="valve1"]')).toHaveCSS("opacity", "0.25");
    await page.mouse.move(0, 0);
    await expect(mapping).not.toHaveClass(/linking/);
    await drawing(page).locator('.key[data-key="valve3"]').click();
    await page.mouse.move(0, 0);
    await expect(diagram(page).locator('[data-key="valve3"]')).toHaveClass(/lit/);
    await fingerNote(page, "C4"); // (a new diagram: still lit)
    await expect(diagram(page).locator('[data-key="valve3"]')).toHaveClass(/lit/);
    await drawing(page).locator('.key[data-key="valve3"]').click();
    await page.mouse.move(0, 0);
    await expect(mapping).not.toHaveClass(/linking/);
  });

  test("a register's link opens the Fingerings view at it, and back comes back", async ({ page }) => {
    await open(page);
    await page.locator(".ladder").getByRole("link", { name: "Third octave" }).click();
    await expect(page).toHaveURL(/\?instrument=flute&view=fingerings#high$/);
    await expect(tab(page, "Fingerings")).toHaveAttribute("aria-current", "page");
    await expect(register(page, "high").locator("h2")).toBeInViewport();
    await expect(part(page, "3rd")).toHaveAttribute("aria-current", "location");
    await page.goBack();
    await expect(page.locator("h1")).toHaveText("The flute");
    await expect(tab(page, "Instrument")).toHaveAttribute("aria-current", "page");
    await page.goForward();
    await expect(html(page)).toHaveAttribute("data-view", "fingerings");
    await expect(page).toHaveURL(/#high$/);
  });
});

test.describe("the views", () => {
  test("a view's tab: in the address, remembered, and back comes back to the view left", async ({ page }) => {
    await open(page);
    await show(page, "Overview");
    await expect(page).toHaveURL(/\?instrument=flute&view=overview$/);
    await expect(html(page)).toHaveAttribute("data-view", "overview");
    expect(await stored(page, KEYS.view)).toBe("overview");
    await show(page, "Fingerings");
    await page.goBack();
    await expect(tab(page, "Overview")).toHaveAttribute("aria-current", "page");
    await page.goBack();
    await expect(tab(page, "Instrument")).toHaveAttribute("aria-current", "page");
    await expect(page.locator("h1")).toHaveText("The flute");
    await page.goForward();
    await page.reload();
    await expect(tab(page, "Overview")).toHaveAttribute("aria-current", "page");
    await page.goto("/?instrument=flute");
    await expect(html(page)).toHaveAttribute("data-view", "overview"); // (the one shown last)
    // The tabs are links, to the instrument shown: one can be opened elsewhere.
    await expect(tab(page, "Fingerings")).toHaveAttribute("href", "?instrument=flute&view=fingerings");
  });

  test("a link to a view of an instrument opens it, and it's remembered", async ({ page }) => {
    await open(page, { [KEYS.instrument]: "flute" }, "/?instrument=piccolo&view=fingerings#high");
    await expect(kind(page, "piccolo")).toHaveAttribute("aria-pressed", "true");
    await expect(tab(page, "Fingerings")).toHaveAttribute("aria-current", "page");
    await expect(register(page, "high").locator("h2")).toBeInViewport();
    await expect(cards(page)).toHaveCount(notesOf(PICCOLO).length);
    await page.goto("/");
    await expect(tile(page, "piccolo").locator(".tile-tag")).toBeVisible();
    await expect(tile(page, "piccolo")).toHaveAttribute("href", "?instrument=piccolo&view=fingerings");
    await page.goto("/?instrument=flute");
    await expect(html(page)).toHaveAttribute("data-view", "fingerings");
  });

  test("an address with no view: the one its fragment is in, else the one remembered", async ({ page }) => {
    await open(page, {}, "/?instrument=flute#extreme"); // (an old link to a register: its chart)
    await expect(html(page)).toHaveAttribute("data-view", "fingerings");
    await expect(register(page, "extreme").locator("h2")).toBeInViewport();
    await show(page, "Overview");
    await page.goto("/?instrument=flute#extreme");
    await expect(html(page)).toHaveAttribute("data-view", "overview");
    await expect(register(page, "extreme").locator("h2")).toBeInViewport();
    await page.goto("/?instrument=tenor-sax#legend"); // (an old link to the key)
    await expect(html(page)).toHaveAttribute("data-view", "instrument");
    await expect(page).toHaveURL(/#legend$/);
    await expect(page.locator("#legend h2")).toBeInViewport();
  });

  test("from one chart view to the other, the register being read stays; the Instrument view from its top", async ({ page }) => {
    await openChart(page);
    await part(page, "3rd").click();
    await expect(part(page, "3rd")).toHaveAttribute("aria-current", "location");
    await expect(register(page, "high").locator("h2")).toBeInViewport();
    await show(page, "Overview");
    await expect(register(page, "high").locator("h2")).toBeInViewport();
    await expect(part(page, "3rd")).toHaveAttribute("aria-current", "location");
    await expect(page).toHaveURL(/view=overview#high$/);
    await show(page, "Instrument");
    await expect(page.locator("h1")).toBeInViewport();
    await expect(page).toHaveURL(/view=instrument$/);
    // From a chart's top, the other's top.
    await show(page, "Fingerings");
    await show(page, "Overview");
    await expect(page).toHaveURL(/view=overview$/);
    await expect(page.locator("h1")).toBeInViewport();
  });

  test("another instrument: the same view, a register's fragment dropped", async ({ page }) => {
    await openChart(page, "fingerings", {}, "/?instrument=flute#high");
    await pick(page, "flutes", "piccolo");
    await expect(page).toHaveURL(/\?instrument=piccolo&view=fingerings$/);
    await expect(page.locator("h1")).toHaveText("Fingerings for the piccolo");
    await show(page, "Instrument");
    await pick(page, "trumpets", "bb-trumpet");
    await expect(page.locator("h1")).toHaveText("The B♭ trumpet");
    await expect(page).toHaveTitle("Instrument Basics | B♭ trumpet fingering chart");
  });

  test("the 3D model: a tab where the instrument has one, its page in a frame; an old link to it still opens it", async ({ page }) => {
    await open(page, {}, "/?instrument=bb-trumpet&view=instrument#model"); // (it was the Instrument view's last part)
    await expect(page).toHaveURL(/\?instrument=bb-trumpet&view=model$/);
    await expect(page.locator(".view.model iframe")).toHaveAttribute("src", /trumpet-model\.html/);
    // An instrument without one: no tab, and the Instrument view in its place.
    await pick(page, "clarinets", "bb-clarinet");
    await expect(page.getByRole("link", { name: "3D model", exact: true })).toBeHidden();
    await expect(page.locator("h1")).toHaveText("The B♭ clarinet");
  });
});

test.describe("the controls", () => {
  test("every instrument is in the picker: its group in the list, then its kind", async ({ page }) => {
    await open(page);
    await expect(groupSelect(page).locator("optgroup")).toHaveCount(SECTIONS.length);
    for (const [i, s] of SECTIONS.entries()) {
      await expect(groupSelect(page).locator("optgroup").nth(i)).toHaveAttribute("label", s.name);
      await expect(groupSelect(page).locator("optgroup").nth(i).locator("option")).toHaveText(s.groups.map((g) => g.name));
    }
    expect(SECTIONS.map((s) => s.name)).toEqual(["Woodwinds", "Brass"]);
    for (const g of GROUPS) {
      await groupSelect(page).selectOption(g.id);
      await expect(html(page)).toHaveAttribute("data-instrument", defaultOf(g));
      const each = [...new Set(g.instruments.map((i) => i.kind))]; // (each once: the clarinets' in two systems)
      if (each.length > 1) await expect(kinds(page)).toHaveText(each);
      else await expect(kinds(page)).toHaveCount(0);
    }
    // Each kind, shown: its name over the view.
    for (const i of INSTRUMENTS.filter((i) => !i.system || i.system === "Boehm")) {
      await pick(page, i.group, i.id);
      await expect(page.locator("h1")).toHaveText(`The ${i.name}`);
    }
  });

  test("the clarinets' key system: Boehm or German, the same kind in each, the bass clarinet too", async ({ page }) => {
    await openChart(page, "fingerings", { [KEYS.instrument]: "bb-clarinet" });
    await expect(system(page, "Boehm")).toHaveAttribute("aria-pressed", "true");
    await system(page, "German").click();
    await expect(html(page)).toHaveAttribute("data-instrument", "bb-clarinet-german");
    await expect(page).toHaveURL(/instrument=bb-clarinet-german/);
    await expect(page.locator("h1")).toContainText("German-system B♭ clarinet");
    // Its own keys: the double F/C sliver, and the left pinky's levers; low E with both pinkies.
    await expect(card(page, "E3").locator('svg.keys [data-key="left-e"].down')).toHaveCount(1);
    await expect(card(page, "E3").locator('svg.keys [data-key="right-f"].down')).toHaveCount(1);
    await expect(card(page, "F4").locator('[data-key="sliver-f"]')).not.toHaveCount(0);
    // A kind keeps the system, the bass clarinet's too; the system keeps the kind.
    await kind(page, "a-clarinet-german").click();
    await expect(html(page)).toHaveAttribute("data-instrument", "a-clarinet-german");
    await kind(page, "bass-clarinet-german").click();
    await expect(html(page)).toHaveAttribute("data-instrument", "bass-clarinet-german");
    await expect(system(page, "German")).toHaveAttribute("aria-pressed", "true");
    await system(page, "Boehm").click();
    await expect(html(page)).toHaveAttribute("data-instrument", "bass-clarinet");
  });

  test("each group comes back to the kind last chosen in it, or the one a link opened", async ({ page }) => {
    await open(page);
    await kind(page, "piccolo").click();
    await pick(page, "trumpets", "c-trumpet");
    await groupSelect(page).selectOption("flutes");
    await expect(html(page)).toHaveAttribute("data-instrument", "piccolo");
    await page.reload();
    await groupSelect(page).selectOption("trumpets");
    await expect(html(page)).toHaveAttribute("data-instrument", "c-trumpet");
    await expect(groupSelect(page)).toHaveValue("trumpets");
    // A link's instrument becomes its group's kind, over the one remembered.
    await page.goto("/?instrument=bb-trumpet");
    await pick(page, "flutes", "flute");
    await groupSelect(page).selectOption("trumpets");
    await expect(html(page)).toHaveAttribute("data-instrument", "bb-trumpet");
  });

  test("solfège names, everywhere, remembered, and kept when the instrument changes", async ({ page }) => {
    await openChart(page);
    await choose(page, "names", "solfege");
    await expect(html(page)).toHaveAttribute("data-names", "solfege");
    await expect(nameSeen(card(page, "D4"))).toHaveText("Re");
    await expect(nameSeen(card(page, "A#4"))).toHaveText("La♯ / Si♭");
    await expect(soundsSeen(card(page, "D4"))).toHaveText("Sounds as written");
    await pick(page, "flutes", "piccolo");
    await expect(nameSeen(card(page, "D4"))).toHaveText("Re");
    await expect(soundsSeen(card(page, "D4"))).toHaveText("Sounds an octave higher");
    await page.reload();
    await expect(switchButton(page, "names", "solfege")).toHaveAttribute("aria-pressed", "true");
    await expect(nameSeen(card(page, "G4"))).toHaveText("Sol");
    await show(page, "Overview");
    await expect(nameSeen(card(page, "A#4"))).toHaveText("La♯/Si♭");
    // The Instrument view's notes: solfège has no octaves (the register's switch has them).
    await show(page, "Instrument");
    await expect(buttonName(await noteButton(page, "D4"))).toHaveText("Re");
    await fingerNote(page, "G4");
    await expect(nameSeen(shown(page))).toHaveText("Sol");
    await choose(page, "names", "letters");
    await expect(await noteButton(page, "G4")).toHaveAttribute("aria-pressed", "true"); // (the note picked, kept)
    await expect(buttonName(await noteButton(page, "G4"))).toHaveText("G4");
    await expect(nameSeen(shown(page))).toHaveText("G4");
  });

  test("the alternatives: folded, opened one by one, or all shown, remembered", async ({ page }) => {
    await openChart(page);
    const alt = alternatives(page, "A#4");
    await expect(alt.locator("summary")).toHaveText("2 alternatives");
    await expect(alt.locator(".fingering")).toHaveCount(0); // (drawn when they're opened)
    await alt.locator("summary").click();
    await expect(alt.locator(".fingering")).toHaveCount(2);
    await expect(alt.locator(".fingering").first()).toBeVisible();
    await choose(page, "alternatives", "open");
    await expect(page.locator("details.alternatives:not([open])")).toHaveCount(0);
    await expect(page.locator("main .fingering")).toHaveCount(notesOf(FLUTE).reduce((sum, n) => sum + n.fingerings.length, 0));
    await pick(page, "flutes", "piccolo"); // the new chart's, shown too
    await expect(page.locator("details.alternatives:not([open])")).toHaveCount(0);
    await expect(page.locator("main .fingering")).toHaveCount(notesOf(PICCOLO).reduce((sum, n) => sum + n.fingerings.length, 0));
    await page.reload();
    await expect(switchButton(page, "alternatives", "open")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("details.alternatives:not([open])")).toHaveCount(0);
    await choose(page, "alternatives", "folded");
    await expect(page.locator("details.alternatives[open]")).toHaveCount(0);
  });

  test("the card size: as many cards to a row as fit, each view's own, remembered", async ({ page }) => {
    await openChart(page);
    const columns = () => page.locator("#low .notes").evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
    const diagramWidth = async () => (await standard(page, "C4").locator("svg.keys").boundingBox())!.width;
    await expect(size(page)).toHaveValue("19.5");
    expect(await columns()).toBe(3);
    const wide = await diagramWidth();
    await size(page).fill("12");
    expect(await columns()).toBe(5);
    expect(await diagramWidth()).toBeLessThan(wide * 0.7); // (the diagrams with the cards)
    expect(await stored(page, "instrument-basics-size-fingerings")).toBe("12");
    await size(page).fill("32");
    expect(await columns()).toBe(2);
    expect(await diagramWidth()).toBeGreaterThan(wide * 1.3);
    // The overview's is its own.
    await show(page, "Overview");
    await expect(size(page)).toHaveValue("4.5");
    expect(await columns()).toBe(14);
    await size(page).fill("9");
    expect(await columns()).toBe(7);
    await page.reload();
    await expect(size(page)).toHaveValue("9");
    await show(page, "Fingerings");
    await expect(size(page)).toHaveValue("32");
    // The keyboard's arrows move it.
    await size(page).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(size(page)).toHaveValue("31.5");
  });

  test("a stored value that isn't a choice falls back to the default", async ({ page }) => {
    await open(page, {
      [KEYS.instrument]: "tuba", [KEYS.view]: "sideways", [KEYS.names]: "klingon", [KEYS.alternatives]: "none",
      "instrument-basics-size-fingerings": "900", "instrument-basics-size-overview": "tiny", "instrument-basics-kinds": "null",
    }, "/?instrument=oboe&view=upside-down");
    await expect(html(page)).toHaveAttribute("data-view", "home"); // (no instrument the page has: the home page)
    await expect(page).toHaveURL(/\/$/); // (what the address named and isn't, taken out of it)
    await expect(page.locator(".tile-tag")).toHaveCount(0);
    await tile(page, "flute").click();
    await expect(html(page)).toHaveAttribute("data-instrument", "flute");
    await expect(html(page)).toHaveAttribute("data-view", "instrument");
    await expect(switchButton(page, "names", "letters")).toHaveAttribute("aria-pressed", "true");
    await show(page, "Fingerings");
    await expect(switchButton(page, "alternatives", "folded")).toHaveAttribute("aria-pressed", "true");
    await expect(size(page)).toHaveValue("19.5");
    await show(page, "Overview");
    await expect(size(page)).toHaveValue("4.5");
    await pick(page, "saxophones", "alto-sax");
  });

  test("storage blocked: a link's instrument and view still shown, and each group's kind still remembered", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } }));
    await page.goto("/?instrument=tenor-sax&view=fingerings");
    await expect(page.locator("h1")).toHaveText("Fingerings for the tenor saxophone");
    await pick(page, "flutes", "piccolo");
    await groupSelect(page).selectOption("saxophones");
    await expect(html(page)).toHaveAttribute("data-instrument", "tenor-sax");
    await groupSelect(page).selectOption("flutes");
    await expect(html(page)).toHaveAttribute("data-instrument", "piccolo");
    await choose(page, "names", "solfege");
    await show(page, "Overview");
    await size(page).fill("6");
    await expect(nameSeen(card(page, "D4"))).toHaveText("Re");
  });
});

test.describe("the page", () => {
  test("odd addresses: a malformed fragment, a fragment that's nowhere on the page", async ({ page }) => {
    await page.goto("/?instrument=alto-sax&view=fingerings#%");
    await expect(card(page, "D5")).toBeVisible();
    await expect(page).toHaveURL(/\?instrument=alto-sax&view=fingerings$/);
    await page.goto("/?instrument=tenor-sax&view=fingerings#chalumeau"); // (a clarinet's register)
    await expect(card(page, "D5")).toBeVisible();
    await expect(page).toHaveURL(/\?instrument=tenor-sax&view=fingerings$/);
  });

  test("the links to a chart's registers: the one being read marked, a link scrolls to its register under what's stuck", async ({ page }) => {
    await openChart(page);
    await expect(parts(page).locator("[aria-current]")).toHaveCount(0); // (above the first)
    await part(page, "3rd").click();
    await expect(page).toHaveURL(/#high$/);
    await expect(register(page, "high").locator("h2")).toBeInViewport();
    await expect(part(page, "3rd")).toHaveAttribute("aria-current", "location");
    await expect(parts(page).locator("[aria-current]")).toHaveCount(1);
    await expect.poll(async () => (await register(page, "high").evaluate((e) => e.getBoundingClientRect().top)) - (await stuckBottom(page))).toBeGreaterThanOrEqual(0);
    await expect.poll(async () => (await register(page, "high").evaluate((e) => e.getBoundingClientRect().top)) - (await stuckBottom(page))).toBeLessThan(40);
    await page.goBack();
    await expect(page).not.toHaveURL(/#high$/);
  });

  test("another instrument or view announced to screen readers", async ({ page }) => {
    await open(page);
    await expect(page.locator("#announce")).toHaveText("");
    await pick(page, "trumpets", "bb-trumpet");
    await expect(page.locator("#announce")).toHaveText("B-flat trumpet: Instrument");
    await show(page, "Fingerings");
    await expect(page.locator("#announce")).toHaveText("B-flat trumpet: Fingerings");
  });

  test("the keyboard's focus on a control that's stuck at the top doesn't move the page; one under what's stuck comes out from under it", async ({ page }) => {
    await openChart(page, "fingerings", {}, "/?instrument=flute");
    await page.emulateMedia({ reducedMotion: "reduce" });
    const at = () => page.evaluate(() => Math.round(scrollY));
    await page.evaluate(() => scrollTo({ top: 3000, behavior: "instant" }));
    for (const control of [tab(page, "Overview"), part(page, "2nd"), groupSelect(page), switchButton(page, "names", "solfege")]) {
      await control.focus();
      expect(await at()).toBe(3000);
      await control.evaluate((e) => e.scrollIntoView({ block: "nearest" }));
      expect(await at()).toBe(3000);
    }
    await tab(page, "Instrument").focus();
    await page.keyboard.press("Tab"); // (from tab to tab, with the keyboard)
    expect(await at()).toBe(3000);
    // A card's alternatives, above the window: focused, it's scrolled to, clear of the header and the bar.
    const summary = page.locator("main summary").first();
    await summary.focus();
    expect(await at()).toBeLessThan(3000);
    expect(await summary.evaluate((e) => e.getBoundingClientRect().top) - (await stuckBottom(page))).toBeGreaterThanOrEqual(0);
  });

  test("on a phone no view of any instrument is wider than the screen, down to a small one @phone", async ({ page }) => {
    test.slow();
    await open(page);
    for (const width of [412, 320]) {
      await page.setViewportSize({ width, height: 800 });
      for (const i of INSTRUMENTS) {
        await page.goto(`/?instrument=${i.id}&view=instrument`);
        for (const name of ["Instrument", "Fingerings", "Overview"] as const) {
          await show(page, name);
          expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${i.id}: ${name} at ${width}`).toBeLessThanOrEqual(0);
        }
      }
    }
  });
});

test("full and compact charts share pitch order and keep extended techniques on the full chart", async ({page}) => {
  await openChart(page, "fingerings", {}, "/?instrument=bb-trumpet");
  const extended = page.getByRole("button", {name:"Include extended"});
  await expect(cards(page).first()).toHaveAttribute("data-note", "F#3");
  await extended.click();
  await expect(cards(page).first()).toHaveAttribute("data-note", "F#2");
  await expect(cards(page).last()).toHaveAttribute("data-note", "C7");
  await expect(page.locator("#pedals .register-technique a").first()).toBeVisible();
  const order = await cards(page).evaluateAll(ns => ns.map(n => n.getAttribute("data-note")));
  await show(page, "Overview");
  await expect(extended).toHaveAttribute("aria-pressed", "true");
  expect(await cards(page).evaluateAll(ns => ns.map(n => n.getAttribute("data-note")))).toEqual(order);
  await expect(page.locator("main .register-technique, section.register .about")).toHaveCount(0);
  await page.getByRole("button", {name:"Standard",exact:true}).click();
  await expect(cards(page).first()).toHaveAttribute("data-note", "F#3");
});
