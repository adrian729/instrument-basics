import "@google/model-viewer";
import type { ModelViewerElement } from "@google/model-viewer";
import { $scene } from "@google/model-viewer/lib/model-viewer-base.js";
import { Matrix4, Plane, Raycaster, Vector3 } from "three";
import { bindModelControls } from "./model-controls";
import { FluteAction } from "./flute-action";
import { PICCOLO } from "../src/data/woodwinds/piccolo";
import { piccoloSound } from "./piccolo-sound";
import { FLUTE } from "../src/data/woodwinds/flute";
import type { FluteFingering } from "../src/notations/flute/notation";

const flute = document.querySelector<ModelViewerElement>("model-viewer")!;
bindModelControls(flute, (aspect) =>
  Math.max(0.22, Math.min(1.04, 1.1 / aspect)),
);
const initialView = new URLSearchParams(location.search).get("view");
for (const preset of document.querySelectorAll<HTMLButtonElement>(
  "[data-view]",
)) {
  if (preset.dataset.view === initialView) preset.click();
}
const chart = document.querySelector<HTMLSelectElement>("#chart")!;
const release = document.querySelector<HTMLButtonElement>("#release")!;
const latch = document.querySelector<HTMLInputElement>("#latch")!;
const latched = new Set<string>();
const held = new Map<number | string, string>();
const picks = new Map<number, { id: string; x: number; y: number }>();
const pressure = new Map<string, number>();
const buttons = new Map<string, HTMLButtonElement>();
let action: FluteAction;
let frame = 0;
let chartPreset = "";

function fingersFor(f: FluteFingering): string[] {
  return [
    ...(f.thumb === "B" ? ["thumb"] : f.thumb === "Bb" ? ["thumbBb"] : []),
    ...["index", "a", "g"].filter((_, i) => f.left[i]),
    ...["f", "e", "d"].filter((_, i) => f.right[i]),
    ...(f.gSharp ? ["gs"] : []),
    ...(f.eFlat ? ["eb"] : []),
    // One little finger spans both rollers in the low-B position.
    ...f.foot.filter((k) => !(k === "lowC" && f.foot.includes("lowB"))).map(
      (k) => ({ "lowC#": "cs", lowC: "c", lowB: "b", giz: "gizmo" })[k],
    ),
    ...f.extras.map((k) => ({ trD: "td", "trD#": "tds", side: "side" })[k]),
  ];
}
// Use the character printed on the key, including on non-US keyboards.
const piccoloKeys: Record<string, string> = {
  thumb: "z", thumbBb: "x", index: "a", a: "s", g: "d", gs: "f",
  f: "j", e: "k", d: "l", eb: "m", side: "u", td: "i", tds: "o",
};
const fingerings = new Map<string, FluteFingering>();
const instrument = document.body.dataset.instrument === "piccolo" ? "piccolo" : "flute";
const registers = instrument === "piccolo" ? PICCOLO : FLUTE;
for (const register of registers) {
  const group = document.createElement("optgroup");
  group.label = register.name;
  for (const note of register.notes) {
    note.fingerings.filter((f) => !f.only || f.only.includes(instrument)).forEach((f, i) => {
      const id = note.id + "-" + i;
      const label =
        note.id.replace("#", "♯") + (i ? " · alternative " + i : "");
      group.append(new Option(label, id));
      fingerings.set(id, f);
    });
  }
  chart.append(group);
}

const sound = instrument === "piccolo" ? piccoloSound(registers, () => {
  chartPreset = "";
  settle();
}) : undefined;

