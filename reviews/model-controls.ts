import type { ModelViewerElement } from "@google/model-viewer";

export function bindModelControls(viewer: ModelViewerElement, fitAt: (aspect: number) => number, initialTarget = "auto auto auto") {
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
    viewer.style.setProperty("--backdrop", custom);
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
    const aspect = viewer.clientWidth / Math.max(1, viewer.clientHeight);
    const fit = fitAt(aspect);
    const radius = Number(viewpoint.dataset.zoom ?? (viewpoint.dataset.target ? .51 : 1)) * fit * 100;
    viewer.cameraTarget = viewpoint.dataset.target ?? initialTarget;
    viewer.cameraOrbit = viewpoint.dataset.orbit + " " + radius + "%";
  }

  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-orbit]")) {
    button.addEventListener("click", () => { viewpoint = button; frame(); });
  }
  new ResizeObserver(frame).observe(viewer);
  viewer.addEventListener("error", () => {
    document.querySelector<HTMLElement>(".failure")!.hidden = false;
  });
}
