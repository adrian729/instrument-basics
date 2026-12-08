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
        let images = 0, states = 0, maxPixelDelta = 0;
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
            const first = a.findIndex((v,i)=>JSON.stringify(v)!==JSON.stringify(b[i]));
            throw Error("Different mechanical poses at "+label+" node "+first+": "+
              JSON.stringify(a[first]).slice(0,320)+" / "+JSON.stringify(b[first]).slice(0,320));
          }
          states++;
          if (image) {
            document.querySelector("#compare").click();
            while (document.querySelector("#compare").disabled) await frame();
            const text = document.querySelector("#pixel-result").value;
            const metrics = text.match(/^([\d,]+) differing pixels .* difference (\d+)\/255/);
            if (!metrics || Number(metrics[1].replaceAll(",",""))) throw Error(label+": "+text);
            maxPixelDelta = Math.max(maxPixelDelta,Number(metrics[2])); images++;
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
        return {controls:buttons.length,states,images,maxPixelDelta,visibleSlidePixels};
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
