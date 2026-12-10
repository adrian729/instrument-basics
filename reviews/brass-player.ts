import type { ModelViewerElement } from "@google/model-viewer";
import { $scene } from "@google/model-viewer/lib/model-viewer-base.js";
import { brassTransposition, type BrassModelId } from "../src/data/brass/models";
import { THUMB, RING } from "../src/data/tuning";
import { parsePitch, type Pitch } from "../src/data/types";
import { modelRange } from "./model-range";
import { modelNoteNames, noteButton } from "./model-controls";
import { hertz, midi, nameText } from "../src/lib/notes";
import { valvesAlone } from "../src/notations/valves/diagram";
import type { ValveFingering } from "../src/notations/valves/notation";
import { BrassAction, brassTouch } from "./brass-action";
import { freePitch, playingChart, slideDraw } from "./brass-music";
import { modelSound } from "./model-sound";
import { TIMBRES } from "./voice";

const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const pitchLabel = (hz: number) => {
  const midi = Math.round(69 + 12 * Math.log2(hz / 440));
  return ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"][midi % 12] + (Math.floor(midi / 12) - 1);
};

export function bindBrassPlayer(viewer: ModelViewerElement, model: BrassModelId, compensating = false) {
  const names = modelNoteNames();
  const params = new URLSearchParams(location.search);
  const shift = params.get("transpose");
  const transpose = shift && /^-?\d{1,2}$/.test(shift) ? Number(shift) : brassTransposition[model];
  const fundamental = hertz(parsePitch("C3"), transpose);
  const scene = viewer[$scene];
  const latch = element<HTMLInputElement>("latch"), release = element<HTMLButtonElement>("release");
  const harmonicGroup = element("harmonic"), sounding = element<HTMLOutputElement>("sounding");
  const blowPitch = element<HTMLOutputElement>("blow-pitch");
  const playPanel = element("play");
  const harmonicButtons: HTMLButtonElement[] = [];
  let harmonic = 2;
  const noteList = element("note-list"), chart = element<HTMLFieldSetElement>("chart");
  const fingeringPanel = element("fingering");
  const soundEnabled = element<HTMLInputElement>("sound");
  const sound = modelSound(soundEnabled, TIMBRES[model]);
  const buttons = new Map<string, HTMLButtonElement>();
  const presets = new Map<string, {note: string; pitch: Pitch; fingering: ValveFingering}>();
  const shortcuts = new Map<string, string>();
  const held = new Map<string | number, string>(), latched = new Set<string>();
  let action: BrassAction;
  let extended = false;
  const extendedByPitch = new Map<number, boolean>();
  const pedals = new Map<string, Pitch>();
  const falseTones = new Map<string, Pitch>();
  const lowSecondPartial = new Map<string, Pitch>();
  const standardPartials = new Map<string, Pitch>();
  const allPartials = new Map<string, Pitch>();
  const lipBend = element<HTMLInputElement>("lip-bend");
  const registerLabels: {label: HTMLLabelElement; notes: HTMLElement; extended: boolean}[] = [];
  const amount = new Map<string, number>();
  const strokes = new Map<string, {from: number; to: number; start: number; duration: number}>();
  let frame = 0;
  let described = "";

  function advance(now: number) {
    for (const [id, {from, to, start, duration}] of strokes) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      amount.set(id, to + (from - to) * (1 - t) ** 2);
      if (t === 1) strokes.delete(id);
    }
    action.pose(amount);
    scene.queueRender();
  }

  function tick() {
    // The animation-frame timestamp can predate the press on a busy frame.
    advance(performance.now());
    frame = strokes.size ? requestAnimationFrame(tick) : 0;
  }

  function move(target: Map<string, number>) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      strokes.clear();
      for (const id of action.inputs.keys()) amount.set(id, target.get(id) ?? 0);
      action.pose(amount);
      scene.queueRender();
      return;
    }
    const now = performance.now();
    if (strokes.size) advance(now);
    for (const id of action.inputs.keys()) {
      const from = amount.get(id) ?? 0;
      const to = target.get(id) ?? 0;
      if ((strokes.get(id)?.to ?? from) === to) continue;
      if (from === to) strokes.delete(id);
      else strokes.set(id, {from, to, start: now, duration: Math.abs(to - from) * (id.startsWith("v") ? 50 : 85)});
    }
    if (strokes.size && !frame) frame = requestAnimationFrame(tick);
  }

  function describePitch(hz: number) {
    return "Written " + pitchLabel(hz / 2 ** (transpose / 12)) + " · sounds " + pitchLabel(hz);
  }

  function settle() {
    if (!action) return;
    const down = new Set([...latched, ...held.values()]);
    const selected = [...down].findLast(id => presets.has(id));
    const preset = selected && presets.get(selected);
    const target = new Map<string, number>();
    for (const id of action.inputs.keys()) if (down.has(id)) target.set(id, 1);
    if (preset) {
      const {note, fingering} = preset;
      fingering.valves.forEach((v, i) => { if (v) target.set("v" + (i + 1), 1); });
      const slides = (fingering.slides ?? []).filter(v => buttons.has("s" + v));
      for (const v of slides) target.set("s" + v, slideDraw(note, v));
      if (described !== selected) {
        const label = nameText(preset.pitch, names);
        const figure = document.createElement("figure");
        const caption = document.createElement("figcaption");
        caption.textContent = label + " · " + (fingering.source === "0" ? "Open" : "Valves " + [...fingering.source].join(" + "));
        if (slides.length) caption.textContent += " · " + (slides[0] === 1 ? "First" : "Third") + " slide out";
        const count = action.inputs.has("v4") ? 4 : 3;
        figure.append(caption, valvesAlone(fingering, caption.textContent, count, model === "euphonium", slides, slides.length > 0));
        fingeringPanel.replaceChildren(figure);
        described = selected!;
      }
    } else if (described) {
      fingeringPanel.replaceChildren();
      described = "";
    }
    move(target);
    for (const [id, button] of buttons)
      button.setAttribute("aria-pressed", String(target.has(id) || id === selected || (id === "blow" && down.has(id))));
    release.disabled = !down.size;
    const draws = new Map<string, number>();
    for (const [id, input] of action.inputs) if (down.has(id) && id.startsWith("s")) draws.set(id, input.travel.length());
    const valves = [1, 2, 3, 4].filter(v => down.has("v" + v)).join("") || "0";
    // Choose only a note published for this fingering. Keep natural intonation
    // where it identifies that note, and keep the effect of an engaged slide.
    const rawHz = freePitch(fundamental, harmonic, down, draws, compensating);
    const nominalHz = freePitch(fundamental, harmonic, down, new Map(), compensating);
    const lowNote = lipBend.checked ? falseTones.get(valves) :
      harmonic === 1 ? pedals.get(valves) : harmonic === 2 ? lowSecondPartial.get(valves) : undefined;
    const regular = !lipBend.checked && harmonic > 1;
    const position = valves + "/" + harmonic;
    const expected = lowNote ?? (regular ? (extended ? allPartials : standardPartials).get(position) : undefined);
    const naturalMidi = Math.round(69 + 12 * Math.log2(nominalHz / 440)) - transpose;
    const center = expected && (lowNote || midi(expected) !== naturalMidi);
    const manualHz = center ? hertz(expected, transpose) * rawHz / nominalHz : rawHz;
    const writtenMidi = Math.round(69 + 12 * Math.log2(manualHz / 440)) - transpose;
    const extendedNote = extendedByPitch.get(writtenMidi);
    const allowed = expected && midi(expected) === writtenMidi && extendedNote !== undefined && (!extendedNote || extended);
    const preview = allowed ? describePitch(manualHz) :
      extendedNote && !extended ? "Extended range required" :
      extendedNote !== undefined && (regular || lowNote) ? "No documented fingering with these valves" : "Outside the documented range for this setting";
    if (blowPitch.value !== preview) blowPitch.value = preview;

    const playing = Boolean(preset) || (allowed && down.has("blow"));
    const hz = preset ? hertz(preset.pitch, transpose) : manualHz;
    sounding.value = playing ? describePitch(hz) : "";
    sound(playing ? hz : 0);
  }

  function clear() {
    held.clear(); latched.clear(); picks.clear();
    settle();
  }
  function press(source: string | number, id: string, toggle = latch.checked) {
    const button = buttons.get(id);
    if (!action || !button || button.disabled) return;
    const fingering = presets.get(id);
    if (fingering && !extended && extendedByPitch.get(midi(fingering.pitch))) return;
    const wasLatched = latched.has(id);
    // A chart fingering takes both hands. Starting manual play hands the valves back to the player.
    if (presets.has(id)) { latched.clear(); held.clear(); }
    else {
      for (const key of latched) if (presets.has(key)) latched.delete(key);
      for (const [key, value] of held) if (presets.has(value)) held.delete(key);
    }
    if (toggle) {
      if (wasLatched) latched.delete(id);
      else latched.add(id);
    } else held.set(source, id);
    settle();
  }
  function lift(source: string | number) {
    if (held.delete(source)) settle();
  }
  function chooseHarmonic(value: number) {
    const next = harmonicButtons[value - 1];
    if (!next || next.hidden) return;
    lipBend.checked = false;
    harmonic = value;
    for (const button of harmonicButtons) {
      button.setAttribute("aria-pressed", String(button === next));
      button.tabIndex = button === next ? 0 : -1;
    }
    if (harmonicGroup.contains(document.activeElement)) next.focus({preventScroll: true});
    settle();
  }
  function bindButton(button: HTMLButtonElement, id: string) {
    button.type = "button";
    buttons.set(id, button);
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      button.setPointerCapture(e.pointerId);
      press(e.pointerId, id);
    });
    button.addEventListener("lostpointercapture", e => lift(e.pointerId));
    button.addEventListener("keydown", e => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) press("button:" + e.code, id);
    });
    button.addEventListener("blur", () => {
      for (const [key,value] of held) if (typeof key === "string" && key.startsWith("button:") && value === id) lift(key);
    });
    button.addEventListener("click", e => { if (e.detail === 0) press("assistive", id, true); });
  }
  function control(id: string, label: string, key: string, parent: string) {
    const button = document.createElement("button");
    button.dataset.touch = id;
    button.textContent = label + " ";
    const keycap = document.createElement("kbd");
    const shortcut = key === " " ? "Space" : key;
    keycap.textContent = ({ArrowLeft: "←", ArrowRight: "→"})[key] ?? shortcut;
    keycap.setAttribute("aria-hidden", "true");
    button.append(keycap);
    button.setAttribute("aria-keyshortcuts", shortcut);
    shortcuts.set(key, id);
    bindButton(button, id);
    element(parent).hidden = false;
    element(parent).append(button);
    return button;
  }
  viewer.addEventListener("load", () => {
    action = new BrassAction(scene.model);
    const enabledSlides = [THUMB, RING].filter(({valve}) => action.inputs.has("s"+valve) &&
      (!params.has("slides") || params.get("slides")!.includes(String(valve))));
    for (let i = 1; i <= 4; i++) if (action.inputs.has("v"+i))
      control("v"+i, i === 4 && model === "euphonium" ? "Side valve 4" : "Valve " + i, String(i), "pistons");
    for (const {valve} of enabledSlides) {
      const label = valve === 1 ? "First slide" : model === "flugelhorn" ? "Third-slide trigger" : "Third slide";
      control("s"+valve, label, valve === 1 ? "ArrowLeft" : "ArrowRight", "slides");
    }
    const blow = control("blow", "Blow", " ", "breath");
    blow.disabled = !soundEnabled.checked;
    soundEnabled.addEventListener("change", () => {
      blow.disabled = !soundEnabled.checked;
      if (blow.disabled) {
        latched.delete("blow");
        for (const [source, id] of held) if (id === "blow") held.delete(source);
        settle();
      }
    });
    const ranges = playingChart(model, enabledSlides, transpose, compensating).toSorted((a,b) => midi(a.notes[0].pitch) - midi(b.notes[0].pitch));
    const limits = {standard: 2, extended: 2};
    for (const range of ranges) for (const note of range.notes) {
      extendedByPitch.set(midi(note.pitch), !!range.technique);
      const positions = range.id === "pedals" ? pedals : range.id.startsWith("false-") ? falseTones :
        (model === "piccolo-trumpet" || model === "euphonium") && range.id === "low" && midi(note.pitch) < midi(parsePitch("F#3")) ? lowSecondPartial : undefined;
      if (positions) for (const f of note.fingerings) positions.set(f.source, note.pitch);
      if (positions === falseTones) continue;
      for (const f of note.fingerings) {
        const down = new Set(f.valves.flatMap((v,i) => v ? ["v" + (i+1)] : []));
        const valvedFundamental = freePitch(fundamental, 1, down, new Map(), compensating);
        const frequency = hertz(note.pitch, transpose);
        const partial = Math.round(frequency / valvedFundamental);
        limits.extended = Math.max(limits.extended, partial);
        if (!range.technique) limits.standard = Math.max(limits.standard, partial);
        if (positions) continue;
        const key = f.source + "/" + partial;
        const naturalHz = valvedFundamental * partial;
        // In the high register more than one charted pitch can use a resonance.
        // Free play picks the nearest. The Notes tab can play each one explicitly.
        for (const table of range.technique ? [allPartials] : [allPartials, standardPartials]) {
          const known = table.get(key);
          if (!known || Math.abs(Math.log(frequency / naturalHz)) < Math.abs(Math.log(hertz(known, transpose) / naturalHz))) table.set(key, note.pitch);
        }
      }
    }
    for (let i = 1; i <= limits.extended; i++) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(i);
      button.addEventListener("click", e => {
        chooseHarmonic(i);
        if (e.detail > 0) playPanel.focus({preventScroll: true});
      });
      harmonicButtons.push(button);
      harmonicGroup.append(button);
    }
    chooseHarmonic(harmonic);
    for (const range of ranges) {
      const notes = document.createElement("div");
      notes.className = "notes";
      notes.hidden = true;
      noteList.append(notes);
      const radio = Object.assign(document.createElement("input"), {type:"radio", name:"register", checked:range === ranges.find(r => !r.technique)});
      const label = document.createElement("label");
      label.append(radio, range.nav);
      if (range.technique) label.title = "Extended range · " + range.name;
      registerLabels.push({label, notes, extended: !!range.technique});
      element("registers").append(label);
      radio.addEventListener("change", () => {
        clear();
        for (const group of noteList.children) (group as HTMLElement).hidden = group !== notes;
      });
      for (const note of range.notes) {
        const cell = document.createElement("span");
        cell.className = "note";
        notes.append(cell);
        note.fingerings.forEach((fingering, i) => {
          const button = noteButton(note.pitch, names, i, note.fingerings.length);
          const id = note.id + "-" + i;
          button.dataset.fingering = id;
          presets.set(id, {note: note.id, pitch:note.pitch, fingering});
          bindButton(button, id);
          cell.append(button);
        });
      }
    }
    modelRange(ranges, includeExtended => {
      extended = includeExtended;
      lipBend.parentElement!.hidden = !extended || !falseTones.size;
      clear();
      const limit = extended ? limits.extended : limits.standard;
      const start = extended && ranges.some(r => r.id === "pedals") ? 1 : 2;
      for (const [index, button] of harmonicButtons.entries()) button.hidden = index + 1 < start || index + 1 > limit;
      chooseHarmonic(Math.min(limit, Math.max(start, harmonic)));
      for (const item of registerLabels) item.label.hidden = item.extended && !extended;
      const current = registerLabels.find(r => !r.label.hidden && r.label.querySelector("input")!.checked);
      const active = current ?? registerLabels.find(r => !r.extended)!;
      active.label.querySelector("input")!.checked = true;
      for (const item of registerLabels) item.notes.hidden = item !== active;
    });
    lipBend.addEventListener("change", () => {
      if (lipBend.checked) {
        harmonic = 2;
        for (const button of harmonicButtons) {
          button.tabIndex = button.textContent === "2" ? 0 : -1;
          button.setAttribute("aria-pressed", "false");
        }
      } else chooseHarmonic(harmonic);
      settle();
    });
    chart.disabled = false;
    const initial = params.get("note") + "-0";
    const initialButton = buttons.get(initial);
    if (initialButton && !registerLabels.find(r => r.notes.contains(initialButton))?.label.hidden) {
      const group = initialButton.closest(".notes");
      const index = [...noteList.children].findIndex(g => g === group);
      element("registers").querySelectorAll("input")[index].click();
      element("notes-tab").click();
      press("initial", initial, true);
    } else settle();
  }, {once:true});

  const picks = new Map<number, {id:string; x:number; y:number}>();
  viewer.addEventListener("pointerdown", e => {
    if (!action || e.button !== 0) return;
    const hit = scene.hitFromPoint(scene.getNDC(e.clientX, e.clientY), scene.model);
    const id = brassTouch(hit?.object);
    const playable = id !== undefined && buttons.has(id);
    // A tap on an actuator plays it. A tap elsewhere can still recenter the camera.
    viewer.disableTap = playable || picks.size > 0;
    if (!playable) return;
    picks.set(e.pointerId, {id, x:e.clientX, y:e.clientY});
    if (!latch.checked) press(e.pointerId, id);
  });
  window.addEventListener("pointermove", e => {
    const pick = picks.get(e.pointerId);
    if (pick && Math.hypot(e.clientX - pick.x, e.clientY - pick.y) > 5) {
      picks.delete(e.pointerId); lift(e.pointerId);
    }
  }, true);
  window.addEventListener("pointerup", e => {
    const pick = picks.get(e.pointerId);
    if (pick && latch.checked) press(e.pointerId, pick.id);
    picks.delete(e.pointerId); lift(e.pointerId);
  }, true);
  window.addEventListener("pointercancel", e => { picks.delete(e.pointerId); lift(e.pointerId); }, true);
  // A pointer opens the playing surface. Keyboard focus on the tab strip keeps its arrow navigation.
  element("play-tab").addEventListener("click", e => {
    if (e.detail > 0) playPanel.focus({preventScroll: true});
  });
  window.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
    if (e.target instanceof Element && (e.target.closest("select,textarea,input:not([type=checkbox],[type=radio]),[contenteditable=true]") ||
      (e.key === " " && e.target.closest("button,input")))) return;
    const id = shortcuts.get(e.key);
    const harmonicStep = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
    if (!id && !harmonicStep) return;
    if (e.key.startsWith("Arrow")) {
      if (playPanel.hidden || e.shiftKey || (e.target instanceof Element && e.target.closest('[role="tablist"],input[type="radio"]'))) return;
      // The focused 3D viewer also uses arrows to orbit.
      e.stopPropagation();
    }
    e.preventDefault();
    if (harmonicStep) chooseHarmonic(harmonic + harmonicStep);
    else if (id && !e.repeat) press("key:" + e.code, id);
  }, true);
  window.addEventListener("keyup", e => {
    lift("key:" + e.code);
    if (held.has("button:" + e.code)) e.preventDefault();
    lift("button:" + e.code);
  }, true);
  window.addEventListener("blur", clear);
  document.addEventListener("visibilitychange", () => { if (document.hidden) clear(); });
  release.addEventListener("click", clear);
  latch.addEventListener("change", clear);
}
