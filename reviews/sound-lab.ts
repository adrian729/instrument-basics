// The sound lab: the instruments' voices with no 3D model, to judge by ear. An instrument and the layers over its
// tone are chosen; an octave of notes is played with the pointer or the keyboard, or as an arpeggio. A choice
// changed while a note sounds is heard at once, on the same note.
import { brassModel, brassTransposition, type BrassModelId } from "../src/data/brass/models";
import { fluteTransposition } from "../src/data/woodwinds/flute";
import { h } from "../src/lib/dom";
import { fromMidi, rangeText } from "../src/lib/notes";
import { LAYERS, TIMBRES, createRoom, createVoice, type Layer, type Timbre, type Voice } from "./voice";

type Played = { id: keyof typeof TIMBRES; name: string; shift: number; octaves: number[]; octave: number; lowest?: number }; // (lowest: its lowest written note, a MIDI number)
const INSTRUMENTS: Played[] = [
  ...(Object.keys(brassTransposition) as BrassModelId[]).map((id): Played => ({ id, name: brassModel(id)!.name, shift: brassTransposition[id], octaves: [3, 4, 5, 6], octave: 4 })),
  // (a flute's lowest note, as written: B3 with a B foot, and the third octave has no other; the alto flute's is
  // C4 and the piccolo's, which has no foot joint, D4. The notes under them aren't there to play.)
  { id: "flute", name: "flute", shift: fluteTransposition.flute.semitones, octaves: [3, 4, 5, 6, 7], octave: 5, lowest: 59 },
  { id: "alto-flute", name: "alto flute", shift: fluteTransposition["alto-flute"].semitones, octaves: [4, 5, 6], octave: 4, lowest: 60 },
  { id: "piccolo", name: "piccolo", shift: fluteTransposition.piccolo.semitones, octaves: [4, 5, 6, 7], octave: 5, lowest: 62 },
];
const LAYER_NAMES: Record<Layer | "room", string> = {
  envelope: "Envelope", dynamics: "Brightness follows loudness", breath: "Breath noise",
  vibrato: "Vibrato", scoop: "Attack scoop", room: "Room",
};
const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B", "C"];
const KEYS = "awsedftgyhujk";

const params = new URLSearchParams(location.search);
const element = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
let played = INSTRUMENTS.find((i) => i.id === params.get("instrument")) ?? INSTRUMENTS[0];
let octave = played.octave;
const layers = new Set<Layer>(LAYERS);
const latch = element<HTMLInputElement>("latch"), slur = element<HTMLInputElement>("slur");
const breath = element<HTMLInputElement>("breath"), volume = element<HTMLInputElement>("volume");
const heard = element<HTMLOutputElement>("heard");
// A flute's tone, to set by ear against a real one: each slider moves the model from where it is.
const TONE = { rich: "dB", air: "dB", attack: "%", sway: "%", vibrato: "%" } as const;
const tone = Object.fromEntries(Object.keys(TONE).map((id) => [id, element<HTMLInputElement>(`tone-${id}`)])) as Record<keyof typeof TONE, HTMLInputElement>;
function timbre(): Timbre {
  const base: Timbre = TIMBRES[played.id], by = (id: keyof typeof TONE) => tone[id].valueAsNumber / 100;
  if (base.flute === undefined) return base;
  const [hz, cents, tremolo, shimmer] = base.vibrato;
  return { ...base, rich: base.rich + tone.rich.valueAsNumber, air: base.air * 10 ** (tone.air.valueAsNumber / 20), attack: base.attack * by("attack"),
    sway: base.sway * by("sway"), vibrato: [hz, cents * by("vibrato"), tremolo * by("vibrato"), shimmer * by("vibrato")] };
}
const showTone = () => { element("tone").hidden = (TIMBRES[played.id] as Timbre).flute === undefined; };

// The sound: made at the first note (a browser lets a page sound only once it's been touched).
let ctx: AudioContext | undefined, master: GainNode, dry: GainNode, wet: GainNode, voice: Voice | undefined;
let room = true;
function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    master = new GainNode(ctx, { gain: volume.valueAsNumber });
    dry = new GainNode(ctx);
    wet = new GainNode(ctx, { gain: room ? .22 : 0 });
    dry.connect(master).connect(ctx.destination);
    dry.connect(wet).connect(createRoom(ctx)).connect(master);
  }
  void ctx.resume();
  return ctx;
}
// The note sounding (a written MIDI note), and those held down, the last pressed last.
let current: number | undefined, phrase = 0;
const held: number[] = [];
const hertz = (note: number) => 440 * 2 ** ((note + played.shift - 69) / 12);
const playable = (note: number) => note >= (played.lowest ?? 0);
function play(note: number, slurred: boolean) {
  const context = audio();
  if (!voice) { voice = createVoice(context, dry, timbre(), layers); voice.breath = breath.valueAsNumber; }
  voice.on(hertz(note), slurred);
  current = note;
  show();
}
function stop() {
  voice?.off();
  current = undefined;
  show();
}
// A choice changed: another voice, on the note that was sounding.
function remake() {
  voice?.dispose();
  voice = undefined;
  if (current !== undefined) play(current, false);
}
const drop = (note: number) => { const at = held.indexOf(note); if (at >= 0) held.splice(at, 1); return at >= 0; };
function press(note: number) {
  if (!playable(note)) return;
  phrase++;
  const again = latch.checked && current === note && !held.includes(note);
  drop(note);
  if (again) return stop();
  held.push(note);
  play(note, slur.checked);
}
function lift(note: number) {
  if (!drop(note) || latch.checked) return;
  const back = held.at(-1);
  if (back === undefined) stop(); else play(back, true);
}
// An arpeggio of the octave's C major, each note tongued or all slurred, its last note held; or one long note.
function perform(steps: number[], slurred: boolean) {
  const run = ++phrase, base = (octave + 1) * 12;
  held.length = 0;
  let at = 0;
  const then = (wait: number, act: () => void) => { setTimeout(() => { if (run === phrase) act(); }, at); at += wait; };
  steps = steps.filter((step) => playable(base + step)); // (an octave the instrument has only the top of: what there is of it)
  steps.forEach((step, i) => {
    const last = i === steps.length - 1;
    then(last ? 1600 : slurred ? 300 : 230, () => play(base + step, slurred && i > 0));
    if (last || !slurred) then(last ? 0 : 70, stop);
  });
}

