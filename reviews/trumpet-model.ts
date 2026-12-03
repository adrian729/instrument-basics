import "@google/model-viewer";
import type { ModelViewerElement } from "@google/model-viewer";

const trumpet = document.querySelector<ModelViewerElement>("model-viewer")!;
const piccolo = new URLSearchParams(location.search).get("instrument") === "piccolo-trumpet";
const asset = "./instruments/assets/" + (piccolo ? "piccolo-trumpet" : "trumpet") + ".glb";
if (piccolo) {
  document.title = "Yamaha YTR-9835 · Piccolo trumpet in 3D";
  document.querySelector("main")!.setAttribute("aria-label", "Rotatable piccolo trumpet");
  trumpet.alt = "Silver Yamaha YTR-9835 in B-flat with four piston valves and a water key on the long fourth slide.";
  document.querySelector<HTMLButtonElement>("#valve-view")!.dataset.target = "-.044m -.028m 0m";
  const drain = document.querySelector<HTMLButtonElement>("#drain-view")!;
  drain.dataset.target = ".108m -.051m 0m";
  drain.dataset.zoom = ".23";
  drain.textContent = "Water key";
  document.querySelector<HTMLElement>("#screw-view")!.hidden = false;
  document.querySelector("#lift-label")!.textContent = "Lift cork";
}
document.querySelector<HTMLAnchorElement>(".failure a")!.href = asset;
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
  // A trumpet fills a much wider rectangle than its bounding sphere.
  // Leave room for the mouthpiece and bell on both phone and landscape screens.
  const aspect = trumpet.clientWidth / Math.max(1, trumpet.clientHeight);
  const fit = Math.max(.39, Math.min(1.03, 1.07 / aspect));
  const radius = Number(viewpoint.dataset.zoom ?? (viewpoint.dataset.target ? .51 : 1)) * fit * 100;
  trumpet.cameraTarget = viewpoint.dataset.target ?? "auto auto auto";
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
trumpet.addEventListener("load", () => { corks.disabled = !trumpet.availableAnimations.includes("Open water keys"); });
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
