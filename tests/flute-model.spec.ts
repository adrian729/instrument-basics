import { expect, test, type Page } from "@playwright/test";
import type { ModelViewerElement } from "@google/model-viewer";
import type { ModelScene } from "@google/model-viewer/lib/three-components/ModelScene.js";
import type { Mesh } from "three";
import { FLUTE } from "../src/data/woodwinds/flute";

// The panel's tab that holds a control, and a fingering chosen in the note
// picker: the keys latched, so that it stays; its octave, then its button. The one chosen is the button pressed.
const tab = (page: Page, name: string) => page.getByRole("tab", { name }).click();
async function finger(page: Page, id: string) {
  await tab(page, "Notes");
  await page.getByLabel("Latch").check();
  const button = page.locator(`#chart [data-fingering="${id}"]`);
  await page.locator(`#octaves input[value="${await button.evaluate((b) => b.closest<HTMLElement>("[data-register]")!.dataset.register)}"]`).check();
  await button.click();
}
const fingered = (page: Page) => page.locator('#chart [aria-pressed="true"]');
// The keys are latched unless the option's turned off: off, a key is down for as long as it's held.
const unlatch = (page: Page) => page.getByLabel("Latch").uncheck();

test("the concert flute guide and its comparison open the YFL-482H with flute-specific views", async ({
  page,
}) => {
  await page.goto("/?instrument=flute&view=instrument#model");
  const section = page.locator("#model");
  await expect(section.getByRole("heading")).toHaveText(
    "The concert flute in 3D",
  );
  const frame = section.frameLocator("iframe");
  const viewer = frame.locator("model-viewer");
  await expect
    .poll(() => viewer.evaluate((e) => (e as ModelViewerElement).loaded))
    .toBe(true);
  await frame.getByRole("tab", { name: "Views" }).click();
  await frame.getByRole("button", { name: "Thumb keys" }).click();
  await expect
    .poll(() =>
      viewer.evaluate((e) => (e as ModelViewerElement).getCameraTarget().z),
    )
    .toBeCloseTo(-0.01, 3);
  await frame.getByRole("button", { name: "B foot" }).click();
  await expect
    .poll(() =>
      viewer.evaluate((e) => (e as ModelViewerElement).getCameraTarget().x),
    )
    .toBeCloseTo(0.261, 3);
  await frame.getByRole("button", { name: "Foot controls" }).click();
  await expect
    .poll(() =>
      viewer.evaluate((e) => (e as ModelViewerElement).getCameraTarget().x),
    )
    .toBeCloseTo(0.216, 3);

  await page.goto("/reviews/instruments/flute.html");
  await expect(page.locator("iframe.model-view")).toHaveAttribute(
    "src",
    /\/reviews\/flute-model\.html\?instrument=alto-flute$/,
  );
  await expect(page.locator("#foot-controls figcaption")).toHaveText([
    "Previous model",
    "Yamaha photograph",
    "Revised model",
  ]);
  await expect(page.locator("#side-b-flat-lever img")).toBeVisible();
  const comparison = page.locator("#thumb-and-foot-fingerings img");
  await comparison.scrollIntoViewIfNeeded();
  await expect.poll(() => comparison.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(1280);
  await page.goto("/reviews/flute-model.html?view=side-b-flat");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  await expect.poll(() => page.locator("model-viewer").evaluate(
    (el) => (el as ModelViewerElement).getCameraTarget().x,
  )).toBeCloseTo(0.0975, 3);
  await tab(page, "Free play");
  await page.getByLabel("Latch").check();
  await page.getByRole("button", { name: "Side B♭", exact: true }).click();
  await expect(page.locator("#moving")).toHaveText("Left-hand B-flat steel");
  await expect(page.locator("#closed")).toContainText("B♭");
  await expect(page.locator("#open")).toContainText("F♯");
  await page.goto("/reviews/flute-model.html?view=lip-plate");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  await expect
    .poll(() =>
      page
        .locator("model-viewer")
        .evaluate((el) => (el as ModelViewerElement).getCameraTarget().x),
    )
    .toBeCloseTo(-0.28, 3);
  // A model is shared as a drawing is: the alto flute has the concert flute's, both piccolos the piccolo's.
  for (const [id, model] of [["alto-flute", /flute-model\.html\?instrument=alto-flute$/], ["piccolo", /piccolo-model\.html$/], ["db-piccolo", /piccolo-model\.html\?instrument=db-piccolo$/]] as const) {
    await page.goto("/?instrument=" + id + "&view=instrument");
    await expect(page.locator("#model iframe")).toHaveAttribute("src", model);
  }
});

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

test("lifting the B-natural thumb blade to play C5 leaves the other fingers in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reviews/flute-model.html?view=thumb&note=B4");
  await expect(fingered(page)).toHaveAttribute("data-fingering", "B4-0");
  const pressed = page.locator('#touches [aria-pressed="true"]');
  const snapshot = () => page.locator("model-viewer").evaluate((el) => {
    const flute = el as ModelViewerElement;
    const key = Object.getOwnPropertySymbols(flute).find(s => s.description === "scene")!;
    const scene = (flute as unknown as Record<symbol, ModelScene>)[key];
    scene.updateMatrixWorld(true);
    const parts = new Map<string, typeof scene.model>();
    scene.model.traverse(node => parts.set(node.userData.name, node as typeof scene.model));
    function point(name: string) {
      const part = parts.get(name);
      if (!part) throw new Error("Missing " + name);
      const local = part.userData.fingerPad?.center ?? part.userData.padSeat[0].points[0];
      return scene.model.worldToLocal(part.localToWorld(part.position.clone().fromArray(local))).toArray();
    }
    const patch = scene.model.getObjectByName("Finger contact thumb")!;
    return {
      blade: point("B natural thumb touch"), pad: point("Thumb B pad"),
      bb: point("Briccialdi B-flat thumb touch"), marker: patch.visible,
      finger: scene.model.worldToLocal(patch.getWorldPosition(patch.position.clone())).toArray(),
    };
  });
  const held = await snapshot();
  expect(await pressed.allTextContents()).toEqual(["Thumb B", "Index C", "E♭ paddle"]);
  expect(held.marker).toBe(true);
  const mm = (a: number[], b: number[]) => 1000 * Math.hypot(...a.map((v, i) => v - b[i]));
  expect(mm(held.blade, held.finger)).toBeLessThan(.02);
  await finger(page, "C5-0");
  const up = await snapshot();
  expect(await pressed.allTextContents()).toEqual(["Index C", "E♭ paddle"]);
  expect(up.marker).toBe(false);
  expect(mm(held.blade, up.blade)).toBeGreaterThan(1.7);
  expect(mm(held.pad, up.pad)).toBeGreaterThan(2);
  expect(mm(held.bb, up.bb)).toBeLessThan(.01);
  await page.getByLabel("Finger marks").uncheck();
  await finger(page, "B4-0");
  const unmarked = await snapshot();
  expect(unmarked.marker).toBe(false);
  expect(mm(unmarked.blade, held.blade)).toBeLessThan(.01);
});

