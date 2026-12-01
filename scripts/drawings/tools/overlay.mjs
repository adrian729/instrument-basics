// A drawing against its photo (tmp/drawings/<art-id>/photo.jpg or .png, unless --photo says another).
// node scripts/drawings/tools/overlay.mjs <art-id> <out.png> [--photo path] [--mode over|draw|photo|side|stack] [--crop x,y,w,h] [--px width] [--tf a,b,c,d,e,f] [--grid n] [--art file]
//   over: the photo with the drawing's lines on it (magenta); draw: the drawing alone, as the page paints it; photo: the photo alone;
//   side: photo and drawing side by side; stack: the photo above the drawing (for a long instrument lying down). --crop: a part of it, in the drawing's pixels; --px: the picture's width; --tf: the photo's
//   matrix into the drawing's pixels (a photo that was cropped or turned before it was traced); --grid n: a grid every n pixels, numbered; --levels lo,hi: the photo's tones from lo to hi stretched to black to white (pale silver on white).
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const [id, out, ...rest] = process.argv.slice(2);
const val = (n, d) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : d; };
const repo = new URL("../../../", import.meta.url);
const src = readFileSync(val("--art") ?? new URL(`src/notations/art/${id}.ts`, repo), "utf8");
const art = new Function(src.replace(/^\s*\/\/.*$/gm, "").replace(/^import .*$/m, "").replace("const art: Art =", "const art =").replace("export default art;", "return art;"))();
const mode = val("--mode", "over");
const [cx, cy, cw, ch] = (val("--crop") ?? `0,0,${art.width},${art.height}`).split(",").map(Number);
const px = Number(val("--px", "1500")), k = px / cw, line = 1.4 / k;
const kept = ["jpg", "png"].map((e) => fileURLToPath(new URL(`tmp/drawings/${id}/photo.${e}`, repo))).find((f) => existsSync(f));
const photoPath = val("--photo") ?? kept ?? "";
const photo = mode === "draw" ? "" : `data:image/${photoPath.endsWith("png") ? "png" : "jpeg"};base64,${readFileSync(photoPath).toString("base64")}`;
const tf = val("--tf");
const ink = mode === "over" ? "#ff00aa" : "#1d1d1b";
const parts = art.parts.map(([kind, d, size]) => {
  if (kind === "tube") return `<path d="${d}" fill="none" stroke="${ink}" stroke-linejoin="round" stroke-width="${size + 2 * line}"/><path d="${d}" fill="none" stroke="#fff" stroke-linejoin="round" stroke-width="${size}"/>`;
  if (kind === "shape") return `<path d="${d}" fill="#fff" stroke="${ink}" stroke-linejoin="round" stroke-width="${line * (size ?? 1)}"/>`;
  if (kind === "open") return `<path d="${d}Z" fill="#fff"/><path d="${d}" fill="none" stroke="${ink}" stroke-linejoin="round" stroke-width="${line}"/>`;
  if (kind === "fill") return `<path d="${d}" fill="${mode === "over" ? "#ff00aa88" : "#1d1d1b"}"/>`;
  if (kind === "shade") return `<path d="${d}" fill="${ink}" fill-opacity="${size}"/>`;
  if (kind === "hidden") return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${line * 0.9}" stroke-dasharray="${3 / k} ${2.2 / k}"/>`;
  return `<path d="${d}" fill="none" stroke="${ink}" stroke-linejoin="round" stroke-width="${line * (size ?? 1)}"/>`;
}).join("");
const g = Number(val("--grid", "0"));
let grid = "";
if (g) {
  for (let x = Math.ceil(cx / g) * g; x <= cx + cw; x += g) grid += `<path d="M${x} ${cy}V${cy + ch}" stroke="#0af" stroke-width="${0.6 / k}" opacity="0.7"/><text x="${x + 2 / k}" y="${cy + 11 / k}" font-size="${10 / k}" fill="#06c" font-family="monospace">${x}</text>`;
  for (let y = Math.ceil(cy / g) * g; y <= cy + ch; y += g) grid += `<path d="M${cx} ${y}H${cx + cw}" stroke="#0af" stroke-width="${0.6 / k}" opacity="0.7"/><text x="${cx + 2 / k}" y="${y - 2 / k}" font-size="${10 / k}" fill="#06c" font-family="monospace">${y}</text>`;
}
// (with --tf the photo is laid at its own size and the matrix takes its pixels to the drawing's; without, it's stretched to the drawing's frame)
const lv = val("--levels");
let lvFilter = "", lvUse = "";
if (lv) { const [lo, hi] = lv.split(",").map(Number), s = 255 / (hi - lo), b = -lo / (hi - lo), f = `type="linear" slope="${s}" intercept="${b}"`; lvFilter = `<filter id="lv" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR ${f}/><feFuncG ${f}/><feFuncB ${f}/></feComponentTransfer></filter>`; lvUse = ' filter="url(#lv)"'; }
const image = photo ? lvFilter + (tf ? `<image href="${photo}" x="0" y="0" transform="matrix(${tf})"${lvUse}/>` : `<image href="${photo}" x="0" y="0" width="${art.width}" height="${art.height}" preserveAspectRatio="none"${lvUse}/>`) : "";
const svg = (inner, style = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cx} ${cy} ${cw} ${ch}" width="${px}" height="${Math.round(ch * k)}" style="display:block;background:#fff;${style}">${inner}</svg>`;
let body;
if (mode === "photo") body = svg(image + grid);
else if (mode === "draw") body = svg(`<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="#fff"/>` + parts + grid);
else if (mode === "side") body = `<div style="display:flex;gap:6px">${svg(image + grid)}${svg(parts + grid)}</div>`;
else if (mode === "stack") body = `<div>${svg(image + grid)}<div style="height:6px"></div>${svg(parts + grid)}</div>`;
else body = `<div style="position:relative">${svg(image)}<div style="position:absolute;inset:0;mix-blend-mode:multiply">${svg(parts + grid)}</div></div>`;
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: mode === "side" ? px * 2 + 6 : px, height: Math.round(ch * k) }, deviceScaleFactor: 1 });
await page.setContent(`<body style="margin:0;background:#fff">${body}</body>`);
await page.waitForTimeout(250);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(out, art.width, art.height, "parts", art.parts.length);
