// A page of a PDF as a picture (Chrome's own viewer). node scripts/drawings/tools/pdfpage.mjs <file.pdf> <page> <out.png> [width] [height]
import { createRequire } from "node:module";
import { resolve } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const [file, n, out, w = "1100", h = "1500"] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome", headless: false, args: ["--headless=new"] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
await page.goto(`file://${resolve(file)}#page=${n}&toolbar=0&navpanes=0&view=FitH`);
await page.waitForTimeout(2500);
await page.screenshot({ path: out });
await browser.close();
console.log(out);