test("one little finger spans both rollers for low B and uses the separate gizmo for high C", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reviews/flute-model.html?view=foot-controls&range=extended");
  const foot = ["Foot C♯", "Foot C", "Foot B"];
  const closedFoot = async () => (await page.locator("#closed").textContent())!.split(", ").filter(p => foot.includes(p));
  const b = page.locator('[data-touch="b"]');
  await tab(page, "Free play");
  await unlatch(page);
  await b.focus();
  await page.keyboard.down("Space");
  expect(await closedFoot()).toEqual(foot);
  await page.keyboard.up("Space");
  expect(await closedFoot()).toEqual([]);
  for (const id of ["B3-0", "B6-1", "D7-2", "F7-1"]) {
    await finger(page, id);
    expect(await closedFoot(), id).toEqual(foot);
    await expect(b).toHaveAttribute("aria-pressed", "true");
  }
  await finger(page, "C7-0");
  await expect(page.locator('[data-touch="gizmo"]')).toHaveAttribute("aria-pressed", "true");
  expect(await closedFoot()).toEqual(["Foot B"]);
});

async function removeModelPart(page: Page, name: string, model = "flute") {
  await page.route(`**/assets/${model}.glb`, async (route) => {
    const response = await route.fetch();
    const glb = await response.body();
    const length = glb.readUInt32LE(12);
    const doc = JSON.parse(glb.toString("utf8", 20, 20 + length));
    const part = doc.nodes.findIndex(
      (n: { name: string }) => n.name === name,
    );
    expect(part).toBeGreaterThan(0);
    for (const n of doc.nodes)
      if (n.children)
        n.children = n.children.filter((id: number) => id !== part);
    const json = Buffer.from(JSON.stringify(doc));
    const padded = Buffer.alloc(Math.ceil(json.length / 4) * 4, 0x20);
    json.copy(padded);
    const patched = Buffer.concat([
      glb.subarray(0, 20),
      padded,
      glb.subarray(20 + length),
    ]);
    patched.writeUInt32LE(patched.length, 8);
    patched.writeUInt32LE(padded.length, 12);
    await route.fulfill({ contentType: "model/gltf-binary", body: patched });
  });
}