const choice = <T>(name: string, label: string, chosen: boolean, pick: () => void) => {
  const input = h("input", { type: "radio", name, checked: chosen, onchange: () => { if (input.checked) pick(); } });
  return h("label", {}, input, label);
};
const keys = NAMES.map((name, step) => {
  const button = h("button", { type: "button", className: name.length > 1 ? "sharp" : "", attrs: { "aria-pressed": "false", "aria-keyshortcuts": KEYS[step].toUpperCase() } }, name);
  const note = () => (octave + 1) * 12 + step;
  let down: number | undefined;
  const up = () => { if (down !== undefined) lift(down); down = undefined; };
  button.addEventListener("pointerdown", (e) => { button.releasePointerCapture(e.pointerId); down = note(); press(down); });
  button.addEventListener("pointerenter", (e) => { if (e.buttons & 1 && down === undefined) { down = note(); press(down); } });
  for (const type of ["pointerup", "pointerleave", "pointercancel"] as const) button.addEventListener(type, up);
  // (pressed from the keyboard, with no pointer: a short note, or the latch's)
  button.addEventListener("click", (e) => { if (e.detail) return; const n = note(); press(n); if (!latch.checked) setTimeout(() => lift(n), 500); });
  return button;
});
function show() {
  keys.forEach((key, step) => {
    const note = (octave + 1) * 12 + step;
    key.setAttribute("aria-pressed", String(current === note));
    key.disabled = !playable(note);
  });
  const name = (note: number) => { const pitch = fromMidi(note); return rangeText(pitch, pitch); };
  heard.value = current === undefined ? "" : (played.shift ? `Written ${name(current)} · sounds ${name(current + played.shift)}` : `Sounds ${name(current)}`) + ` · ${hertz(current).toFixed(1)} Hz`;
}
function showOctaves() {
  element("octaves").replaceChildren(...played.octaves.map((o) => choice("octave", String(o), o === octave, () => { octave = o; show(); })));
}
function setOctave(to: number) {
  if (!played.octaves.includes(to)) return;
  octave = to;
  showOctaves();
  show();
}
element("instruments").append(...INSTRUMENTS.map((i) => choice("instrument", i.name[0].toUpperCase() + i.name.slice(1), i === played, () => {
  played = i;
  octave = i.octave;
  held.length = 0;
  if (current !== undefined && !playable(current)) stop();
  showOctaves();
  showTone();
  remake();
  show();
})));
const ticks = ([...LAYERS, "room"] as const).map((id) => {
  const input = h("input", { type: "checkbox", checked: true, onchange: () => set(input.checked) });
  const set = (on: boolean) => {
    input.checked = on;
    if (id === "room") { room = on; wet?.gain.setTargetAtTime(on ? .22 : 0, ctx!.currentTime, .02); }
    else if (on) layers.add(id); else layers.delete(id);
  };
  element("layers").append(h("label", {}, input, LAYER_NAMES[id]));
  input.addEventListener("change", remake);
  return set;
});
for (const [id, on] of [["none", false], ["all", true]] as const) element(id).addEventListener("click", () => { for (const set of ticks) set(on); remake(); });
element("keys").append(...keys);
showOctaves();
show();

for (const slider of [breath, volume]) {
  const shown = slider.nextElementSibling as HTMLOutputElement;
  const read = () => {
    shown.value = slider.valueAsNumber.toFixed(2);
    if (slider === volume) master?.gain.setTargetAtTime(slider.valueAsNumber, ctx!.currentTime, .02);
    else if (voice) voice.breath = slider.valueAsNumber;
  };
  slider.addEventListener("input", read);
  read();
}
for (const [id, unit] of Object.entries(TONE) as [keyof typeof TONE, string][]) {
  const slider = tone[id], shown = slider.nextElementSibling as HTMLOutputElement;
  const read = () => { shown.value = `${unit === "dB" && slider.valueAsNumber > 0 ? "+" : ""}${slider.valueAsNumber} ${unit}`; };
  slider.addEventListener("input", () => { read(); if (voice) voice.timbre = timbre(); });
  read();
}
showTone();
element("tongued").addEventListener("click", () => perform([0, 4, 7, 12, 7, 4, 0], false));
element("slurred").addEventListener("click", () => perform([0, 4, 7, 12, 7, 4, 0], true));
element("long").addEventListener("click", () => perform([7], false));

const typed = new Map<string, number>();
document.addEventListener("keydown", (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const key = e.key.toLowerCase(), step = KEYS.indexOf(key);
  if (key === "z" || key === "x") setOctave(octave + (key === "x" ? 1 : -1));
  else if (key.length === 1 && step >= 0 && !typed.has(key)) { const note = (octave + 1) * 12 + step; typed.set(key, note); press(note); }
});
document.addEventListener("keyup", (e) => {
  const key = e.key.toLowerCase(), note = typed.get(key);
  if (note === undefined) return;
  typed.delete(key);
  lift(note);
});
window.addEventListener("blur", () => { typed.clear(); held.length = 0; if (!latch.checked) stop(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { phrase++; held.length = 0; stop(); } });
