// How each instrument is tuned, for the Instrument view's "How to tune it": the part moved, which way (pulled out,
// longer, lower; pushed in, higher), the steps in order ({note}: the note to tune to, as the instrument reads it,
// the page's), and what's done as it's played. Each group credits its sources in a "Tuning" row (below).
import type { Slide, Source, Tuning } from "./instrument";

const NOTE = "<b>Play the note you tune to</b>, {note}, against a tuner, in your usual sound.";
const AGAIN = "Play it again, and again, until the tuner says it's in tune.";

// The flutes: the headjoint (Yamaha's flute and 400 Series owner's manuals).
const FLUTES = (curved = false): Tuning => ({
  part: "the headjoint",
  sharp: "Pull the headjoint out a little",
  flat: "Push it in",
  steps: [
    "<b>Warm it up</b> first, blowing warm air through it: its pitch changes with its temperature.",
    NOTE,
    `<b>Move the headjoint</b>, at its joint with the body: out if the tuner says sharp, in if flat. ${AGAIN}`,
    ...(curved ? ["<b>A curved headjoint</b> is moved where its U-joint meets the body: leave the joint between the headjoint and the U-joint as it is."] : []),
  ],
});
export const FLUTE_TUNING = FLUTES(), ALTO_FLUTE_TUNING = FLUTES(true);

// The clarinets: the barrel, then the middle joint (Yamaha's clarinet owner's manual; the International Clarinet
// Association's "Tips for Tuning"; DANSR's guide); the bass clarinet's neck (Yamaha's).
export const CLARINET_TUNING: Tuning = {
  part: "the barrel",
  sharp: "Pull the barrel out a little, from the upper joint",
  flat: "Push it in",
  steps: [
    "<b>Warm it up</b> first, playing: cold, it's flat.",
    NOTE,
    `<b>Move the barrel</b>, at the upper joint: that moves every note, so tune there first. Never at the mouthpiece. ${AGAIN}`,
    "<b>The lower joint's notes still out?</b> (Low E to C♯, and clarion B to G♯.) Pull the middle joint a little too, between the upper and lower joints: it moves those notes alone.",
  ],
};
export const BASS_CLARINET_TUNING: Tuning = {
  part: "the neck",
  sharp: "Loosen the neck's screw and pull the neck out a little",
  flat: "Push it in",
  steps: [
    "<b>Warm it up</b> first, playing: cold, it's flat.",
    NOTE,
    `<b>Move the neck</b> in its socket, its screw loosened: out if sharp, in if flat. ${AGAIN} Then tighten the screw again.`,
  ],
};

// The saxophones: the mouthpiece on the neck's cork (Yamaha's saxophone owner's manual; MusicMedic; DANSR).
export const SAX_TUNING: Tuning = {
  part: "the mouthpiece",
  sharp: "Pull the mouthpiece out a little, along the neck's cork",
  flat: "Push it further on",
  steps: [
    "<b>Warm it up</b> first, playing: tune it warm.",
    NOTE,
    `<b>Move the mouthpiece</b> on the cork: off a little if the tuner says sharp, further on if flat. ${AGAIN}`,
    "<b>Then check a note with few keys down</b> (a short tube): the mouthpiece moves those most.",
  ],
};

// The brass: the main tuning slide, or the mouthpipe with its screw on a flugelhorn, a piccolo trumpet and an E♭
// cornet (Yamaha's trumpet and alto horn, baritone and euphonium owner's manuals); then the other notes, with a
// tuner (the University of Tennessee at Chattanooga's trumpet studio).
const WARM = "<b>Warm it up</b> first, blowing warm air through it or playing: cold, it's flat.";
const OTHERS = "<b>Then check other notes</b> with the tuner: bring the sharp ones down with the slides you can move as you play, and lip the rest.";
export const SLIDE_TUNING = (playing: string): Tuning => ({
  part: "the main tuning slide",
  sharp: "Pull the main tuning slide out a little",
  flat: "Push it in",
  steps: [WARM, NOTE, `<b>Move the main tuning slide</b>: out if the tuner says sharp, in if flat. ${AGAIN}`, OTHERS],
  playing,
});
export const MOUTHPIPE_TUNING = (playing: string): Tuning => ({
  part: "the mouthpipe",
  sharp: "Loosen the mouthpipe's screw and pull the mouthpipe out a little",
  flat: "Push it in",
  steps: [WARM, NOTE, `<b>Move the mouthpipe</b> (the leadpipe, from the mouthpiece), its screw loosened: out if sharp, in if flat. ${AGAIN} Then tighten the screw again.`, OTHERS],
  playing,
});