test("removing the pickup cork separates the C roller from the C-sharp pad", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await removeModelPart(page, "C-sharp pickup cork");
  await page.goto("/reviews/flute-model.html");
  await tab(page, "Free play");
  await page.getByLabel("Latch").check();
  await page.getByRole("button", { name: "C roller", exact: true }).click();
  await expect(page.locator("#closed")).toContainText("Foot C");
  await expect(page.locator("#open")).toContainText("Foot C♯");
  await expect(page.locator("#moving")).toHaveText("Low C bridge and sleeve");
  await page.getByRole("button", { name: "Release all" }).click();
  await page.locator('[data-touch="b"]').click();
  await expect(page.locator("#closed")).toContainText("Foot C, Foot B");
  await expect(page.locator("#open")).toContainText("Foot C♯");
  await page.getByRole("button", { name: "C♯ paddle", exact: true }).click();
  await expect(page.locator("#closed")).toContainText("Foot C♯");
});

test("the three B-flat fingerings reach the same B-flat pad through different keys", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reviews/flute-model.html?view=thumb");
  const expected = [
    ["thumbBb", "index", "eb"],
    ["thumb", "index", "f", "eb"],
    ["thumb", "index", "side", "eb"],
  ];
  for (const [i, touches] of expected.entries()) {
    await finger(page, "A#4-" + i);
    const pressed = page.locator('#touches [aria-pressed="true"]');
    expect(await pressed.evaluateAll(nodes => nodes.map(n => (n as HTMLElement).dataset.touch))).toEqual(touches);
    await expect(page.locator("#closed")).toContainText("B♭");
    await expect(page.locator("#closed")).toContainText("Thumb B");
    const moving = await page.locator("#moving").textContent();
    expect(moving?.includes("B-flat thumb sleeve")).toBe(i === 0);
    expect(moving?.includes("F sleeve")).toBe(i === 1);
  }
});

test("without the C roller the low-B fingertip reaches only the B mechanism", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await removeModelPart(page, "Low C revolving roller");
  await page.goto("/reviews/flute-model.html?view=foot-controls");
  const b = page.locator('[data-touch="b"]');
  await tab(page, "Free play");
  await unlatch(page);
  await b.focus();
  await page.keyboard.down("Space");
  await expect(page.locator("#moving")).toHaveText("Low B bridge and sleeve");
  await expect(page.locator("#open")).toContainText("Foot C♯, Foot C");
  await page.keyboard.up("Space");
});

