import type { ModelViewerElement } from "@google/model-viewer";
import type { ModelScene } from "@google/model-viewer/lib/three-components/ModelScene.js";
import type { Page } from "@playwright/test";
import type { Mesh } from "three";
import { readFileSync } from "node:fs";
import { expect, test } from "./app";
import { freePitch } from "../reviews/brass-music";

test("the exposed slide legs show bare brass in either finish and stay engaged at full extension", () => {
  const pairs: [string,number,string,string][] = [];
  for (const n of [1,3]) {
    pairs.push(["trumpet", n, "Slide "+n+" upper sleeve inner leg", "Slide "+n+" upper sleeve"]);
    pairs.push(["trumpet", n, "Slide "+n+" lower sleeve inner leg", "Slide "+n+" lower sleeve receiver"]);
    pairs.push(["cornet", n, n === 1 ? "Slide 1 upper inner leg" : "Third upper inner stocking", "Slide "+n+" upper bow ferrule"]);
    pairs.push(["cornet", n, "Slide "+n+" lower inner leg", n === 1 ? "Slide 1 lower bow ferrule" : "Slide 3 lower receiver"]);
  }
  for (const leg of ["upper","lower"]) pairs.push(["mellophone",1,"First slide "+leg+" inner leg","First valve slide"]);
  for (const leg of ["outer","inner"]) pairs.push(["flugelhorn",3,"Slide 3 "+leg+" inner leg","Slide 3 "+leg+" receiver"]);
  for (const model of new Set(pairs.map(p => p[0]))) {
    const bytes = readFileSync("public/reviews/instruments/assets/"+model+".glb");
    const glb = JSON.parse(bytes.toString("utf8",20,20+bytes.readUInt32LE(12)));
    type Node = {name:string; mesh:number; children:number[]; extras?:{brassAction?:{input:string; travel:number[]}}};
    const nodes: Node[] = glb.nodes;
    for (const [,number,leg,socket] of pairs.filter(p => p[0] === model)) {
      const group = nodes.find(n => n.extras?.brassAction?.input === "s"+number)!;
      const travel = group.extras!.brassAction!.travel;
      const axis = travel.findIndex(d => Math.abs(d) > .001);
      function span(name: string) {
        const index = nodes.findIndex(n => n.name === name);
        const moving = group.children.includes(index);
        const primitive = glb.meshes[nodes[index].mesh].primitives[0];
        const box = glb.accessors[primitive.attributes.POSITION];
        const offset = moving ? travel[axis] : 0;
        return {min: box.min[axis] + offset, max:box.max[axis] + offset, moving};
      }
      const inner = span(leg), outer = span(socket);
      expect(inner.moving, leg).toBe(!outer.moving);
      expect(Math.min(inner.max,outer.max)-Math.max(inner.min,outer.min), leg).toBeGreaterThan(.003);
      const mesh = nodes.find(n => n.name === leg)!.mesh;
      for (const primitive of glb.meshes[mesh].primitives) {
        expect(glb.materials[primitive.material].name, leg).toBe("bare slide brass");
        expect(primitive.extensions?.KHR_materials_variants, leg).toBeUndefined();
      }
    }
  }
});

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

test("harmonic buttons retune a latched tone by touch @phone", async ({page}) => {
  await page.goto("/reviews/trumpet-model.html?instrument=cornet");
  await page.getByRole("tab", {name: "Free play"}).tap();
  await page.getByRole("checkbox", {name: "Latch"}).check();
  const preview = page.getByRole("status", {name: "Pitch on blow"});
  await page.getByRole("button", {name: "Valve 1", exact: true}).tap();
  await expect(preview).toHaveText("Written B♭3 · sounds A♭3");
  await expect(page.locator("#sounding")).toBeEmpty();
  await page.getByLabel("Sound", {exact: true}).check();
  await page.getByRole("button", {name: "Blow", exact: true}).tap();
  await page.getByRole("group", {name: "Harmonic", exact: true}).getByRole("button", {name: "4", exact: true}).tap();
  await expect(preview).toHaveText("Written B♭4 · sounds A♭4");
  await expect(page.locator("#sounding")).toHaveText(await preview.innerText());
  await page.getByLabel("Sound", {exact: true}).uncheck();
  await expect(page.locator("#sounding")).toBeEmpty();
  await expect(page.getByRole("button", {name: "Valve 1", exact: true})).toHaveAttribute("aria-pressed", "true");
});

