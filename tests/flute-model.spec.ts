import { expect, test, type Page } from "@playwright/test";
import { FLUTE } from "../src/data/woodwinds/flute";
import { soundingRange } from "../src/lib/notes";

// The panel's tab that holds a control, and the fingering chosen in the note picker: the button pressed.
const tab = (page: Page, name: string) => page.getByRole("tab", { name }).click();
const fingered = (page: Page) => page.locator('#chart [aria-pressed="true"]');
// The keys are latched unless the option's turned off: off, a key is down for as long as it's held.
const unlatch = (page: Page) => page.getByLabel("Latch").uncheck();

test("every chart fingering seats the expected pads in the exported mechanism", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reviews/flute-model.html?range=extended");
  await expect(page.locator("#chart button").first()).toBeEnabled();

  // Independent Boehm fingering oracle. Compare the chart's finger inputs
  // with the observed pad seats; the runtime has no access to this table.
  const observed = await page
    .locator("#chart")
    .evaluate((el) => {
      const rows: Record<string, string[]> = {};
      for (const button of el.querySelectorAll<HTMLButtonElement>("[data-fingering]")) {
        button.click();
        rows[button.dataset.fingering!] = document
          .querySelector("#closed")!
          .textContent!.split(", ")
          .sort();
      }
      return rows;
    });
  const expected: Record<string, string[]> = {};
  for (const register of FLUTE) {
    for (const note of register.notes) {
      for (const [i, fingering] of note.fingerings.filter((f) => !f.only || f.only.includes("flute")).entries()) {
        const { thumb, left, right, extras, foot, eFlat, gSharp } = fingering;
        const pads: Record<string, boolean> = {
          "Upper C♯": left[0],
          "Thumb B": thumb !== null,
          A: left[1],
          "Upper G": left[2],
          "Lower G": left[2],
          "Rear G♯": !gSharp,
          "B♭":
            thumb === "Bb" || left[1] || right[0] || extras.includes("side"),
          "F♯": right.some(Boolean),
          F: right[0],
          E: right[1],
          D: right[2],
          "D trill": !extras.includes("trD"),
          "D♯ trill": !extras.includes("trD#"),
          "Foot E♭": !eFlat,
          "Foot C♯": foot.includes("lowC#") || foot.includes("lowC"),
          "Foot C": foot.includes("lowC"),
          "Foot B": foot.includes("lowB") || foot.includes("giz"),
        };
        expected[note.id + "-" + i] = Object.keys(pads)
          .filter((k) => pads[k])
          .sort();
      }
    }
  }
  expect(observed).toEqual(expected);
  // UNSW's photographed F4/F5 fingering closes eleven of the seventeen holes.
  for (const note of ["F4-0", "F5-0"]) expect(observed[note]).toHaveLength(11);
});

test("a note pressed stays fingered until it's pressed again; the keys unlatched, for as long as its button is held", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reviews/flute-model.html");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  await tab(page, "Notes");
  const g = page.locator('[data-fingering="G4-0"]');
  await g.hover();
  await page.mouse.down();
  await expect(fingered(page)).toHaveAttribute("data-fingering", "G4-0"); // (as it's pressed, not when it's let go)
  await expect(page.locator("#fingering .keys .key.down")).toHaveCount(5);
  await page.mouse.up();
  await expect(fingered(page)).toHaveAttribute("data-fingering", "G4-0");
  await g.click(); // (pressed again: let go)
  await expect(fingered(page)).toHaveCount(0);
  await expect(page.locator("#fingering")).toBeEmpty();
  await g.click();
  await page.getByRole("button", { name: "Release all" }).click();
  await expect(fingered(page)).toHaveCount(0);
  await unlatch(page);
  await g.hover();
  await page.mouse.down();
  await expect(fingered(page)).toHaveAttribute("data-fingering", "G4-0");
  await page.mouse.up();
  await expect(fingered(page)).toHaveCount(0);
});

