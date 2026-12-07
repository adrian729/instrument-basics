// The data the page is made from, checked without a browser (CI runs these before it deploys: a typo in a
// fingering is refused when its file is loaded, which would leave the page blank): every instrument's range,
// the notations, a few fingerings everyone knows, what's heard, the staff.
import { test, expect } from "@playwright/test";
import { FLUTE as FLUTE_DATA } from "../src/data/woodwinds/flute";
import { GROUPS, INSTRUMENTS, SECTIONS, VOICES, instrument } from "../src/data/instruments";
import { PICCOLO as PICCOLO_DATA } from "../src/data/woodwinds/piccolo";
import { parseFlute as parseFingering } from "../src/notations/flute/notation";
import { parseClarinet } from "../src/notations/clarinet/notation";
import { parseOehler } from "../src/notations/oehler/notation";
import { parseSax } from "../src/notations/sax/notation";
import { parseValves } from "../src/notations/valves/notation";
import { brassModel } from "../src/data/brass/models";
import { playingChart } from "../reviews/brass-music";
import { parsePitch } from "../src/data/types";
import { hertz, intervalWords, keyOf, midi, soundingRange, soundingText, staffStep } from "../src/lib/notes";

const CHROMATIC = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const semitone = (id: string) => { const m = /^([A-G]#?)(\d)$/.exec(id)!; return Number(m[2]) * 12 + CHROMATIC.indexOf(m[1]); };
const notesOf = (id: "flute" | "piccolo") => (id === "flute" ? FLUTE_DATA : PICCOLO_DATA).flatMap((r) => r.notes);
const FLUTE = notesOf("flute"), PICCOLO = notesOf("piccolo");
const first = (notes: typeof FLUTE, id: string) => notes.find((n) => n.id === id)!.fingerings[0];

test.describe("the data", () => {
  // Where a range is cut by an instrument's own fingerings: the B foot's low B, the alto flute's top, the E♭ clarinet's, the baritone's low A, the sopranino's and C melody's top.
  test("the ends of the ranges that only some instruments have", () => {
    const ends = (id: string) => { const notes = instrument(id as "flute").registers.flatMap((r) => r.notes); return `${notes[0].id}–${notes.at(-1)!.id}`; };
    expect(["flute", "alto-flute", "eb-clarinet", "bb-clarinet", "baritone-sax", "alto-sax", "sopranino-sax", "c-melody-sax"].map(ends)).toEqual(["B3–G#7", "C4–E7", "E3–C7", "E3–A7", "A3–D8", "A#3–D8", "A#3–D7", "A#3–F6"]);
  });

  test("every note has a standard fingering or identifies the missing information, and no fingering twice", () => {
    for (const n of INSTRUMENTS.flatMap((i) => i.registers.flatMap((r) => r.notes))) {
      expect(Boolean(n.missingFingering), n.id).toBe(n.fingerings.length === 0);
      const sources = n.fingerings.map((f) => f.source.replace(/\s+/g, " "));
      expect(new Set(sources).size, n.id).toBe(sources.length);
    }
    const missing = INSTRUMENTS.flatMap(i => i.registers.flatMap(r =>
      r.notes.filter(n => n.missingFingering).map(n => [i.id, n.id])));
    expect(missing).toEqual(["C3", "C#3", "D3", "D#3"].map(id => ["bass-clarinet-german", id]));
  });

  test("the notation is read as written, and a typo is refused", () => {
    expect(parseFingering("B 123 G# | 1-3 Eb trD#")).toMatchObject({
      thumb: "B", left: [true, true, true], gSharp: true, right: [true, false, true], eFlat: true, foot: [], extras: ["trD#"],
    });
    expect(parseFingering("- --- | ---")).toMatchObject({ thumb: null, left: [false, false, false], gSharp: false, right: [false, false, false], eFlat: false, foot: [], extras: [] });
    expect(parseFingering("Bb 1-3 | --- trD# lowB")).toMatchObject({ thumb: "Bb", foot: ["lowB"], extras: ["trD#"] });
    for (const bad of ["B 123 123 Eb", "X 123 | 123", "B 12 | 123", "B 123 Eb | 123", "B 123 | 123 trE", "B 123 | 123 Eb Eb", "B 123 | 123 lowD", "B 123 lowC | 123", "B 123 | 123 giz giz"])
      expect(() => parseFingering(bad), bad).toThrow();
  });

  test("the valves: written as pressed, and a typo refused", () => {
    expect(parseValves("13").valves).toEqual([true, false, true, false]);
    expect(parseValves("0").valves).toEqual([false, false, false, false]);
    expect(parseValves("1234").valves).toEqual([true, true, true, true]);
    for (const bad of ["", "31", "5", "00", "1 3", "112", "0 1"]) expect(() => parseValves(bad), bad).toThrow();
  });

  test("every valve fingering is a harmonic of the open horn, lowered by its valves", () => {
    const PARTIALS = Array.from({length: 48}, (_, n) => Math.round(12 * Math.log2(n + 1)));
    const valved = INSTRUMENTS.filter((i) => i.options.valves);
    for (const i of valved) {
      const open = semitone(i.options.openHorn!);
      for (const register of i.registers) for (const n of register.notes) for (const f of n.fingerings) {
        if (register.id.startsWith("false-")) {
          const bent: Record<string, string> = {C3: "0", "C#3": i.id === "euphonium" ? "1234" : "123", D3:"13", "D#3":"23", E3:"12", F3:"1"};
          expect(f.source, n.id).toBe(bent[n.id]);
          continue;
        }
        if (i.id === "euphonium" && /^[DEF]#?[23]$/.test(n.id) && midi(n.pitch) % 12 < 6) {
          const combinations: Record<string, string[]> = {D:["1234"], "D#":["134"], E:["234"], F:["124","14"]};
          expect(combinations[n.id.slice(0,-1)], n.id).toContain(f.source);
          continue;
        }
        const lowered = parseValves(f.source).valves.reduce((sum, down, v) => sum + (down ? i.options.valves![v] : 0), 0);
        expect(PARTIALS, `${i.id} ${n.id}: ${f.source}`).toContain(semitone(n.id) + lowered - open);
      }
    }
  });

  test("the trumpets' fingerings everyone knows", () => {
    const valves = (id: string, note: string) => instrument(id as "bb-trumpet").registers.flatMap((r) => r.notes).find((n) => n.id === note)!.fingerings[0].source;
    for (const id of ["d-trumpet", "eb-trumpet"]) {
      const upper = instrument(id as "d-trumpet").registers.find(r => r.id === "upper")!;
      expect(upper.notes.map(n => [n.id, n.fingerings[0].source])).toEqual([["C#6", "12"], ["D6", "1"]]);
    }
    for (const id of ["bb-trumpet", "c-trumpet"]) expect(["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"].map((n) => valves(id, n))).toEqual(["0", "13", "12", "1", "0", "12", "2", "0"]);
    expect(valves("piccolo-trumpet", "D4")).toBe("4");
    expect(valves("piccolo-trumpet", "C#3")).toBe("1234");
    for (const id of ["cornet", "flugelhorn", "mellophone", "tenor-horn", "baritone-horn"]) expect(["C4", "D4", "G4", "C5"].map((n) => valves(id, n))).toEqual(["0", "13", "0", "0"]);
    expect(["C#3", "F3", "G3", "D4", "G4"].map((n) => valves("euphonium", n))).toEqual(["1234", "124", "4", "4", "0"]); // (the 4th valve standard for 1–3's notes)
  });

  test("the clarinet's notation: read as written, and a typo refused", () => {
    expect(parseClarinet("T R 123 E | 123 F")).toMatchObject({ left: [true, true, true], right: [true, true, true], keys: ["T", "R", "lE", "rF"] });
    expect(parseClarinet("R A --- | s2 ---")).toMatchObject({ left: [false, false, false], keys: ["R", "A", "s2"] });
    expect(parseClarinet("T R 023 | 1-- B G#")).toMatchObject({ left: ["half", true, true], right: [true, false, false], keys: ["T", "R", "B", "rG#"] });
    for (const bad of ["123 123", "123 | 123 | 123", "123 C# | 123 C#", "123 | 123 Eb", "T T 123 | 123", "123 | 12", "023 | 023", "123 lowC | 123", "123 | s5 123"]) expect(() => parseClarinet(bad), bad).toThrow();
  });

  test("the clarinets' fingerings everyone knows, and the bass clarinet's lowest notes and half-hole only on it", () => {
    const keys = (id: string, note: string) => instrument(id as "bb-clarinet").registers.flatMap((r) => r.notes).find((n) => n.id === note)?.fingerings[0].source;
    for (const id of ["eb-clarinet", "bb-clarinet", "a-clarinet", "bass-clarinet"]) {
      expect(keys(id, "G3")).toBe("T 123 | 123");
      expect(keys(id, "C4")).toBe("T 123 | ---");
      expect(keys(id, "G4")).toBe("--- | ---"); // open G
      expect(keys(id, "A#4")).toBe("R A --- | ---");
      expect(keys(id, "D5")).toBe("T R 123 | 123"); // low G's, a twelfth up
      expect(keys(id, "C6")).toBe("T R --- | ---");
      expect(keys(id, "C3")).toBe(id === "bass-clarinet" ? "T 123 | lowC 123" : undefined);
      expect(keys(id, "E6")).toBe(id === "bass-clarinet" ? "T R 023 | --- G#" : "T R -23 | --- G#");
    }
  });

  test("the saxophone's notation: read as written, and a typo refused", () => {
    expect(parseSax("T pD pEb pF --- | sE hiF# ---")).toMatchObject({ left: [false, false, false], right: [false, false, false], keys: ["T", "pD", "pEb", "pF", "sE", "hiF#"] });
    expect(parseSax("1-- bis | ---")).toMatchObject({ left: [true, false, false], keys: ["bis"] });
    expect(parseSax("123 lowBb | 123 lowC")).toMatchObject({ left: [true, true, true], right: [true, true, true], keys: ["lowBb", "lowC"] });
    for (const bad of ["123 123", "123 | 123 | 123", "123 sE | 123", "123 | 123 G#", "T T 123 | 123", "123 | 12", "12- 1-- | ---", "123 | 123 Bb"]) expect(() => parseSax(bad), bad).toThrow();
  });

  test("the saxophones' fingerings everyone knows, and the baritone's low A only on it", () => {
    const keys = (id: string, note: string) => instrument(id as "alto-sax").registers.flatMap((r) => r.notes).find((n) => n.id === note)?.fingerings[0].source;
    for (const id of ["soprano-sax", "alto-sax", "tenor-sax", "baritone-sax"]) {
      expect(keys(id, "D4")).toBe("123 | 123");
      expect(keys(id, "G4")).toBe("123 | ---");
      expect(keys(id, "C#5")).toBe("--- | ---");
      expect(keys(id, "D5")).toBe("T 123 | 123");
      expect(keys(id, "A3")).toBe(id === "baritone-sax" ? "lowA 123 lowBb | 123 lowC" : undefined);
    }
  });

  test("the piccolo has no foot joint: none of its fingerings uses one", () => {
    for (const n of PICCOLO) for (const f of n.fingerings) expect(f.foot, `${n.id}: ${f.source}`).toEqual([]);
  });

  test("a few fingerings everyone knows", () => {
    for (const notes of [FLUTE, PICCOLO]) {
      expect(first(notes, "D4")).toMatchObject({ thumb: "B", left: [true, true, true], right: [true, true, true], eFlat: false, foot: [] }); // all down, pinky up
      expect(first(notes, "G4")).toMatchObject({ thumb: "B", left: [true, true, true], right: [false, false, false], eFlat: true });
      expect(first(notes, "C#5")).toMatchObject({ thumb: null, left: [false, false, false], right: [false, false, false], eFlat: true });
      expect(first(notes, "D5")).toMatchObject({ left: [false, true, true], eFlat: false }); // left 1 lifted
    }
    expect(first(FLUTE, "B3")).toMatchObject({ right: [true, true, true], eFlat: false, foot: ["lowC", "lowB"] });
    expect(first(FLUTE, "C4")).toMatchObject({ right: [true, true, true], eFlat: false, foot: ["lowC"] });
    expect(first(FLUTE, "C#4")).toMatchObject({ right: [true, true, true], eFlat: false, foot: ["lowC#"] });
    expect(first(FLUTE, "F#6")).toMatchObject({ right: [false, false, true], eFlat: true }); // the flute's and the piccolo's differ here
    expect(first(PICCOLO, "F#6")).toMatchObject({ right: [false, true, true], eFlat: false });
  });

  test("what's heard: the transposition in words, and the note heard", () => {
    const t = (steps: number, semitones: number) => ({ steps, semitones });
    expect(intervalWords(t(0, 0))).toBe("");
    expect(intervalWords(t(7, 12))).toBe("an octave higher"); // piccolo
    expect(intervalWords(t(-1, -2))).toBe("a tone lower"); // B♭ trumpet, soprano saxophone
    expect(intervalWords(t(6, 10))).toBe("a minor seventh higher"); // B♭ piccolo trumpet
    expect(intervalWords(t(-5, -9))).toBe("a major sixth lower"); // alto saxophone
    expect(intervalWords(t(-8, -14))).toBe("an octave and a tone lower"); // tenor saxophone
    expect(intervalWords(t(-12, -21))).toBe("an octave and a major sixth lower"); // baritone saxophone
    expect(intervalWords(t(2, 3))).toBe("a minor third higher"); // E♭ clarinet
    expect(intervalWords(t(-2, -3))).toBe("a minor third lower"); // A clarinet
    expect(intervalWords(t(-4, -7))).toBe("a fifth lower"); // mellophone
    expect(intervalWords(t(1, 2))).toBe("a tone higher"); // D trumpet, D clarinet
    expect(intervalWords(t(5, 9))).toBe("a major sixth higher"); // piccolo trumpet in A
    expect(intervalWords(t(-3, -5))).toBe("a fourth lower"); // alto flute
    expect(intervalWords(t(-7, -12))).toBe("an octave lower"); // C melody saxophone
    expect(intervalWords(t(8, 13))).toBe("an octave and a semitone higher"); // D♭ piccolo
    const heard = (id: string, steps: number, semitones: number, names: "letters" | "solfege" = "letters") => soundingText(parsePitch(id), names, t(steps, semitones));
    expect(heard("C4", 0, 0)).toBe("Sounds as written");
    expect(heard("D4", 7, 12)).toBe("Sounds D5");
    expect(heard("D4", 7, 12, "solfege")).toBe("Sounds an octave higher");
    expect(heard("C4", -1, -2)).toBe("Sounds B♭3");
    expect(heard("C#4", -1, -2)).toBe("Sounds B3"); // (not C♭4)
    expect(heard("D#4", -1, -2)).toBe("Sounds C♯4 / D♭4");
    expect(heard("C4", -1, -2, "solfege")).toBe("Sounds Si♭, a tone lower");
    expect(heard("C4", -5, -9)).toBe("Sounds E♭3");
    expect(heard("F#4", -5, -9)).toBe("Sounds A3"); // (not B𝄫)
    expect(heard("A3", -12, -21)).toBe("Sounds C2");
    expect(heard("C4", 6, 10)).toBe("Sounds B♭4");
    expect(heard("C4", 5, 9)).toBe("Sounds A4"); // piccolo trumpet in A
    expect(heard("C4", -3, -5)).toBe("Sounds G3"); // alto flute
    expect(heard("C4", -7, -12)).toBe("Sounds C3"); // C melody saxophone
    expect(heard("C4", 8, 13)).toBe("Sounds D♭5"); // D♭ piccolo
    expect(heard("C4", 2, 3)).toBe("Sounds E♭4"); // E♭ trumpet, soprano cornet, sopranino saxophone
    for (const i of INSTRUMENTS) for (const r of i.registers) for (const n of r.notes)
      for (const names of ["letters", "solfege"] as const) expect(soundingText(n.pitch, names, i.transposition), `${i.id} ${n.id}`).toMatch(/^Sounds \S/);
  });

  test("the staff's steps: D4 under the bottom line, F5 the top line", () => {
    expect(staffStep("B", 3)).toBe(-3);
    expect(staffStep("D", 4)).toBe(-1);
    expect(staffStep("E", 4)).toBe(0);
    expect(staffStep("F", 5)).toBe(8);
    expect(staffStep("C", 7)).toBe(19);
  });
});
test("the German clarinet's notation: read as written, and a typo refused", () => {
  expect(parseOehler("T 123 E | 123 F")).toMatchObject({ left: [true, true, true], right: [true, true, true], keys: ["T", "lE", "rF"] }); // low E: both pinkies
  expect(parseOehler("T 1-- F | ---")).toMatchObject({ left: [true, false, false], keys: ["T", "sF"] });
  for (const bad of ["123 123", "123 | 123 | 123", "T T 123 | 123", "123 | 12", "123 | s5 123", "123 lowC | 123"]) expect(() => parseOehler(bad), bad).toThrow();
});

test.describe("what the page says of each instrument", () => {
  test("every instrument is in one group, every group in one section, each id once", () => {
    expect(SECTIONS.flatMap((s) => s.groups)).toEqual(GROUPS);
    expect(GROUPS.flatMap((g) => g.instruments)).toEqual(INSTRUMENTS);
    expect(new Set(INSTRUMENTS.map((i) => i.id)).size).toBe(INSTRUMENTS.length);
  });

  test("every instrument has what each view shows: facts, how to read its diagrams, its registers' texts", () => {
    for (const i of INSTRUMENTS) {
      expect(i.title, i.id).toBeTruthy();
      expect(i.tip, i.id).toBeTruthy();
      expect(i.facts.length, i.id).toBeGreaterThan(1);
      expect(i.reading.length, i.id).toBeGreaterThan(2);
      expect(i.reading[0], i.id).toContain(i.options.drawnAs ?? i.name);
      expect(i.blank.label, i.id).toBeTruthy();
      expect(new Set(i.registers.map((r) => r.id)).size, i.id).toBe(i.registers.length);
      for (const r of i.registers) for (const text of [r.id, r.name, r.nav, r.about]) expect(text, `${i.id} ${r.id}`).toBeTruthy();
      for (const r of i.registers) expect(["about", "legend", "tuning", "registers", "main", "note"], `${i.id} ${r.id}`).not.toContain(r.id); // (the page's own ids)
    }
  });

  test("every instrument says how to tune it, and each slide moved as it's played is shown on some note", () => {
    for (const i of INSTRUMENTS) {
      const t = i.tuning;
      for (const text of [t.part, t.sharp, t.flat]) expect(text, i.id).toBeTruthy();
      expect(t.steps.filter((s) => s.includes("{note}")).length, i.id).toBe(1); // (the note to tune to, once)
      const shown = i.registers.flatMap((r) => r.notes).flatMap((n) => n.fingerings.flatMap((f) => f.slides));
      for (const s of i.options.slides ?? []) expect(shown, `${i.id}: its ${s.valve} slide`).toContain(s.valve);
      for (const v of shown) expect(i.options.slides?.map((s) => s.valve), `${i.id}: a slide it doesn't move`).toContain(v);
    }
  });

  test("a pitch as a number and as a frequency: middle C is 60 and 261.6 Hz, A4 is 440, a B♭ trumpet's written C sounds B♭", () => {
    expect(midi(parsePitch("C4"))).toBe(60);
    expect(midi(parsePitch("A#3"))).toBe(58);
    expect(hertz(parsePitch("A4"))).toBe(440);
    expect(hertz(parsePitch("C4"))).toBeCloseTo(261.63, 2);
    expect(hertz(parsePitch("C5"), -2)).toBeCloseTo(466.16, 2);
    expect(hertz(parsePitch("A4"), 12)).toBe(880);
  });

  test("every instrument's registers: its main ones, its family's name for it, and each other it sounds three quarters of or more; the registers from high to low, each a voice's two octaves", () => {
    expect(VOICES.map((v) => v.id)).toEqual(["sopranino", "soprano", "alto", "tenor", "baritone", "bass"]);
    for (const v of VOICES) expect(midi(v.high) - midi(v.low), v.id).toBe(24);
    for (let n = 1; n < VOICES.length; n++) expect(midi(VOICES[n].low), VOICES[n].id).toBeLessThan(midi(VOICES[n - 1].low));
    // (a few, by hand: the rest by the rule below)
    const tags = (id: string) => { const i = instrument(id as "flute"); return i.voices.map((v) => (i.mains.includes(v) ? v.toUpperCase() : v)).join(" "); };
    expect(["bb-clarinet", "alto-sax", "bb-trumpet", "euphonium"].map(tags)).toEqual(["sopranino SOPRANO alto tenor baritone", "soprano ALTO tenor baritone", "sopranino SOPRANO alto tenor", "TENOR BARITONE bass"]);
    // A register that isn't a main one is tagged when the instrument sounds three quarters of its 25 notes or more: 19 or more.
    for (const i of INSTRUMENTS) {
      const notes = i.registers.filter(r => !r.technique).flatMap((r) => r.notes), low = midi(notes[0].pitch) + i.transposition.semitones, high = midi(notes.at(-1)!.pitch) + i.transposition.semitones;
      expect(i.mains[0], i.id).toBe(i.voice);
      for (const v of VOICES) if (!i.mains.includes(v.id)) expect(i.voices.includes(v.id), `${i.id} ${v.id}`).toBe(Math.min(high, midi(v.high)) - Math.max(low, midi(v.low)) + 1 >= 19);
      for (const v of i.mains) expect(i.voices, i.id).toContain(v);
      for (const v of VOICES) expect(i.whole.includes(v.id), `${i.id} all of ${v.id}`).toBe(low <= midi(v.low) && midi(v.high) <= high);
    }
    // A kind in both key systems is the same register in each; and what sounds lower in a family isn't a higher register.
    for (const g of GROUPS) for (const a of g.instruments) for (const b of g.instruments) {
      if (a.kind === b.kind) expect(a.voices, `${a.id}, ${b.id}`).toEqual(b.voices);
      if (a.transposition.semitones > b.transposition.semitones) expect(VOICES.findIndex((v) => v.id === a.voice), `${a.id} over ${b.id}`).toBeLessThanOrEqual(VOICES.findIndex((v) => v.id === b.voice));
    }
    expect(SECTIONS.map((s) => s.by)).toEqual(["family", "register"]);
  });

  test("standard notes cover every semitone and only documented extensions bridge registers", () => {
    for (const i of INSTRUMENTS) {
      expect(i.bands.filter(b => !b.extended), i.id + " standard range").toHaveLength(1);
      const notes = i.registers.flatMap((r) => r.notes);
      for (let n = 1; n < notes.length; n++) {
        const pedalGap = ["flugelhorn", "eb-flugelhorn", "mellophone", "tenor-horn", "baritone-horn"].includes(i.id) && notes[n-1].id === "C3" && notes[n].id === "F#3";
        expect(midi(notes[n].pitch) - midi(notes[n-1].pitch), i.id + " " + notes[n].id).toBe(pedalGap ? 6 : 1);
      }
      for (const r of i.registers.filter(r => r.technique)) expect(r.reference?.url, i.id).toMatch(/^https:/);
    }
  });

  test("the guides, sounding-range bands and brass players agree on every written semitone", () => {
    for (const i of INSTRUMENTS) {
      const guide = i.registers.flatMap(r => r.notes.map(n => [midi(n.pitch), !!r.technique]));
      const chart = i.bands.flatMap(b => Array.from({length: midi(b.high) - midi(b.low) + 1}, (_, n) => [midi(b.low) + n, b.extended]));
      expect(chart, i.id).toEqual(guide);
      const model = brassModel(i.options.drawing, i.transposition.semitones, i.options.slides, i.system);
      if (!model) continue;
      const player = playingChart(model.id, i.options.slides ?? [], i.transposition.semitones, model.compensating);
      const positions = (r: {notes: {id: string; fingerings: {source: string}[]}[]; technique?: string}) =>
        r.notes.map(n => [n.id, !!r.technique, n.fingerings.map(f => f.source)]);
      expect(player.flatMap(positions).sort(), i.id).toEqual(i.registers.flatMap(positions).sort());
    }
    expect(instrument("eb-flugelhorn").registers[0].notes.map(n => n.id)).toEqual(["C3"]);
    expect(instrument("flugelhorn").registers[0].notes.map(n => [n.id, n.fingerings[0].source])).toEqual([
      ["F#2", "123"], ["G2", "13"], ["G#2", "23"], ["A2", "12"], ["A#2", "1"], ["B2", "2"], ["C3", "0"],
    ]);
    for (const id of ["mellophone", "tenor-horn", "baritone-horn"] as const) {
      expect(instrument(id).registers.some(r => r.id === "false-tones"), id).toBe(false);
    }
    const flugel = instrument("flugelhorn").registers.find(r => r.id === "upper")!;
    expect(flugel.notes.slice(-2).map(n => [n.id, n.fingerings[0].source])).toEqual([["F#6", "2"], ["G6", "0"]]);
    for (const id of ["bb-trumpet", "c-trumpet", "cornet"] as const) {
      expect(instrument(id).registers.find(r => r.id === "false-tones")?.notes.map(n => [n.id, n.fingerings[0].source])).toEqual([
        ["C#3", "123"], ["D3", "13"], ["D#3", "23"], ["E3", "12"], ["F3", "1"],
      ]);
    }
  });

  test("every group's sources, a row each: its fingerings first, its drawings last, each with a link", () => {
    for (const g of GROUPS) {
      expect(g.sources.length, g.id).toBeGreaterThanOrEqual(2);
      expect(g.sources[0][0], g.id).toBe("Fingerings");
      expect(g.sources.at(-1)![0], g.id).toMatch(/^Drawings?$/);
      expect(new Set(g.sources.map(([what]) => what)).size, g.id).toBe(g.sources.length);
      for (const [what, from] of g.sources) {
        expect(from, `${g.id}: ${what}`).toMatch(/<a href="https:\/\/[^"]+">[^<]+<\/a>/);
        expect(from, `${g.id}: ${what}`).toMatch(/\.$/);
      }
      // A drawing for each the group's instruments show, each photo's page on Wikimedia Commons.
      const photos = g.sources.at(-1)![1].match(/commons\.wikimedia\.org\/wiki\/File:/g) ?? [];
      expect(photos.length, g.id).toBe(new Set(g.instruments.map((i) => i.options.drawing)).size);
    }
  });

  test("every fingering is said in words, and labelled for a screen reader", () => {
    for (const i of INSTRUMENTS) for (const n of i.registers.flatMap((r) => r.notes)) for (const f of n.fingerings) {
      expect(f.words.length, `${i.id} ${n.id}`).toBeGreaterThan(0);
      for (const [label, said] of f.words) expect(label && said, `${i.id} ${n.id}: ${f.source}`).toBeTruthy();
      expect(f.label, `${i.id} ${n.id}: ${f.source}`).toBeTruthy();
    }
  });

  test("the key an instrument is in, and its range as it's heard", () => {
    const key = (id: string) => keyOf(instrument(id as "flute").transposition);
    expect(["flute", "piccolo", "c-trumpet"].map(key)).toEqual(["C", "C", "C"]);
    expect(["bb-clarinet", "bass-clarinet", "soprano-sax", "tenor-sax", "bb-trumpet", "piccolo-trumpet", "cornet", "flugelhorn", "baritone-horn", "euphonium"].map(key)).toEqual(Array(10).fill("B♭"));
    expect(["eb-clarinet", "alto-sax", "baritone-sax", "tenor-horn"].map(key)).toEqual(Array(4).fill("E♭"));
    expect(key("a-clarinet")).toBe("A");
    expect(key("mellophone")).toBe("F");
    const range = (id: string) => { const i = instrument(id as "flute"), notes = i.registers.flatMap((r) => r.notes); return soundingRange(notes[0].pitch, notes.at(-1)!.pitch, i.transposition); };
    expect(range("bb-clarinet")).toBe("D3 – G7");
    expect(range("alto-sax")).toBe("C♯3 – F7");
    expect(range("bb-trumpet")).toBe("E2 – B♭6");
    expect(range("piccolo")).toBe("D5 – D8");
  });
});
