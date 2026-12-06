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

test("model backgrounds are the page's green, and a custom color is remembered across instruments", async ({ page }) => {
  await page.goto("/?instrument=bb-trumpet&view=instrument#model");
  const frame = page.frameLocator("#model iframe");
  const model = frame.locator("model-viewer");
  // What's behind a model, and the page's green for it (whatever its lightness is set to).
  const behind = (viewer: typeof model) => viewer.evaluate(e => {
    const probe = e.ownerDocument.body.appendChild(e.ownerDocument.createElement("i"));
    probe.style.background = "var(--stage)";
    const stage = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return { model: getComputedStyle(e).backgroundColor, stage };
  });
  await expect.poll(async () => { const { model: shown, stage } = await behind(model); return shown === stage; }).toBe(true);
  await expect(frame.getByLabel("Background", { exact: true })).not.toHaveValue("#000000"); // (the controls are bound)
  await frame.getByLabel("Background", { exact: true }).fill("#41516a");
  await expect(model).toHaveCSS("background-color", "rgb(65, 81, 106)");
  await page.goto("/reviews/trumpet-model.html?instrument=piccolo-trumpet");
  await expect(page.getByLabel("Background", { exact: true })).toHaveValue("#41516a");
  await page.getByRole("button", { name: "Use the page's background" }).click();
  await expect.poll(async () => { const { model: shown, stage } = await behind(page.locator("model-viewer")); return shown === stage; }).toBe(true);
});

test("the flugelhorn guides share the B-flat model with three separate drains", async ({ page }) => {
  await page.goto("/?instrument=flugelhorn&view=instrument#model");
  const section = page.locator("main .guide > section:last-child");
  await expect(section.getByRole("heading")).toHaveText("The B♭ flugelhorn in 3D");
  const frame = section.frameLocator("iframe");
  const model = frame.locator("model-viewer");
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).loaded)).toBe(true);
  await expect(model).toHaveJSProperty("src", "./instruments/assets/flugelhorn.glb");
  const targets = new Set<string>();
  for (const name of ["First-slide water key", "Third-slide water key", "Main water key"]) {
    await frame.getByRole("button", { name, exact: true }).click();
    targets.add(await model.evaluate(e => (e as ModelViewerElement).cameraTarget));
  }
  expect(targets.size).toBe(3);
  await frame.getByRole("checkbox", { name: "Lift pads" }).check();
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).currentTime)).toBeCloseTo(.6, 2);
  await page.goto("/?instrument=eb-flugelhorn&view=instrument");
  await expect(page.locator("#model iframe")).toHaveAttribute("src", /instrument=flugelhorn$/);
  await expect(page.locator("#model h2")).toHaveText("The B♭ flugelhorn in 3D");
});

for (const [id, make, detail] of [
  ["mellophone", "YMP-204MS", "Folded third slide"],
  ["tenor-horn", "YAH-203", "Branch water key"],
  ["baritone-horn", "YBH-301", "Inner bows"],
  ["euphonium", "YEP-621S", "Fourth valve"],
]) {
  test(`the ${id} guide and drawing comparison open the same model`, async ({ page }) => {
    await page.goto(`/?instrument=${id}&view=instrument#model`);
    const section = page.locator("main .guide > section:last-child");
    await expect(section).toContainText(make);
    const frame = section.frameLocator("iframe");
    const viewer = frame.locator("model-viewer");
    await expect.poll(() => viewer.evaluate(e => (e as ModelViewerElement).loaded)).toBe(true);
    await frame.getByRole("button", { name: detail, exact: true }).click();
    const target = await viewer.evaluate(e => (e as ModelViewerElement).cameraTarget);
    await frame.getByRole("button", { name: "Main water key", exact: true }).click();
    await expect(viewer).not.toHaveJSProperty("cameraTarget", target);
    // (The braces' close-ups are a review's: in the page, not shown in the guide.)
    if (id === "mellophone") {
      await frame.locator("#receiver-brace-view").dispatchEvent("click");
      await expect(viewer).toHaveJSProperty("cameraTarget", "-.126m -.003m .008m");
      await frame.locator("#underside-view").dispatchEvent("click");
      await expect.poll(() => viewer.evaluate(e => (e as ModelViewerElement).cameraOrbit)).toContain("165deg");
      await frame.getByRole("button", { name: "Second-valve slide", exact: true }).click();
      await expect(viewer).toHaveJSProperty("cameraTarget", "-.039m -.081m .031m");
    }
    if (id === "baritone-horn") {
      await frame.locator("#receiver-brace-view").dispatchEvent("click");
      await expect(viewer).toHaveJSProperty("cameraTarget", ".058m .105m -.009m");
      await frame.getByRole("button", { name: "Second-valve slide", exact: true }).click();
      await expect(viewer).toHaveJSProperty("cameraTarget", "-.082m .015m .027m");
    }
    await frame.getByRole("checkbox", { name: /Lift cork/ }).check();
    await expect.poll(() => viewer.evaluate(e => (e as ModelViewerElement).currentTime)).toBeCloseTo(.6, 2);
    await page.goto(`/reviews/instruments/${id}.html`);
    await expect(page.locator("#model iframe")).toHaveAttribute("src", new RegExp(`instrument=${id}$`));
    await expect(page.locator("#whole-instrument figure")).toHaveCount(3);
  });
}

