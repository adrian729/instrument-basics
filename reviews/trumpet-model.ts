import "@google/model-viewer";
import { brassModel } from "../src/data/brass/models";
import type { ModelViewerElement } from "@google/model-viewer";

const trumpet = document.querySelector<ModelViewerElement>("model-viewer")!;
const model = brassModel(new URLSearchParams(location.search).get("instrument")) ?? brassModel("trumpet")!;
const asset = "./instruments/assets/" + model.id + ".glb";
document.title = model.make + " · " + model.name + " in 3D";
document.querySelector("main")!.setAttribute("aria-label", "Rotatable " + model.name);
document.querySelector(".controls")!.setAttribute("aria-label", model.name + " model controls");
if (model.id === "piccolo-trumpet") {
  trumpet.alt = "Yamaha YTR-9835 in B-flat with four piston valves and a water key on the long fourth slide.";
  document.querySelector<HTMLButtonElement>("#valve-view")!.dataset.target = "-.044m -.028m 0m";
  const drain = document.querySelector<HTMLButtonElement>("#drain-view")!;
  drain.dataset.target = ".108m -.051m 0m";
  drain.dataset.zoom = ".23";
  drain.textContent = "Water key";
  document.querySelector<HTMLElement>("#screw-view")!.hidden = false;
  document.querySelector("#lift-label")!.textContent = "Lift cork";
}
if (model.id === "cornet") {
  trumpet.alt = "Yamaha YCR-6330II B-flat cornet with three pistons, a front leadpipe bow and separate main and third-slide water keys.";
  document.querySelector<HTMLButtonElement>("#valve-view")!.dataset.target = "-.017m -.033m 0m";
  const main = document.querySelector<HTMLButtonElement>("#drain-view")!;
  main.dataset.target = ".088m -.083m .038m";
  main.dataset.zoom = ".25";
  main.textContent = "Main water key";
  document.querySelector<HTMLElement>("#third-key-view")!.hidden = false;
  document.querySelector<HTMLElement>("#braces-view")!.hidden = false;
  document.querySelector<HTMLElement>("#stop-view")!.hidden = false;
}
if (model.id === "flugelhorn") {
  trumpet.alt = "Yamaha YFH-8310Z B-flat flugelhorn with a sliding leadpipe, three vertical pistons and a third-slide trigger.";
  const valves = document.querySelector<HTMLButtonElement>("#valve-view")!;
  valves.dataset.target = "-.021m .003m 0m";
  valves.dataset.orbit = "164deg 97deg";
  valves.dataset.zoom = ".36";
  const brace = document.querySelector<HTMLButtonElement>("#braces-view")!;
  brace.dataset.target = ".100m .022m .006m";
  brace.dataset.orbit = "24deg 124deg";
  brace.dataset.zoom = ".27";
  brace.textContent = "Bell brace";
  brace.hidden = false;
  const main = document.querySelector<HTMLButtonElement>("#drain-view")!;
  main.dataset.target = ".174m -.109m -.006m";
  main.dataset.zoom = ".26";
  main.textContent = "Main water key";
  const third = document.querySelector<HTMLButtonElement>("#third-key-view")!;
  third.dataset.target = ".003m -.111m .021m";
  third.hidden = false;
  document.querySelector("#lift-label")!.textContent = "Lift pads";
  document.querySelector<HTMLElement>("#first-key-view")!.hidden = false;
  document.querySelector<HTMLElement>("#trigger-view")!.hidden = false;
}
const hornViews = {
  mellophone: { valve: "-.024m -.045m 0m", drain: ".027m -.109m .035m", bow: ".097m -.089m 0m", detail: "Folded third slide" },
  "tenor-horn": { valve: "-.064m -.011m 0m", drain: "-.027m -.114m .019m", bow: "-.093m -.185m -.031m", detail: "Branch water key" },
  "baritone-horn": { valve: "-.073m .044m 0m", drain: "-.112m -.233m .011m", bow: "-.062m -.177m -.025m", detail: "Inner bows" },
  euphonium: { valve: "-.080m .057m 0m", drain: "-.101m -.237m .012m", bow: "-.144m -.058m 0m", detail: "Fourth valve" },
};
const horn = Object.hasOwn(hornViews, model.id) ? hornViews[model.id as keyof typeof hornViews] : undefined;
const upright = !!horn && model.id !== "mellophone";
if (horn) {
  trumpet.alt = model.make + " " + model.name + ". " + model.description;
  for (const [id, target, label, orbit, zoom] of [
    ["valve-view", horn.valve, "Valve block", "-22deg 83deg", ".38"],
    ["drain-view", horn.drain, "Main water key", "18deg 102deg", ".25"],
    ["braces-view", horn.bow, horn.detail, "38deg 98deg", ".39"],
  ]) {
    const button = document.getElementById(id) as HTMLButtonElement;
    Object.assign(button.dataset, { target, orbit, zoom });
    button.textContent = label;
    button.hidden = false;
  }
  if (model.id === "mellophone") {
    document.querySelector<HTMLElement>("#receiver-brace-view")!.hidden = false;
    document.querySelector<HTMLElement>("#underside-view")!.hidden = false;
    document.querySelector<HTMLElement>("#second-slide-view")!.hidden = false;
    const branch = document.querySelector<HTMLButtonElement>("#first-key-view")!;
    Object.assign(branch.dataset, { target: ".047m -.122m -.025m", orbit: "150deg 104deg", zoom: ".26" });
    branch.textContent = "Branch water key";
    branch.hidden = false;
    const third = document.querySelector<HTMLButtonElement>("#third-key-view")!;
    Object.assign(third.dataset, { target: ".121m -.116m 0m", orbit: "30deg 102deg", zoom: ".26" });
    third.hidden = false;
  }
  if (model.id === "tenor-horn") {
    const branch = document.querySelector<HTMLButtonElement>("#braces-view")!;
    Object.assign(branch.dataset, { orbit: "155deg 102deg", zoom: ".19" });
    const slide = document.querySelector<HTMLButtonElement>("#second-slide-view")!;
    Object.assign(slide.dataset, { target: "-.079m -.008m -.049m", orbit: "135deg 89deg", zoom: ".18" });
    slide.hidden = false;
    const brace = document.querySelector<HTMLButtonElement>("#receiver-brace-view")!;
    Object.assign(brace.dataset, { target: ".054m .042m -.017m", orbit: "54deg 135deg", zoom: ".12" });
    brace.hidden = false;
  }
  if (model.id === "baritone-horn") {
    const brace = document.querySelector<HTMLButtonElement>("#receiver-brace-view")!;
    Object.assign(brace.dataset, { target: ".058m .105m -.009m", orbit: "156deg 84deg", zoom: ".15" });
    brace.hidden = false;
    const slide = document.querySelector<HTMLButtonElement>("#second-slide-view")!;
    Object.assign(slide.dataset, { target: "-.082m .015m .027m", orbit: "17deg 82deg", zoom: ".22" });
    slide.hidden = false;
  }
  if (model.id === "euphonium") {
    const brace = document.querySelector<HTMLButtonElement>("#receiver-brace-view")!;
    Object.assign(brace.dataset, { target: ".107m .103m -.032m", orbit: "139deg 94deg", zoom: ".13" });
    brace.hidden = false;
  }
  if (upright) {
    for (const [orbit, name] of [["0deg 74deg", "Front"], ["180deg 83deg", "Back"]]) {
      const button = document.querySelector<HTMLButtonElement>(`[data-orbit="${orbit}"]`)!;
      button.textContent = name;
      button.dataset.orbit = orbit.split(" ")[0] + " 90deg";
    }
  }
  document.querySelector("#lift-label")!.textContent = model.id === "baritone-horn" || model.id === "euphonium" ? "Lift cork" : "Lift corks";
}
const download = document.querySelector<HTMLAnchorElement>(".failure a")!;
download.href = asset;
download.textContent = "Download the " + model.name + " model";
trumpet.src = asset;

