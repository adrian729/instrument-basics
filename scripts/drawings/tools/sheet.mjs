// Several pictures on one sheet, each numbered. node sheet.mjs <out.png> [--cols n] [--cell px] <image>...
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const args = process.argv.slice(2), out = args.shift();
const opt = (n, d) => { const i = args.indexOf(n); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const cols = Number(opt("--cols", "4")), cell = Number(opt("--cell", "480"));
const kind = (p) => (p.toLowerCase().endsWith("png") ? "png" : p.toLowerCase().endsWith("webp") ? "webp" : "jpeg");
const cells = args.map((p, n) => `<figure style="margin:0;position:relative;width:${cell}px;height:${cell}px;background:#fff"><img src="data:image/${kind(p)};base64,${readFileSync(p).toString("base64")}" style="width:100%;height:100%;object-fit:contain"><figcaption style="position:absolute;left:4px;top:2px;font:bold 18px monospace;color:#d00;background:#fff8">${n + 1}</figcaption></figure>`).join("");
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: cols * cell + (cols - 1) * 4, height: 800 }, deviceScaleFactor: 1 });
await page.setContent(`<body style="margin:0;background:#888"><div style="display:grid;grid-template-columns:repeat(${cols},${cell}px);gap:4px">${cells}</div></body>`);
await page.waitForTimeout(400);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(out, args.length);
