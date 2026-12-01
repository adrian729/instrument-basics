// Brightness along lines of a picture, one digit a pixel (0 dark .. 9 light; '.' white ground), to find edges exactly.
// node scan.mjs <image> h <y> <x0> <x1> [more y...]   |   node scan.mjs <image> v <x> <y0> <y1> [more x...]
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const [img, dir, ...nums] = process.argv.slice(2);
const ext = img.toLowerCase().endsWith("png") ? "png" : "jpeg";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.setContent(`<img id="i" src="data:image/${ext};base64,${readFileSync(img).toString("base64")}">`);
await page.waitForFunction(() => document.getElementById("i").complete);
const [at, a, b, ...more] = nums.map(Number);
const lines = [at, ...more];
const out = await page.evaluate(({ dir, lines, a, b }) => {
  const i = document.getElementById("i"), c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight;
  const g = c.getContext("2d"); g.drawImage(i, 0, 0);
  return lines.map((l) => {
    const d = dir === "h" ? g.getImageData(a, l, b - a + 1, 1).data : g.getImageData(l, a, 1, b - a + 1).data;
    let s = "";
    for (let k = 0; k < d.length; k += 4) { const y = 0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2]; const white = d[k] > 236 && d[k + 1] > 236 && d[k + 2] > 236; s += white ? "." : String(Math.min(9, Math.floor(y / 25.6))); }
    return s;
  });
}, { dir, lines, a, b });
await browser.close();
const ruler = Array.from({ length: b - a + 1 }, (_, k) => ((a + k) % 10 === 0 ? String(Math.floor((a + k) / 10) % 10) : " ")).join("");
console.log(`      ${ruler}   (tens digit at each 10; from ${a})`);
out.forEach((s, n) => console.log(String(lines[n]).padStart(5), s));
