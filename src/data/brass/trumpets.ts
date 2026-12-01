// The trumpets: the B♭ trumpet (the usual one), the C trumpet (common in orchestras), and the D and E♭ trumpets
// (most of them one E♭/D trumpet), fingered alike for the same written notes and drawn as the B♭; and the
// four-valve piccolo trumpet, in B♭ or, with its other leadpipe, in A, and the rarer ones in G, F and C, drawn as
// the B♭.
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { define, type Group } from "../instrument";
import { DRAWINGS } from "../drawn";
import { HARMONICS, THREE, TIP, YAMAHA } from "./brass";
import { PICCOLO_TRUMPET } from "./piccolo-trumpet";
import { SLIDE, threeValves } from "./three-valves";

const SLIDES = "<b>Tuning slides.</b> 1–3 and 1–2–3 are sharp: push the 3rd valve slide out with the left ring finger (the 1st valve's, with the left thumb, helps too).";
const TRUMPET = threeValves(SLIDE);
const LIKE_BB = "<b>Fingered like the B♭ trumpet.</b> The same written note takes the same valves; it just sounds higher.";
const EB_D = "<b>Mostly an E♭/D trumpet:</b> one instrument with a main tuning slide and 1st and 3rd valve slides for each key, swapped to change it.";
const FOURTH = "<b>The 4th valve</b> lowers a fourth: in tune where 1–3 and 1–2–3 are sharp, and with the others down to written C♯3.";

