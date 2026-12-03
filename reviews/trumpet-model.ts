import "@google/model-viewer";
import type { ModelViewerElement } from "@google/model-viewer";

const trumpet = document.querySelector<ModelViewerElement>("model-viewer")!;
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
