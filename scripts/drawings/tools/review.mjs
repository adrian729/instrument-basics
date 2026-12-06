// Refresh the review's revised front plates and rear insets from the same renderer as the app.
// Run with the Vite dev server open. Optional arguments limit the export to specific drawings.
import { writeFile } from "node:fs/promises";
import { drawings } from "./review-catalog.mjs";
import { chromium } from "@playwright/test";

const review = new URL("../../../public/reviews/instruments/", import.meta.url);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const origin = process.env.REVIEW_ORIGIN || "http://localhost:5174";
  await page.goto(new URL("/reviews/instruments/index.html", origin).href);
  const known = drawings.map(d => d.id);
  // Clarinets have live guide drawings but no separate photographic review pages.
  const fronts = ["clarinet", "bass-clarinet", "german-clarinet", "german-bass-clarinet"];
  for (const id of process.argv.length > 2 ? process.argv.slice(2) : known) {
    if (!known.includes(id) && !fronts.includes(id)) throw Error("Unknown drawing: " + id);
    const margin = drawings.find(d=>d.id===id)?.plateMargin ?? 0;
    const images = await page.evaluate(async ({id,margin}) => {
      const { drawArt } = await import("/src/notations/art.ts");
      const { default: art } = await import("/src/notations/art/" + id + ".ts");
      const drawing = drawArt(art, "");
      const ns = "http://www.w3.org/2000/svg";
      function plate(viewBox, groups, css = "") {
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("xmlns", ns);
        svg.setAttribute("width", viewBox[2]);
        svg.setAttribute("height", viewBox[3]);
        svg.setAttribute("viewBox", viewBox.join(" "));
        const style = document.createElementNS(ns, "style");
        style.textContent = ".ink{fill:none;stroke:#1d1d1b}.paper{fill:none;stroke:#fafaf7}.sheet{fill:#fafaf7;stroke:#1d1d1b}.bare{stroke:none}.solid{fill:#1d1d1b}g{color:#1d1d1b;stroke-linejoin:round}" + css;
        svg.append(style, ...groups);
        // A plate is a separate document. Give its paints stable IDs even
        // when this drawing is exported after other instruments in the tab.
        const names = new Map();
        for (const gradient of svg.querySelectorAll("linearGradient, radialGradient")) {
          const id = "finish-" + names.size;
          names.set(gradient.id, id);
          gradient.id = id;
        }
        for (const painted of svg.querySelectorAll('[fill^="url(#"]')) {
          const id = names.get(painted.getAttribute("fill").slice(5,-1));
          if (id) painted.setAttribute("fill", "url(#" + id + ")");
        }
        return new XMLSerializer().serializeToString(svg);
      }
      const front = drawing.querySelector(".art").cloneNode(true);
      front.removeAttribute("transform");
      const images = { revised: plate([-margin, -margin, art.width+2*margin, art.height+2*margin], [front]) };
      const lens = drawing.querySelector('g[clip-path]:has(.touch)');
      if (lens) {
        const ground = lens.previousElementSibling;
        const radius = Number(ground.getAttribute("rx")), height = Number(ground.getAttribute("ry"));
        const x = Number(ground.getAttribute("cx")), y = Number(ground.getAttribute("cy"));
        const clip = ground.previousElementSibling.cloneNode(true);
        clip.firstElementChild.id = "thumb";
        const detail = lens.cloneNode(true);
        detail.setAttribute("clip-path", "url(#thumb)");
        // The live outline is measured in screen pixels. Freeze it in the lens's
        // own coordinates so a full-screen review scales the touch with its arm.
        const inset = art.insets.find(inset => inset.detail);
        for (const touch of detail.querySelectorAll(".touch")) {
          touch.removeAttribute("vector-effect");
          touch.setAttribute("stroke-width", 1 / (art.scale * inset.zoom));
        }
        images.rear = plate([x-radius-1, y-height-1, 2*radius+2, 2*height+2],
          [clip, ground.cloneNode(), detail, lens.nextElementSibling.cloneNode()],
          ".touch-target{display:none}.inset-ground,.touch{fill:#fafaf7}.inset-edge{fill:none;stroke:#1d1d1b;stroke-width:.7}.touch{stroke:#1d1d1b}.touch-bevel{fill:currentColor;opacity:.21}");
      }
      return images;
    }, {id,margin});
    for (const [view, svg] of Object.entries(images)) {
      if (view === "revised" || !fronts.includes(id)) await writeFile(new URL("assets/" + id + "-" + view + ".svg", review), svg);
    }
  }
} finally {
  await browser.close();
}
