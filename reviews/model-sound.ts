// A playable model's sound: its instrument's voice (voice.ts) in a room, heard while the page's Sound box is
// ticked. The returned function is told the pitch the model is fingered for, in hertz (0 for none), whenever
// that changes: a first note is tongued, another slurred from the one sounding, and a pitch that only moves a
// little (a slide drawn under a held note) goes there smoothly, as a slide's does.
import { LAYERS, createRoom, createVoice, type Timbre, type Voice } from "./voice";

const VOLUME = .6, ROOM = .22, SLIDE = 60; // (SLIDE: cents under which a pitch has moved, not changed)
export function modelSound(enabled: HTMLInputElement, timbre: Timbre) {
  let ctx: AudioContext | undefined, voice: Voice | undefined;
  let wanted = 0, heard = 0, resting = 0;
  function sound(hz = wanted) {
    wanted = hz;
    if (!ctx || !voice) return;
    const now = enabled.checked && !document.hidden ? wanted : 0;
    if (now === heard) return;
    if (!now) voice.off();
    else if (heard && Math.abs(1200 * Math.log2(now / heard)) < SLIDE) voice.slide(now);
    else voice.on(now);
    heard = now;
  }
  enabled.addEventListener("change", () => {
    clearTimeout(resting);
    if (enabled.checked && !ctx) {
      // (made at the first tick: a browser lets a page sound only once it's been touched)
      ctx = new AudioContext();
      const master = new GainNode(ctx, { gain: VOLUME }), dry = new GainNode(ctx);
      dry.connect(master).connect(ctx.destination);
      dry.connect(new GainNode(ctx, { gain: ROOM })).connect(createRoom(ctx)).connect(master);
      voice = createVoice(ctx, dry, timbre, new Set(LAYERS));
    }
    if (enabled.checked) void ctx?.resume();
    // (unticked: nothing is worked out once the last note and the room have died away)
    else resting = window.setTimeout(() => void ctx?.suspend(), 2500);
    sound();
  });
  document.addEventListener("visibilitychange", () => sound());
  return sound;
}