// What's moved as it's played: a valve slide's ring, hook or trigger (Yamaha's "Structure of the Trumpet": the
// left thumb slides the 1st, the left ring finger the 3rd).
export const THUMB: Slide = { valve: 1, by: "the left thumb, in its hook" };
export const RING: Slide = { valve: 3, by: "the left ring finger, in its ring" };
export const TRIGGER: Slide = { valve: 3, by: "the left hand, on its trigger" };
const FLAT = " A flat note (the open E in the top space) has no slide to raise it: lip it up.";
export const PLAYING = {
  both: `Some notes are sharp even with the horn in tune: no valve's tubing is right for every combination of them. Push a slide out for them as you play: the cards show which, and the notes are below.${FLAT}`,
  third: `Its 3rd valve slide has a trigger: push it out for low D and C♯, the sharpest notes. Lip the rest.${FLAT}`,
  first: `Its 1st valve slide has a thumb hook: push it out for the notes below. Low D and C♯ (1–3, 1–2–3) are sharp too: lip them down.${FLAT}`,
  none: "Most have no slide to move as they're played. Lip the sharp notes down (low D with 1–3, C♯ with 1–2–3), or take an alternative fingering.",
  fourth: "Its 4th valve plays low D and C♯ in tune, in place of 1–3 and 1–2–3: no slide to move for them.",
  euphonium: "Its intonation is the embouchure's above all, as you play. The 4th valve stands in for 1–3, better in tune.",
};

