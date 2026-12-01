// The box round a drawing's parts (its labels and marks left out), in the drawing's pixels: to fit a photo to it.
// node scripts/drawings/tools/artbox.mjs <art-id>...
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const repo = new URL("../../../", import.meta.url);
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
for (const id of process.argv.slice(2)) {
  const src = readFileSync(new URL(`src/notations/art/${id}.ts`, repo), "utf8");
  const art = new Function(src.replace(/^\s*\/\/.*$/gm, "").replace(/^import .*$/m, "").replace("const art: Art =", "const art =").replace("export default art;", "return art;"))();
  await page.setContent(`<svg xmlns="http://www.w3.org/2000/svg" id="s">${art.parts.map(([, d]) => `<path d="${d}"/>`).join("")}</svg>`);
  const b = await page.evaluate(() => { const r = document.getElementById("s").getBBox(); return [r.x, r.y, r.x + r.width, r.y + r.height].map((v) => +v.toFixed(1)); });
  console.log(id, `${art.width}x${art.height}`, "parts", b.join(" "), art.turned ? "turned" : "", art.wide ? "wide" : "");
}
await browser.close();
