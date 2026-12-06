// Orthographic renders from the same GLB, contact solver and controls as the guide.
import { writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const origin = process.env.REVIEW_ORIGIN || "http://localhost:5174";
const output = new URL("../../../../public/reviews/instruments/assets/", import.meta.url);
const browser = await chromium.launch({ channel: "chrome" });
const views = [
  { name: "model-front", width: 3218, height: 492, horizontal: .3218, target: [-.0001, -.0002, 0], eye: [0, 0, 1] },
  { name: "model-thumb", width: 470, height: 720, horizontal: .0258, target: [.0268, -.0059, -.009], eye: [0, -.36, -1], up: [-1, 0, 0] },
  { name: "button-profile", width: 700, height: 430, horizontal: .0235, target: [.0576, .0008, .0118], eye: [0, -.999, -.095], up: [0, 0, 1] },
  { name: "trill-profile", width: 700, height: 530, horizontal: .0345, target: [.1042, -.015, .0036], eye: [.19, -.94, .36], up: [-1, 0, 0] },
  { name: "a-action", width: 660, height: 255, horizontal: .031, target: [.034, -.0023, .009], eye: [.06, .94, .36],
    labels: ["A", "B♭"], poses: [["Keys released"], ["Left middle finger on A", "s", "A"], ["Side B♭ lever only", "u", "B♭"]] },
  { name: "split-e", labels: ["Upper G", "Lower G", "E"], poses: [["Keys released"], ["Right middle finger holding E", "k", "Lower G"]], width: 1080, height: 360, horizontal: .085, target: [.081, -.0015, .009], eye: [.05, .86, .32] },
];

try {
  const page = await browser.newPage({ viewport: { width: 1620, height: 880 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  for (const view of views) {
    await page.goto(new URL("/reviews/piccolo-model.html", origin).href);
    await page.locator("#chart:enabled").waitFor();
    const viewer = page.locator("model-viewer");
    await viewer.evaluate((el, view) => {
      el.constructor.minimumRenderScale = 1;
      el.style.setProperty("--progress-bar-height", "0px");
      el.style.setProperty("--progress-bar-color", "transparent");
      el.shadowIntensity = 0;
      Object.assign(el.style, { position: "fixed", inset: "0", zIndex: "3", background: "#fff",
        width: view.width / 2 + "px", height: view.height / 2 + "px", minHeight: "0", border: "0" });
    }, view);
    await viewer.evaluate(async (el, {width, height, horizontal, target, eye, up}) => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const scene = el[Object.getOwnPropertySymbols(el).find(s => s.description === "scene")];
      const camera = scene.camera.clone();
      const center = camera.position.clone().fromArray(target);
      camera.position.fromArray(eye).add(center);
      camera.up.fromArray(up ?? [0, 1, 0]);
      camera.lookAt(center);
      const vertical = horizontal * height / width;
      camera.projectionMatrix.makeOrthographic(-horizontal/2, horizontal/2, vertical/2, -vertical/2, .001, 8);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      scene.updateMatrixWorld(true);
      camera.applyMatrix4(scene.model.matrixWorld);
      camera.updateMatrixWorld(true);
      scene.camera = camera;
      scene.getCamera = () => camera;
      scene.queueRender();
    }, view);
    const frames = [];
    for (const [title, key, pad] of view.poses ?? [[""]]) {
      if (key) {
        await page.keyboard.down(key);
        await page.waitForFunction(label => document.getElementById("closed").textContent.split(", ").includes(label), pad);
      }
      await viewer.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const pads = view.labels ? await viewer.evaluate((el, labels) => {
        const scene = el[Object.getOwnPropertySymbols(el).find(s => s.description === "scene")];
        const positions = [];
        scene.model.traverse(part => {
          for (const seat of part.userData.padSeat ?? []) {
            if (!labels.includes(seat.label)) continue;
            const center = part.position.clone().set(0, 0, 0);
            for (const xyz of seat.points) center.add(part.position.clone().fromArray(xyz));
            const point = part.localToWorld(center.divideScalar(seat.points.length)).project(scene.getCamera());
            positions.push({ label: seat.label, x: (point.x + 1)/2, y: (1 - point.y)/2 });
          }
        });
        return positions;
      }, view.labels) : [];
      frames.push({ title, pads, png: (await viewer.screenshot()).toString("base64") });
      if (key) await page.keyboard.up(key);
    }
    const webp = await page.evaluate(async ({width, height, frames}) => {
      const caption = frames.length > 1 ? 40 : 0;
      const canvas = Object.assign(document.createElement("canvas"), {width, height: (height + caption) * frames.length});
      const ctx = canvas.getContext("2d");
      for (const [index, frame] of frames.entries()) {
        const image = new Image();
        image.src = "data:image/png;base64," + frame.png;
        await image.decode();
        const y = index * (height + caption);
        if (caption) {
          ctx.fillStyle = "#e7ede5";
          ctx.fillRect(0, y, width, caption);
          ctx.fillStyle = "#23332a";
          ctx.font = "21px system-ui";
          ctx.fillText(frame.title, 15, y + 28);
        }
        ctx.drawImage(image, 0, y + caption, width, height);
        ctx.font = "19px system-ui";
        for (const pad of frame.pads) {
          const px = pad.x*width, py = y + caption + pad.y*height;
          const base = y + caption + height - 19;
          ctx.strokeStyle = "#32684e";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px, base-21);
          ctx.lineTo(px, py+11);
          ctx.stroke();
          ctx.fillStyle = "#f9faf7";
          const extent = ctx.measureText(pad.label).width;
          ctx.fillRect(px-extent/2-5, base-20, extent+10, 26);
          ctx.fillStyle = "#23332a";
          ctx.fillText(pad.label, px - extent/2, base);
        }
      }
      return canvas.toDataURL("image/webp", .96).split(",")[1];
    }, {...view, frames});
    await writeFile(new URL("piccolo-" + view.name + ".webp", output), Buffer.from(webp, "base64"));
  }
} finally {
  await browser.close();
}
