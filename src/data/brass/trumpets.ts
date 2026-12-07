// The trumpets: the B♭ trumpet (the usual one), the C trumpet (common in orchestras), and the D and E♭ trumpets
// (most of them one E♭/D trumpet), fingered alike for the same written notes and drawn as the B♭; and the
// four-valve piccolo trumpet, in B♭ or, with its other leadpipe, in A, and the rarer ones in G, F and C, drawn as
// the B♭.
import { VALVES_NOTATION } from "../../notations/valves/notation";
import { AT_WRITTEN_PITCH, define, type Group } from "../instrument";
import { DRAWINGS } from "../drawn";
import { HARMONICS, THREE, TIP, YAMAHA } from "./brass";
import { piccoloTrumpetChart } from "./piccolo-trumpet";
import { threeValves } from "./three-valves";
import { MOUTHPIPE_TUNING, PLAYING, RING, SLIDE_TUNING, THUMB, TUNING_SOURCES } from "../tuning";

// The 1st valve slide's hook and the 3rd's ring, moved as it's played; the piccolo's, its mouthpipe tuned.
const SLIDES = [THUMB, RING];
const RARER = "<b>Less common than the B♭/A piccolo.</b> The chart names the notes as written, and each card says what you'll hear.";
const TRUMPET = threeValves(SLIDES), TUNED = SLIDE_TUNING(PLAYING.both), PICCOLO = MOUTHPIPE_TUNING(PLAYING.fourth);
const LIKE_BB = "<b>Fingered like the B♭ trumpet.</b> The same written note takes the same valves; it just sounds higher.";
const EB_D = "<b>Mostly an E♭/D trumpet:</b> one instrument with a main tuning slide and 1st and 3rd valve slides for each key, swapped to change it.";
const FOURTH = "<b>The 4th valve</b> lowers a fourth: in tune where 1–3 and 1–2–3 are sharp, and with the others down to written C♯3.";

