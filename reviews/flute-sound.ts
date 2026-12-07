// Recognize reference pitches from the seats measured on the moving model.
import { parsePitch, type Register } from "../src/data/types";
import type { Transposition } from "../src/data/instrument";
import { hertz, soundingRange } from "../src/lib/notes";
import type { FluteFingering } from "../src/notations/flute/notation";

// These are reference ventings for recognizing a written fingering. Only the
// physical contact solver can rotate metal or change an observed pad state.
function referencePads(f: FluteFingering): string[] {
  const [index, a, g] = f.left;
  const [rightF, e, d] = f.right;
  const pads: Record<string, boolean> = {
    "C key": index,
    "Thumb B": !!f.thumb,
    "Second thumb pad": !!f.thumb,
    "B♭": a || rightF || f.thumb === "Bb" || f.extras.includes("side"),
    A: a,
    "Upper G": g,
    "Lower G": g || e,
    "Rear G♯": !f.gSharp,
    "F♯": rightF || e || d,
    F: rightF, E: e, D: d,
    "E♭": !f.eFlat,
    "D trill": !f.extras.includes("trD"),
    "D♯ trill": !f.extras.includes("trD#"),
  };
  return Object.keys(pads).filter(key => pads[key]);
}

export function fluteSound(
  registers: Register<FluteFingering>[],
  // The octave the note picker shows: the one a set of closed pads is heard in.
  register: () => string,
  transposition: Transposition,
  // The pads a fingering seats: the piccolo's reference ventings, or (the flute) what its own model measures.
  pads: (f: FluteFingering) => string[] = referencePads,
) {
  const enabled = document.querySelector<HTMLInputElement>("#sound")!;
  const output = document.querySelector<HTMLOutputElement>("#sounding")!;
  const signature = (keys: Iterable<string>) => [...keys].sort().join(" ");
  const bySeats = new Map<string, string>();
  const byPreset = new Map<string, { note: string; register: string; venting: string }>();
  // (once the model is there: the flute's ventings are measured on it)
  function prepare() {
    for (const range of registers) {
      for (const note of range.notes) {
        note.fingerings.forEach((f, index) => {
          const venting = signature(pads(f));
          const key = range.id + "/" + venting;
          // Where a venting is shared within a register, prefer the standard fingering.
          if (index === 0 || !bySeats.has(key)) bySeats.set(key, note.id);
          byPreset.set(note.id + "-" + index, { note: note.id, register: range.id, venting });
        });
      }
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
    const pitch = note && parsePitch(note);
    output.value = !pitch ? "" : transposition.semitones
      ? "Written " + label + " · sounds " + soundingRange(pitch, pitch, transposition) : "Sounds " + label;
    if (!context || !gain || !tone) return;
    const time = context.currentTime;
    gain.gain.cancelScheduledValues(time);
    gain.gain.setTargetAtTime(enabled.checked && note && !document.hidden ? .075 : 0, time, .018);
    if (pitch) tone.frequency.setTargetAtTime(hertz(pitch, transposition.semitones), time, .008);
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
    prepare,
    observe(closed: string[], selected: string) {
      seats = signature(closed);
      preset = selected;
      render();
    },
  };
}
