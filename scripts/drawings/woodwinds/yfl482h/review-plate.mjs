// Capture the guide's live GLB, including the F linkage under finger pressure.
import { writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const output = new URL("../../../../public/reviews/instruments/assets/", import.meta.url);
const origin = process.env.REVIEW_ORIGIN || "http://localhost:5174";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 2790, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  // Match these three close-ups to separate regions of Yamaha's front photo.
  const details = [[1544, 0, 120, 80], [2634, 84, 48, 32], [1114, 168, 45, 30]];
  const detailImages = [];
  const cameraViews = [["front", 2790, 210], ["thumb", 620, 830], ["thumb-profile", 424, 916],
    ["f-linkage", 1040, 260], ...details.map(box => ["keywork", 420, 280, box])];
  for (const [view, width, height, box] of cameraViews) {
    await page.goto(new URL("/reviews/flute-model.html", origin).href);
    await page.waitForFunction(() => document.querySelector("model-viewer")?.loaded);
    const viewer = page.locator("model-viewer");
    await viewer.evaluate((el, [w, h]) => {
      el.constructor.minimumRenderScale = 1;
      el.shadowIntensity = 0;
      el.style.setProperty("--progress-bar-height", "0px");
      el.style.setProperty("--progress-mask", "none");
      Object.assign(el.style, { position: "fixed", inset: "0", zIndex: "2", background: "#fff",
        flex: "none", width: w + "px", height: h + "px", minHeight: "0" });
    }, [width, height]);
    await viewer.evaluate(async (el, {view, box}) => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      // The guide uses perspective. These comparison plates use a parallel projection
      // so the photographer's scale also holds for parts in front of the bore axis.
      const scene = el[Object.getOwnPropertySymbols(el).find(s => s.description === "scene")];
      const camera = scene.camera.clone();
      if (view === "front" || box) {
        const [x, y, w, h] = box ?? [0, 0, 2790, 210];
        camera.position.set(0, 0, 1.8);
        camera.rotation.set(0, 0, 0);
        camera.projectionMatrix.makeOrthographic((x-1393)/3900, (x+w-1393)/3900, (119-y)/4000, (119-y-h)/4000, .001, 8);
      } else if (view === "thumb") {
        const target = camera.position.clone().set(.012, -.010, -.010);
        camera.position.copy(target).add(camera.position.clone().set(.09, -.68, -.75));
        camera.up.set(-1, 0, 0);
        camera.lookAt(target);
        camera.projectionMatrix.makeOrthographic(-.0306, .0306, .041, -.041, .001, 8);
      } else if (view === "thumb-profile") {
        // Match the rear YFL-482H photograph at The Music Den. The ends
        // of the spindle and the thumb cup register its angle and scale.
        const azimuth = -117.79 * Math.PI / 180, pitch = .0964, roll = -.03451;
        const along = camera.position.clone().set(1, 0, 0);
        const radial = camera.position.clone().set(0, Math.sin(azimuth), Math.cos(azimuth));
        const side = camera.position.clone().set(0, Math.cos(azimuth), -Math.sin(azimuth));
        const direction = radial.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(along, Math.sin(pitch));
        const down = along.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(radial, -Math.sin(pitch));
        const right = side.clone().multiplyScalar(Math.cos(roll)).addScaledVector(down, Math.sin(roll));
        camera.up.copy(down).multiplyScalar(-Math.cos(roll)).addScaledVector(side, Math.sin(roll));
        const aim = right.multiplyScalar(-.00171).addScaledVector(camera.up, -.01033);
        camera.position.copy(aim).add(direction);
        camera.lookAt(aim);
        camera.projectionMatrix.makeOrthographic(-.01814, .01814, .03919, -.03919, .001, 8);
      } else {
        const target = camera.position.clone().set(.067, 0, .006);
        camera.position.copy(target).add(camera.position.clone().set(0, .95, .19));
        camera.up.set(0, 0, 1);
        camera.lookAt(target);
        camera.projectionMatrix.makeOrthographic(-.079, .079, .01975, -.01975, .001, 8);
      }
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      scene.updateMatrixWorld(true);
      camera.applyMatrix4(scene.model.matrixWorld);
      camera.updateMatrixWorld(true);
      scene.camera = camera;
      scene.getCamera = () => camera;
      scene.queueRender();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, {view, box});
    await page.waitForFunction(() => document.querySelector("model-viewer").modelIsVisible);
    const poses = [];
    for (const held of view === "f-linkage" ? [false, true] : [false]) {
      if (held) {
        await page.locator('[data-touch="f"]').focus();
        await page.keyboard.down("Space");
        await page.waitForFunction(() => document.getElementById("moving").textContent.includes("Right-hand F-sharp steel"));
      }
      const pads = view === "f-linkage" ? await viewer.evaluate((el) => {
        const scene = el[Object.getOwnPropertySymbols(el).find(s => s.description === "scene")];
        const pads = [];
        scene.model.traverse(node => {
          for (const pad of node.userData.padSeat ?? []) {
            if (!["B♭", "F♯", "F"].includes(pad.label)) continue;
            const center = node.position.clone().set(0, 0, 0);
            for (const p of pad.points) center.add(node.position.clone().fromArray(p));
            const ndc = node.localToWorld(center.divideScalar(pad.points.length)).project(scene.getCamera());
            pads.push({ label: pad.label, x: (1 + ndc.x) / 2 });
          }
        });
        return pads;
      }) : [];
      poses.push({ png: (await viewer.screenshot()).toString("base64"), pads });
      if (held) await page.keyboard.up("Space");
    }
    const webp = await page.evaluate(async ({poses, width, height}) => {
      const caption = poses.length === 2 ? 38 : 0;
      const canvas = Object.assign(document.createElement("canvas"), { width, height: poses.length * (height + caption) });
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      for (const [i, pose] of poses.entries()) {
        const photo = new Image();
        photo.src = "data:image/png;base64," + pose.png;
        await photo.decode();
        const y = i * (height + caption);
        ctx.drawImage(photo, 0, y + caption, width, height);
        if (caption) {
          ctx.fillStyle = "#e7ede5";
          ctx.fillRect(0, y, width, caption);
          ctx.fillStyle = "#23332a";
          ctx.font = "19px system-ui";
          ctx.textAlign = "left";
          ctx.fillText(i ? "Right index finger holding F" : "Keys released", 14, y + 26);
          ctx.textAlign = "center";
          for (const pad of pose.pads) ctx.fillText(pad.label, pad.x * width, y + caption + 24);
        }
      }
      return canvas.toDataURL("image/webp", .96).split(",")[1];
    }, { poses, width, height });
    if (box) detailImages.push(webp);
    else await writeFile(new URL("flute-model-" + view + ".webp", output), Buffer.from(webp, "base64"));
  }
  const strip = await page.evaluate(async images => {
    const canvas = Object.assign(document.createElement("canvas"), {width: 420, height: 280 * images.length});
    const ctx = canvas.getContext("2d");
    for (const [i, data] of images.entries()) {
      const img = new Image();
      img.src = "data:image/webp;base64," + data;
      await img.decode();
      ctx.drawImage(img, 0, i * 280);
    }
    return canvas.toDataURL("image/webp", .96).split(",")[1];
  }, detailImages);
  await writeFile(new URL("flute-model-keywork.webp", output), Buffer.from(strip, "base64"));

  // Use the player's fingering selector for each pose and keep the camera
  // stationary across a pair so the travel of the actual metal is visible.
  await page.setViewportSize({ width: 640, height: 540 });
  const views = [
    ["thumb", [["B4", "Left thumb holds B"], ["C5", "Left thumb lifted"]]],
    ["foot-controls", [["B3", "Little finger spans both rollers"], ["C7", "Little finger on the gizmo"]]],
  ];
  const frames = [];
  for (const [view, notes] of views) {
    await page.goto(new URL("/reviews/flute-model.html?view=" + view, origin).href);
    await page.locator("#chart:enabled").waitFor();
    const viewer = page.locator("model-viewer");
    await viewer.evaluate(async el => {
      el.constructor.minimumRenderScale = 1;
      el.shadowIntensity = 0;
      el.style.cssText += ";height:310px;min-height:0;background:#f5f4ef;border:0";
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      el.jumpCameraToGoal();
      const { theta, phi, radius } = el.getCameraOrbit();
      el.cameraOrbit = theta + "rad " + phi + "rad " + radius * .62 + "m";
    });
    for (const [note, label] of notes) {
      await page.locator("#chart").selectOption(note + "-0");
      await viewer.evaluate(async el => {
        el.jumpCameraToGoal();
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      frames.push({ caption: note + " · " + label, png: (await viewer.screenshot()).toString("base64") });
    }
  }
  const plate = await page.evaluate(async frames => {
    const canvas = Object.assign(document.createElement("canvas"), {width: 1280, height: 700});
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    for (const [i, frame] of frames.entries()) {
      const x = (i % 2) * 640, y = Math.floor(i / 2) * 350;
      const img = new Image();
      img.src = "data:image/png;base64," + frame.png;
      await img.decode();
      ctx.fillStyle = "#e7ede5";
      ctx.fillRect(x, y, 640, 40);
      ctx.fillStyle = "#23332a";
      ctx.font = "20px system-ui";
      ctx.fillText(frame.caption, x + 14, y + 27);
      ctx.drawImage(img, x, y + 40, 640, 310);
    }
    return canvas.toDataURL("image/webp", .96).split(",")[1];
  }, frames);
  await writeFile(new URL("flute-model-fingering-contacts.webp", output), Buffer.from(plate, "base64"));
} finally {
  await browser.close();
}