test("a finger held on the visible roller drives its bridge before release and may also be latched", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reviews/flute-model.html");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  await unlatch(page);
  await tab(page, "Views");
  await page
    .getByRole("button", { name: "Foot controls", exact: true })
    .click();
  const viewer = page.locator("model-viewer");
  const rollerPoint = (id: "b" | "c") => viewer.evaluate(async (el, id) => {
    const flute = el as ModelViewerElement;
    flute.jumpCameraToGoal();
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    const key = Object.getOwnPropertySymbols(flute).find(
      (s) => s.description === "scene",
    )!;
    const scene = (flute as unknown as Record<symbol, ModelScene>)[key];
    scene.updateMatrixWorld(true);
    let roller: Mesh | undefined;
    scene.model.traverse((node) => {
      if (node.userData.name === "Low " + id.toUpperCase() + " revolving roller")
        roller = node as Mesh;
    });
    if (!roller) throw new Error("Missing roller " + id);
    const rect = flute.getBoundingClientRect();
    const vertices = roller.geometry.getAttribute("position");
    for (let i = 0; i < vertices.count; i += 9) {
      const ndc = roller.position.clone().fromBufferAttribute(vertices, i);
      roller.localToWorld(ndc).project(scene.getCamera());
      const x = rect.left + rect.width * (0.5 + ndc.x / 2);
      const y = rect.top + rect.height * (0.5 - ndc.y / 2);
      if (
        scene.hitFromPoint(scene.getNDC(x, y), scene.model)?.object.userData
          .touch?.id === id
      )
        return { x, y };
    }
    throw new Error("No exposed surface on roller " + id);
  }, id);
  const upper = await rollerPoint("b");
  await page.mouse.move(upper.x, upper.y);
  await page.mouse.down();
  await expect(page.locator("#closed")).toContainText("Foot C♯, Foot C, Foot B");
  await page.mouse.up();
  await expect(page.locator("#moving")).toHaveText("None");
  const point = await rollerPoint("c");
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await expect(page.locator("#closed")).toContainText("Foot C♯, Foot C");
  await page.mouse.up();
  await expect(page.locator("#moving")).toHaveText("None");
  await tab(page, "Free play");
  await page.getByLabel("Latch").check();
  await viewer.scrollIntoViewIfNeeded();
  const latchedPoint = await rollerPoint("c");
  await page.mouse.click(latchedPoint.x, latchedPoint.y);
  await expect(page.locator('[data-touch="c"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("#closed")).toContainText("Foot C♯, Foot C");
  await page.getByRole("button", { name: "Gizmo", exact: true }).click();
  await page.getByRole("button", { name: "C roller", exact: true }).click();
  await expect(page.locator("#closed")).toContainText("Foot B");
  await expect(page.locator("#open")).toContainText("Foot C♯, Foot C");
  await page.getByRole("button", { name: "Release all" }).click();
  await expect(page.locator("#moving")).toHaveText("None");
});

test("F drives both linked pads and lifting F leaves F-sharp seated while E is held", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reviews/flute-model.html");
  const f = page.getByRole("button", { name: "Index F", exact: true });
  const e = page.getByRole("button", { name: "Middle E", exact: true });
  await tab(page, "Free play");
  await unlatch(page);
  await f.hover();
  await page.mouse.down();
  await expect(page.locator("#moving")).toHaveText(
    "Left-hand B-flat steel, F sleeve, Right-hand F-sharp steel",
  );
  await expect(page.locator("#closed")).toContainText("B♭, F, F♯");
  await e.focus();
  await page.keyboard.down("Space");
  await page.mouse.up();
  await expect(page.locator("#moving")).toHaveText("E sleeve, Right-hand F-sharp steel");
  await expect(page.locator("#closed")).toContainText("E, F♯");
  await expect(page.locator("#open")).toContainText("B♭");
  await page.keyboard.up("Space");
  await expect(page.locator("#moving")).toHaveText("None");
  await page.goto("/reviews/flute-model.html?note=F4"); // (a note the address names: fingered, its keys latched)
  await expect(fingered(page)).toHaveAttribute("data-fingering", "F4-0");
  await tab(page, "Free play");
  await expect(f).toHaveAttribute("aria-pressed", "true");
  await e.click(); // (another key latched with them: no longer that note's fingering)
  await expect(fingered(page)).toHaveCount(0);
  await expect(e).toHaveAttribute("aria-pressed", "true");
  await expect(f).toHaveAttribute("aria-pressed", "true");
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

test("removing the F back connector leaves its F-sharp linkage working and its B-flat pad open", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await removeModelPart(page, "F to B-flat connector");
  await page.goto("/reviews/flute-model.html");
  const f = page.getByRole("button", { name: "Index F", exact: true });
  await tab(page, "Free play");
  await unlatch(page);
  await f.hover();
  await page.mouse.down();
  await expect(page.locator("#moving")).toHaveText("F sleeve, Right-hand F-sharp steel");
  await expect(page.locator("#closed")).toContainText("F, F♯");
  await expect(page.locator("#open")).toContainText("B♭");
  await page.mouse.up();
  await page.getByRole("button", { name: "Side B♭", exact: true }).focus();
  await page.keyboard.down("Enter");
  await expect(page.locator("#moving")).toHaveText("Left-hand B-flat steel");
  await expect(page.locator("#closed")).toContainText("B♭");
  await page.keyboard.up("Enter");
  await expect(page.locator("#moving")).toHaveText("None");
});

test("pressing the open center of F moves the three actual hinged assemblies through their stroke", async ({ page }) => {
  await page.goto("/reviews/flute-model.html?view=f-linkage");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  await unlatch(page);
  const viewer = page.locator("model-viewer");
  const point = await viewer.evaluate((el) => {
    const flute = el as ModelViewerElement;
    flute.jumpCameraToGoal();
    const key = Object.getOwnPropertySymbols(flute).find(s => s.description === "scene")!;
    const scene = (flute as unknown as Record<symbol, ModelScene>)[key];
    scene.updateMatrixWorld(true);
    let ring: Mesh | undefined;
    scene.model.traverse(node => { if (node.userData.touch?.id === "f") ring = node as Mesh; });
    if (!ring) throw new Error("Missing F ring");
    const center = ring.position.clone().fromArray(ring.userData.fingerOpening.center);
    const ndc = ring.localToWorld(center).project(scene.getCamera());
    const rect = flute.getBoundingClientRect();
    const x = rect.left + rect.width * (1 + ndc.x) / 2;
    const y = rect.top + rect.height * (1 - ndc.y) / 2;
    if (scene.hitFromPoint(scene.getNDC(x, y), scene.model)?.object === ring)
      throw new Error("Test point hit the metal instead of the open center");
    return { x, y };
  });
  // Sample the GLB transforms during a real press; a jump directly to the
  // final pad positions would pass the fingering chart but fail this test.
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 2000));
  await page.mouse.move(point.x, point.y);
  const fractions = () => viewer.evaluate((el) => {
    const key = Object.getOwnPropertySymbols(el).find(s => s.description === "scene")!;
    const scene = (el as unknown as Record<symbol, ModelScene>)[key];
    const f: number[] = [];
    scene.model.traverse(node => {
      const hinge = node.userData.hinge;
      if (hinge && ["bb", "fs", "f"].includes(hinge.id))
        f.push(2 * Math.atan2(node.quaternion.x, node.quaternion.w) / hinge.travel);
    });
    return f;
  });
  await page.mouse.down();
  await page.clock.runFor(64);
  const halfway = await fractions();
  expect(halfway).toHaveLength(3);
  for (const fraction of halfway) {
    expect(fraction).toBeGreaterThan(0.1);
    expect(fraction).toBeLessThan(0.8);
    expect(fraction).toBeCloseTo(halfway[0], 3);
  }
  await page.clock.runFor(200);
  for (const fraction of await fractions()) expect(fraction).toBeCloseTo(1, 3);
  await page.mouse.up();
  await page.clock.runFor(200);
  for (const fraction of await fractions()) expect(fraction).toBe(0);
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
  await expect(page.locator("#model iframe")).toHaveAttribute("src", /piccolo-model\.html$/);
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
      expect(actual.pitch).toContain("sounds " + note.pitch.letter + (note.pitch.sharp ? "♯" : "") + (note.pitch.octave + 1));
    }
  }
});

