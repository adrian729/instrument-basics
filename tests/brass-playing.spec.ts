import type { ModelScene } from "@google/model-viewer/lib/three-components/ModelScene.js";
import type { Page } from "@playwright/test";
import { expect, test } from "./app";
import { freePitch } from "../reviews/brass-music";

// Inspect the exported scene and its actual transforms, independently of pressed-button styling.
async function pose(page: Page) {
  return page.locator("model-viewer").evaluate(el => {
    const key = Object.getOwnPropertySymbols(el).find(s => s.description === "scene")!;
    const scene = (el as unknown as Record<symbol, ModelScene>)[key];
    const result: Record<string, number> = {};
    scene.model.traverse(node => {
      const meta = node.userData.brassAction;
      if (meta?.input) {
        const stroke = node.position.clone().fromArray(meta.travel);
        result[meta.input] = Math.round(node.position.dot(stroke) / stroke.lengthSq() * 100);
      }
    });
    return result;
  });
}

for (const [model, actuators, down] of [
  ["trumpet", "v1 v2 v3 s1 s3", "v1 v3 s3"], ["cornet", "v1 v2 v3 s1 s3", "v1 v3 s3"],
  ["flugelhorn","v1 v2 v3 s3","v1 v3 s3"], ["mellophone","v1 v2 v3 s1","v1 v3"],
  ["tenor-horn","v1 v2 v3","v1 v3"], ["baritone-horn","v1 v2 v3","v1 v3"],
  ["euphonium","v1 v2 v3 v4","v4"], ["piccolo-trumpet","v1 v2 v3 v4","v4"],
]) {
  test(model + " plays its written D with the fitted hardware", async ({page}) => {
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto("/reviews/trumpet-model.html?instrument=" + model + "&note=D4");
    await expect(page.locator('[data-fingering="D4-0"]')).toHaveAttribute("aria-pressed","true");
    const expected = Object.fromEntries(actuators.split(" ").map(id => [id, down.split(" ").includes(id) ? id === "s3" ? 60 : 100 : 0]));
    expect(await pose(page)).toEqual(expected);
    await page.getByRole("button", {name:"Release all"}).click();
    expect(Object.values(await pose(page)).every(value => value === 0)).toBe(true);
  });
}

test("the brass fingering follows a held note and clears on release", async ({page}) => {
  await page.goto("/reviews/trumpet-model.html?instrument=cornet");
  await page.getByRole("tab", {name: "Notes"}).click();
  const fingering = page.locator("#fingering");
  const note = page.locator('[data-fingering="C#4-0"]');
  await expect(note).toBeEnabled();
  const prompt = await fingering.innerText();
  await note.hover();
  await page.mouse.down();
  await expect(fingering).toContainText("Third slide out");
  await expect(fingering.locator("svg")).toBeVisible();
  await page.mouse.up();
  await expect(fingering).toHaveText(prompt);
  await expect(fingering.locator("svg")).toHaveCount(0);
  await note.focus();
  await page.keyboard.down("Space");
  await expect(fingering).toContainText("Third slide out");
  await page.keyboard.up("Space");
  await expect(fingering).toHaveText(prompt);
});

