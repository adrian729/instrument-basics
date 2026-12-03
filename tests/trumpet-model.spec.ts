import type { ModelViewerElement } from "@google/model-viewer";
import { expect, test } from "./app";

test("the shared trumpet guide opens its rotatable B-flat model", async ({ page }) => {
  await page.goto("/?instrument=bb-trumpet&view=instrument#model");
  const section = page.locator("main .guide > section:last-child");
  await expect(section.getByRole("heading")).toHaveText("The B♭ trumpet in 3D");
  const frame = section.frameLocator("iframe");
  const model = frame.locator("model-viewer");
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).loaded)).toBe(true);
  await frame.getByRole("button", { name: "Above", exact: true }).click();
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).getCameraOrbit().phi)).toBeCloseTo(5 * Math.PI / 180, 2);

  await frame.getByRole("button", { name: "Water keys", exact: true }).click();
  const corks = frame.getByRole("checkbox", { name: "Lift corks" });
  await corks.check();
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).currentTime)).toBeCloseTo(.6, 2);
  await corks.uncheck();
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).currentTime)).toBeCloseTo(0, 3);

  for (const id of ["c-trumpet", "d-trumpet", "eb-trumpet"]) {
    await page.goto(`/?instrument=${id}&view=instrument`);
    await expect(page.getByRole("link", { name: "3D model", exact: true })).toHaveAttribute("href", /#model$/);
    await expect(page.locator("#model iframe")).toHaveCount(1);
  }
});

test("the piccolo guide loads its four-valve model and opens its single drain", async ({ page }) => {
  await page.goto("/?instrument=piccolo-trumpet&view=instrument#model");
  const section = page.locator("main .guide > section:last-child");
  await expect(section.getByRole("heading")).toHaveText("The piccolo trumpet in 3D");
  const frame = section.frameLocator("iframe");
  const model = frame.locator("model-viewer");
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).src)).toMatch(/piccolo-trumpet\.glb$/);
  await frame.getByRole("button", { name: "Leadpipe screw" }).click();
  await expect(model).toHaveJSProperty("cameraTarget", "-.112m .009m .03m");
  await frame.getByRole("button", { name: "Water key", exact: true }).click();
  await frame.getByRole("checkbox", { name: "Lift cork", exact: true }).check();
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).currentTime)).toBeCloseTo(.6, 2);
  for (const id of ["a", "g", "f", "c"]) {
    await page.goto(`/?instrument=${id}-piccolo-trumpet&view=instrument`);
    await expect(page.locator("#model iframe")).toHaveAttribute("src", /instrument=piccolo-trumpet$/);
  }
});

test("the cornet guides use the B-flat model with separate views of the two drains", async ({ page }) => {
  await page.goto("/?instrument=cornet&view=instrument#model");
  const section = page.locator("main .guide > section:last-child");
  await expect(section.getByRole("heading")).toHaveText("The B♭ cornet in 3D");
  const frame = section.frameLocator("iframe");
  const model = frame.locator("model-viewer");
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).loaded)).toBe(true);
  await expect(model).toHaveJSProperty("src", "./instruments/assets/cornet.glb");
  await frame.getByRole("button", { name: "Main water key", exact: true }).click();
  const mainTarget = await model.evaluate(e => (e as ModelViewerElement).cameraTarget);
  await frame.getByRole("button", { name: "Third-slide water key", exact: true }).click();
  await expect(model).not.toHaveJSProperty("cameraTarget", mainTarget);
  await frame.getByRole("checkbox", { name: "Lift corks" }).check();
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).currentTime)).toBeCloseTo(.6, 2);
  for (const id of ["a-cornet", "c-cornet", "soprano-cornet"]) {
    await page.goto(`/?instrument=${id}&view=instrument`);
    await expect(page.locator("#model iframe")).toHaveAttribute("src", /instrument=cornet$/);
  }
});

test("model backgrounds follow the guide theme and remember a custom color across instruments", async ({ page }) => {
  await page.goto("/?instrument=bb-trumpet&view=instrument#model");
  const frame = page.frameLocator("#model iframe");
  const model = frame.locator("model-viewer");
  await expect(model).toHaveCSS("background-color", "rgb(245, 244, 237)");
  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(model).toHaveCSS("background-color", "rgb(36, 40, 37)");
  await frame.getByLabel("Background", { exact: true }).fill("#41516a");
  await expect(model).toHaveCSS("background-color", "rgb(65, 81, 106)");
  await page.goto("/reviews/trumpet-model.html?instrument=piccolo-trumpet");
  await expect(page.getByLabel("Background", { exact: true })).toHaveValue("#41516a");
  await page.getByRole("button", { name: "Use theme background" }).click();
  await expect(page.locator("model-viewer")).toHaveCSS("background-color", "rgb(36, 40, 37)");
});