test("piccolo keys can be played in chords, released independently and sounded in either octave", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reviews/piccolo-model.html");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  await tab(page, "Free play");
  await page.getByLabel("Sound", { exact: true }).check();
  await page.locator("main").click({ position: { x: 1, y: 1 } });
  for (const key of ["z","a","m"]) await page.keyboard.down(key);
  await expect(page.locator("#sounding")).toHaveText("Written B4 · sounds B5");
  await page.keyboard.up("z");
  await expect(page.locator("#sounding")).toHaveText("Written C5 · sounds C6");
  await expect(page.locator("#closed")).not.toContainText("Thumb B");
  await page.keyboard.press("k", { delay: 50 });
  await expect(page.locator("#moving")).not.toContainText("Lower G");
  await page.locator('#octaves input[value="middle"]').check();
  await expect(page.locator("#sounding")).toHaveText("Written C6 · sounds C7");
  for (const key of ["a","m"]) await page.keyboard.up(key);
  await expect(page.locator("#moving")).toHaveText("None");
});

test("pressing the piccolo's metal E key seats the split-E pad and releases it on lift", async ({ page }) => {
  await page.goto("/reviews/piccolo-model.html?view=split-e");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  await unlatch(page);
  const point = await page.locator("model-viewer").evaluate(async el => {
    const viewer = el as ModelViewerElement;
    viewer.jumpCameraToGoal();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const sceneKey = Object.getOwnPropertySymbols(viewer).find(key => key.description === "scene")!;
    const scene = (viewer as unknown as Record<symbol, ModelScene>)[sceneKey];
    scene.updateMatrixWorld(true);
    let point: { x: number; y: number } | undefined;
    scene.model.traverse(part => {
      if (part.userData.touch?.id !== "e") return;
      const center = part.position.clone().fromArray(part.userData.fingerPad.center);
      const ndc = part.localToWorld(center).project(scene.getCamera());
      const rect = viewer.getBoundingClientRect();
      point = { x: rect.left + rect.width * (1 + ndc.x)/2, y: rect.top + rect.height * (1 - ndc.y)/2 };
    });
    if (!point) throw Error("The piccolo is missing its E touch");
    return point;
  });
  const visibleContacts = () => page.locator("model-viewer").evaluate(el => {
    const key = Object.getOwnPropertySymbols(el).find(s => s.description === "scene")!;
    const scene = (el as unknown as Record<symbol, ModelScene>)[key];
    const names: string[] = [];
    scene.model.traverse(part => {
      if (part.visible && part.name.startsWith("Finger contact ")) names.push(part.name);
    });
    return names;
  });
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 2000));
  // A busy frame can deliver a timestamp from before the pointer event.
  await page.evaluate(() => {
    const schedule = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = draw => schedule(time => draw(time - 32));
  });
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.clock.runFor(16);
  expect(await visibleContacts()).toEqual(["Finger contact e"]);
  await page.clock.runFor(160);
  await expect(page.locator("#closed")).toContainText("Lower G");
  await expect(page.locator("#open")).toContainText("Upper G");
  await expect(page.locator('[data-touch="e"]')).toHaveAttribute("aria-pressed", "true");
  await page.mouse.up();
  await page.clock.runFor(16);
  expect(await visibleContacts()).toEqual(["Finger contact e"]);
  await page.clock.runFor(160);
  expect(await visibleContacts()).toEqual([]);
  await expect(page.locator("#open")).toContainText("Lower G");
  await expect(page.locator("#moving")).toHaveText("None");
});


