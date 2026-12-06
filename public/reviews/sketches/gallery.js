import { catalog, lineDrawing, reference, treatmentControls } from "./treatment.js";

const element = (tag, text) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
};

const collection = document.querySelector("#collection");
const entries = [];
const families = [...new Set(catalog.map(drawing => drawing.family))];
const instruments = catalog.reduce((count, drawing) => count + drawing.variants.length + 1, 0);
document.querySelector("#count").textContent = catalog.length + " drawings · " + instruments + " instruments";

for (const family of families) {
  const section = element("section");
  section.id = family.toLowerCase();
  const link = element("a", family);
  link.href = "#" + section.id;
  document.querySelector("#families").append(link);
  const grid = element("div");
  grid.className = "drawing-grid";
  section.append(element("h2", family), grid);
  collection.append(section);

  for (const {id, name, make, assetBox} of catalog.filter(d => d.family === family)) {
    const card = element("a");
    card.id = id;
    card.className = "drawing-card";
    const ratio = assetBox[2] / assetBox[3];
    card.dataset.format = ratio > 2.25 ? "wide" : ratio > 1 ? "landscape" : "portrait";
    const picture = element("div");
    picture.className = "drawing-preview";
    const ink = element("img");
    ink.alt = "";
    ink.src = lineDrawing(id);
    ink.width = assetBox[2];
    ink.height = assetBox[3];
    picture.append(ink);
    const caption = element("div");
    caption.className = "drawing-caption";
    caption.append(element("h3", name), element("small", make));
    card.append(picture, caption);
    grid.append(card);
    entries.push({card, picture, id});
  }
}

treatmentControls(new URLSearchParams(location.search), (state, opacity) => {
  collection.style.setProperty("--underlay", opacity);
  for (const entry of entries) {
    // Defer realistic plates until the reviewer actually compares them.
    if (opacity && !entry.base) {
      entry.base = element("img");
      entry.base.alt = "";
      entry.base.className = "underlay";
      entry.base.src = reference(entry.id);
      entry.picture.prepend(entry.base);
    }
    const query = new URLSearchParams(state);
    query.set("instrument", entry.id);
    entry.card.href = "./index.html?" + query;
  }
  history.replaceState(null, "", "?" + state + location.hash);
});

// These targets are created from the catalogue after the document is parsed.
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
