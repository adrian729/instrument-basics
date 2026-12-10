// A wind instrument's voice, made of the Web Audio API's own nodes: nothing sampled, nothing downloaded. One
// note at a time, as the instrument plays. The instrument's tone (its model) and, over it, the layers that make
// a note of a tone: how it speaks and dies away, how it brightens as it gets louder, the breath in it, its
// vibrato, and the scoop of pitch as it's tongued.
//
// The models are what was measured on real instruments (the Philharmonia Orchestra's sound samples: every note,
// plainly played, at several loudnesses). A flute's: twelve harmonics, each a sine of its own, at the levels
// that note has at that loudness; in step with one another as a flute's are (the wave is peaked, not smooth);
// all speaking together, quicker the higher the note; swung by the vibrato, the upper ones the most; and the
// breath, which is a hiss and, on a note that's overblown, the tube ringing with it under the note. A brass
// instrument's: the wave of that note (all its harmonics, at their measured levels) at six loudnesses from the
// softest to the loudest, one mixed into the next as the note is blown harder, and as it speaks: a note
// starts as dark as a soft one and brightens in a few hundredths of a second, its pitch settling from below.
import { type BrassTable, brassHarmonics } from "./brass-harmonics";
import { HARMONICS, fluteHarmonics } from "./flute-harmonics";

export const LAYERS = ["envelope", "dynamics", "breath", "vibrato", "scoop"] as const;
export type Layer = typeof LAYERS[number];

export type Timbre = {
  attack: number;            // seconds for a note to speak (a flute's: its lowest notes, to half their level), and to die away
  release: number;
  overshoot: number;         // a brass instrument: how far over its held level a note speaks (1 for none)
  flute?: number;            // a flute: semitones it sounds over the concert flute, fingering for fingering
  // a brass instrument: the measured one it takes after; semitones its notes sound over that one's notes of the
  // same tone (a smaller instrument's are higher); and how much mellower it is: its harmonics lose so many
  // decibels in each octave over `hz`, and gain as many in each octave under it (two octaves at most)
  brass?: { of: BrassTable; shift: number; mellow: [hz: number, dB: number] };
  air: number;               // the breath heard under a held note, against the note (1 is the measured)
  vibrato: [hz: number, cents: number, tremolo: number, shimmer: number]; // (shimmer: decibels a flute's upper harmonics come and go by)
  scoop: number;             // cents under the note it starts from, when it's tongued (over it, if negative; a brass instrument's: as a multiple of the measured)
  fall: number;              // cents its pitch drops as a note dies away
  rich: number;              // a flute: decibels its upper harmonics stand over the measured ones
  sway: number;              // a flute: how far its harmonics stray while held, as a multiple of the measured
};

// A brass instrument. What was measured on the trumpet's notes: loud, a note is at nine tenths of its level in
// 60 ms up to G4 and in 15 to 25 ms from B flat 4 up (played softly: 80 to 140 ms), goes a decibel or two over
// its held level for a tenth of a second, and is as bright as it will be only after 150 to 200 ms (its top
// harmonics are 20 dB down at 60 ms, 9 dB at 100 ms, 4 dB at 150 ms; blown very hard, they are there by 100 ms); loud,
// a note under C4 starts 50 to 70 cents flat (E4: 30, C5: 12) and is in tune after 50 ms; held, it's steady (its
// level within a third of a decibel, its pitch within 3 cents) and has no vibrato to speak of (the one here is
// a soloist's, not measured); it stops in 60 ms. The tuba's: as slow up to E2 and as quick from F3 up, 20 to 30
// cents flat at the start when loud, whatever the note; its breath is lower (hardly any over 500 Hz).
const MEASURED: Record<BrassTable, { quick: [hz: number, span: number]; soft: number; flat: [cents: number, under: number]; hiss: [from: number, to: number] }> = {
  trumpet: { quick: [450, 80], soft: 400, flat: [65, 240], hiss: [400, 3200] }, // (quick: from this pitch up it speaks quickly, and slowly `span` hertz under it)
  tuba: { quick: [175, 90], soft: 100, flat: [22, 2000], hiss: [130, 400] },
};
const brass = (of: BrassTable, shift = 0, mellow: [number, number] = [1000, 0], cents = 4): Timbre => ({
  attack: .055, release: .11, overshoot: 1.2, brass: { of, shift, mellow },
  air: 1, vibrato: [5.2, cents, .02, 0], scoop: 1, fall: 0, rich: 0, sway: 1,
});
// A flute's vibrato, as measured at a medium breath: 5 a second, the pitch 10 cents either way, the whole note's
// level by a decibel or two, the second harmonic's by 2 dB and the third's and over by 4 to 7 dB (louder as the
// pitch rises): it's heard more as brightness than as pitch. Played softly, or over D6, there is half of it or less.
const flute = (shift: number, air = 1): Timbre => ({
  attack: .07, release: .1, overshoot: 1, flute: shift,
  air, vibrato: [5, 12, .06, 4.5], scoop: -8, fall: 20, rich: 0, sway: 1,
});
// The flute, the trumpet and the tuba (which isn't here, but its family is): measured. The alto flute and the
// piccolo: the flute's, note for note as they finger it (but the piccolo's low notes, which a dozen recorded
// piccolo notes were set against: see `smaller`). The other brass were not recorded, and each takes
// after the measured instrument of its kind, at the pitch its size gives its tone: the piccolo trumpet, the
// cornet, the flugelhorn and the mellophone after the trumpet (bells to the front; the wider the bell and the
// bore, the mellower), the tenor horn, the baritone and the euphonium after the tuba (bells up, wide bores:
// an E flat tuba is a tenor horn twice the size, and plays its notes an octave lower with the same tone; the
// baritone, narrower than the euphonium, has the tone of a lower tuba note, which is the richer).
export const TIMBRES = {
  trumpet: brass("trumpet"),
  "piccolo-trumpet": brass("trumpet", 5),
  cornet: brass("trumpet", 0, [1100, 2], 7),
  flugelhorn: brass("trumpet", 0, [900, 5], 7),
  mellophone: brass("trumpet", -5, [800, 3.5]),
  "tenor-horn": brass("tuba", 12, [1000, 0], 7),
  "baritone-horn": brass("tuba", 10, [1000, 0], 7),
  euphonium: brass("tuba", 7, [1000, 0], 7),
  flute: flute(0),
  "alto-flute": flute(-5, 1.2),
  piccolo: flute(12, .9),
} satisfies Record<string, Timbre>;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const LEVEL = .25, TONE = .35; // (TONE: a flute's level, before its loudness)

