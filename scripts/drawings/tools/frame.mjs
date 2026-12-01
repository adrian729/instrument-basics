// A photo in its drawing's pixels (where the drawing was traced from a part of the photo, or at another size):
// node scripts/drawings/tools/frame.mjs <photo> <out.png> <width> <height> <scale> <dx> <dy>
// The photo is scaled, then moved by (dx, dy), on white, in a picture of the drawing's width and height.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const [img, out, w, h, s, dx = "0", dy = "0"] = process.argv.slice(2);
const ext = img.toLowerCase().endsWith("png") ? "png" : "jpeg";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.setContent(`<img id="i" src="data:image/${ext};base64,${readFileSync(img).toString("base64")}">`);
await page.waitForFunction(() => document.getElementById("i").complete);
const url = await page.evaluate(({ w, h, s, dx, dy }) => {
  const i = document.getElementById("i"), c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = "high";
  g.drawImage(i, dx, dy, i.naturalWidth * s, i.naturalHeight * s);
  return c.toDataURL("image/png");
}, { w: +w, h: +h, s: +s, dx: +dx, dy: +dy });
await browser.close();
writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
console.log(out, w, h);
