// Along lines of a photo on a flat ground, in a drawing's units: where the object is (o: what isn't ground),
// where it's bright (s: silver, at least `bright`), where it's dark (d: at most `dark`).
// node seg.mjs <image> <px per unit> [--ground lo,hi] [--bright n] [--dark n] [--gap px] [--min px] (o|s|d)(v <x> <y0> <y1> | h <y> <x0> <x1>)...
// e.g. node seg.mjs rotc.png 2.35294 ov 100 40 180 sh 107 560 700
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
import { readFileSync } from "node:fs";
const args = process.argv.slice(2), img = args.shift(), K = Number(args.shift());
const opt = (n, d) => { const i = args.indexOf(n); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const [glo, ghi] = opt("--ground", "221,233").split(",").map(Number), bright = Number(opt("--bright", "150")), dark = Number(opt("--dark", "90")), gap = Number(opt("--gap", "2")), min = Number(opt("--min", "3"));
const jobs = [];
for (let i = 0; i < args.length; i += 4) jobs.push([args[i][0], args[i][1], Number(args[i + 1]), Number(args[i + 2]), Number(args[i + 3])]);
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
const data = "data:image/png;base64," + readFileSync(img).toString("base64");
const out = await page.evaluate(async ({ data, jobs, K, glo, ghi, bright, dark, gap, min }) => {
  const im = new Image(); im.src = data; await im.decode();
  const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
  const g = c.getContext("2d"); g.drawImage(im, 0, 0);
  const res = [];
  for (const [what, dir, at, a, b] of jobs) {
    const p0 = Math.max(0, Math.round(a * K)), p1 = Math.min((dir === "v" ? im.height : im.width) - 1, Math.round(b * K)), q = Math.round(at * K), n = p1 - p0 + 1;
    const d = dir === "v" ? g.getImageData(q, p0, 1, n).data : g.getImageData(p0, q, n, 1).data;
    const is = [];
    for (let i = 0; i < n; i++) {
      const R = d[i * 4], G = d[i * 4 + 1], B = d[i * 4 + 2], l = 0.3 * R + 0.59 * G + 0.11 * B, ground = l >= glo && l <= ghi && Math.max(R, G, B) - Math.min(R, G, B) < 14;
      is.push(what === "o" ? !ground : what === "s" ? l >= bright && !ground : l <= dark);
    }
    // close short gaps, then drop short runs
    let runs = []; let s = -1;
    for (let i = 0; i <= n; i++) { if (i < n && is[i]) { if (s < 0) s = i; } else if (s >= 0) { runs.push([s, i - 1]); s = -1; } }
    const merged = [];
    for (const r of runs) { const last = merged[merged.length - 1]; if (last && r[0] - last[1] - 1 <= gap) last[1] = r[1]; else merged.push([...r]); }
    const f = (v) => ((p0 + v) / K).toFixed(1);
    res.push(`${what}${dir} ${at}: ` + merged.filter((r) => r[1] - r[0] + 1 >= min).map((r) => `${f(r[0])}-${f(r[1] + 1)}`).join("  "));
  }
  return res.join("\n");
}, { data, jobs, K, glo, ghi, bright, dark, gap, min });
console.log(out);
await browser.close();
