import type { ModelViewerElement } from "@google/model-viewer";
import type { Pitch } from "../src/data/types";
import { nameParts, type Names } from "../src/lib/notes";

export function modelNoteNames(): Names {
  try { return localStorage.getItem("instrument-basics-names") === "solfege" ? "solfege" : "letters"; }
  catch { return "letters"; }
}

// Each note and its alternatives share a cell. Every button keeps the full accessible name.
export function noteButton(pitch: Pitch, names: Names, index: number, count: number) {
  const {name, octave} = nameParts(pitch, names)[0];
  const letter = count > 1 ? String.fromCharCode(97 + index) : "";
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", name + octave + (letter && " · " + letter));
  button.setAttribute("aria-pressed", "false");
  if (index === 0) {
    button.append(name);
    if (octave) button.append(Object.assign(document.createElement("sub"), {textContent: octave}));
  }
  if (letter) button.append(Object.assign(document.createElement("span"), {className: "letter", textContent: letter}));
  return button;
}

// A review's extras (the close-ups and readouts added to check a model against its photographs) are shown for
// ?review, for a ?view (a review's link to a close-up) and inside a page of the reviews: not in the guide.
const params = new URLSearchParams(location.search);
document.documentElement.toggleAttribute("data-review-mode", params.has("review") || params.has("view") || /\/reviews\/instruments\//.test(document.referrer));

// The panel's tabs: one shown at a time, in the same place, so the stage beside it never moves. The arrow keys
// move between them, as in any tab list.
function bindTabs() {
  const tablist = document.querySelector<HTMLElement>('[role="tablist"]')!;
  const tabs = [["views", "Views"], ["notes", "Notes"], ["play", "Free play"]].map(([id, label]) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = id + "-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", id);
    tab.textContent = label;
    tablist.append(tab);
    return tab;
  });
  function select(tab: HTMLButtonElement) {
    for (const t of tabs) {
      t.setAttribute("aria-selected", String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")!)!.hidden = t !== tab;
    }
  }
  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", event => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      const next = tabs[(to + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  }
  select(tabs[0]);
}

// The panel can be put away, for the model alone, and brought back: the choice is kept, for every model.
function bindPanelToggle() {
  const toggle = document.querySelector<HTMLButtonElement>("#panel-toggle")!;
  const key = "instrument-basics-model-panel";
  function show(shown: boolean) {
    document.documentElement.toggleAttribute("data-panel-hidden", !shown);
    toggle.setAttribute("aria-expanded", String(shown));
    toggle.title = shown ? "Hide controls" : "Show controls";
    toggle.setAttribute("aria-label", toggle.title);
  }
  toggle.addEventListener("click", () => {
    const shown = document.documentElement.hasAttribute("data-panel-hidden");
    document.documentElement.toggleAttribute("data-panel-moves", true);
    show(shown);
    try { localStorage.setItem(key, shown ? "shown" : "hidden"); } catch {}
  });
  let kept: string | null = null;
  try { kept = localStorage.getItem(key); } catch {}
  show(kept !== "hidden");
}

// A colour as the picker takes one (#rrggbb), however the page writes it (the page's own are OKLCH): painted, and read back.
function hex(color: string) {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return "#" + [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)].map(n => n.toString(16).padStart(2, "0")).join("");
}

export function bindModelControls(viewer: ModelViewerElement, fitAt: (aspect: number) => number, initialTarget = "auto auto auto") {
  bindTabs();
  bindPanelToggle();
  const picker = document.querySelector<HTMLInputElement>("#background")!;
  const reset = document.querySelector<HTMLButtonElement>("#theme-background")!;
  // (a background chosen before the palette changed was kept under another name: it's dropped, so the palette's is shown)
  const storageKey = "instrument-basics-model-backdrop";
  try { localStorage.removeItem("instrument-basics-model-background"); } catch {}
  function saved(key: string) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  let background = saved(storageKey);
  function paint() {
    const custom = background && /^#[0-9a-f]{6}$/i.test(background) ? background : "";
    viewer.style.setProperty("--backdrop", custom);
    picker.value = custom || hex(getComputedStyle(document.body).backgroundColor);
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
    if (event.key === storageKey || event.key === null) paint();
  });
  paint();
  let viewpoint = document.querySelector<HTMLButtonElement>("[data-orbit]")!;

  // The viewer applies a camera's value only when it's set to another one: a view chosen again after the model
  // was zoomed or moved by hand (zooming narrows the field of view too, and moving shifts the target) would keep
  // the hand's. So a view that's chosen has the viewer apply all three again, changed or not.
  function frame(chosen = false) {
    const aspect = viewer.clientWidth / Math.max(1, viewer.clientHeight);
    const fit = fitAt(aspect);
    const radius = Number(viewpoint.dataset.zoom ?? (viewpoint.dataset.target ? .51 : 1)) * fit * 100;
    viewer.cameraTarget = viewpoint.dataset.target ?? initialTarget;
    viewer.cameraOrbit = viewpoint.dataset.orbit + " " + radius + "%";
    if (chosen) for (const camera of ["fieldOfView", "cameraTarget", "cameraOrbit"]) viewer.requestUpdate(camera, "");
  }

  // The view that's shown is marked, until the model is turned by hand.
  const views = [...document.querySelectorAll<HTMLButtonElement>("[data-orbit]")];
  const mark = (shown?: HTMLButtonElement) => { for (const view of views) view.setAttribute("aria-pressed", String(view === shown)); };
  for (const button of views) {
    button.addEventListener("click", () => { viewpoint = button; mark(button); frame(true); });
  }
  mark(viewpoint);
  viewer.addEventListener("camera-change", event => {
    if ((event as CustomEvent<{ source: string }>).detail.source === "user-interaction") mark();
  });
  new ResizeObserver(() => frame()).observe(viewer);
  viewer.addEventListener("error", () => {
    document.querySelector<HTMLElement>(".failure")!.hidden = false;
  });
}
