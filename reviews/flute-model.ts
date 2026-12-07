import "@google/model-viewer";
import type { ModelViewerElement } from "@google/model-viewer";
import { $scene } from "@google/model-viewer/lib/model-viewer-base.js";
import { Matrix4, Plane, Raycaster, Vector3 } from "three";
import { bindModelControls, modelNoteNames, noteButton } from "./model-controls";
import { FluteAction } from "./flute-action";
import { PICCOLO } from "../src/data/woodwinds/piccolo";
import { modelRange } from "./model-range";
import { fluteSound } from "./flute-sound";
import { FLUTE, fluteTransposition } from "../src/data/woodwinds/flute";
import type { FluteFingering } from "../src/notations/flute/notation";
import { keysDiagram } from "../src/notations/flute/diagram";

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
const chart = document.querySelector<HTMLFieldSetElement>("#chart")!;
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
const variant = new URLSearchParams(location.search).get("instrument");
const chartId = instrument === "piccolo" ? (variant === "db-piccolo" ? variant : "piccolo") : (variant === "alto-flute" ? variant : "flute");
const registers = (instrument === "piccolo" ? PICCOLO : FLUTE).map(range => ({
  ...range,
  notes: range.notes.map(note => ({ ...note, fingerings: note.fingerings.filter(f => !f.only || f.only.includes(chartId)) }))
    .filter(note => note.fingerings.length),
})).filter(range => range.notes.length);
// The note picker: the octave chosen, and its notes, a button for each fingering. A note with alternatives has
// one for each, lettered in lowercase (capitals are notes): a is the standard fingering. The names are the guide's (letters or solfège).
const names = modelNoteNames();
const octaves = document.querySelector<HTMLElement>("#octaves")!;
const noteList = document.querySelector<HTMLElement>("#note-list")!;
const about = document.querySelector<HTMLElement>("#fingering")!;
const noteButtons = new Map<string, { button: HTMLButtonElement; label: string; register: string }>();
let register = registers[0].id;
let shown = "";
for (const range of registers) {
  const radio = Object.assign(document.createElement("input"), { type: "radio", name: "octave", value: range.id, checked: range.id === register });
  radio.setAttribute("aria-label", range.name);
  const option = document.createElement("label");
  option.append(radio, range.nav.replace(" octave", ""));
  octaves.append(option);
  const group = document.createElement("div");
  group.className = "notes";
  group.dataset.register = range.id;
  group.hidden = range.id !== register;
  for (const note of range.notes) {
    const played = note.fingerings;
    const cell = document.createElement("span");
    cell.className = "note";
    played.forEach((f, i) => {
      const id = note.id + "-" + i;
      const button = noteButton(note.pitch, names, i, played.length);
      button.dataset.fingering = id;
      // Fingered as it's pressed (not when it's let go), for as long as it's held; with the keys latched, until
      // it's pressed again. Pressed with neither a pointer nor a key (by assistive technology), it stays.
      button.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        if (!latch.checked) button.setPointerCapture(event.pointerId);
        press(event.pointerId, id);
      });
      button.addEventListener("lostpointercapture", (event) => unpress(event.pointerId));
      button.addEventListener("keydown", (event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        if (!event.repeat) press(event.key, id);
      });
      button.addEventListener("keyup", (event) => { if (event.key === " ") event.preventDefault(); });
      button.addEventListener("blur", () => { if (typeof noteHeld === "string") unpress(noteHeld); });
      button.addEventListener("click", (event) => { if (event.detail === 0) choose(id); });
      cell.append(button);
      fingerings.set(id, f);
      noteButtons.set(id, { button, label: button.getAttribute("aria-label")!, register: range.id });
    });
    group.append(cell);
  }
  noteList.append(group);
}
function showOctave(id: string) {
  if (octaves.querySelector(`input[value="${id}"]`)?.parentElement?.hidden) return;
  register = id;
  for (const radio of octaves.querySelectorAll("input")) radio.checked = radio.value === id;
  for (const group of noteList.querySelectorAll<HTMLElement>(".notes")) group.hidden = group.dataset.register !== id;
}
// Under the notes: the fingering that's chosen, named, in the diagram the charts draw it with, while the
// note is held. Releasing it restores the prompt.
function describe() {
  const fingering = fingerings.get(shown);
  if (!fingering) {
    if (!latch.checked) about.replaceChildren(prompt);
    return;
  }
  const [name, letter] = noteButtons.get(shown)!.label.split(" · ");
  const caption = document.createElement("figcaption");
  caption.append(name);
  if (letter) caption.append(" ", Object.assign(document.createElement("span"), { className: "letter", textContent: letter }));
  const figure = document.createElement("figure");
  figure.append(caption, keysDiagram(fingering, `The fingering of ${name}${letter ? ", " + letter : ""}`, instrument === "flute", "card"));
  about.replaceChildren(figure);
}
const prompt = Object.assign(document.createElement("p"), { className: "about", textContent: "Press a note to finger it. With Latch keys on, press it again to release. Small letters select alternative fingerings." });
about.append(prompt);
let noteHeld: number | string | undefined; // the pointer or the key that holds a note down
function press(source: number | string, id: string) {
  if (latch.checked) return choose(id);
  noteHeld = source;
  if (id !== chartPreset) choose(id);
}
function unpress(source: number | string) {
  if (noteHeld !== source) return;
  noteHeld = undefined;
  releaseAll();
}
function choose(id: string) {
  const octave = noteButtons.get(id)?.register;
  if (!octave || octaves.querySelector(`input[value="${octave}"]`)?.parentElement?.hidden) return;
  chartPreset = id === chartPreset ? "" : id; // (the chosen one again: released)
  const fingering = fingerings.get(chartPreset);
  if (fingering) showOctave(noteButtons.get(id)!.register); // (its own octave: a note the address names may be in another)
  clearInputs();
  if (fingering) for (const finger of fingersFor(fingering)) latched.add(finger);
  settle();
}
octaves.addEventListener("change", (event) => {
  showOctave((event.target as HTMLInputElement).value);
  chartPreset = "";
  settle();
});