// The brass's tone: six waves, from the softest blown (0) to the loudest (5), each with its own oscillator, all
// in step. One number, 0 to 1, says where between them the tone is: each of these curves gives one wave's share
// (all of it at its own place, none of it a place away), so that the tone goes smoothly from one to the next.
// A wave's harmonics are a little out of step, the higher the more (by the square of their number): in step
// they would pile up into a spike 15 dB over the wave's level, where the measured waves' peaks stand 6 to 11 dB.
const STEPS = 6, BRASS = .4, SPREAD = .04, HUSH = .07; // (HUSH: what brings an octave of the pink noise 40 dB under the tone)
let picking: Float32Array<ArrayBuffer>[] | undefined;
const picks = () => picking ??= Array.from({ length: STEPS }, (_, step) =>
  Float32Array.from({ length: 2049 }, (_, i) => Math.max(0, 1 - Math.abs((STEPS - 1) * Math.max(0, i / 1024 - 1) - step))));
function brassWave(ctx: BaseAudioContext, { of, shift, mellow: [over, dB] }: NonNullable<Timbre["brass"]>, f: number, step: number) {
  const top = Math.min(16000, ctx.sampleRate / 2 - 2000);
  const levels = brassHarmonics(of, 69 + 12 * Math.log2(f / 440) - shift, step / (STEPS - 1))
    .map((level, i) => (i + 1) * f > top ? 0 : level * 10 ** (-dB * Math.max(-2, Math.log2((i + 1) * f / over)) / 20));
  const whole = Math.sqrt(levels.reduce((power, level) => power + level * level, 0) / 2); // (the wave's level: 1)
  const real = new Float32Array(levels.length + 1), imag = new Float32Array(levels.length + 1);
  levels.forEach((level, i) => { real[i + 1] = level / whole * Math.cos(SPREAD * i * i); imag[i + 1] = -level / whole * Math.sin(SPREAD * i * i); });
  return ctx.createPeriodicWave(real, imag, { disableNormalization: true });
}

