import { catalog, lineDrawing, reference, treatmentControls } from "./treatment.js";

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const study = catalog.find(drawing => drawing.id === params.get("instrument")) ?? catalog.find(drawing => drawing.id === "piccolo");
const {id, assetBox: [left, top, width, height]} = study;
const portrait = height > width;
const pad = Math.max(width, height) * .024;
const full = [left - pad, top - pad, width + 2 * pad, height + 3 * pad];
const sketch = lineDrawing(id);
const detail = $("#detail");
document.body.classList.toggle("portrait", portrait);
const svg = (tag, attrs) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

$("#name").textContent = study.name;
$("#maker").textContent = study.make;
document.title = study.name + " · Drawing studies";
$("#asset").href = sketch;
$("#photo").href = "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(study.photo.replaceAll(" ", "_"));
$("#owner").textContent = study.owner ?? "Yamaha Corporation";
if (study.variants.length) $("#variants").textContent = "Also used for " + study.variants.join(", ") + ".";
for (const drawing of catalog) {
  $("#instrument").add(new Option(drawing.name, drawing.id, false, drawing.id === id));
}
for (const [i, [name]] of study.details.entries()) detail.add(new Option(name, String(i)));
const selected = Number(params.get("detail"));
if (study.details[selected]) detail.selectedIndex = selected;

function plate(kind, cropped) {
  const figure = document.createElement("figure");
  figure.dataset.kind = kind;
  const caption = document.createElement("figcaption");
  const isStudy = kind === "study";
  caption.textContent = isStudy ? "Line drawing" : "Realistic drawing";
  const picture = svg("svg", {role: "img", viewBox: full.join(" ")});
  const [x,y,width,height] = study.assetBox;
  const image = (url) => svg("image", {href:url, x,y,width,height});
  const base = image(reference(id));
  picture.append(base);
  if (isStudy) picture.append(image(sketch));
  const bracket = svg("path", {fill:"none",stroke:"#98553c","stroke-width":1,"vector-effect":"non-scaling-stroke"});
  if (!cropped) picture.append(bracket);
  figure.append(caption,picture);
  $(cropped ? "#crop" : "#whole").append(figure);
  return {isStudy,cropped,caption,picture,bracket,base};
}

const plates = [false,true].flatMap(cropped => ["reference","study"].map(kind => plate(kind,cropped)));

const update = treatmentControls(params, (state, opacity) => {
  const overlay = state.get("drawing") === "overlay";
  const [region, box] = study.details[detail.selectedIndex];
  const [x,y,w,h] = box;
  for (const p of plates) {
    const label = p.isStudy ? (overlay ? "Line overlay" : "Line drawing") : "Realistic drawing";
    p.caption.textContent = label;
    p.picture.setAttribute("aria-label", [study.name,label,p.cropped ? region : "Full instrument"].join(", "));
    if (p.cropped) p.picture.setAttribute("viewBox",box.join(" "));
    else {
      const tick = pad * .22;
      const bracket = portrait
        ? `M${left+width+pad*.65} ${y}h${tick}v${h}h${-tick}`
        : `M${x} ${top+height+pad}v${tick}h${w}v${-tick}`;
      p.bracket.setAttribute("d", bracket);
    }
    if (p.isStudy) p.base.setAttribute("opacity",opacity);
  }
  const guide = new URL("../../",location.href);
  guide.search = state;
  guide.searchParams.set("instrument",study.guideId);
  guide.searchParams.set("view","instrument");
  guide.hash = "legend";
  $("#guide").href = guide.href;
  state.delete("instrument");
  $("#cards").href = "../../?" + state;
  $("#gallery").href = "./gallery.html?" + state + "#" + id;
  state.set("instrument",id);
  if (detail.selectedIndex) state.set("detail",String(detail.selectedIndex));
  history.replaceState(null,"","?"+state);
});

detail.addEventListener("input", update);
$("#instrument").addEventListener("change", event => {
  const next = new URL(location.href);
  next.searchParams.set("instrument", event.target.value);
  next.searchParams.delete("detail");
  location.assign(next);
});