test("the three mellophone bottom-cap vents show the piston chamber from below", async ({ page }) => {
  await page.goto("/reviews/trumpet-model.html?instrument=mellophone");
  const viewer = page.locator("model-viewer");
  await expect.poll(() => viewer.evaluate(e => (e as ModelViewerElement).loaded)).toBe(true);
  for (const x of [-.04874, -.02447, -.00039]) {
    for (const angle of ["0deg 179deg", "-42deg 153deg", "40deg 149deg"]) {
      await viewer.evaluate(async (element, { x, angle }) => {
        const horn = element as ModelViewerElement;
        horn.cameraTarget = x + "m -.12524m 0m";
        horn.cameraOrbit = angle + " 7%";
        await horn.updateComplete;
        horn.jumpCameraToGoal();
      }, { x, angle });
      await expect.poll(() => viewer.evaluate(element => {
        const horn = element as ModelViewerElement;
        const { x, y, width, height } = horn.getBoundingClientRect();
        return horn.materialFromPoint(x + width / 2, y + height / 2)?.name;
      })).toBe("recess");
    }
  }
});

test("the mellophone mouthpiece has a visible throat and an opaque bore", async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 580 });
  await page.goto("/reviews/trumpet-model.html?instrument=mellophone");
  const viewer = page.locator("model-viewer");
  await expect.poll(() => viewer.evaluate(e => (e as ModelViewerElement).loaded)).toBe(true);
  const endOn = "-90.97deg 90deg";
  for (const orbit of [endOn, "-89deg 91deg", "-94deg 89deg"]) {
    await viewer.evaluate(async (element, angle) => {
      const horn = element as ModelViewerElement;
      // Keep the throat centered as the camera tilts past the rim of the cup.
      horn.cameraTarget = "-.2173113m -.0079324m .0284474m";
      horn.cameraOrbit = angle + " 11%";
      await horn.updateComplete;
      horn.jumpCameraToGoal();
    }, orbit);
    await expect.poll(() => viewer.evaluate(async (element, checkThroat) => {
      const frame = await createImageBitmap(await (element as ModelViewerElement).toBlob());
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 3;
      const ctx = canvas.getContext("2d")!;
      function patch(offset: number) {
        ctx.drawImage(frame, Math.floor(frame.width / 2) + offset - 1, Math.floor(frame.height / 2) - 1, 3, 3, 0, 0, 3, 3);
        return ctx.getImageData(0, 0, 3, 3).data;
      }
      const center = patch(0);
      const darkBore = center.every((v, i) => i % 4 === 3 ? v === 255 : v < 24);
      // At this zoom, 4% of the image height falls on silver just outside the throat.
      // Sample both walls so a single specular highlight cannot hide a blacked-out cup.
      const flank = Math.round(frame.height * .04);
      const visibleThroat = !checkThroat || [-flank, flank].every(offset =>
        patch(offset).every((v, i) => i % 4 === 3 ? v === 255 : v > center[i] + 20));
      frame.close();
      return darkBore && visibleThroat;
    }, orbit === endOn), { message: "Mouthpiece throat contrast and bore opacity at " + orbit }).toBe(true);
  }
});

test("switching the euphonium finish preserves the mouthpiece, camera and water-key pose", async ({ page }) => {
  await page.goto("/?instrument=euphonium&view=instrument#model");
  const frame = page.frameLocator("#model iframe");
  const viewer = frame.locator("model-viewer");
  const finish = frame.getByRole("group", { name: "Finish" });
  await frame.getByRole("button", { name: "Valve block" }).click();
  await frame.getByRole("checkbox", { name: "Lift cork" }).check();
  await expect.poll(() => viewer.evaluate(e => (e as ModelViewerElement).currentTime)).toBeCloseTo(.6, 2);
  const target = await viewer.evaluate(e => (e as ModelViewerElement).cameraTarget);
  await expect(finish.getByRole("radio", { name: "Silver plate" })).toBeChecked();
  for (const name of ["Lacquered brass", "Silver plate"]) {
    await finish.getByRole("radio", { name }).check();
    await expect.poll(() => viewer.evaluate(e => {
      const materials = (e as ModelViewerElement).model!.materials;
      return materials.some(m => m.name === "warm brass" && m.isActive);
    })).toBe(name === "Lacquered brass");
    expect(await viewer.evaluate(e => (e as ModelViewerElement).model!.getMaterialByName("plate")!.isActive)).toBe(true);
    await expect(viewer).toHaveJSProperty("cameraTarget", target);
    await expect.poll(() => viewer.evaluate(e => (e as ModelViewerElement).currentTime)).toBeCloseTo(.6, 2);
  }
});