test("two fingers can play different rings and a cancelled touch releases both @phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reviews/flute-model.html");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  await tab(page, "Free play");
  await unlatch(page);
  await page.locator('[data-touch="e"]').scrollIntoViewIfNeeded();
  const points = await page.locator('[data-touch="f"], [data-touch="e"]').evaluateAll(
    buttons => buttons.map((b, id) => {
      const rect = b.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, id };
    }),
  );
  const touch = await page.context().newCDPSession(page);
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: points });
  await expect(page.locator('[data-touch="f"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-touch="e"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#closed")).toContainText("B♭, F, E, F♯");
  await touch.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
  await expect(page.locator("#moving")).toHaveText("None");
});

test("the YPC-82 seats its fifteen pads for every piccolo fingering", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?instrument=piccolo&view=instrument#model");
  await expect(page.locator(".view.model iframe")).toHaveAttribute("src", /piccolo-model\.html$/);
  await page.goto("/reviews/piccolo-model.html?range=extended");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  await expect(page.locator("[data-touch]")).toHaveCount(13);
  const observed = await page.locator("#chart").evaluate((chart) => {
    return Object.fromEntries([...chart.querySelectorAll<HTMLButtonElement>("[data-fingering]")].map(button => {
      button.click();
      const read = (id: string) => document.querySelector(id)!.textContent!.split(", ").sort();
      return [button.dataset.fingering!, { closed: read("#closed"), open: read("#open"), pitch: read("#sounding")[0] }];
    }));
  });
  const { PICCOLO } = await import("../src/data/woodwinds/piccolo");
  for (const range of PICCOLO) for (const note of range.notes) {
    for (const [i, f] of note.fingerings.entries()) {
      const [index, a, g] = f.left;
      const [rightF, e, d] = f.right;
      const pads = [
        ["C key", index], ["Thumb B", !!f.thumb], ["Second thumb pad", !!f.thumb], ["A", a],
        ["B♭", a || rightF || f.thumb === "Bb" || f.extras.includes("side")],
        ["Upper G", g], ["Lower G", g || e], ["Rear G♯", !f.gSharp],
        ["F♯", rightF || e || d], ["F", rightF], ["E", e], ["D", d],
        ["D trill", !f.extras.includes("trD")], ["D♯ trill", !f.extras.includes("trD#")],
        ["E♭", !f.eFlat],
      ] as const;
      const actual = observed[note.id + "-" + i];
      for (const state of ["closed", "open"] as const) {
        const expected = pads.filter(([, closed]) => Boolean(closed) === (state === "closed")).map(([k]) => k).sort();
        expect(actual[state], note.id + " " + f.source).toEqual(expected.length ? expected : ["None"]);
      }
      expect(actual.pitch).toContain("sounds " + soundingRange(note.pitch, note.pitch, { steps: 7, semitones: 12 })); // (an octave up, in the usual spelling)
    }
  }
});


for (const model of ["flute", "piccolo"]) {
  test(model + " shares the playing range across Notes and Free play", async ({page}) => {
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto("/reviews/" + model + "-model.html");
    await tab(page, "Notes");
    const extended = page.getByRole("radio", {name:"Include extended"});
    const fourth = page.getByRole("radio", {name:"Fourth octave"});
    await expect(fourth).toBeHidden();
    await extended.check();
    await fourth.check();
    await expect(page.locator("#notes .register-technique, #notes a")).toHaveCount(0);
    await page.getByLabel("Latch").check();
    await page.locator('[data-fingering="D7-0"]').click();
    await expect(page.locator("#sounding")).toHaveText(model === "piccolo" ? "Written D7 · sounds D8" : "Sounds D7");
    await tab(page, "Free play");
    await expect(fourth).toBeChecked();
    await page.getByRole("radio", {name:"Standard",exact:true}).check();
    await expect(fourth).toBeHidden();
    await expect(page.getByRole("radio", {name:"First octave"})).toBeChecked();
    await expect(page.locator("#sounding")).not.toContainText("D7");
    await tab(page, "Notes");
    await expect(page.locator('[data-fingering="D7-0"]')).toBeHidden();
  });
}