function showState() {
  const state = action.inspect();
  sound?.observe(state.closed, chart.value);
  for (const [id, values] of Object.entries(state))
    document.getElementById(id)!.textContent = values.join(", ") || "None";
}
function settle() {
  if (!action) return;
  cancelAnimationFrame(frame);
  const fingers = new Set([...latched, ...held.values()]);
  chart.value = fingers.size === latched.size ? chartPreset : "";
  for (const [id, button] of buttons)
    button.setAttribute("aria-pressed", String(fingers.has(id)));
  release.disabled = fingers.size === 0;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (const id of buttons.keys()) pressure.set(id, Number(fingers.has(id)));
    action.pose(pressure);
    flute[$scene].queueRender();
    showState();
    return;
  }
  let previous = performance.now();
  function step() {
    // The animation-frame timestamp can predate the input event on a busy frame.
    const now = performance.now();
    const dt = Math.min(1, (now - previous) / 150);
    previous = now;
    let pending = false;
    for (const id of buttons.keys()) {
      const goal = Number(fingers.has(id));
      const value = pressure.get(id) ?? 0;
      const next =
        value < goal ? Math.min(goal, value + dt) : Math.max(goal, value - dt);
      pending ||= next !== goal;
      pressure.set(id, next);
    }
    action.pose(pressure);
    flute[$scene].queueRender();
    if (pending) frame = requestAnimationFrame(step);
    else showState();
  }
  frame = requestAnimationFrame(step);
}
function toggle(id: string) {
  if (latched.has(id)) latched.delete(id);
  else latched.add(id);
  chartPreset = "";
  settle();
}
function hold(source: number | string, id: string) {
  held.set(source, id);
  settle();
}
function lift(source: number | string) {
  if (held.delete(source)) settle();
}
function clearInputs() {
  latched.clear();
  held.clear();
  picks.clear();
}
chart.addEventListener("change", () => {
  chartPreset = chart.value;
  sound?.selectRegister(chartPreset);
  const fingering = fingerings.get(chartPreset);
  clearInputs();
  if (fingering) for (const id of fingersFor(fingering)) latched.add(id);
  settle();
});
function releaseAll() {
  clearInputs();
  chartPreset = "";
  settle();
}
release.addEventListener("click", releaseAll);
latch.addEventListener("change", releaseAll);
const contactToggle = document.querySelector<HTMLInputElement>("#finger-contacts")!;
contactToggle.addEventListener("change", () => {
  action?.showFingerContacts(contactToggle.checked);
  flute[$scene].queueRender();
});
const controls = document.querySelector<HTMLElement>("#touches")!;
flute.addEventListener("load", () => {
  action = new FluteAction(flute[$scene].model);
  action.showFingerContacts(contactToggle.checked);
  controls.replaceChildren();
  buttons.clear();
  const order = [
    "thumb",
    "thumbBb",
    "index",
    "a",
    "g",
    "gs",
    "f",
    "e",
    "d",
    "side",
    "td",
    "tds",
    "eb",
    "cs",
    "c",
    "b",
    "gizmo",
  ];
  for (const section of ["Left hand", "Right hand", "Footjoint"]) {
    const group = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = section;
    group.append(legend);
    for (const id of order) {
      const touch = action.touches.get(id)?.touch;
      if (touch?.section !== section) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = touch.label;
      if (instrument === "piccolo") {
        const shortcut = piccoloKeys[id];
        const keycap = document.createElement("kbd");
        keycap.textContent = shortcut.toUpperCase();
        keycap.setAttribute("aria-hidden", "true");
        b.append(" ", keycap);
        b.setAttribute("aria-keyshortcuts", shortcut.toUpperCase());
      }
      b.dataset.touch = id;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("pointerdown", (e) => {
        if (latch.checked || e.button !== 0) return;
        b.setPointerCapture(e.pointerId);
        hold(e.pointerId, id);
      });
      b.addEventListener("lostpointercapture", (e) => lift(e.pointerId));
      b.addEventListener("keydown", (e) => {
        if (latch.checked || (e.key !== " " && e.key !== "Enter")) return;
        e.preventDefault();
        if (!e.repeat) hold(e.key, id);
      });
      b.addEventListener("blur", () => {
        for (const key of [" ", "Enter"]) if (held.get(key) === id) lift(key);
      });
      // Assistive technology may activate a button without pointer or key events.
      b.addEventListener("click", (e) => {
        if (latch.checked || e.detail === 0) toggle(id);
      });
      buttons.set(id, b);
      group.append(b);
    }
    if (group.querySelector("button")) controls.append(group);
  }
  chart.disabled = false;
  const note = new URLSearchParams(location.search).get("note");
  if (note && fingerings.has(note + "-0")) {
    chart.value = note + "-0";
    chart.dispatchEvent(new Event("change"));
  } else settle();
});