test("the actual pearl can be played from above", async ({page}) => {
  await page.goto("/reviews/trumpet-model.html");
  await expect(page.locator("#chart")).toBeEnabled();
  await page.getByRole("button",{name:"Above",exact:true}).click();
  const point = await page.locator("model-viewer").evaluate(async el => {
    const viewer = el as ModelViewerElement;
    viewer.jumpCameraToGoal();
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const key = Object.getOwnPropertySymbols(el).find(s => s.description === "scene")!;
    const scene = (el as unknown as Record<symbol, ModelScene>)[key];
    scene.updateMatrixWorld(true);
    let hit: Mesh | undefined;
    scene.model.traverse(n => { if (n.userData.brassTouch === "v2" && n.userData.name?.includes("inlay")) hit = n as Mesh; });
    if (!hit) throw new Error("Missing middle inlay");
    hit.geometry.computeBoundingSphere();
    const center = hit.localToWorld(hit.geometry.boundingSphere!.center.clone()).project(scene.getCamera());
    const box = viewer.getBoundingClientRect();
    return {x:box.x+(center.x+1)*box.width/2,y:box.y+(1-center.y)*box.height/2};
  });
  await page.mouse.move(point.x,point.y); await page.mouse.down();
  await expect.poll(async () => (await pose(page)).v2).toBe(100);
  await page.mouse.up();
  await expect.poll(async () => (await pose(page)).v2).toBe(0);
});

test("the noncompensating side piston and alternative guide transpositions", async ({page}) => {
  await page.goto("/reviews/trumpet-model.html?instrument=euphonium&note=D3");
  await expect(page.locator("#fingering")).toContainText("1 + 2 + 3 + 4");
  await expect(page.locator("#sounding")).toHaveText("Written D3 · sounds C2");
  await expect.poll(async () => (await pose(page)).v4).toBe(100);
  await page.goto("/?instrument=c-trumpet&view=instrument#model");
  const frame = page.frameLocator("#model iframe");
  await frame.getByRole("tab",{name:"Notes"}).click();
  await frame.getByRole("checkbox",{name:"Latch",exact:true}).check();
  await frame.locator('[data-fingering="C4-0"]').click();
  await expect(frame.locator("#sounding")).toHaveText("Written C4 · sounds C4");
  await frame.getByRole("tab", {name: "Free play"}).click();
  await expect(frame.getByRole("status", {name: "Pitch on blow"})).toHaveText("Written C4 · sounds C4");
});

test("the flugelhorn linkage keeps both pin joints seated as the crook and its open drain travel", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/reviews/trumpet-model.html?instrument=flugelhorn");
  await page.getByLabel("Lift pads").check();
  await page.getByRole("tab",{name:"Free play"}).click();
  const measure = () => page.locator("model-viewer").evaluate(el => {
    const key = Object.getOwnPropertySymbols(el).find(s => s.description === "scene")!;
    const scene = (el as unknown as Record<symbol, ModelScene>)[key];
    scene.model.updateMatrixWorld(true);
    const root = scene.model;
    const parts = new Map<string, typeof root>();
    root.traverse(n => parts.set(n.userData.name, n as typeof root));
    const lever = parts.get("Third-slide trigger lever")!.parent!;
    const rod = parts.get("Trigger pushrod")!.parent!;
    const slide = parts.get("Slide 3 bow")!.parent!;
    const {upper, lower, pivot} = lever.userData.brassAction;
    const p = (group: typeof lever, xyz: number[]) => root.worldToLocal(group.localToWorld(group.position.clone().fromArray(xyz)));
    const drain = parts.get("Third water lever")!;
    return {
      upperGap: p(lever, upper).distanceTo(p(rod, upper)),
      lowerGap: p(slide, lower).distanceTo(p(rod, lower)),
      pivotGap: p(lever, pivot).distanceTo(p(root, pivot)),
      angle: lever.rotation.z,
      drain: root.worldToLocal(drain.getWorldPosition(drain.position.clone())).y,
      drainAngle: drain.quaternion.angleTo(drain.quaternion.clone().identity()),
      compression: (parts.get("Valve 1 return spring") as unknown as Mesh).morphTargetInfluences![0],
    };
  });
  const rest = await measure();
  await page.keyboard.down("ArrowRight"); await page.keyboard.down("1");
  const pulled = await measure();
  for (const gap of [pulled.upperGap,pulled.lowerGap,pulled.pivotGap]) expect(gap).toBeLessThan(1e-6);
  expect(Math.abs(pulled.angle)).toBeGreaterThan(.1);
  expect(rest.drain - pulled.drain).toBeCloseTo(.013, 6);
  expect(pulled.drainAngle).toBeGreaterThan(.1);
  expect(pulled.drainAngle).toBeCloseTo(rest.drainAngle, 6);
  expect(pulled.compression).toBe(1);
  await page.keyboard.up("1"); await page.keyboard.up("ArrowRight");
  expect((await measure()).compression).toBe(0);
});