// The flute's harmonics: each from an oscillator of its own, so that each can have its level and come and go as
// it does. Their phases are a flute's too (against the fundamental's, as cosines: the second and third within
// 30 degrees of it on nearly every measured note, the rest less regular): the low ones in step pile up once a
// period, so that a low note's wave is peaked, not smooth (the fourth and over don't keep step on a held note: DRIFT).
const PHASES = [0, -20, 30, 60, 30, 110, 90, 60, 0, 40, 80, 120];
// How far a harmonic strays is a matter of decibels (the weak ones by 3 to 5 dB, and under a vibrato by 7), so
// what moves it is put through this curve: -1 to 1 becomes 24 dB under to 24 dB over.
const SWAY = 24, DRIFT = 2.5; // (DRIFT: hertz)
let swaying: Float32Array<ArrayBuffer> | undefined;
const sways = () => swaying ??= Float32Array.from({ length: 2049 }, (_, i) => 10 ** (SWAY * (i / 1024 - 1) / 20));
// How a harmonic comes in: as a thing growing does, then at its level and staying there (on the recorded low
// notes, 6 dB under its level and at it are some 60 ms apart; a smoothed step alone takes three times that over
// its last decibels). The smoothed step, 0 to 1, through this: all of it from .6 up, and half of it at .25.
// A vibrato's beat as the harmonics take it: not as far up as down (a quarter less, a quarter more), and longer at
// its top than at its bottom, where a plain swing in decibels would leave the note's level mostly at its bottom
// with a short peak; the recorded notes are as long at the top as at the bottom.
let flattening: Float32Array<ArrayBuffer> | undefined;
const flattens = () => flattening ??= Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1; return x - .5 * x * x; });
let speaking: Float32Array<ArrayBuffer> | undefined;
const speaks = () => speaking ??= Float32Array.from({ length: 2049 }, (_, i) => {
  const u = Math.max(0, i / 1024 - 1) / .5;
  return u < .8 ? u : u < 1.2 ? 1 - (1.2 - u) ** 2 / .8 : 1;
});
const partials = new WeakMap<BaseAudioContext, PeriodicWave[]>();
function partial(ctx: BaseAudioContext, n: number) {
  let waves = partials.get(ctx);
  if (!waves) partials.set(ctx, waves = []);
  const phase = PHASES[n - 1] * Math.PI / 180;
  return waves[n] ??= ctx.createPeriodicWave(new Float32Array([0, Math.cos(phase)]), new Float32Array([0, -Math.sin(phase)]), { disableNormalization: true });
}
// The breath in a flute, as measured on the held notes, against the note. A hiss (its level taken between the
// harmonics): strongest from 1 to 4 kHz, less in each octave over that, and falling away under 1 kHz; in the
// octave from 4 to 8 kHz, 40 dB under a low note at a medium breath (50 dB played very softly, 37 dB loudly),
// 41 dB under a note of the second octave however it's played, 46 dB under one from D6 up (where there's
// little of it under the note itself). And the tube ringing
// with it where the note has no harmonic, on the notes that are overblown from an octave below (E5 to C6): a bump
// thirty to fifty hertz wide at half the note's pitch and at one and a half and two and a half times it, each 30 to
// 40 dB under the note (the higher the note, the stronger): the note of the octave below, heard in the breath.
const RING = 30, HISS = 26.3; // (HISS: what brings the filtered noise's octave from 4 to 8 kHz to a level of 1)
function breathiness(as: number, breath: number): { hiss: number; rings: [ratio: number, dB: number][] } {
  const [level, rise] = as < 385 ? [-40, 12] : as < 570 ? [-44, 16] : as < 1150 ? [-41, 5] : as < 1720 ? [-46, 10] : [-36, 3];
  const high = clamp((as - 660) / 390, 0, 1);
  // (the tube's resonances are a little under the half-way points: it's the wider for its open holes)
  const rings: [number, number][] = as < 570 || as > 1150 ? [] : as < 645 ? [[.745, -42], [2.47, -38]]
    : as < 1090 ? [[.495, -40 + 9 * high], [1.48, -38 + 11 * high], [2.47, -38 - 4 * high]] : [[.495, -47], [1.48, -35], [2.47, -46]];
  return { hiss: level + rise * (breath - .75), rings };
}

// Noise, two seconds of it: white (as loud in every hertz) and pink (as loud in every octave, which is what a
// flute's breath is from 2 kHz up). The pink's end is faded into its start, so that it goes round with no click.
const noises = new WeakMap<BaseAudioContext, { white: AudioBuffer; pink: AudioBuffer }>();
function noise(ctx: BaseAudioContext) {
  let made = noises.get(ctx);
  if (!made) {
    const length = 2 * ctx.sampleRate, fade = 4096, b = [0, 0, 0, 0, 0, 0, 0];
    const white = ctx.createBuffer(1, length, ctx.sampleRate), pink = ctx.createBuffer(1, length, ctx.sampleRate);
    const w = white.getChannelData(0), p = pink.getChannelData(0), tail = new Float32Array(fade);
    for (let i = 0; i < length + fade; i++) {
      const x = Math.random() * 2 - 1; // (Paul Kellet's pinking filter)
      b[0] = .99886 * b[0] + x * .0555179; b[1] = .99332 * b[1] + x * .0750759; b[2] = .969 * b[2] + x * .153852;
      b[3] = .8665 * b[3] + x * .3104856; b[4] = .55 * b[4] + x * .5329522; b[5] = -.7616 * b[5] - x * .016898;
      const y = .11 * (b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + x * .5362);
      b[6] = x * .115926;
      if (i < length) { w[i] = x; p[i] = y; } else tail[i - length] = y;
    }
    for (let i = 0; i < fade; i++) p[i] = Math.sqrt(i / fade) * p[i] + Math.sqrt(1 - i / fade) * tail[i];
    noises.set(ctx, made = { white, pink });
  }
  return made;
}

// A room to play in: noise that dies away over its length, darker as it goes, for a ConvolverNode.
export function createRoom(ctx: BaseAudioContext, seconds = 1.6) {
  const length = Math.round(seconds * ctx.sampleRate), start = Math.round(.012 * ctx.sampleRate);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    let low = 0;
    for (let i = start; i < length; i++) {
      const at = i / length;
      low += (.85 - .7 * at) * (Math.random() * 2 - 1 - low);
      data[i] = low * Math.exp(-6.9 * at);
    }
  }
  return new ConvolverNode(ctx, { buffer: impulse });
}