function touchAt(x: number, y: number): string | undefined {
  const scene = flute[$scene];
  const ndc = scene.getNDC(x, y);
  const hit = scene.hitFromPoint(ndc, scene.model);
  let nearest = hit?.distance ?? Infinity;
  let id = hit?.object.userData.touch?.id;
  const pad = hit?.object.userData.fingerPad;
  if (hit && pad?.pickRadius !== undefined) {
    const local = hit.object.worldToLocal(hit.point.clone());
    if (local.distanceTo(new Vector3().fromArray(pad.center)) > pad.pickRadius)
      id = undefined;
  }
  // A fingertip spans the open ring. A single pick ray through its center
  // would otherwise reach the inside of the tube. Respect metal in front.
  const picker = new Raycaster();
  picker.setFromCamera(ndc, scene.getCamera());
  for (const [key, { mesh }] of action.touches) {
    const opening = mesh.userData.fingerOpening;
    if (!opening) continue;
    const ray = picker.ray.clone().applyMatrix4(new Matrix4().copy(mesh.matrixWorld).invert());
    const normal = new Vector3().fromArray(opening.normal);
    if (ray.direction.dot(normal) >= 0) continue;
    const center = new Vector3().fromArray(opening.center);
    const face = new Plane().setFromNormalAndCoplanarPoint(normal, center);
    const point = ray.intersectPlane(face, new Vector3());
    if (!point || point.distanceToSquared(center) > opening.radius ** 2) continue;
    const distance = mesh.localToWorld(point).distanceTo(picker.ray.origin);
    if (distance < nearest) {
      nearest = distance;
      id = key;
    }
  }
  return id;
}
flute.addEventListener("pointerdown", (e) => {
  if (!action || e.button !== 0) return;
  const id = touchAt(e.clientX, e.clientY);
  if (!id) return;
  picks.set(e.pointerId, { id, x: e.clientX, y: e.clientY });
  if (!latch.checked) hold(e.pointerId, id);
});
function endPointer(e: PointerEvent) {
  picks.delete(e.pointerId);
  lift(e.pointerId);
}
window.addEventListener("pointermove", (e) => {
  const pick = picks.get(e.pointerId);
  if (pick && Math.hypot(e.clientX - pick.x, e.clientY - pick.y) > 4)
    endPointer(e);
}, true);
window.addEventListener("pointerup", (e) => {
  const pick = picks.get(e.pointerId);
  if (pick && latch.checked && Math.hypot(e.clientX - pick.x, e.clientY - pick.y) <= 4)
    toggle(pick.id);
  endPointer(e);
}, true);
window.addEventListener("pointercancel", endPointer, true);
if (instrument === "piccolo") {
  const keys = new Map(Object.entries(piccoloKeys).map(([id, key]) => [key, id]));
  window.addEventListener("keydown", e => {
    if (!action || e.altKey || e.ctrlKey || e.metaKey || e.isComposing ||
        (e.target instanceof Element && e.target.closest("select,textarea,input:not([type=checkbox]),[contenteditable=true]"))) return;
    const id = keys.get(e.key.toLowerCase());
    if (!id) return;
    e.preventDefault();
    if (!e.repeat) hold("shortcut:" + e.code, id);
  });
}
window.addEventListener("keyup", (e) => {
  lift("shortcut:" + e.code);
  if (held.has(e.key)) {
    e.preventDefault();
    lift(e.key);
  }
}, true);
function releaseHeld() {
  picks.clear();
  if (held.size) {
    held.clear();
    settle();
  }
}
window.addEventListener("blur", releaseHeld);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) releaseHeld();
});