export const TRUMPETS: Group = {
  id: "trumpets",
  name: "Trumpets",
  section: "Brass",
  sources: [
    ["Fingerings", `<a href="${YAMAHA}">Yamaha's trumpet fingering chart</a>, standard and alternatives.`],
    ["Ranges and tuning", `The tuning advice, the ranges and the piccolo trumpet's 4th valve: Wikipedia's <a href="https://en.wikipedia.org/wiki/Trumpet">Trumpet</a> and <a href="https://en.wikipedia.org/wiki/Piccolo_trumpet">Piccolo trumpet</a>.`],
    ["Keys", `The E♭/D trumpet's slides for each key: Yamaha's <a href="https://usa.yamaha.com/products/musical_instruments/winds/trumpets/eebd_trumpets/ytr-6610s/index.html">YTR-6610S</a>. The piccolo trumpet's B♭ and A leadpipes: Yamaha's <a href="https://usa.yamaha.com/products/musical_instruments/winds/trumpets/bba_piccolo_trumpets/ytr-6810/index.html">YTR-6810S</a>. Haydn's concerto: <a href="https://imslp.org/wiki/Trumpet_Concerto_in_E-flat_major,_Hob.VIIe:1_(Haydn,_Joseph)">IMSLP</a>. The piccolo trumpets in G, F and C: Wikipedia's <a href="https://en.wikipedia.org/wiki/Trumpet">Trumpet</a>.`],
    DRAWINGS(["Yamaha Corporation", "YTR-8335LA trumpet", "Yamaha Trumpet YTR-8335LA.tif"], ["Yamaha Corporation", "YTR-9835 piccolo trumpet", "Yamaha Piccolo trumpet YTR-9835.jpg"]),
  ],
  instruments: [
    define({
      id: "bb-trumpet", group: "trumpets", name: "B♭ trumpet", kind: "B♭", title: "The B♭ trumpet, the usual one, sounding a tone lower", clef: "treble", transposition: { steps: -1, semitones: -2 }, options: { ...THREE, drawing: "trumpet" },
      facts: [
        "<b>It sounds a tone lower.</b> The B♭ trumpet, the usual one, sounds B♭ for a written C. The chart names written notes, and each card says what you'll hear.",
        HARMONICS,
        SLIDES,
      ],
      tip: TIP,
    }, VALVES_NOTATION, TRUMPET),
    define({
      id: "c-trumpet", group: "trumpets", name: "C trumpet", kind: "C", title: "The C trumpet, sounding as written", clef: "treble", transposition: { steps: 0, semitones: 0 }, options: { ...THREE, drawing: "trumpet", drawnAs: "a B♭ trumpet (the C trumpet's valves and slides are in the same places, its tubing a little shorter)" },
      facts: [
        "<b>It sounds as written.</b> The C trumpet, common in orchestras (American ones especially) alongside the B♭, reads concert pitch: the note on the page is the note you hear.",
        "<b>Fingered like the B♭ trumpet.</b> The same written note takes the same valves; it just sounds a tone higher.",
        SLIDES,
      ],
      tip: TIP,
    }, VALVES_NOTATION, TRUMPET),
    define({
      id: "d-trumpet", group: "trumpets", name: "D trumpet", kind: "D", title: "The D trumpet, sounding a tone higher", clef: "treble", transposition: { steps: 1, semitones: 2 }, options: { ...THREE, drawing: "trumpet", drawnAs: "a B♭ trumpet (the D trumpet is smaller, its valves and slides laid out the same)" },
      facts: [
        "<b>It sounds a tone higher.</b> The D trumpet is in D: a written C sounds the D above. With the piccolo trumpet, it's played for baroque parts in D, as most of Bach's and Handel's are. The chart names written notes, and each card says what you'll hear.",
        LIKE_BB,
        EB_D,
        SLIDES,
      ],
      tip: TIP,
    }, VALVES_NOTATION, TRUMPET),
    define({
      id: "eb-trumpet", group: "trumpets", name: "E♭ trumpet", kind: "E♭", title: "The E♭ trumpet, sounding a minor third higher", clef: "treble", transposition: { steps: 2, semitones: 3 }, options: { ...THREE, drawing: "trumpet", drawnAs: "a B♭ trumpet (the E♭ trumpet is smaller, its valves and slides laid out the same)" },
      facts: [
        "<b>It sounds a minor third higher.</b> The E♭ trumpet is in E♭: a written C sounds the E♭ above. It's often played for Haydn's concerto, in E♭. The chart names written notes, and each card says what you'll hear.",
        LIKE_BB,
        EB_D,
        SLIDES,
      ],
      tip: TIP,
    }, VALVES_NOTATION, TRUMPET),
    define({
      id: "piccolo-trumpet", group: "trumpets", name: "piccolo trumpet", kind: "Piccolo B♭", title: "The piccolo trumpet in B♭, four valves, sounding a minor seventh higher", clef: "treble", transposition: { steps: 6, semitones: 10 }, options: { valves: [2, 1, 3, 5], openHorn: "C3", drawing: "piccolo-trumpet" },
      facts: [
        "<b>It sounds a minor seventh higher.</b> The piccolo trumpet in B♭ is an octave above the B♭ trumpet: a written C sounds the B♭ above it.",
        FOURTH,
        "<b>Fingered like the trumpet</b> everywhere else: the same written note, the same valves, up to written G5 (sounding F6).",
      ],
      tip: TIP,
    }, VALVES_NOTATION, PICCOLO_TRUMPET),
    define({
      id: "a-piccolo-trumpet", group: "trumpets", name: "piccolo trumpet in A", kind: "Piccolo A", title: "The piccolo trumpet in A, four valves, sounding a major sixth higher", clef: "treble", transposition: { steps: 5, semitones: 9 }, options: { valves: [2, 1, 3, 5], openHorn: "C3", drawing: "piccolo-trumpet", drawnAs: "a piccolo trumpet in B♭ (in A, it's the same instrument with its longer leadpipe in)" },
      facts: [
        "<b>It sounds a major sixth higher.</b> Most piccolo trumpets come with a B♭ leadpipe and a longer one for A: in A, a written C sounds the A above it. It suits music in sharp keys: the baroque's in D reads in F on it (one flat), in E on the B♭ piccolo (four sharps).",
        FOURTH,
        "<b>Fingered like the trumpet</b> everywhere else: the same written note, the same valves, up to written G5 (sounding E6).",
      ],
      tip: TIP,
    }, VALVES_NOTATION, PICCOLO_TRUMPET),
    define({
      id: "g-piccolo-trumpet", group: "trumpets", name: "piccolo trumpet in G", kind: "Piccolo G", title: "The piccolo trumpet in G, four valves, sounding a fifth higher", clef: "treble", transposition: { steps: 4, semitones: 7 }, options: { valves: [2, 1, 3, 5], openHorn: "C3", drawing: "piccolo-trumpet", drawnAs: "a piccolo trumpet in B♭ (the G piccolo is a little longer, its valves laid out the same)" },
      facts: [
        "<b>It sounds a fifth higher.</b> The piccolo trumpet in G, less common than the B♭/A one: a written C sounds the G above it. The chart names written notes, and each card says what you'll hear.",
        FOURTH,
        "<b>Fingered like the trumpet</b> everywhere else: the same written note, the same valves, up to written G5 (sounding D6).",
      ],
      tip: TIP,
    }, VALVES_NOTATION, PICCOLO_TRUMPET),
    define({
      id: "f-piccolo-trumpet", group: "trumpets", name: "piccolo trumpet in F", kind: "Piccolo F", title: "The piccolo trumpet in F, four valves, sounding a fourth higher", clef: "treble", transposition: { steps: 3, semitones: 5 }, options: { valves: [2, 1, 3, 5], openHorn: "C3", drawing: "piccolo-trumpet", drawnAs: "a piccolo trumpet in B♭ (the F piccolo is a little longer, its valves laid out the same)" },
      facts: [
        "<b>It sounds a fourth higher.</b> The piccolo trumpet in F, less common than the B♭/A one: a written C sounds the F above it. The chart names written notes, and each card says what you'll hear.",
        FOURTH,
        "<b>Fingered like the trumpet</b> everywhere else: the same written note, the same valves, up to written G5 (sounding C6).",
      ],
      tip: TIP,
    }, VALVES_NOTATION, PICCOLO_TRUMPET),
    define({
      id: "c-piccolo-trumpet", group: "trumpets", name: "piccolo trumpet in C", kind: "Piccolo C", title: "The piccolo trumpet in C, four valves, sounding an octave higher", clef: "treble", transposition: { steps: 7, semitones: 12 }, options: { valves: [2, 1, 3, 5], openHorn: "C3", drawing: "piccolo-trumpet", drawnAs: "a piccolo trumpet in B♭ (the C piccolo is a little shorter, its valves laid out the same)" },
      facts: [
        "<b>It sounds an octave higher.</b> The piccolo trumpet in C, less common than the B♭/A one: a written C sounds the C above it. The chart names written notes, and each card says what you'll hear.",
        FOURTH,
        "<b>Fingered like the trumpet</b> everywhere else: the same written note, the same valves, up to written G5 (sounding G6).",
      ],
      tip: TIP,
    }, VALVES_NOTATION, PICCOLO_TRUMPET),
  ],
};
