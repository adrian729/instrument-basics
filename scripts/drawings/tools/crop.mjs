// A part of any picture, enlarged, with a numbered grid in the picture's own pixels.
// node crop.mjs <image> <out.png> [--crop x,y,w,h] [--px width] [--grid n] [--size w,h] [--levels lo,hi]
//   --levels: the tones from lo to hi (0 to 255) stretched to black to white: pale silver on a white ground, e.g. 150,250
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const [img, out, ...rest] = process.argv.slice(2);
const val = (n, d) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : d; };
let size = val("--size");
if (!size) { const s = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", img]).toString(); size = `${s.match(/pixelWidth: (\d+)/)[1]},${s.match(/pixelHeight: (\d+)/)[1]}`; }
const [W, H] = size.split(",").map(Number);
const [cx, cy, cw, ch] = (val("--crop") ?? `0,0,${W},${H}`).split(",").map(Number);
const px = Number(val("--px", "1400")), k = px / cw;
const ext = img.toLowerCase().endsWith("png") ? "png" : img.toLowerCase().endsWith("webp") ? "webp" : "jpeg";
const data = `data:image/${ext};base64,${readFileSync(img).toString("base64")}`;
const g = Number(val("--grid", "0"));
let grid = "";
if (g) {
  for (let x = Math.ceil(cx / g) * g; x <= cx + cw; x += g) grid += `<path d="M${x} ${cy}V${cy + ch}" stroke="#0af" stroke-width="${0.6 / k}" opacity="0.7"/><text x="${x + 2 / k}" y="${cy + 11 / k}" font-size="${10 / k}" fill="#06c" font-family="monospace">${x}</text>`;
  for (let y = Math.ceil(cy / g) * g; y <= cy + ch; y += g) grid += `<path d="M${cx} ${y}H${cx + cw}" stroke="#0af" stroke-width="${0.6 / k}" opacity="0.7"/><text x="${cx + 2 / k}" y="${y - 2 / k}" font-size="${10 / k}" fill="#06c" font-family="monospace">${y}</text>`;
}
const lv = val("--levels");
let filter = "", use = "";
if (lv) { const [lo, hi] = lv.split(",").map(Number), s = 255 / (hi - lo), b = -lo / (hi - lo), f = `type="linear" slope="${s}" intercept="${b}"`; filter = `<filter id="lv" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR ${f}/><feFuncG ${f}/><feFuncB ${f}/></feComponentTransfer></filter>`; use = ' filter="url(#lv)"'; }
const body = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cx} ${cy} ${cw} ${ch}" width="${px}" height="${Math.round(ch * k)}" style="display:block;background:#fff">${filter}<image href="${data}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none"${use}/>${grid}</svg>`;
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: px, height: Math.round(ch * k) }, deviceScaleFactor: 1 });
await page.setContent(`<body style="margin:0;background:#fff">${body}</body>`);
await page.waitForTimeout(250);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(out, W, H);
