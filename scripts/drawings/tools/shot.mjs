// A picture of a page of the site, from the dev server (BASE, by default http://127.0.0.1:5174): the whole window, the whole page (--full) or one element (--sel).
// node shot.mjs <out.png> <path> [width] [height] [--full] [--dark] [--js "code"] [--sel "css"] [--store k=v]... [--dsf n]
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const [out, path, w = "1440", h = "1000", ...rest] = process.argv.slice(2);
const flag = (n) => rest.includes(n);
const val = (n) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : undefined; };
const stores = rest.flatMap((r, i) => (r === "--store" ? [rest[i + 1]] : []));
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, colorScheme: flag("--dark") ? "dark" : "light", deviceScaleFactor: +(val("--dsf") ?? 1), hasTouch: +w < 600, isMobile: +w < 600 });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
if (stores.length) await page.addInitScript((s) => { for (const kv of s) { const i = kv.indexOf("="); localStorage.setItem(kv.slice(0, i), kv.slice(i + 1)); } }, stores);
await page.goto((process.env.BASE ?? "http://127.0.0.1:5174") + path);
await page.waitForTimeout(400);
await page.evaluate(() => document.fonts.ready);
if (val("--js")) { const r = await page.evaluate(val("--js")); if (r !== undefined) console.log("js:", JSON.stringify(r)); await page.waitForTimeout(350); }
const sel = val("--sel");
if (sel) await page.locator(sel).first().screenshot({ path: out });
else await page.screenshot({ path: out, fullPage: flag("--full") });
if (errors.length) console.log(errors.join("\n"));
await browser.close();
