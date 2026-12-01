// Where the instrument is along lines of a picture: runs of not-white pixels (and the dark lines inside them), as coordinates.
// node runs.mjs <image> h <x0> <x1> <y>...   |   node runs.mjs <image> v <y0> <y1> <x>...     (h: along x at each y; v: along y at each x)
// --unit k (last): the picture is k times the drawing's size; what's given and what's printed are the drawing's pixels.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const args = process.argv.slice(2), at = args.indexOf("--unit"), U = at >= 0 ? Number(args.splice(at, 2)[1]) : 1;
const [img, dir, a0, b0, ...rest] = args;
const a = Math.round(Number(a0) * U), b = Math.round(Number(b0) * U), lines = rest.map((v) => Math.round(Number(v) * U));
const u = (v) => (U === 1 ? v : Math.round((v / U) * 10) / 10);
const ext = img.toLowerCase().endsWith("png") ? "png" : "jpeg";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.setContent(`<img id="i" src="data:image/${ext};base64,${readFileSync(img).toString("base64")}">`);
await page.waitForFunction(() => document.getElementById("i").complete);
const out = await page.evaluate(({ dir, lines, a, b }) => {
  const i = document.getElementById("i"), c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight;
  const g = c.getContext("2d"); g.drawImage(i, 0, 0);
  return lines.map((l) => {
    const d = dir === "h" ? g.getImageData(a, l, b - a + 1, 1).data : g.getImageData(l, a, 1, b - a + 1).data;
    const v = [];
    for (let k = 0; k < d.length; k += 4) v.push(d[k] > 238 && d[k + 1] > 238 && d[k + 2] > 238 ? -1 : Math.round(0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2]));
    return v;
  });
}, { dir, lines, a, b });
await browser.close();
out.forEach((v, n) => {
  const runs = []; let start = -1;
  for (let k = 0; k <= v.length; k++) {
    const on = k < v.length && v[k] >= 0;
    if (on && start < 0) start = k;
    if (!on && start >= 0) { // (a gap of up to 3 white pixels inside a run is glare: joined)
      let gap = 0; while (k + gap < v.length && v[k + gap] < 0) gap++;
      if (gap <= 3 && k + gap < v.length) { k += gap - 1; continue; }
      const darks = []; let ds = -1;
      for (let m = start; m <= k; m++) { const dk = m < k && v[m] >= 0 && v[m] < 95; if (dk && ds < 0) ds = m; if (!dk && ds >= 0) { darks.push(ds === m - 1 ? `${u(a + ds)}` : `${u(a + ds)}-${u(a + m - 1)}`); ds = -1; } }
      runs.push(`${u(a + start)}-${u(a + k - 1)} [${u(k - start)}]${darks.length ? ` dark ${darks.join(",")}` : ""}`);
      start = -1;
    }
  }
  console.log(`${dir === "h" ? "y" : "x"}=${u(lines[n])}: ${runs.join("  |  ")}`);
});
