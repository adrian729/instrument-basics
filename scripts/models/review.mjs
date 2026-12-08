// Opt-in browser inspection of the live comparison page and the normal playable viewers.
// node scripts/models/review.mjs http://localhost:5187/ [instrument ...]
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = new URL(process.argv[2] ?? "http://localhost:5187/");
const catalog = await (await fetch(new URL("reviews/model-sizes.json",base))).json();
const ids = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(catalog);
const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL ?? "chrome"});
const results = [];
try {
  for (const id of ids) {
    assert.ok(Object.hasOwn(catalog,id), "Unknown model "+id);
    const page = await browser.newPage({viewport:{width:1280,height:840},reducedMotion:"reduce"});
    try {
      await page.goto(new URL("reviews/model-comparison.html#"+id,base).href);
      await page.waitForSelector("#pose:enabled");
      const summary = await page.evaluate(async (instrument) => {
        const viewers = [...document.querySelectorAll("model-viewer")];
        const scenes = viewers.map(v => v[Object.getOwnPropertySymbols(v).find(k => k.description === "scene")]);
        const buttons = [...document.querySelectorAll("#actions button")];
        const frame = () => new Promise(requestAnimationFrame);
        const camera = document.querySelector("#camera"), slider = document.querySelector("#travel");
        const choose = (input,value,event) => { input.value = value; input.dispatchEvent(new Event(event)); };
        let images = 0, states = 0, maxPixelDelta = 0, visiblePeak = 0, changed = 0, overOne = 0, coverage = 0, alphaChanged = 0;
        // Inspect what the browser actually decoded, including geometry outside the camera.
        const meshes = scenes.map(scene => {
          const result = [];
          scene.model.traverse(o => { if (o.isMesh) result.push(o); });
          return result;
        });
        if (meshes[0].length !== meshes[1].length) throw Error("Different mesh counts");
        let normalError = 0;
        for (const [i, original] of meshes[0].entries()) {
          const after = meshes[1][i], a = original.geometry, b = after.geometry;
          if (original.name !== after.name) throw Error("Missing geometry for "+original.name);
          function checkArray(key, left, right, tolerance=0) {
            if (!left || !right || left.array.length !== right.array.length)
              throw Error("Different attribute layout on "+original.name+" "+key);
            for (let j=0; j<left.array.length; j++) {
              const delta = Math.abs(left.array[j] - right.array[j]);
              if (!(delta <= tolerance)) throw Error(original.name+" "+key+" differs at "+j+" by "+delta);
              if (tolerance && delta > normalError) normalError = delta;
            }
          }
          if (a.index || b.index) checkArray("indices", a.index, b.index);
          for (const key of Object.keys(a.attributes))
            checkArray(key, a.attributes[key], b.attributes[key], key==="normal" ? 0.000002 : 0);
          for (const [key,targets] of Object.entries(a.morphAttributes))
            for (const [j,attr] of targets.entries()) checkArray("morph "+key, attr, b.morphAttributes[key][j]);
        }
        function state(scene) {
          scene.model.updateMatrixWorld(true);
          const parts = [];
          scene.model.traverse(o => {
            // Local transforms include every fixed and moving part, hinge, slide and skin bone.
            const part = [o === scene.model ? "viewer root" : o.name, o.position.toArray(), o.quaternion.toArray(), o.scale.toArray(),
              o.visible, o.morphTargetInfluences];
            if (o.parent?.userData.brassAction?.triggerSpring)
              part.push(o.geometry.attributes.position.array.toString(),o.geometry.attributes.normal.array.toString());
            parts.push(part);
          });
          return JSON.stringify(parts);
        }
        async function check(label, image=true) {
          await frame(); await frame();
          const left = state(scenes[0]), right = state(scenes[1]);
          if (left !== right) {
            const a = JSON.parse(left), b = JSON.parse(right);
            const first = a.findIndex((part,i)=>JSON.stringify(part)!==JSON.stringify(b[i]));
            throw Error("Different mechanical poses at "+label+" node "+first);
          }
          states++;
          if (image) {
            document.querySelector("#compare").click();
            while (document.querySelector("#compare").disabled) await frame();
            const result = document.querySelector("#pixel-result");
            if (!result.dataset.metrics) throw Error(label+": "+result.value);
            const d = JSON.parse(result.dataset.metrics);
            if (d.alphaChanged || d.visiblePeak > 2.000001 || d.overOne > d.coverage * .0005)
              throw Error(label+" exceeds the appearance limit: "+JSON.stringify(d));
            maxPixelDelta = Math.max(maxPixelDelta, d.peak);
            visiblePeak = Math.max(visiblePeak, d.visiblePeak); changed += d.changed;
            overOne += d.overOne; coverage += d.coverage; alphaChanged += d.alphaChanged;
            images++;
          }
          return left;
        }
        async function pixels(viewer) {
          const image = await createImageBitmap(await viewer.toBlob());
          try {
            const canvas = document.createElement("canvas");
            canvas.width = image.width; canvas.height = image.height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(image, 0, 0);
            return ctx.getImageData(0,0,image.width,image.height).data;
          } finally { image.close(); }
        }
        let visibleSlidePixels;
        const rest = await check("rest");
        choose(camera,"back","change"); await check("back");
        choose(camera,"underside","change"); await check("underside");
        choose(camera,"end","change"); await check("end-on");
        choose(camera,"top","change"); await check("top");
        for (const b of buttons) {
          if (b.value !== "water") choose(camera,b.value,"change");
          let before;
          if (instrument === "trumpet" && b.value === "s3") {
            await frame(); await frame();
            before = await pixels(viewers[1]);
          }
          choose(slider,"50","input"); b.click();
          const half = await check(b.value+" halfway");
          choose(slider,"100","input");
          const full = await check(b.value+" fully pressed");
          if (before) {
            const after = await pixels(viewers[1]);
            visibleSlidePixels = 0;
            for (let i=0; i<after.length; i+=4) {
              if (after[i] !== before[i] || after[i+1] !== before[i+1] ||
                after[i+2] !== before[i+2] || after[i+3] !== before[i+3]) visibleSlidePixels++;
            }
            if (!visibleSlidePixels) throw Error("The trumpet slide moved without changing the close-up");
          }
          if (rest === half || half === full) throw Error(b.value+" did not move through its stroke");
          b.click();
          if (await check(b.value+" released",false) !== rest) throw Error(b.value+" did not return");
        }
        const detail = buttons.find(b=>b.value==="s3") ?? buttons[0];
        choose(camera,detail.value,"change"); detail.click();
        for (const viewer of viewers) { viewer.cameraOrbit = "33deg 71deg 6%"; viewer.jumpCameraToGoal(); }
        await check("magnified "+detail.value); detail.click();
        choose(camera,"overall","change");
        for (const b of buttons) b.click();
        await check("combined mechanisms");
        const finish = document.querySelector("#finish");
        for (const option of [...finish.options].slice(1)) {
          choose(finish,option.value,"change"); await new Promise(r=>setTimeout(r,150));
          await check("combined mechanisms, "+option.value);
        }
        document.querySelector("#rest").click();
        if (await check("release all") !== rest) throw Error("Combined mechanisms did not return");
        return {controls:buttons.length,states,images,maxPixelDelta,visiblePeak,changed,overOne,coverage,alphaChanged,normalError,visibleSlidePixels};
      },id);
      // Exercise the real Notes tab, including any slide automatically called for by a fingering.
      const link = await page.locator("#play-link").getAttribute("href");
      await page.goto(new URL(link,page.url()).href);
      await page.locator("#notes-tab").click();
      await page.waitForFunction(()=>document.querySelector("model-viewer")?.loaded && document.querySelector("[data-touch]"));
      const actual = await page.evaluate(async () => {
        const v = document.querySelector("model-viewer"), scene = v[Object.getOwnPropertySymbols(v).find(k=>k.description==="scene")];
        const position = () => {
          const values = [];
          scene.model.traverse(n=>{if(n.userData.hinge || n.userData.brassAction?.input)
            values.push([n.name,n.position.toArray(),n.quaternion.toArray()]);});
          return JSON.stringify(values);
        };
        const frame = () => new Promise(requestAnimationFrame);
        const fingering = document.querySelector('[data-fingering="C#4-0"]') ??
          [...document.querySelectorAll("[data-fingering]")].find(b=>b.offsetWidth);
        const rest = position();
        fingering.click(); await frame(); await frame();
        const pressed = position(), inputs = [];
        scene.model.traverse(n=>{if(n.userData.brassAction?.input && n.position.length()>0) inputs.push(n.userData.brassAction.input);});
        document.querySelector("#release").click(); await frame(); await frame();
        return {note:fingering.dataset.fingering,moved:pressed!==rest,released:rest===position(),inputs};
      });
      assert.ok(actual.moved && actual.released, id+" Notes tab did not press and release the model: "+JSON.stringify(actual));
      if (id === "trumpet") assert.deepEqual(actual.inputs.sort(), ["s3","v1","v2","v3"], "Low C sharp must press all three valves and extend the third slide");
      results.push({id,...summary,...actual});
      console.log(JSON.stringify(results.at(-1)));
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
console.log("Verified",results.reduce((n,r)=>n+r.states,0),"paired poses and",results.reduce((n,r)=>n+r.images,0),"paired renders.");
