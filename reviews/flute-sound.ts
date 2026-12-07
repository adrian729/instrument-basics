// Recognize reference pitches from the seats measured on the moving model.
import type { Register } from "../src/data/types";
import type { FluteFingering } from "../src/notations/flute/notation";

// These are reference ventings for recognizing a written fingering. Only the
// physical contact solver can rotate metal or change an observed pad state.
function referencePads(f: FluteFingering, piccolo: boolean): string[] {
  const [index, a, g] = f.left;
  const [rightF, e, d] = f.right;
  const pads: Record<string, boolean> = {
    [piccolo ? "C key" : "Upper C♯"]: index,
    "Thumb B": !!f.thumb,
    "B♭": a || rightF || f.thumb === "Bb" || f.extras.includes("side"),
    A: a,
    "Upper G": g,
    "Lower G": g || (piccolo && e),
    "Rear G♯": !f.gSharp,
    "F♯": rightF || e || d,
    F: rightF, E: e, D: d,
    [piccolo ? "E♭" : "Foot E♭"]: !f.eFlat,
    "D trill": !f.extras.includes("trD"),
    "D♯ trill": !f.extras.includes("trD#"),
  };
  if (piccolo) pads["Second thumb pad"] = !!f.thumb;
  else {
    pads["Foot C♯"] = f.foot.includes("lowC#") || f.foot.includes("lowC");
    pads["Foot C"] = f.foot.includes("lowC");
    pads["Foot B"] = f.foot.includes("lowB") || f.foot.includes("giz");
  }
  return Object.keys(pads).filter(key => pads[key]);
}

export function fluteSound(
  instrument: "flute" | "piccolo",
  registers: Register<FluteFingering>[],
  // The octave the note picker shows: the one a set of closed pads is heard in.
  register: () => string,
) {
  const enabled = document.querySelector<HTMLInputElement>("#sound")!;
  const output = document.querySelector<HTMLOutputElement>("#sounding")!;
  const signature = (keys: Iterable<string>) => [...keys].sort().join(" ");
  const bySeats = new Map<string, string>();
  const byPreset = new Map<string, { note: string; register: string; venting: string }>();
  for (const range of registers) {
    for (const note of range.notes) {
      note.fingerings.filter(f => !f.only || f.only.includes(instrument)).forEach((f, index) => {
        const venting = signature(referencePads(f, instrument === "piccolo"));
        const key = range.id + "/" + venting;
        // Where a venting is shared within a register, prefer the standard fingering.
        if (index === 0 || !bySeats.has(key)) bySeats.set(key, note.id);
        byPreset.set(note.id + "-" + index, { note: note.id, register: range.id, venting });
      });
    }
  }
  let context: AudioContext | undefined;
  let tone: OscillatorNode | undefined;
  let gain: GainNode | undefined;
  let seats = "";
  let preset = "";

  function render() {
    const chosen = byPreset.get(preset);
    const note = chosen?.register === register() && chosen.venting === seats
      ? chosen.note : bySeats.get(register() + "/" + seats);
    const label = note?.replace("#", "♯");
    const sounding = label && label.slice(0, -1) + (Number(label.slice(-1)) + Number(instrument === "piccolo"));
    output.value = note ? "Written " + label + " · sounds " + sounding : "";
    if (!context || !gain || !tone) return;
    const time = context.currentTime;
    gain.gain.cancelScheduledValues(time);
    gain.gain.setTargetAtTime(enabled.checked && note && !document.hidden ? .075 : 0, time, .018);
    if (!note) return;
    const semitones: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const midi = 12 * (Number(note.slice(-1)) + 1 + Number(instrument === "piccolo")) + semitones[note[0]] + Number(note.includes("#"));
    tone.frequency.setTargetAtTime(440 * 2 ** ((midi - 69) / 12), time, .008);
  }
  enabled.addEventListener("change", () => {
    if (enabled.checked && !context) {
      context = new AudioContext();
      tone = context.createOscillator();
      gain = context.createGain();
      gain.gain.value = 0;
      tone.setPeriodicWave(context.createPeriodicWave(new Float32Array(4), new Float32Array([0, 1, .12, .055])));
      tone.connect(gain).connect(context.destination);
      tone.start();
    }
    if (enabled.checked && context) void context.resume();
    render();
  });
  document.addEventListener("visibilitychange", render);
  return {
    observe(closed: string[], selected: string) {
      seats = signature(closed);
      preset = selected;
      render();
    },
  };
}
