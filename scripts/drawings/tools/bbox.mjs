// Where the instrument is in a picture: the box round everything that isn't white (or see-through).
// node scripts/drawings/tools/bbox.mjs <image>...
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
for (const img of process.argv.slice(2)) {
  const ext = img.toLowerCase().endsWith("png") ? "png" : "jpeg";
  await page.setContent(`<img id="i" src="data:image/${ext};base64,${readFileSync(img).toString("base64")}">`);
  await page.waitForFunction(() => document.getElementById("i").complete);
  console.log(img, JSON.stringify(await page.evaluate(() => {
    const i = document.getElementById("i"), c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight;
    const g = c.getContext("2d"); g.drawImage(i, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const k = (y * c.width + x) * 4;
      if (d[k + 3] > 40 && !(d[k] > 236 && d[k + 1] > 236 && d[k + 2] > 236)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return { width: c.width, height: c.height, x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  })));
}
await browser.close();