// The piccolo is heard an octave above what's written, from its reference ventings. The flute as written: the
// pads each of its fingerings seats are measured on its own model (posed with that fingering's fingers).
const sound = fluteSound(registers, () => register, fluteTransposition[chartId], instrument === "piccolo" ? undefined : (f) => {
  action.pose(new Map(fingersFor(f).map((id) => [id, 1])));
  return action.inspect().closed;
});

function showState() {
  const state = action.inspect();
  sound.observe(state.closed, shown);
  for (const [id, values] of Object.entries(state))
    document.getElementById(id)!.textContent = values.join(", ") || "None";
}
function settle() {
  if (!action) return;
  cancelAnimationFrame(frame);
  const fingers = new Set([...latched, ...held.values()]);
  const chosen = fingers.size === latched.size ? chartPreset : "";
  if (chosen !== shown) {
    shown = chosen;
    for (const [id, { button }] of noteButtons) button.setAttribute("aria-pressed", String(id === shown));
    describe();
  }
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
function releaseAll() {
  clearInputs();
  chartPreset = "";
  settle();
}
release.addEventListener("click", releaseAll);
latch.addEventListener("change", () => {
  releaseAll();
  if (!latch.checked) about.replaceChildren(prompt);
});
const contactToggle = document.querySelector<HTMLInputElement>("#finger-contacts")!;
contactToggle.addEventListener("change", () => {
  action?.showFingerContacts(contactToggle.checked);
  flute[$scene].queueRender();
});
const controls = document.querySelector<HTMLElement>("#touches")!;
flute.addEventListener("load", () => {
  action = new FluteAction(flute[$scene].model);
  sound.prepare();
  action.pose(pressure); // (as it was: measuring the flute's ventings poses it)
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
    "gizmo",
    "b",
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
      if (touch.label.length > 17) b.className = "wide"; // (too long for one of the two columns: across both)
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
  modelRange(registers, extended => {
    for (const r of registers) {
      const radio = octaves.querySelector<HTMLInputElement>(`input[value="${r.id}"]`)!;
      radio.parentElement!.hidden = !!r.technique && !extended;
    }
    if (!extended && registers.find(r => r.id === register)?.technique) showOctave(registers[0].id);
    releaseAll();
    about.replaceChildren(prompt);
  });
  chart.disabled = false;
  const note = new URLSearchParams(location.search).get("note");
  if (note && fingerings.has(note + "-0") && !octaves.querySelector(`input[value="${noteButtons.get(note + "-0")!.register}"]`)?.parentElement?.hidden) {
    showOctave(noteButtons.get(note + "-0")!.register);
    choose(note + "-0");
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
        (e.target instanceof Element && e.target.closest("select,textarea,input:not([type=checkbox],[type=radio]),[contenteditable=true]"))) return;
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
  unpress(e.key);
}, true);
function releaseHeld() {
  if (noteHeld !== undefined) unpress(noteHeld);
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