test("a latched note on a phone releases without leaving a sounding note @phone", async ({page}) => {
  await page.goto("/reviews/trumpet-model.html?instrument=cornet");
  await page.getByRole("tab",{name:"Notes"}).tap();
  await page.getByRole("checkbox",{name:"Latch",exact:true}).check();
  const note = page.locator('[data-fingering="E4-0"]');
  await note.tap();
  await expect(page.locator("#fingering svg")).toBeVisible();
  await expect(page.locator("#sounding")).toHaveText("Written E4 · sounds D4");
  await expect.poll(async () => (await pose(page)).s1).toBe(40);
  await note.tap();
  await expect(page.locator("#sounding")).toBeEmpty();
  await expect(page.locator("#fingering svg")).toHaveCount(0);
});

test("the selected playing range governs presets, manual pedals, lip bends and held sound", async ({page}) => {
  await page.goto("/reviews/trumpet-model.html");
  await page.getByRole("tab", {name: "Notes"}).click();
  const standard = page.getByRole("radio", {name: "Standard", exact: true});
  const extended = page.getByRole("radio", {name: "Include extended"});
  const pedals = page.getByRole("radio", {name: "Pedals", exact: true});
  await expect(standard).toBeChecked();
  await expect(pedals).toBeHidden();
  await extended.check();
  await pedals.check();
  await expect(page.locator("#notes a, #notes .register-technique")).toHaveCount(0);
  await page.getByLabel("Latch", {exact:true}).check();
  await page.locator('[data-fingering="G2-0"]').click();
  const sounding = page.locator("#sounding");
  await expect(sounding).toHaveText("Written G2 · sounds F2");
  await standard.check();
  await expect(sounding).toBeEmpty();
  await expect(pedals).toBeHidden();
  await page.getByRole("tab", {name: "Free play"}).click();
  const firstPartial = page.locator("#harmonic").getByRole("button", {name:"1",exact:true});
  await expect(firstPartial).toBeHidden();
  await extended.check();
  await firstPartial.click();
  const valve = (v:number) => page.getByRole("button", {name:"Valve " + v,exact:true});
  await valve(1).click();
  await valve(3).click();
  await page.getByLabel("Sound", {exact: true}).check();
  await page.getByRole("button", {name:"Blow",exact:true}).click();
  await expect(sounding).toHaveText("Written G2 · sounds F2");
  await page.getByRole("checkbox", {name:"False tone"}).check();
  await expect(sounding).toHaveText("Written D3 · sounds C3");
  await standard.check();
  await expect(sounding).toBeEmpty();
  await expect(firstPartial).toBeHidden();
  await expect(page.locator("#blow-pitch")).toHaveText("Written C4 · sounds B♭3");
});

test("manual play respects instrument-specific pedal gaps", async ({page}) => {
  await page.goto("/reviews/trumpet-model.html?instrument=mellophone");
  await page.getByRole("tab", {name: "Free play"}).click();
  await page.getByRole("radio", {name: "Include extended"}).check();
  await expect(page.getByRole("checkbox", {name: "False tone"})).toBeHidden();
  await page.locator("#harmonic").getByRole("button", {name: "1", exact: true}).click();
  await expect(page.locator("#blow-pitch")).toHaveText("Written C3 · sounds F2");
  await page.goto("/reviews/trumpet-model.html?instrument=flugelhorn&transpose=3&slides=");
  await page.getByRole("tab", {name: "Free play"}).click();
  await page.getByRole("radio", {name: "Include extended"}).check();
  await expect(page.getByRole("checkbox", {name: "False tone"})).toBeHidden();
  await page.locator("#harmonic").getByRole("button", {name: "1", exact: true}).click();
  await expect(page.locator("#blow-pitch")).toHaveText("Written C3 · sounds E♭3");
  await page.getByRole("checkbox", {name: "Latch", exact: true}).check();
  await page.getByRole("button", {name: "Valve 1", exact: true}).click();
  await expect(page.locator("#blow-pitch")).toContainText("Outside the documented range");
});


test("the eighth partial with all three valves centers the published alternate for F-sharp", async ({page}) => {
  await page.goto("/reviews/trumpet-model.html");
  await page.getByRole("tab", {name: "Free play"}).click();
  await page.locator("#harmonic").getByRole("button", {name: "8", exact: true}).click();
  await page.getByLabel("Latch", {exact: true}).check();
  for (const v of [1, 2, 3]) await page.getByRole("button", {name: "Valve " + v, exact: true}).click();
  await page.getByLabel("Sound", {exact: true}).check();
  await page.getByRole("button", {name: "Blow", exact: true}).click();
  await expect(page.locator("#blow-pitch")).toHaveText("Written F♯5 · sounds E5");
  await expect(page.locator("#sounding")).toHaveText("Written F♯5 · sounds E5");
});
