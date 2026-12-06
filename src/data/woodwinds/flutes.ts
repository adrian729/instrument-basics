// The flutes: the concert flute and the alto flute in G, fingered alike, and the piccolo and the D♭ piccolo, all
// Boehm-system and fingered alike for the first two octaves. The alto flute is drawn as the flute, the D♭ piccolo
// as the piccolo.
import { FLUTE_NOTATION } from "../../notations/flute/notation";
import { FLUTE } from "./flute";
import { define, type Group } from "../instrument";
import { DRAWINGS } from "../drawn";
import { PICCOLO } from "./piccolo";

const WFG = "https://www.wfg.woodwind.org/flute/";
const pages = (prefix: string, names: string[]) => names.map((n, i) => `<a href="${WFG}${prefix}_${i + 1}.html">${n}</a>`).join(", ");
const PINKY = (lifted: string) => `<b>The right pinky stays down</b> on the E♭ key for most notes. The diagrams show the few where it's ${lifted}.`;

export const concertFluteModel = {
  name: "concert flute", make: "Yamaha YFL-482H", url: "./reviews/flute-model.html",
  description: "Press the finger touches or choose a fingering from the chart. Rotate the flute to follow its hinges, contacts and pads.",
};

export const piccoloModel = {
  name: "piccolo", make: "Yamaha YPC-82", url: "./reviews/piccolo-model.html",
  description: "Press the covered keys or choose a piccolo fingering. Rotate the model to see the split-E linkage and the two thumb levers.",
};

export const FLUTES: Group = {
  id: "flutes",
  name: "Flutes",
  section: "Woodwinds",
  sources: [
    ["Fingerings", `<a href="${WFG}">The Woodwind Fingering Guide</a>, its comments adapted. Flute pages: ${pages("fl_alt", ["first octave", "second", "third", "fourth"])}. Piccolo pages: ${pages("picc_alt", ["first octave", "second", "third"])}.`],
    ["Ranges", `The alto flute's range, its foot and that it's fingered like the flute: Wikipedia's <a href="https://en.wikipedia.org/wiki/Alto_flute">Alto flute</a>. The D♭ piccolo in band music: <a href="https://bandmusicpdf.org/using/playing/">Band Music PDF Library</a> and <a href="https://theinstrumentalist.com/march-2020-flute-talk/stress-and-strain-forever-but-not-with-a-db-piccolo/">The Instrumentalist</a>.`],
    DRAWINGS(["Yamaha Corporation", "YFL-482H flute", "Yamaha Flute YFL-482H.tif"], ["Yamaha Corporation", "YPC-82 piccolo", "Yamaha Piccolo YPC-82.png"]),
  ],
  instruments: [
    define({
      id: "flute", group: "flutes", name: "flute", kind: "Flute", title: "The concert flute, in C", clef: "treble", transposition: { steps: 0, semitones: 0 }, options: { foot: true, drawing: "flute" },
      facts: [
        "<b>The foot joint</b> gives the lowest notes. Press the plate for low C♯ or the adjacent roller for low C. On this B foot, lay the right pinky across both rollers for low B. The small gizmo closes the B pad alone for high C.",
        "<b>It sounds as written.</b> The concert flute is in C: the note on the page is the note you hear.",
        PINKY("lifted or moved, as for low D, middle D, the foot joint's notes and the top notes from high B♭ up"),
      ],
      tip: "Most alternatives are for tuning, or for soft and loud playing, or to make a note speak, or for a fast slur. Try them with a tuner, and keep what works on yours.",
    }, FLUTE_NOTATION, FLUTE),
    define({
      id: "alto-flute", group: "flutes", name: "alto flute", kind: "Alto flute", title: "The alto flute, in G, sounding a fourth lower", clef: "treble", transposition: { steps: -3, semitones: -5 }, options: { foot: true, drawing: "flute", drawnAs: "a flute (the alto flute is longer and wider, its keys laid out the same; some have a curved head joint)" },
      facts: [
        "<b>It sounds a fourth lower.</b> The alto flute is in G: a written C sounds the G below. The chart names written notes, and each card says what you'll hear.",
        "<b>Fingered like the flute</b>, from low C, on its C foot, to top C, the top of its usual range (an altissimo goes on above). Its wider tube takes more air, but slower.",
        PINKY("lifted or moved, as for low D, middle D, the foot joint's notes and the top notes from high B♭ up"),
      ],
      tip: "Most alternatives are for tuning, or for soft and loud playing, or to make a note speak, or for a fast slur. Try them with a tuner, and keep what works on yours.",
    }, FLUTE_NOTATION, FLUTE),
    define({
      id: "piccolo", group: "flutes", name: "piccolo", kind: "Piccolo", title: "The piccolo, sounding an octave higher", clef: "treble", transposition: { steps: 7, semitones: 12 }, options: { drawing: "piccolo" },
      facts: [
        "<b>There's no foot joint.</b> The usual piccolo has none (a few rare ones reach down to low C), so it lacks the flute's low C♯, C and B keys: its lowest note is D, all six fingers down.",
        "<b>It sounds an octave higher.</b> Piccolo music is written an octave below what's heard. The chart names written notes, and each card says what you'll hear.",
        PINKY("lifted, as for low D, middle D, high F♯ and the top notes from high B♭ up"),
      ],
      tip: "Most alternatives are for tuning, or for soft and loud playing, or to make a note speak. Try them with a tuner, and keep what works on yours.",
    }, FLUTE_NOTATION, PICCOLO),
    define({
      id: "db-piccolo", group: "flutes", name: "D♭ piccolo", kind: "D♭ piccolo", title: "The D♭ piccolo, sounding an octave and a semitone higher", clef: "treble", transposition: { steps: 8, semitones: 13 }, options: { drawing: "piccolo", drawnAs: "a C piccolo (the D♭ piccolo is a little shorter, its keys laid out the same)" },
      facts: [
        "<b>It sounds a minor ninth higher</b> (an octave and a semitone). The D♭ piccolo is in D♭: a written C sounds the D♭ an octave and a semitone above. The chart names written notes, and each card says what you'll hear.",
        "<b>For old band music.</b> Band parts from about 1880 to the 1920s, Sousa's <i>The Stars and Stripes Forever</i> among them, were often for D♭ piccolo: in the band's flat keys, it reads in easier ones (concert E♭ in D, A♭ in G). Most of them are played on the C piccolo today, transposed.",
        "<b>Fingered like the C piccolo</b>, as a Boehm-system one is: no foot joint, D the lowest note. Some old ones have an older key system, fingered otherwise.",
      ],
      tip: "Most alternatives are for tuning, or for soft and loud playing, or to make a note speak. Try them with a tuner, and keep what works on yours.",
    }, FLUTE_NOTATION, PICCOLO),
  ],
};
