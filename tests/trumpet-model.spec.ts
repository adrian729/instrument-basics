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
  await page.goto("/?instrument=piccolo-trumpet&view=instrument");
  await expect(page.locator("#model iframe")).toHaveCount(0);
});
