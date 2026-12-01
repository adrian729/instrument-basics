// The saxophones: sopranino, C soprano, soprano, mezzo-soprano, alto, C melody, tenor and baritone, by size,
// fingered alike (the alto is the usual first). The sopranino and C soprano are drawn as the soprano, the
// mezzo-soprano as the alto, the C melody as the tenor.
import { SAX_NOTATION } from "../../notations/sax/notation";
import { intervalWords } from "../../lib/notes";
import { define, type Group } from "../instrument";
import { DRAWINGS } from "../drawn";
import { SAX } from "./sax";

const WFG = "https://www.wfg.woodwind.org/sax/";
const ALIKE = "<b>Fingered alike on every size.</b> The same written note takes the same keys, sopranino to baritone: learn one, play them all.";
const OCTAVE = "<b>The octave key</b>, under the left thumb, takes the low register's fingers an octave up; the palm and side keys go on to F and F♯.";
const WRITTEN = "The chart names written notes, and each card says what you'll hear.";
const TIP = "Most alternatives are for an easier passage (the B♭s and the side C, chosen by the notes around them), or for tuning and tone. Try them with a tuner, and keep what works on yours.";
const about = (id: "sopranino-sax" | "c-soprano-sax" | "soprano-sax" | "mezzo-soprano-sax" | "alto-sax" | "c-melody-sax" | "tenor-sax" | "baritone-sax", name: string, kind: string, key: string, steps: number, semitones: number) => ({
  id, group: "saxophones" as const, name, kind, title: `The ${name}, in ${key}, sounding ${intervalWords({ steps, semitones })}`, clef: "treble" as const,
  transposition: { steps, semitones }, tip: TIP,
});