test("a missing A-button cushion leaves B-flat open until another key picks it up", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await removeModelPart(page, "a button cushion", "piccolo");
  await page.goto("/reviews/piccolo-model.html");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  await page.keyboard.down("s");
  await expect(page.locator("#moving")).toHaveText("A key sleeve");
  await expect(page.locator("#open")).toContainText("B♭");
  await page.keyboard.down("u");
  await expect(page.locator("#closed")).toContainText("B♭");
  await page.keyboard.up("s");
  await expect(page.locator("#moving")).not.toContainText("A key sleeve");
  await expect(page.locator("#closed")).toContainText("B♭");
  await page.keyboard.up("u");
  await expect(page.locator("#moving")).toHaveText("None");
  await finger(page, "A4-0");
  await expect(page.locator("#sounding")).not.toContainText("A4");
  await page.keyboard.down("u");
  await expect(page.locator("#sounding")).toHaveText("Written A4 · sounds A5");
  await page.keyboard.up("u");
});

test("the two thumb pads and front B-flat respond independently of the A finger button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reviews/piccolo-model.html");
  await expect(page.locator("#chart button").first()).toBeEnabled();
  const closed = page.locator("#closed");
  await page.keyboard.down("z");
  await expect(closed).toContainText("Thumb B");
  await expect(closed).toContainText("Second thumb pad");
  await expect(page.locator("#open")).toContainText("B♭");
  await page.keyboard.down("x");
  await page.keyboard.up("z");
  await expect(closed).toContainText("Second thumb pad");
  await expect(closed).toContainText("B♭");
  await expect(page.locator('[data-touch="a"]')).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.down("u");
  await page.keyboard.up("x");
  await expect(closed).not.toContainText("Thumb B");
  await expect(closed).not.toContainText("Second thumb pad");
  await expect(closed).toContainText("B♭");
  await page.keyboard.up("u");
  await expect(page.locator("#moving")).toHaveText("None");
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