test("the flugelhorn keeps its polished surfaces after a finish round trip", async ({ page }) => {
  await page.goto("/reviews/trumpet-model.html?instrument=flugelhorn");
  const viewer = page.locator("model-viewer");
  const finish = page.getByRole("group", { name: "Finish" });
  await expect(finish).toBeVisible();

  const goldPixels = () => viewer.evaluate(async element => {
    const horn = element as ModelViewerElement;
    const frame = await createImageBitmap(await horn.toBlob());
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 100;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(frame, 0, 0, canvas.width, canvas.height);
    frame.close();
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let gold = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 200 && data[i] - data[i + 2] > 25) gold++;
    }
    return gold;
  });
  await expect.poll(goldPixels).toBeGreaterThan(300);
  const original = await goldPixels();
  await finish.getByRole("radio", { name: "Silver plate" }).check();
  await expect.poll(goldPixels).toBeLessThan(original * .1);
  await finish.getByRole("radio", { name: "Lacquered brass" }).check();
  await expect.poll(goldPixels).toBeGreaterThan(original * .98);
});

test("the euphonium changes finish at the two mouthpipe joints", async ({ page }) => {
  await page.goto("/reviews/trumpet-model.html?instrument=euphonium");
  const finish = page.getByRole("group", { name: "Finish" });
  const viewer = page.locator("model-viewer");
  await expect(finish).toBeVisible();

  // Pick the middle of each visible piece from the front of the instrument.
  async function colorAt(target: string) {
    return viewer.evaluate(async (element, target) => {
      const horn = element as ModelViewerElement;
      horn.cameraTarget = target;
      horn.cameraOrbit = "0deg 90deg 25%";
      await horn.updateComplete;
      horn.jumpCameraToGoal();
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      const { x, y, width, height } = horn.getBoundingClientRect();
      return horn.materialFromPoint(x + width / 2, y + height / 2)!.pbrMetallicRoughness.baseColorFactor;
    }, target);
  }
  for (const name of ["Lacquered brass", "Silver plate"]) {
    await finish.getByRole("radio", { name }).check();
    const pipe = await colorAt(".094m .096m .013m");
    const receiver = await colorAt(".132m .096m -.027m");
    const cup = await colorAt(".188m .096m -.075m");
    expect(Math.max(...cup.slice(0, 3)) - Math.min(...cup.slice(0, 3))).toBeLessThan(.05);
    if (name === "Lacquered brass") {
      expect(receiver[1] - receiver[2]).toBeGreaterThan(.3);
      expect(pipe[0] - pipe[1]).toBeGreaterThan(receiver[0] - receiver[1]);
    } else {
      expect(receiver).toEqual(cup);
      expect(pipe).toEqual(cup);
    }
  }
});

test("the controls can be put away, and a view chosen again undoes a zoom by hand", async ({ page }) => {
  await page.goto("/reviews/trumpet-model.html");
  const model = page.locator("model-viewer");
  await expect.poll(() => model.evaluate(e => (e as ModelViewerElement).loaded)).toBe(true);
  const camera = () => model.evaluate(e => {
    const viewer = e as ModelViewerElement;
    return [viewer.getCameraOrbit().radius, viewer.getFieldOfView()].map(n => n.toFixed(3)).join(" ");
  });
  const front = page.getByRole("button", { name: "Above", exact: true });
  await front.click();
  await expect.poll(camera).toMatch(/ 17\.000$/);
  const framed = await camera();
  await model.hover();
  await page.mouse.wheel(0, -600);
  await expect.poll(camera).not.toBe(framed);
  await front.click(); // (the view it already was: applied again)
  await expect.poll(camera).toBe(framed);
  await page.getByRole("button", { name: "Hide controls" }).click();
  await expect(page.locator("#panel")).toBeHidden();
  await page.reload(); // (kept)
  await expect(page.locator("#panel")).toBeHidden();
  await page.getByRole("button", { name: "Show controls" }).click();
  await expect(page.getByRole("tab", { name: "Views" })).toBeVisible();
});