export const SAXOPHONES: Group = {
  id: "saxophones",
  name: "Saxophones",
  section: "Woodwinds",
  default: "alto-sax",
  sources: [
    ["Fingerings", `<a href="${WFG}">The Woodwind Fingering Guide</a>, its comments adapted. Basic: <a href="${WFG}sax_bas_1.html">first octave</a>, <a href="${WFG}sax_bas_2.html">second</a>; alternate: <a href="${WFG}sax_alt_1.html">first octave</a>, <a href="${WFG}sax_alt_2.html">second</a>, <a href="${WFG}sax_alt_4.html">lower altissimo</a>. Its altissimo fingerings above F♯ are left out: they differ from one saxophone to another.`],
    ["Ranges", `The sopranino's, the C soprano's, the mezzo-soprano's and the C melody's: Wikipedia's <a href="https://en.wikipedia.org/wiki/Sopranino_saxophone">Sopranino saxophone</a>, <a href="https://en.wikipedia.org/wiki/Soprano_saxophone">Soprano saxophone</a>, <a href="https://en.wikipedia.org/wiki/Mezzo-soprano_saxophone">Mezzo-soprano saxophone</a> and <a href="https://en.wikipedia.org/wiki/C_melody_saxophone">C melody saxophone</a>; a sopranino with a high F♯ key, <a href="https://www.selmer.fr/cdn/shop/files/SELMER_TF_SAX_Sopranino_SA80SII.pdf">Selmer's</a>; C melodies without a front F key, <a href="https://bassic-sax.info/blog/?p=51061">Buescher's</a> (Bassic Sax).`],
    DRAWINGS(["Yamaha Corporation", "YSS-875EX soprano", "Yamaha Saxophone YSS-875 EX.jpg"], ["Yamaha Corporation", "YAS-62 alto", "Yamaha Saxophone YAS-62.png"], ["Yamaha Corporation", "YTS-62 tenor", "Yamaha Saxophone YTS-62 (recrop).png"], ["Amati Kraslice", "Amati baritone saxophone", "Baritone Saxophone Amati.png"]),
  ],
  instruments: [
    define({
      ...about("sopranino-sax", "sopranino saxophone", "Sopranino", "E♭", 2, 3), options: { drawing: "soprano-sax", drawnAs: "a soprano saxophone (the sopranino is smaller, its keys laid out the same)" },
      facts: [
        `<b>It sounds a minor third higher.</b> The sopranino saxophone is in E♭, an octave above the alto: a written C sounds the E♭ above. ${WRITTEN}`,
        "<b>Up to high F.</b> Its written range is low B♭ to high F, where the chart stops; some, as Selmer's, have a high F♯ key too.",
        ALIKE,
      ],
    }, SAX_NOTATION, SAX),
    define({
      ...about("c-soprano-sax", "C soprano saxophone", "C soprano", "C", 0, 0), options: { drawing: "soprano-sax", drawnAs: "a B♭ soprano saxophone (the C soprano is a little smaller, its keys laid out much the same)" },
      facts: [
        "<b>It sounds as written.</b> The C soprano saxophone is in C, a tone above the B♭ soprano: the note on the page is the note you hear. Uncommon: most were made in America in the 1920s, as the C melody was. Strauss wrote for it in his <i>Sinfonia Domestica</i>.",
        "<b>Up to high F.</b> Its written range is low B♭ to high F, where the chart stops.",
        ALIKE,
      ],
    }, SAX_NOTATION, SAX),
    define({
      ...about("soprano-sax", "soprano saxophone", "Soprano", "B♭", -1, -2), options: { drawing: "soprano-sax" },
      facts: ["<b>It sounds a tone lower.</b> The soprano saxophone is in B♭: a written C sounds B♭. The chart names written notes, and each card says what you'll hear.", ALIKE, OCTAVE],
    }, SAX_NOTATION, SAX),
    define({
      ...about("mezzo-soprano-sax", "mezzo-soprano saxophone", "Mezzo-soprano", "F", -4, -7), options: { drawing: "alto-sax", drawnAs: "an alto saxophone (the mezzo-soprano is a little smaller, its keys laid out much the same)" },
      facts: [
        `<b>It sounds a fifth lower.</b> The mezzo-soprano saxophone, also called the F alto, is in F, a tone above the alto: a written C sounds the F below. Very few exist: Conn made them in 1928 and 1929 only. ${WRITTEN}`,
        "<b>Up to high F.</b> Its written range is low B♭ to high F, where the chart stops.",
        ALIKE,
      ],
    }, SAX_NOTATION, SAX),
    define({
      ...about("alto-sax", "alto saxophone", "Alto", "E♭", -5, -9), options: { drawing: "alto-sax" },
      facts: ["<b>It sounds a major sixth lower.</b> The alto saxophone is in E♭: a written C sounds the E♭ below. The chart names written notes, and each card says what you'll hear.", ALIKE, OCTAVE],
    }, SAX_NOTATION, SAX),
    define({
      ...about("c-melody-sax", "C melody saxophone", "C melody", "C", -7, -12), options: { drawing: "tenor-sax", drawnAs: "a tenor saxophone (the C melody is a little smaller, its keys laid out much the same)" },
      facts: [
        `<b>It sounds an octave lower.</b> The C melody saxophone is in C, a tone above the tenor: a written C sounds the C an octave below. So it reads piano and song music as written: a favourite at home in the 1920s, and hardly made since 1930. ${WRITTEN}`,
        "<b>Up to high F.</b> Its written range is low B♭ to high F, where the chart stops. Some have no front F key: play E and F with the palm keys there.",
        ALIKE,
      ],
    }, SAX_NOTATION, SAX),
    define({
      ...about("tenor-sax", "tenor saxophone", "Tenor", "B♭", -8, -14), options: { drawing: "tenor-sax" },
      facts: ["<b>It sounds an octave and a tone lower.</b> The tenor saxophone is in B♭, an octave below the soprano: a written C sounds the B♭ an octave and a tone below. The chart names written notes, and each card says what you'll hear.", ALIKE, OCTAVE],
    }, SAX_NOTATION, SAX),
    define({
      ...about("baritone-sax", "baritone saxophone", "Baritone", "E♭", -12, -21), options: { lowA: true, drawing: "baritone-sax" },
      facts: ["<b>It sounds an octave and a major sixth lower.</b> The baritone saxophone is in E♭, an octave below the alto: a written C sounds the E♭ an octave and a major sixth below. The chart names written notes, and each card says what you'll hear.", "<b>Low A.</b> Most baritones have a low A key, under the left thumb, for the A a semitone below low B♭, the other saxophones' lowest note: the chart starts there.", ALIKE],
    }, SAX_NOTATION, SAX),
  ],
};