export type Voice = ReturnType<typeof createVoice>;
export function createVoice(ctx: BaseAudioContext, out: AudioNode, timbre: Timbre, layers: ReadonlySet<Layer>) {
  const begun = ctx.currentTime, running: AudioScheduledSourceNode[] = [];
  const run = <N extends AudioScheduledSourceNode>(node: N) => { node.start(begun); running.push(node); return node; };
  const gain = (value = 0) => new GainNode(ctx, { gain: value });
  const signal = (offset = 0) => run(new ConstantSourceNode(ctx, { offset }));
  // (a low-pass or high-pass filter's Q is given to the Web Audio API in decibels, a peak's as a ratio)
  const pass = (type: "lowpass" | "highpass", frequency: number, q: number) => new BiquadFilterNode(ctx, { type, frequency, Q: 20 * Math.log10(q) });
  const lowpass = (frequency: number, q: number) => pass("lowpass", frequency, q);
  const has = (layer: Layer) => layers.has(layer);
  const density = 2 / 3 / ctx.sampleRate; // (the white noise's power in each hertz)

  // What moves a note: how loud it is (0 in silence, 1 held), how bright (the same, a little behind; always 1
  // where brightness doesn't follow loudness), and its pitch's bend, in cents.
  const loud = signal(), bright = signal(has("dynamics") ? 0 : 1), bend = signal(), air = signal(); // (air: the breath, which is there before the note)
  // Something aimless, slower than `hz`, about 1 either way: the white noise slowed a hundred times, and smoothed.
  const wander = (hz: number, turn: number) => {
    const slowed = new AudioBufferSourceNode(ctx, { buffer: noise(ctx).white, loop: true, playbackRate: .01 });
    slowed.start(begun, turn * .37 % 2);
    running.push(slowed);
    return slowed.connect(lowpass(hz, .5)).connect(gain(1 / (.577 * Math.sqrt(.785 * hz / (.005 * ctx.sampleRate)))));
  };
  const pitched: [AudioParam, number][] = [], detunes: AudioParam[] = []; // what follows the note, as a multiple of its hertz
  // (a harmonic's oscillator starts at its multiple of the others' pitch and keeps to it: that holds their phases)
  const oscillator = (harmonic = 1) => { const o = run(new OscillatorNode(ctx, { frequency: 440 * harmonic })); detunes.push(o.detune); return o; };
  const pipe = timbre.flute !== undefined, brassy = !pipe; // (a flute, or a brass instrument)

  // The tone. A flute's is its harmonics, each
  // with its level (set by the note and the breath), its coming in (`blow`, 0 or 1, smoothed, so that it
  // starts as a thing growing does and not at once), and its own coming and going while it's held.
  let tone: AudioNode, richness: AudioParam | undefined;
  const banks: { waves: OscillatorNode[]; level: AudioParam; hz: number }[] = [], made = new Map<number, PeriodicWave[]>();
  let sounds = 0; // (which of the two sets of waves is heard: the other takes the next note's)
  const blow = signal(), harmonics: { level: AudioParam; speed: AudioParam; strays: AudioParam; drifts: AudioParam; sway: AudioNode }[] = [];
  let fundamental: OscillatorNode | undefined;
  const times: number[] = []; // seconds for each harmonic to come within 6 dB of its level
  if (pipe) {
    tone = gain(1);
    for (let n = 1; n <= HARMONICS; n++) {
      const sine = oscillator(n), level = gain(), bloom = gain(), alive = gain(), slow = lowpass(8, .5), strays = gain(), drifts = gain();
      const sway = new WaveShaperNode(ctx, { curve: sways() }), aimless = wander(Math.min(12, 1.5 * n), n + 2);
      sine.setPeriodicWave(partial(ctx, n));
      blow.connect(slow).connect(new WaveShaperNode(ctx, { curve: speaks() })).connect(bloom.gain);
      sine.connect(level).connect(bloom).connect(alive).connect(tone);
      // (it strays the quicker the higher it is: the fourth and over, a decibel or two in a hundredth of a second)
      aimless.connect(strays).connect(sway).connect(alive.gain);
      // (and its pitch by a hertz or so, which is nothing heard as pitch: it's what lets it out of step with the
      // fundamental, as the fourth harmonic and over are on a note held with vibrato, so that the wave keeps changing)
      aimless.connect(drifts).connect(sine.frequency);
      pitched.push([sine.frequency, n]);
      harmonics.push({ level: level.gain, speed: slow.frequency, strays: strays.gain, drifts: drifts.gain, sway });
      if (n === 1) fundamental = sine;
    }
    const drift = wander(6, 0).connect(gain(1.6));
    for (const detune of detunes) drift.connect(detune);
  } else {
    // The six waves, twice: a set sounding and a set for the next note, which has other waves (one fades into
    // the other in a hundredth of a second, as a valve does it). How bright: the breath, as the note lets it
    // (`bright`), with a little straying of its own.
    tone = gain(BRASS);
    const blown = gain(), pick = picks().map((curve) => new WaveShaperNode(ctx, { curve })), strays = wander(8, 3).connect(gain(.02));
    bright.connect(blown);
    for (const share of pick) { blown.connect(share); strays.connect(share); }
    for (let set = 0; set < 2; set++) {
      const whole = gain();
      const waves = pick.map((share) => { const wave = oscillator(), level = gain(); share.connect(level.gain); wave.connect(level).connect(whole); return wave; });
      whole.connect(tone);
      banks.push({ waves, level: whole.gain, hz: 0 });
    }
    richness = blown.gain;
    const drift = wander(5, 0).connect(gain(2.5));
    for (const detune of detunes) drift.connect(detune);
  }

  // The breath. A flute's: the hiss, and the tube's resonances ringing with it (a filter for each, moved with the
  // note); there 30 ms before the note speaks, and swelling with the vibrato as the note does.
  const output = gain(1), body = gain(1);
  tone.connect(body);
  const tremolo = gain(1);
  let airLevel: GainNode | undefined, airVolume: GainNode | undefined, airWaver: GainNode | undefined, hissLevel: GainNode | undefined, hissPass: BiquadFilterNode | undefined;
  let hissShelf: BiquadFilterNode | undefined, hissSwing: GainNode | undefined, hissBeats: GainNode | undefined;
  const modes: { frequency: AudioParam; level: AudioParam }[] = [];
  if (has("breath") && pipe) {
    const hiss = run(new AudioBufferSourceNode(ctx, { buffer: noise(ctx).pink, loop: true })), airSwell = gain();
    const white = run(new AudioBufferSourceNode(ctx, { buffer: noise(ctx).white, loop: true }));
    airLevel = gain();
    airVolume = gain();
    airWaver = gain(1);
    hissLevel = gain();
    hissPass = pass("highpass", 800, .5);
    hissShelf = new BiquadFilterNode(ctx, { type: "highshelf", frequency: 5000, gain: -5 });
    hissSwing = gain();
    // (a low note's hiss comes and goes with each period of the note, by a quarter: the jet's, which is why it's
    // heard as the note's own and not as a hiss beside it)
    const beating = gain(1);
    hissBeats = gain();
    fundamental!.connect(hissBeats).connect(beating.gain);
    hiss.connect(hissPass).connect(new BiquadFilterNode(ctx, { type: "peaking", frequency: 1500, gain: 3, Q: 1 }))
      .connect(hissShelf).connect(hissLevel).connect(beating).connect(airLevel);
    for (let k = 0; k < 3; k++) {
      const ring = new BiquadFilterNode(ctx, { type: "bandpass", frequency: 1000, Q: RING }), level = gain();
      white.connect(ring).connect(level).connect(airLevel);
      modes.push({ frequency: ring.frequency, level: level.gain });
    }
    air.connect(airVolume).connect(airSwell.gain);
    airLevel.connect(airWaver).connect(airSwell).connect(output);
  } else if (has("breath")) {
    // (a brass instrument's: a hiss, on the trumpet from 400 Hz to 3 kHz, some 40 dB under a loud note in each
    // octave and little over that, as measured between the harmonics; pink noise, which is as loud in each octave)
    const hiss = run(new AudioBufferSourceNode(ctx, { buffer: noise(ctx).pink, loop: true }));
    airLevel = gain();
    const [from, to] = MEASURED[timbre.brass!.of].hiss.map((hz) => hz * 2 ** (timbre.brass!.shift / 12));
    hiss.connect(pass("highpass", from, .7)).connect(lowpass(to, .7)).connect(lowpass(1.6 * to, .7)).connect(airLevel).connect(body);
  }
  if (pipe) wander(4, 2).connect(gain(.05)).connect(tremolo.gain);
  const swell = gain(), volume = gain();
  loud.connect(volume).connect(swell.gain);
  body.connect(tremolo).connect(swell).connect(output).connect(out);
  for (const detune of detunes) bend.connect(detune);
  let waver: GainNode | undefined; // the vibrato, which comes in once a note is held
  let vibrato: AudioParam | undefined; // (how much of it the note and the breath have: a flute's)
  let trembles: AudioParam | undefined; // (how far the level goes with it: a flute's, set with the note)
  let wavered = (_t: number) => {}; // (its depths, set from the timbre)
  let beats = (_t: number) => {}, beating: OscillatorNode | undefined; // (its beats, begun again with a note)
  if (has("vibrato")) {
    const amount = gain(1), wide = gain(), deep = gain(timbre.vibrato[2]), flat = new WaveShaperNode(ctx, { curve: flattens() });
    const swings = waver = gain();
    vibrato = amount.gain;
    swings.connect(amount).connect(wide);
    amount.connect(flat);
    // (it starts with the note, not whenever: a note's first beat is its start, and its first top comes as it has spoken)
    beats = (t) => {
      const next = new OscillatorNode(ctx, { frequency: timbre.vibrato[0] });
      next.connect(swings);
      next.start(t);
      beating?.stop(t);
      beating = next;
    };
    beats(begun);
    for (const detune of detunes) wide.connect(detune);
    amount.connect(deep).connect(tremolo.gain);
    if (pipe) trembles = deep.gain;
    if (airWaver) amount.connect(gain(.4)).connect(airWaver.gain); // (the breath, by 3 dB)
    if (hissShelf) amount.connect(hissSwing!).connect(hissShelf.gain); // (and over 5 kHz by 4 dB more: brighter at each beat)
    const shimmers = harmonics.slice(1).map(({ sway }, i) => { const by = gain(); flat.connect(by).connect(sway); return [by.gain, i ? 1 : .5] as const; });
    wavered = (t) => {
      const [, cents, depth, upperDepth] = timbre.vibrato;
      wide.gain.setTargetAtTime(cents, t, .02);
      if (!pipe) deep.gain.setTargetAtTime(depth, t, .02);
      for (const [param, share] of shimmers) param.setTargetAtTime(share * upperDepth / SWAY, t, .02);
    };
    wavered(begun);
  }

  let breath = .6, hz = 0, sounding = false;
  // Everything that depends on the note and the breath, gone to over `glide` seconds; but the pitch, which is
  // the next note's at once (a key or a valve leaves nothing between two notes: on the recorded slurs the
  // pitch is the next note's within a few milliseconds).
  // How much a note is a smaller flute's low one (the note as fingered: all of it up to B4, none of it from E5).
  const smaller = (note: number) => timbre.flute! > 0 ? clamp((76 - note) / 5, 0, 1) : 0;
  function tune(f: number, t: number, glide: number) {
    const to = (param: AudioParam, value: number) => param.setTargetAtTime(value, t, glide);
    const jump = (param: AudioParam, value: number) => { param.cancelScheduledValues(t); param.setValueAtTime(value, t); };
    for (const [param, ratio] of pitched) jump(param, Math.min(f * ratio, 20000)); // (a harmonic too high to be heard: its level is 0)
    if (pipe) {
      // The note as the concert flute plays it, and its harmonics there, at this breath.
      const note = 69 + 12 * Math.log2(f / 440) - timbre.flute!, as = 440 * 2 ** ((note - 69) / 12), fingered = fluteHarmonics(note, breath);
      // A smaller flute's low notes (recorded piccolo notes, against the table): their harmonics are half-way, in
      // decibels, between the concert flute's with that fingering and its own at the pitch heard: the fundamental
      // leads, and the fourth harmonic and over are 10 to 15 dB weaker than the fingering's.
      const small = smaller(note), there = small ? fluteHarmonics(note + timbre.flute!, breath) : fingered;
      const table = fingered.map((level, i) => level ** (1 - small / 2) * there[i] ** (small / 2));
      const richer = 10 ** (timbre.rich / 20);
      // Its vibrato: all of it from a medium breath up, a third of it played softly, and less over D6.
      const wavers = (.3 + .7 * clamp((breath - .2) / .4, 0, 1)) * clamp(1.9 - as / 1000, .4, 1);
      if (vibrato) to(vibrato, wavers);
      // (a smaller flute's low notes are all but their fundamental, and it is the fundamental that the vibrato
      // swings: by 5 to 9 dB on recorded piccolo notes; here by 4)
      if (trembles) to(trembles, timbre.vibrato[2] * (1 + 2.5 * small));
      // Held, each harmonic strays on its own: under G4 the fundamental by half a decibel, the second harmonic
      // by 1 dB, the third by 2, the fifth and over by 4 to 5; from B4 up, by a third of that.
      // (straying in decibels, or swung by a vibrato, a harmonic is stronger on average: its level allows for it)
      const unsteady = timbre.sway * (.3 + .7 * clamp((500 - as) / 110, 0, 1));
      const swung = (dB: number) => { const x = (has("vibrato") ? dB * wavers : 0) * Math.LN10 / 20; return 1 + x * x / 4 + x ** 4 / 64; }; // (a sine's mean, in power: about I0)
      const top = Math.min(12000, ctx.sampleRate / 2 - 2000);
      const levels = harmonics.map((_, i) => {
        const strays = i ? Math.min(5, .9 * i) * unsteady : .4, swings = i > 1 ? timbre.vibrato[3] : i ? timbre.vibrato[3] / 2 : 0;
        to(harmonics[i].strays, strays / SWAY);
        to(harmonics[i].drifts, (i > 2 ? 1 : i > 1 ? .3 : 0) * DRIFT * (.3 + .7 * clamp((breath - .2) / .4, 0, 1)));
        // (and the vibrato's beat, flattened, has it a quarter of its swing under its level on average)
        const under = has("vibrato") ? 10 ** (.25 * swings * wavers * wavers / 20) : 1;
        return (i + 1) * f > top ? 0 : (i ? richer : 1) * under * table[i] / Math.sqrt(10 ** (.0115 * strays * strays) * swung(2 * swings));
      });
      const makeup = TONE / Math.sqrt(levels.reduce((power, level) => power + level * level, 0) / 2);
      harmonics.forEach(({ level }, i) => to(level, levels[i] * makeup));
      // How a note speaks, as measured: the fundamental at half its level in 70 ms on the lowest notes, 45 ms at
      // A4, 30 ms from D5 up (a little later played softly); the others a few milliseconds after it, each in turn.
      // (a smaller flute's low notes speak as quickly as the concert flute's of the same pitch: 30 to 55 ms, recorded)
      const quick = as * (f / as) ** small, lowest = clamp((400 - quick) / 100, 0, 1); // (the lowest notes are as slow to speak however they're blown)
      const first = has("envelope") ? timbre.attack * clamp((277 / quick) ** .75, .33, 1.07) * clamp((350 / quick) ** 1.5, 1, 1.5) * (1.15 - .25 * breath + lowest * (.25 * breath - .1)) : .03;
      for (let n = 1; n <= HARMONICS; n++) times[n - 1] = first + (has("dynamics") ? Math.min(.015, .002 * (n - 1)) * clamp((700 - quick) / 400, .3, 1) : 0);
    } else {
      to(richness!, breath);
      if (f !== banks[sounds].hz) { // another note: its waves, on the set that's silent, and that set heard
        const last = banks[sounds], next = banks[sounds = 1 - sounds];
        let waves = made.get(f);
        if (!waves) made.set(f, waves = next.waves.map((_, step) => brassWave(ctx, timbre.brass!, f, step)));
        next.waves.forEach((wave, step) => { wave.setPeriodicWave(waves[step]); wave.frequency.cancelScheduledValues(t); wave.frequency.setValueAtTime(f, t); });
        next.level.cancelScheduledValues(t); next.level.setTargetAtTime(1, t, glide);
        last.level.cancelScheduledValues(t); last.level.setTargetAtTime(0, t, glide);
        next.hz = f;
      }
    }
    // (lower notes a little louder, as the ear needs them)
    const level = LEVEL * (.3 + .7 * breath ** 1.5) * clamp((440 / f) ** .3, .6, 2);
    to(volume.gain, level);
    if (airVolume && hissLevel) {
      const as = f / 2 ** (timbre.flute! / 12), { hiss, rings } = breathiness(as, breath), heard = Math.max(as, f);
      to(airVolume.gain, level);
      // (a smaller flute's low notes are breathy: 6 dB more hiss under them than under the concert flute's, recorded)
      to(airLevel!.gain, timbre.air * 2 ** smaller(69 + 12 * Math.log2(as / 440)));
      to(hissLevel.gain, TONE * HISS * 10 ** (hiss / 20));
      to(hissPass!.frequency, clamp(.9 * f, 800, 2500));
      // (over 6 kHz a low note's hiss swings with the vibrato by 15 dB and more: twice what the rest of it does)
      // (both go by the pitch heard: a piccolo's low notes, an octave over the flute's, have neither)
      to(hissSwing!.gain, 4.5 * clamp((620 - heard) / 120, 0, 1));
      // (in step with the note: by .27 of it at a medium breath, less played softly or loudly, and little from C5 up)
      to(hissBeats!.gain, (.27 * clamp(breath / .5, .1, 1) ** 1.3 - .11 * clamp((breath - .75) / .25, 0, 1)) * clamp((545 - heard) / 75, .3, 1));
      modes.forEach((mode, k) => {
        const [ratio, dB] = rings[k] ?? [1, -200], at = ratio * f;
        jump(mode.frequency, Math.min(at, 18000));
        to(mode.level, TONE * 10 ** ((dB + 4 * (breath - .75)) / 20) / Math.sqrt(density * Math.PI / 2 * at / RING));
      });
    } else if (airLevel) to(airLevel.gain, timbre.air * HUSH * (.4 + .6 * clamp(breath / .8, 0, 1)));
    hz = f;
  }
  const move = (param: AudioParam, t: number) => { param.cancelScheduledValues(t); return param; };
  // A flute's breath, begun or stopped: each harmonic comes in in its own time, and all go quickly.
  // (a step through a filter with both its poles at one place, then through `speaks`: 6 dB under its end after
  // .153 of the filter's period; and going, 6 dB under where it was after .428 of it)
  function blown(on: boolean, t: number) {
    move(blow.offset, t).setValueAtTime(on ? 1 : 0, t);
    harmonics.forEach(({ speed }, i) => move(speed, t).setValueAtTime(on ? .153 / times[i] : .428 / Math.min(times[0], .04), t));
  }
  function speak(t: number) {
    move(air.offset, t).setTargetAtTime(1, t, .008);
    if (pipe) {
      blown(true, t);
      move(loud.offset, t).setTargetAtTime(1, t, .004);
      if (has("scoop") && timbre.scoop) { move(bend.offset, t).setValueAtTime(-timbre.scoop, t); bend.offset.setTargetAtTime(0, t, .05); }
    } else {
      // (a low note is slower to speak, a hard-blown one quicker, as measured: see `brass`)
      const shapedNote = has("envelope"), soft = clamp(1 - breath / .8, 0, 1);
      const as = hz / 2 ** (timbre.brass!.shift / 12); // (the note as the measured instrument plays it)
      const measured = MEASURED[timbre.brass!.of], [quick, span] = measured.quick, [cents, low] = measured.flat;
      const attack = !shapedNote ? .042 : timbre.attack * ((.6 + 1.3 * clamp((quick - as) / span, 0, 1)) * (1 - soft) + 3.4 * clamp((measured.soft / as) ** .4, .75, 1.6) * soft);
      move(loud.offset, t).setTargetAtTime(shapedNote ? timbre.overshoot : 1, t, attack / 3);
      if (shapedNote) loud.offset.setTargetAtTime(1, t + attack, .08);
      if (has("dynamics")) move(bright.offset, t).setTargetAtTime(1, t, .055 - .017 * clamp((breath - .8) / .2, 0, 1));
      // (its pitch starts under the note only when it's blown hard, and further under on its low notes)
      const under = timbre.scoop * cents * clamp((breath - .4) / .4, 0, 1) * Math.min(1, (low / as) ** 2.2);
      if (has("scoop") && timbre.scoop) { move(bend.offset, t).setValueAtTime(-under, t); bend.offset.setTargetAtTime(0, t + .02, .015); }
    }
    if (waver) {
      const from = t + (pipe ? .1 : .3); // (a flute's first top: .15 s into the note)
      move(waver.gain, t).setTargetAtTime(0, t, .02);
      beats(from);
      // (all of it from a low note's first beat; from C5 up it grows over the first two or three)
      waver.gain.setTargetAtTime(1, from, pipe ? clamp(.04 + .06 * (hz / 2 ** (timbre.flute! / 12) - 470) / 90, .04, .1) : .25);
    }
  }

  return {
    // A note: slurred from the one sounding (the breath goes on: the note dips as the next one takes, some 5 dB
    // for a few hundredths of a second, and the pitch changes at the dip's lowest), or tongued.
    on(f: number, slur = true, t = ctx.currentTime) {
      if (sounding && slur && brassy) {
        tune(f, t, .014);
        if (has("envelope")) { move(loud.offset, t).setTargetAtTime(.72, t, .012); loud.offset.setTargetAtTime(1, t + .03, .04); }
      } else if (sounding && slur) {
        tune(f, t + .012, .008);
        if (has("envelope")) { move(loud.offset, t).setTargetAtTime(.5, t, .006); loud.offset.setTargetAtTime(1, t + .014, .02); }
      } else if (sounding) {
        if (pipe) blown(false, t); // (the tongue stops the breath: the note falls back, and speaks again)
        move(loud.offset, t).setTargetAtTime(pipe ? .5 : 0, t, .007);
        move(air.offset, t).setTargetAtTime(.4, t, .007);
        if (has("dynamics")) move(bright.offset, t).setTargetAtTime(.2, t, .007);
        tune(f, t + (brassy ? .012 : .026), .004); // (the pitch changes once the note has fallen back)
        speak(t + .028);
      } else {
        tune(f, t, .003);
        speak(t);
      }
      sounding = true;
    },
    // The note sounding, moved a little (a slide drawn under it): its pitch alone, gone to smoothly, as a slide's is.
    slide(f: number, t = ctx.currentTime) {
      for (const [param, ratio] of pitched) param.setTargetAtTime(Math.min(f * ratio, 20000), t, .008);
      if (brassy) { for (const wave of banks[sounds].waves) wave.frequency.setTargetAtTime(f, t, .008); banks[sounds].hz = f; }
      hz = f;
    },
    off(t = ctx.currentTime) {
      const release = has("envelope") ? timbre.release / 3 : .014;
      move(loud.offset, t).setTargetAtTime(0, t, release);
      if (pipe) blown(false, t);
      if (has("scoop") && timbre.fall) move(bend.offset, t).setTargetAtTime(-1.3 * timbre.fall, t, release / 2); // (the pitch goes first, then the note)
      move(air.offset, t).setTargetAtTime(0, t, release * 1.5);
      if (has("dynamics")) move(bright.offset, t).setTargetAtTime(0, t, release);
      if (waver) move(waver.gain, t).setTargetAtTime(0, t, .05);
      sounding = false;
    },
    // How hard it's blown, 0 to 1: louder, and brighter.
    set breath(value: number) { breath = clamp(value, 0, 1); if (sounding) tune(hz, ctx.currentTime, .05); },
    // The same instrument's timbre with other numbers, heard on the note sounding (how it speaks: on the next).
    set timbre(value: Timbre) { timbre = value; wavered(ctx.currentTime); if (sounding) tune(hz, ctx.currentTime, .05); },
    dispose() {
      const t = ctx.currentTime;
      move(loud.offset, t).setTargetAtTime(0, t, .01);
      move(air.offset, t).setTargetAtTime(0, t, .01);
      for (const node of running) node.stop(t + .15);
      beating?.stop(t + .15);
      running[0].onended = () => output.disconnect();
    },
  };
}