// The groups' credits for all this.
const YAMAHA_TRUMPET = "https://ca.yamaha.com/files/download/other_assets/8/326908/trumpet_en_om_b0.pdf";
const YAMAHA_LOW_BRASS = "https://usa.yamaha.com/files/download/other_assets/3/335943/altohorn_en_om_b0.pdf";
const PALNI = "https://pressbooks.palni.org/brasstechniquesandpedagogy/?p=218";
const UTC = "https://blog.utc.edu/erika-schafer/trumpet-tuning-tendencies-relating-to-the-overtone-series-with-solutions-2/";
const PEDAGOGY = "http://trumpetpedagogyproject.com/sound/intonation/";
const BUCKNER = "http://www.hsutrumpets.com/tuning-and-valve-slides/";
const STRUCTURE = "https://www.yamaha.com/en/musical_instrument_guide/trumpet/mechanism/mechanism002.html";
const SLIDE_NOTES = `Which notes want which slide: <a href="${PALNI}">Brass Techniques and Pedagogy</a> (slides out, lower; the 3rd for low D and, further, C♯), <a href="${UTC}">UTC's trumpet studio</a> (the 3rd for low D and C♯, the 1st for low E, A and top-line F; the flat E lipped up), the <a href="${PEDAGOGY}">Trumpet Pedagogy Project</a> (the 1st for E, A in any octave, and F) and <a href="${BUCKNER}">Jim Buckner</a> (low G and F♯ often not sharp).`;
export const TUNING_SOURCES = {
  flutes: ["Tuning", `Yamaha's owner's manuals: <a href="https://www.manualslib.com/manual/825502/Yamaha-Flute.html?page=3">flute and piccolo</a> (the headjoint; warming it up) and <a href="https://manualslib.com/manual/2314111/Yamaha-400-Series.html?page=10">400 Series</a> (out lowers, in raises; the alto flute's U-joint).`] as Source,
  clarinets: ["Tuning", `<a href="https://www.manualslib.com/manual/431623/Yamaha-Ycl-250.html?page=8">Yamaha's clarinet owner's manual</a> (the barrel; the bass clarinet's neck and its screw), the International Clarinet Association's <a href="https://clarinet.org/?p=3257">Tips for Tuning</a> (the barrel first, never the mouthpiece; the middle joint's notes) and <a href="https://www.dansr.com/resources/the-complete-guide-to-clarinet-tuning">DANSR</a> (sharp, pull out; flat, push in; cold, flat).`] as Source,
  saxophones: ["Tuning", `<a href="https://www.manualslib.com/manual/431610/Yamaha-Yas-23.html?page=6">Yamaha's saxophone owner's manual</a> (the mouthpiece on the neck: off if high, on if low), <a href="https://musicmedic.com/mouthpiece-placement-how-it-works">MusicMedic</a> (tuned warm; short notes move most) and <a href="https://www.dansr.com/resources/saxophone-intonation-tendencies-voicing-embouchure-and-alternate-fingerings">DANSR</a>.`] as Source,
  trumpets: ["Tuning", `<a href="${YAMAHA_TRUMPET}">Yamaha's trumpet owner's manual</a> (the main tuning slide; the piccolo's mouthpipe, its screw; warming it up; the 1st slide's hook, the 3rd's ring), Yamaha's <a href="${STRUCTURE}">Structure of the Trumpet</a> (the left thumb and ring finger move them) and UTC's procedure. ${SLIDE_NOTES} The piccolo's 4th valve: Wikipedia's <a href="https://en.wikipedia.org/wiki/Piccolo_trumpet">Piccolo trumpet</a>.`] as Source,
  cornets: ["Tuning", `<a href="${YAMAHA_TRUMPET}">Yamaha's trumpet and cornet owner's manual</a> (the main tuning slide; the E♭ cornet's mouthpipe; the 1st slide's hook, the 3rd's ring); an E♭ soprano's 1st slide trigger and 3rd slide ring: the Besson Sovereign BE924's, as <a href="https://www.thomannmusic.com/besson_be924_2_sovereign_eb_cornet.htm">Thomann</a> lists them, and the Eclipse's, in <a href="https://4barsrest.com/reviews/products/inst065.asp">4barsrest's review</a> (its 1st slide trigger, its 3rd slide shunt). The notes are the trumpet's, on the same valves and harmonics: ${SLIDE_NOTES}`] as Source,
  flugelhorns: ["Tuning", `<a href="${YAMAHA_TRUMPET}">Yamaha's owner's manual</a> (the mouthpipe, its screw) and <a href="https://data.yamaha.com/files/download/brochure/1/1152261/W255UR5_wind_us.pdf">brochure</a> (the YFH-8310Z's 3rd valve slide trigger). The notes are the trumpet's, on the same valves and harmonics: ${SLIDE_NOTES}`] as Source,
  mellophone: ["Tuning", `The main tuning slide and the procedure: <a href="${UTC}">UTC's trumpet studio</a>; the YMP-204M's 1st valve thumb hook: <a href="https://hu.yamaha.com/en/musical-instruments/brass-woodwinds/products/marching-brass/ymp-204m">Yamaha</a>. The notes are the trumpet's, on the same valves and harmonics: ${SLIDE_NOTES}`] as Source,
  lowBrass: ["Tuning", `<a href="${YAMAHA_LOW_BRASS}">Yamaha's alto horn, baritone and euphonium owner's manual</a> (the main tuning slide; warming it up; no ring or trigger on these), UTC's <a href="${UTC}">procedure</a>; the euphonium's embouchure and 4th valve: <a href="https://pressbooks.palni.org/brasstechniquesandpedagogy/chapter/the-euphonium/">Brass Techniques and Pedagogy</a>.`] as Source,
};