test("open harmonics, slide corrections and valves are independently playable", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/reviews/trumpet-model.html?note=C%234");
  await expect(page.locator("#sounding")).toHaveText("Written C♯4 · sounds B3");
  expect((await pose(page)).s3).toBe(100);
  await page.getByRole("tab",{name:"Free play"}).click();
  await page.getByRole("button",{name:"Release all"}).click();
  await expect(page.locator('[data-touch="s1"]')).toHaveAttribute("aria-keyshortcuts", "ArrowLeft");
  await expect(page.locator('[data-touch="s3"]')).toHaveAttribute("aria-keyshortcuts", "ArrowRight");
  await page.locator("model-viewer").click({position:{x:10,y:15}});
  await page.keyboard.down("1");
  await page.keyboard.down("3");
  expect(await pose(page)).toEqual({v1:100,v2:0,v3:100,s1:0,s3:0});
  await page.keyboard.down("ArrowLeft");
  expect((await pose(page)).s1).toBe(100);
  await page.keyboard.down("ArrowRight");
  expect((await pose(page)).s3).toBe(100);
  await page.keyboard.up("ArrowLeft");
  expect((await pose(page)).s1).toBe(0);
  await page.keyboard.up("1");
  expect((await pose(page)).v3).toBe(100);
  await page.keyboard.up("3"); await page.keyboard.up("ArrowRight");
  expect((await pose(page)).s3).toBe(0);
  const harmonics = page.getByRole("group", {name: "Harmonic", exact: true});
  const preview = page.getByRole("status", {name: "Pitch on blow"});
  await expect(preview).toHaveText("Written C4 · sounds B♭3");
  await expect(harmonics.getByRole("button")).toHaveText(["2", "3", "4", "5", "6", "7", "8", "9", "10"]);
  await expect(harmonics.getByRole("button", {pressed: true})).toHaveText("2");
  await expect(page.getByRole("button", {name: "Blow", exact: true})).toBeDisabled();
  await page.getByLabel("Sound", {exact: true}).check();
  await harmonics.getByRole("button", {name: "3", exact: true}).click();
  await expect(preview).toHaveText("Written G4 · sounds F4");
  await expect(page.locator("#sounding")).toBeEmpty();
  await page.keyboard.down("Space");
  await expect(page.locator("#sounding")).toHaveText("Written G4 · sounds F4");
  await page.keyboard.down("1");
  await page.keyboard.press("ArrowUp");
  await expect(harmonics.getByRole("button", {pressed: true})).toHaveText("4");
  await expect(page.locator("#sounding")).toHaveText("Written B♭4 · sounds A♭4");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#sounding")).toHaveText("Written F4 · sounds E♭4");
  expect((await pose(page)).v1).toBe(100);
  await page.keyboard.up("1");
  await page.keyboard.up("Space");
  await expect(page.locator("#sounding")).toBeEmpty();
  await expect(preview).toHaveText("Written G4 · sounds F4");
  // Open B-flat is a published seventh-harmonic alternate. Valve 3 alone
  // has no charted position here, with or without the third slide.
  await harmonics.getByRole("button", {name: "7", exact: true}).click();
  await page.keyboard.down("ArrowRight");
  await expect(preview).toHaveText("Written B♭5 · sounds A♭5");
  await page.keyboard.down("3");
  await expect(preview).toHaveText("No documented fingering with these valves");
  await page.keyboard.up("ArrowRight");
  await expect(preview).toHaveText("No documented fingering with these valves");
  await page.keyboard.down("Space");
  await expect(page.locator("#sounding")).toBeEmpty();
  await page.keyboard.up("3");
  await expect(page.locator("#sounding")).toHaveText("Written B♭5 · sounds A♭5");
  await page.keyboard.up("Space");
  await page.getByRole("radio", {name:"Include extended"}).check();
  for (const [limit, arrow] of [["1", "ArrowDown"], ["16", "ArrowUp"]]) {
    await harmonics.getByRole("button", {name: limit, exact: true}).click();
    await page.keyboard.press(arrow);
    await expect(harmonics.getByRole("button", {pressed: true})).toHaveText(limit);
  }
  await page.getByRole("tab", {name: "Free play"}).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("tab", {name: "Notes"})).toBeFocused();
  const fundamental = 116.54, draws = new Map([["s3", .018]]);
  expect(freePitch(fundamental, 2, new Set(["v1"]), draws)).toBe(freePitch(fundamental, 2, new Set(["v1"]), new Map()));
  expect(freePitch(fundamental, 2, new Set(["v3"]), draws)).toBeLessThan(freePitch(fundamental, 2, new Set(["v3"]), new Map()));
});

