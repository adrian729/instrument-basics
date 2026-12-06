// Build the static review index and one scroll-through page per drawing.
import { writeFile } from "node:fs/promises";
import { drawings } from "./review-catalog.mjs";

const output = new URL("../../../public/reviews/instruments/", import.meta.url);
const groups = [
  ["Flutes", drawings.filter(d => d.group === "Flutes")],
  ["Saxophones", drawings.filter(d => d.group === "Saxophones")],
  ["Brass", drawings.filter(d => d.group !== "Saxophones" && d.group !== "Flutes")],
];
const panels = [
  ["Before review", "first-pass.svg"],
  ["Reference photo", "photo.webp"],
  ["New drawing", "revised.svg"],
];
const text = s => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
const asset = (d, suffix) => `./assets/${d.id}-${suffix}`;
const pageUrl = d => `./${d.id}.html`;

function document(title, content) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <link rel="icon" href="../../favicon.svg">
  <link rel="stylesheet" href="./review.css">
  <script defer src="./review.js"></script>
  <title>${text(title)}</title>
</head>
<body>
${content}
</body>
</html>
`;
}

function indexGroup(family, items) {
  return `<section class="family"><h2>${family}</h2><ul class="cards">
${items.map(d => `<li><a href="${pageUrl(d)}" data-instrument="${d.id}">
  <img src="${asset(d, "revised.svg")}" width="${d.w}" height="${d.h}" alt="">
  <span class="card-name">${text(d.label)}</span><span class="model">${text(d.model)}</span>
</a></li>`).join("\n")}
</ul></section>`;
}

function navigation(current) {
  return `<nav class="instrument-list" aria-label="Drawings">
  <a class="index-link" href="./index.html">All drawings</a>
  ${groups.map(([family, items]) => `<p>${family}</p><ul>
    ${items.map(d => `<li><a href="${pageUrl(d)}"${d === current ? ' aria-current="page"' : ""}>${text(d.label)}</a></li>`).join("\n    ")}
  </ul>`).join("\n  ")}
</nav>`;
}

function frontPanel(d, box, label, suffix) {
  if (!box) return `<figure><figcaption>${text(label)}</figcaption><img class="plate" loading="lazy" src="${asset(d,suffix)}" alt="${text(label)}"></figure>`;
  const [x,y,w,h] = box;
  const height = d.beforeHeights?.[suffix] ?? d.h;
  const margin = suffix === "revised.svg" ? (d.plateMargin ?? 0)
    : suffix === d.baseline + ".svg" ? (d.baselineMargin ?? 0) : 0;
  const origin = margin ? ` x="${-margin}" y="${-margin}"` : "";
  // The inner viewport clips exactly to the chosen photo rectangle even
  // when the outer viewport is letterboxed to fit a short screen.
  return `<figure><figcaption>${label}</figcaption>
  <svg class="plate" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
    <svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><image href="${asset(d,suffix)}"${origin} width="${d.w+2*margin}" height="${height+2*margin}"/></svg>
  </svg>
</figure>`;
}

function comparison(d, title, box, note, baseline = d.baseline, columns = d.panels ?? panels, whole = false) {
  const wide = whole && d.w > d.h;
  return `<section class="region${whole ? " whole" : ""}" id="${slug(title)}" aria-label="${text(title)}">
  <h2>${text(title)}</h2>
  ${note ? `<p class="observation">${text(note)}</p>` : ""}
  <div class="comparison${wide ? " landscape" : ""}">
    ${columns.map(([label, suffix], i) => frontPanel(d, box, label, i === 0 && baseline ? baseline + ".svg" : suffix)).join("\n    ")}
  </div>
</section>`;
}

function rear(d) {
  const amati = d.id === "baritone-sax";
  const photographer = amati ? "Russ’s Reverb Shop" : "Thomann";
  const suffixes = ["rear-" + (d.rearBaseline ?? d.baseline ?? "first-pass") + ".svg", "rear-photo.webp", "rear.svg"];
  return `<section class="region rear" id="left-thumb-from-behind" aria-label="Left thumb from behind">
  <h2>Left thumb from behind</h2>
  <p class="observation">${text(d.rearNote)}</p>
  <div class="comparison">
    ${panels.map(([label], i) => `<figure><figcaption>${label}</figcaption><img class="plate" src="${asset(d,suffixes[i])}" alt="${label} of the thumb rest and octave lever${amati ? " with the low A paddle" : ""}"></figure>`).join("\n    ")}
  </div>
  <p class="credit">Rear photograph from <a href="${text(d.angle)}">${photographer}</a>.</p>