export const TRUMPETS: Group = {
  id: "trumpets",
  name: "Trumpets",
  section: "Brass",
  sources: [
    ["Fingerings", `<a href="${YAMAHA}">Yamaha’s trumpet chart</a> gives standard and alternate positions. <a href="https://www.trumpetguild.org/files/TextSupplements/charlier36studies.pdf#page=4">Charlier’s method</a> identifies the three-valve instruments that share his chart. The <a href="https://courses.physics.illinois.edu/phys406/sp2017/NSF_REU_Reports/2007_reu/David_Pignotti_Senior_Thesis/Notes_of_The_Trumpet.pdf#page=2">B♭ trumpet alternate chart, p. 2</a>, includes open high B♭. Yamaha’s <a href="https://www.yamaha.com/en/musical_instrument_guide/common/images/trumpet/play_p02_01.jpg">piccolo trumpet scale</a> gives the low four-valve positions. Gerald Webster’s <a href="https://files.reift.ch/files/scores/BrPTP184.pdf#page=4">Method for Piccolo Trumpet, p. 15</a> specifies the low C♯ extension and alternate valve combinations.`],
    ["Ranges and tuning", `The <a href="https://www.orchestralibrary.com/reftables/rang.html#brass">orchestral range table</a> lists written D6 for D and E♭ trumpets. <a href="https://www.paulmorellimusic.com/writing-for-the-trumpet.html">Paul Morelli</a> explains shared written fingerings across trumpet keys. The tuning advice and the piccolo trumpet's 4th valve: Wikipedia's <a href="https://en.wikipedia.org/wiki/Trumpet">Trumpet</a> and <a href="https://en.wikipedia.org/wiki/Piccolo_trumpet">Piccolo trumpet</a>.`],
    ["Keys", `The E♭/D trumpet's slides for each key: Yamaha's <a href="https://usa.yamaha.com/products/musical_instruments/winds/trumpets/eebd_trumpets/ytr-6610s/index.html">YTR-6610S</a>. The piccolo trumpet's B♭ and A leadpipes: Yamaha's <a href="https://usa.yamaha.com/products/musical_instruments/winds/trumpets/bba_piccolo_trumpets/ytr-6810/index.html">YTR-6810S</a>. Haydn's concerto: <a href="https://imslp.org/wiki/Trumpet_Concerto_in_E-flat_major,_Hob.VIIe:1_(Haydn,_Joseph)">IMSLP</a>. Scherzer documents four-valve piccolos in <a href="https://www.scherzer-trumpets.com/en/instruments/high-trumpets/8113l/">high G</a> and <a href="https://www.scherzer-trumpets.com/en/instruments/high-trumpets/8110-2/">high C</a>. <a href="https://www.schilkemusic.com/products/trumpets/g-g-f-trumpets/">Schilke’s G1L-4</a> has a fourth valve that lowers a perfect fourth and an optional F bell and slides.`],
    TUNING_SOURCES.trumpets,
    DRAWINGS(["Yamaha Corporation", "YTR-8335LA trumpet", "Yamaha Trumpet YTR-8335LA.tif"], ["Yamaha Corporation", "YTR-9835 piccolo trumpet", "Yamaha Piccolo trumpet YTR-9835.jpg"]),
  ],
  instruments: [
    define({
      id: "bb-trumpet", group: "trumpets", name: "B♭ trumpet", kind: "B♭", title: "The usual one", clef: "treble", transposition: { steps: -1, semitones: -2 }, options: { ...THREE, slides: SLIDES, drawing: "trumpet" },
      facts: [
        AT_WRITTEN_PITCH,
        HARMONICS,
      ],
      tip: TIP, tuning: TUNED,
    }, VALVES_NOTATION, TRUMPET),
    define({
      id: "c-trumpet", group: "trumpets", name: "C trumpet", kind: "C", clef: "treble", transposition: { steps: 0, semitones: 0 }, options: { ...THREE, slides: SLIDES, drawing: "trumpet", drawnAs: "a B♭ trumpet (the C trumpet's valves and slides are in the same places, its tubing a little shorter)" },
      facts: [
        "<b>Common in orchestras</b>, American ones especially, alongside the B♭. It reads concert pitch: the note on the page is the note you hear.",
        "<b>Fingered like the B♭ trumpet.</b> The same written note takes the same valves; it just sounds a tone higher.",
      ],
      tip: TIP, tuning: TUNED,
    }, VALVES_NOTATION, threeValves(SLIDES, "trumpet", 0)),
    define({
      id: "d-trumpet", group: "trumpets", name: "D trumpet", kind: "D", clef: "treble", transposition: { steps: 1, semitones: 2 }, options: { ...THREE, slides: SLIDES, drawing: "trumpet", drawnAs: "a B♭ trumpet (the D trumpet is smaller, its valves and slides laid out the same)" },
      facts: [
        "<b>For baroque parts in D</b>, as most of Bach's and Handel's are, with the piccolo trumpet. The chart names the notes as written, and each card says what you'll hear.",
        LIKE_BB,
        EB_D,
      ],
      tip: TIP, tuning: TUNED,
    }, VALVES_NOTATION, threeValves(SLIDES, "trumpet", 2)),
    define({
      id: "eb-trumpet", group: "trumpets", name: "E♭ trumpet", kind: "E♭", clef: "treble", transposition: { steps: 2, semitones: 3 }, options: { ...THREE, slides: SLIDES, drawing: "trumpet", drawnAs: "a B♭ trumpet (the E♭ trumpet is smaller, its valves and slides laid out the same)" },
      facts: [
        "<b>Haydn's concerto</b>, in E♭, is often played on it. The chart names the notes as written, and each card says what you'll hear.",
        LIKE_BB,
        EB_D,
      ],
      tip: TIP, tuning: TUNED,
    }, VALVES_NOTATION, threeValves(SLIDES, "trumpet", 3)),
    define({
      id: "piccolo-trumpet", group: "trumpets", name: "piccolo trumpet", kind: "Piccolo B♭", title: "Four valves", clef: "treble", transposition: { steps: 6, semitones: 10 }, options: { valves: [2, 1, 3, 5], openHorn: "C3", drawing: "piccolo-trumpet" },
      facts: [
        "<b>An octave above the B♭ trumpet</b>: the same written note sounds an octave higher on it. The chart names the notes as written, and each card says what you'll hear.",
        FOURTH,
        "<b>Fingered like the trumpet</b> everywhere else: the same written note, the same valves.",
      ],
      tip: TIP, tuning: PICCOLO,
    }, VALVES_NOTATION, piccoloTrumpetChart(10)),
    define({
      id: "a-piccolo-trumpet", group: "trumpets", name: "piccolo trumpet in A", kind: "Piccolo A", title: "Four valves", clef: "treble", transposition: { steps: 5, semitones: 9 }, options: { valves: [2, 1, 3, 5], openHorn: "C3", drawing: "piccolo-trumpet", drawnAs: "a piccolo trumpet in B♭ (in A, it's the same instrument with its longer leadpipe in)" },
      facts: [
        "<b>A longer leadpipe</b>: most piccolo trumpets come with a B♭ one and a longer one for A. It suits music in sharp keys: the baroque's in D reads in F on it (one flat), in E on the B♭ piccolo (four sharps).",
        FOURTH,
        "<b>Fingered like the trumpet</b> everywhere else: the same written note, the same valves.",
      ],
      tip: TIP, tuning: PICCOLO,
    }, VALVES_NOTATION, piccoloTrumpetChart(9)),
    define({
      id: "g-piccolo-trumpet", group: "trumpets", name: "piccolo trumpet in G", kind: "Piccolo G", title: "Four valves", clef: "treble", transposition: { steps: 4, semitones: 7 }, options: { valves: [2, 1, 3, 5], openHorn: "C3", drawing: "piccolo-trumpet", drawnAs: "a piccolo trumpet in B♭ (the G piccolo is a little longer, its valves laid out the same)" },
      facts: [
        RARER,
        FOURTH,
        "<b>Fingered like the trumpet</b> everywhere else: the same written note, the same valves.",
      ],
      tip: TIP, tuning: PICCOLO,
    }, VALVES_NOTATION, piccoloTrumpetChart(7)),
    define({
      id: "f-piccolo-trumpet", group: "trumpets", name: "piccolo trumpet in F", kind: "Piccolo F", title: "Four valves", clef: "treble", transposition: { steps: 3, semitones: 5 }, options: { valves: [2, 1, 3, 5], openHorn: "C3", drawing: "piccolo-trumpet", drawnAs: "a four-valve B♭ piccolo trumpet (the chart uses the Schilke G1L-4 with its F bell and slides)" },
      facts: [
        RARER,
        FOURTH,
        "<b>Fingered like the trumpet</b> everywhere else: the same written note, the same valves.",
      ],
      tip: TIP, tuning: PICCOLO,
    }, VALVES_NOTATION, piccoloTrumpetChart(5)),
    define({
      id: "c-piccolo-trumpet", group: "trumpets", name: "piccolo trumpet in C", kind: "Piccolo C", title: "Four valves", clef: "treble", transposition: { steps: 7, semitones: 12 }, options: { valves: [2, 1, 3, 5], openHorn: "C3", drawing: "piccolo-trumpet", drawnAs: "a piccolo trumpet in B♭ (the C piccolo is a little shorter, its valves laid out the same)" },
      facts: [
        RARER,
        FOURTH,
        "<b>Fingered like the trumpet</b> everywhere else: the same written note, the same valves.",
      ],
      tip: TIP, tuning: PICCOLO,
    }, VALVES_NOTATION, piccoloTrumpetChart(12)),
  ],
};