const picker = document.querySelector<HTMLInputElement>("#background")!;
const reset = document.querySelector<HTMLButtonElement>("#theme-background")!;
const storageKey = "instrument-basics-model-background";
const scheme = matchMedia("(prefers-color-scheme: dark)");
function saved(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
let background = saved(storageKey);
function paint() {
  const theme = saved("theme");
  if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
  const custom = background && /^#[0-9a-f]{6}$/i.test(background) ? background : "";
  trumpet.style.setProperty("--backdrop", custom);
  const rgb = getComputedStyle(document.body).backgroundColor.match(/\d+/g)!;
  picker.value = custom || "#" + rgb.slice(0, 3).map(n => Number(n).toString(16).padStart(2, "0")).join("");
  reset.hidden = !custom;
}
picker.addEventListener("input", () => {
  background = picker.value;
  try { localStorage.setItem(storageKey, background); } catch {}
  paint();
});
reset.addEventListener("click", () => {
  background = null;
  try { localStorage.removeItem(storageKey); } catch {}
  paint();
  picker.focus();
});
window.addEventListener("storage", event => {
  if (event.key === storageKey || event.key === null) background = saved(storageKey);
  if (event.key === storageKey || event.key === "theme" || event.key === null) paint();
});
scheme.addEventListener("change", paint);
paint();
let viewpoint = document.querySelector<HTMLButtonElement>("[data-orbit]")!;

function frame() {
  // The upright horns fill the height. The forward-facing bells also need
  // horizontal clearance, especially in the narrow embedded viewer.
  const aspect = trumpet.clientWidth / Math.max(1, trumpet.clientHeight);
  const fit = upright ? 1.055 : Math.max(model.id === "mellophone" ? .70 : .39, Math.min(1.03, 1.07 / aspect));
  const radius = Number(viewpoint.dataset.zoom ?? (viewpoint.dataset.target ? .51 : 1)) * fit * 100;
  trumpet.cameraTarget = viewpoint.dataset.target ?? (model.id === "mellophone" ? "auto -.027m auto" : "auto auto auto");
  trumpet.cameraOrbit = viewpoint.dataset.orbit + " " + radius + "%";
}

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-orbit]")) {
  button.addEventListener("click", () => { viewpoint = button; frame(); });
}
new ResizeObserver(frame).observe(trumpet);
trumpet.addEventListener("error", () => {
  document.querySelector<HTMLElement>(".failure")!.hidden = false;
});

const corks = document.querySelector<HTMLInputElement>("#lift-corks")!;
const finish = document.querySelector<HTMLSelectElement>("#finish")!;
trumpet.addEventListener("load", () => {
  corks.disabled = !trumpet.availableAnimations.includes("Open water keys");
  const variants = trumpet.availableVariants;
  finish.replaceChildren(...variants.map(name => new Option(name, name)));
  finish.disabled = variants.length < 2;
});
finish.addEventListener("change", () => { trumpet.variantName = finish.value; });
let transition = 0;
corks.addEventListener("change", () => {
  cancelAnimationFrame(transition);
  const from = trumpet.currentTime;
  // Keep the open pose inside the clip's last frame so the mixer holds it.
  const to = corks.checked ? trumpet.duration - .0001 : 0;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    trumpet.currentTime = to;
    return;
  }
  const start = performance.now();
  function move(now: number) {
    const t = Math.min(1, (now - start) / Math.max(1, Math.abs(to - from) * 1000));
    trumpet.currentTime = from + (to - from) * t;
    if (t < 1) transition = requestAnimationFrame(move);
  }
  transition = requestAnimationFrame(move);
});