</section>`;
}

function drawing(d) {
  const m = d.plateMargin ?? 0;
  const source = d.frontPhotoUrl ?? ("https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(d.photo.replaceAll(" ", "_")));
  const otherPhotos = (d.sources ?? []).map(([label, url]) => ` · <a href="${text(url)}">${text(label)}</a>`).join("");
  return document(d.label + " · Drawing review", `<div class="layout">
  <a class="skip" href="#drawing">Skip to drawing</a>
  ${navigation(d)}
  <main id="drawing">
    <header class="drawing-head">
      <a class="mobile-index" href="./index.html">← All drawings</a>
      <h1>${text(d.label)}</h1>
      <p class="model">${text(d.model)}</p>
      <p class="variants">${text(d.variants)}</p>
      <a class="live" href="../../?instrument=${d.route ?? d.id}&amp;view=instrument#legend">Open with fingerings ↗</a>
    </header>
    ${d.model3D ? `<section class="region" id="model"><h2>${d.id === "trumpet" ? "Trumpet" : text(d.label)} in 3D</h2>
      <iframe class="model-view" title="Rotatable ${text(d.model)}"></iframe>
      <p class="credit"><a href="${d.model3D}">Open large view</a> · <a href="./assets/${d.id}.glb" download>Download 3D model (GLB)</a></p>
    </section>
    ` : ""}${d.thumbReference ? `<section class="region" id="thumb-key-shapes">
      <h2>B and B♭ thumb keys</h2>
      <p class="observation">The long B key has a nearly straight inner edge. Beside it, the rounded B♭ touch narrows into a shank that crosses the hinge. The pad cup is visible behind the two touches.</p>
      <div class="comparison">
        <figure><figcaption>Before review</figcaption><img class="plate" width="424" height="916" loading="lazy" src="${asset(d, "thumb-before.webp")}" alt="Earlier model with a bulging B blade and a seam across the B-flat touch"></figure>
        <figure><figcaption>Yamaha YFL-482H photograph</figcaption><img class="plate" width="212" height="458" loading="lazy" src="${asset(d, "thumb-photo.webp")}" alt="Rear of the Yamaha with the B and B-flat thumb touches side by side above the crosswise hinge"></figure>
        <figure><figcaption>Revised model</figcaption><img class="plate" width="424" height="916" loading="lazy" src="${asset(d, "model-thumb-profile.webp")}" alt="Rebuilt thumb levers in the same rear view, with the rounded B-flat touch continuous with its shank"></figure>
      </div>
      <p class="credit"><a href="${text(d.thumbReference)}">Original photograph from The Music Den</a> · <a href="${d.model3D}?view=thumb">Rotate the thumb keys</a></p>
    </section>
    ` : ""}${d.keyMechanism ? `<section class="region" id="key-mechanism"><h2>Which pads each key moves</h2>
      <p class="observation">The headward cup is the one nearer the mouthpiece. Pad names here follow the keywork. A single key can close several pads when you play a note.</p>
      <table class="key-mechanism"><thead><tr><th scope="col">Finger touch</th><th scope="col">Movement</th></tr></thead><tbody>
        ${d.keyMechanism.map(([touch, action]) => `<tr><th scope="row">${text(touch)}</th><td>${text(action)}</td></tr>`).join("\n")}
      </tbody></table>
    </section>
    ` : ""}${(d.modelComparisons ?? []).map(panel => `<section class="region" id="${text(panel.id)}">
      <h2>${text(panel.title)}</h2>
      <a href="${asset(d, panel.image)}"><img class="model-comparison" loading="lazy" src="${asset(d, panel.image)}" alt="${text(panel.alt)}"></a>
    </section>
    `).join("")}${comparison(d, "Whole instrument", [-m,-m,d.w+2*m,d.h+2*m], "", d.baseline, undefined, true)}
    ${d.details.map(detail => comparison(d, ...detail)).join("\n    ")}
    ${d.rearModel ? `<section class="region rear" id="thumb-keys"><h2>Left thumb from behind</h2>
      <p class="observation">${text(d.rearNote ?? "The crown is at the top. The rounded B-flat touch overhangs the B pad cup. The longer B lever runs beside it to the hinge.")}</p>
      <div class="comparison pair">
        <figure><figcaption>Fingering guide</figcaption><img class="plate" src="${asset(d, "rear.svg")}" alt="Rear diagram of the two thumb keys"></figure>
        <figure><figcaption>3D model</figcaption><img class="plate" src="${asset(d, d.rearModel)}" alt="The same thumb touches and their pivot on the assembled flute"></figure>
      </div>
    </section>` : ""}${d.group === "Saxophones" ? rear(d) : ""}
    <footer><p>Front photograph by ${d.id === "baritone-sax" ? "Amati Kraslice" : "Yamaha Corporation"}. ${d.frontPhotoUrl ? "Instrument drawing" : "Photograph and adapted drawings"} under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
      <p><a href="${source}">Original front photograph</a> · <a href="${text(d.angle)}">${text(d.angleLabel ?? "Other views of this model")}</a>${otherPhotos}</p>
    </footer>
  </main>
</div>`);
}

const index = document("Instrument drawing review", `<main class="index">
  <h1>Instrument drawing review</h1>
  ${groups.map(([family, items]) => indexGroup(family, items)).join("\n  ")}
</main>`);
await writeFile(new URL("index.html", output), index);
for (const d of drawings) await writeFile(new URL(d.id + ".html", output), drawing(d).replace(/^[ \t]+$/gm, ""));
