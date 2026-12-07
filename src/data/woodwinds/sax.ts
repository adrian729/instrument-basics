// The keyed range follows the instrument’s fittings. Altissimo rows name the instruments for which the source lists the fingering.
import { parseSax, type SaxFingering } from "../../notations/sax/notation";
import { rows, type Row, type Register } from "../types";
import type { InstrumentId } from "../instrument";

const modern: InstrumentId[] = ["soprano-sax", "alto-sax", "tenor-sax", "baritone-sax"];
const keyedFSharp: InstrumentId[] = [...modern, "c-soprano-sax"];

const sopranoBaritone: InstrumentId[] = ["soprano-sax", "baritone-sax"];
const altoTenor: InstrumentId[] = ["alto-sax", "tenor-sax"];
const altissimo = "Practice matching the overtone on a lower fingering, then keep that tongue position and air speed while changing to the indicated fingering. The octave key and fingers alone do not select this resonance.";
const restricted = (id: string, keys: string, sizes: InstrumentId[]): Row => [id, [keys, "", sizes]];

export const SAX: Register<SaxFingering>[] = [
  {
    id: "low", name: "Low register", nav: "Low",
    about: "No octave key: relaxed air and a loose embouchure. The pinkies' keys give the lowest notes, which are the hardest to play softly.",
    notes: rows(parseSax, [
      ["A3", ["lowA 123 lowBb | 123 lowC", "The lowest note, on the baritone only: low B♭'s fingering and the low A key, with the left thumb (Yamaha's chart; on some, the low A key closes B♭ itself).", ["baritone-sax"]]],
      ["A#3", "123 lowBb | 123 lowC"],
      ["B3", "123 lowB | 123 lowC"],
      ["C4", "123 | 123 lowC"],
      ["C#4", "123 lowC# | 123 lowC"],
      ["D4", "123 | 123"],
      ["D#4", "123 | 123 Eb"],
      ["E4", "123 | 12-"],
      ["F4", "123 | 1--"],
      ["F#4", "123 | -2-", ["123 | 1-- altF#", "The alternate F♯ key, between right 2 and 3: next to F."]],
      ["G4", "123 | ---"],
      ["G#4", "123 G# | ---", ["123 lowC# | ---", "The low C♯ key opens G♯ too: next to low C♯."], ["123 lowB | ---", "The same, next to low B."], ["123 lowBb | ---", "The same, next to low B♭."]],
      ["A4", "12- | ---"],
      ["A#4", ["12- | sBb ---", "The side B♭ key, with the side of right 1: good anywhere, especially in chromatic passages."], ["1-- bis | ---", "The bis key, pressed by left 1 together with the B key: in flat keys, where there's no B."], ["1-- | 1--", "One-and-one: next to F."], ["1-- | -2-", "Next to F♯."]],
      ["B4", "1-- | ---"],
      ["C5", "-2- | ---", ["1-- | sC ---", "The side C key: next to B."], ["-23 G# | ---", "In fast passages with A♭."]],
      ["C#5", "--- | ---", ["T --3 | 123", "In tune as the leading note to D."], ["--- | 123 Eb", "Next to E♭. Flat when loud on a soprano."]],
    ]),
  },
  {
    id: "middle", name: "Middle register", nav: "Middle",
    about: "The low register's fingers again from D, with the left thumb on the octave key, and faster air.",
    notes: rows(parseSax, [
      ["D5", "T 123 | 123", ["pD 123 | 123", "The palm D key instead of the octave key: a better tone."], ["T 123 lowB | 123", "Better in tune."]],
      ["D#5", "T 123 | 123 Eb", ["T pD pEb 123 | 123 Eb", "With the palm D and E♭ keys: a bigger, richer tone, a little awkward when fast."]],
      ["E5", "T 123 | 12-"],
      ["F5", "T 123 | 1--"],
      ["F#5", "T 123 | -2-", ["T 123 | 1-- altF#", "The alternate F♯ key: next to F."]],
      ["G5", "T 123 | ---"],
      ["G#5", "T 123 G# | ---", ["T 123 lowC# | ---", "The low C♯ key opens G♯ too: next to fingerings with it."]],
      ["A5", "T 12- | ---"],
      ["A#5", ["T 12- | sBb ---", "The side B♭ key: good anywhere."], ["T 1-- bis | ---", "The bis key: in flat keys, where there's no B."], ["T 1-- | 1--", "One-and-one: next to F."], ["T 1-- | -2-", "Next to F♯."]],
      ["B5", "T 1-- | ---"],
      ["C6", "T -2- | ---", ["T 1-- | sC ---", "The side C key: next to B."]],
      ["C#6", ["T --- | ---", "The octave key alone."], ["T --- | 123", "A better tone, and steadier."]],
    ]),
  },
  {
    id: "high", name: "High register", nav: "High",
    about: "Use the left palm and right side keys for the upper keyed notes. Instruments fitted with a dedicated high F♯ key extend the keyed register by one semitone.",
    notes: rows(parseSax, [
      ["D6", ["T pD --- | ---", "The palm D key, with the side of left 1."], ["T pEb -2- | ---", "Next to C."]],
      ["D#6", "T pD pEb --- | ---", ["T pEb --- | ---", "Lower in pitch."]],
      ["E6", ["T pD pEb --- | sE ---", "Two palm keys, and the side E key with the side of right 1."], ["T pEb --- | sE ---", "Lower in pitch."], ["T fF -23 | ---", "The front F key: in fast passages with C and C♯."]],
      ["F6", "T pD pEb pF --- | sE ---", ["T fF -2- | ---", "The front F key: next to C."]],
      ["F#6", ["T pD pEb pF --- | sE hiF# ---", "The high F♯ key, on most saxophones made today.", keyedFSharp], ["T 12- | hiF# ---", "In tune, easy to start, good in fast passages.", keyedFSharp], ["T fF -2- G# | sBb ---", "For a saxophone without a high F♯ key. Steady from mp up on tenor and baritone, from mf on alto.", ["alto-sax", "tenor-sax", "baritone-sax"]]],
    ]),
  },
  {
    id: "altissimo", name: "Altissimo", nav: "Altissimo",
    about: "These cross-fingerings select higher overtones. Response and intonation depend on the instrument.",
    technique: altissimo,
    reference: {title: "The Woodwind Fingering Guide · saxophone altissimo", url:"https://www.wfg.woodwind.org/sax/"},
    notes: rows(parseSax, [
      restricted("G6", "T 1-3 | --3", modern), restricted("G#6", "T 1-3 | ---", modern),
      restricted("A6", "T -23 | ---", modern), restricted("A#6", "T --3 | sC ---", modern),
      restricted("B6", "T pD --- | ---", modern), restricted("C7", "T pD pEb --- | ---", modern),
      restricted("C#7", "T pD pEb --- | sE ---", modern),
      restricted("D7", "T pEb 1-- | ---", modern), restricted("D#7", "T fF -2- | 1--", modern),
      restricted("E7", "T -2- | 12-", modern), ["F7", ["T pD pEb -2- | -2-", "", altoTenor], ["T 1-3 | 1-3 Eb", "", sopranoBaritone]],
      restricted("F#7", "T pD pEb -2- | sE sC 12-", modern),
      restricted("G7", "T -2- | 1--", altoTenor), restricted("G#7", "T --- | ---", altoTenor),
      restricted("A7", "T 123 | 123", altoTenor), restricted("A#7", "T --- | sBb ---", altoTenor),
      restricted("B7", "T pD pEb pF -23 | sE sC -23", altoTenor), restricted("C8", "T pD pEb -23 | -23", altoTenor),
      ["C#8", ["T pD pEb -23 | -23", "Raise the pitch a semitone from written C8 with the same keys.", altoTenor]],
      ["D8", ["T pD pEb -23 | -23", "Raise the pitch a whole tone from written C8 with the same keys.", altoTenor]],
    ]),
  },
  {
    id: "baritone-upper", name: "Upper baritone altissimo", nav: "Upper altissimo",
    about: "For low-A baritone. Perkoff uses the octave key on these fingerings.",
    technique: altissimo,
    reference: {title: "Ben Perkoff’s low-A baritone chart", url: "https://www.kingperkoff.com/Bari%20Sax%20Altissimo%20chart2.pdf"},
    fingeringReference: {title: "The Woodwind Fingering Guide · upper altissimo", url: "https://www.wfg.woodwind.org/sax/sax_alt_6.html"},
    notes: rows(parseSax, [
      restricted("G7", "T 1-- | 12-", ["baritone-sax"]), restricted("G#7", "T -2- | -2-", ["baritone-sax"]),
      restricted("A7", "T pD -23 | --3", ["baritone-sax"]), restricted("A#7", "T pD pEb -23 | -23", ["baritone-sax"]),
      restricted("B7", "T pD pEb pF -23 | sE sC -23", ["baritone-sax"]), restricted("C8", "T pD pEb -23 | -23", ["baritone-sax"]),
      restricted("C#8", "T fF 1-- bis | ---", ["baritone-sax"]), restricted("D8", "T fF 1-- bis | sE sC sBb ---", ["baritone-sax"]),
    ]),
  },
  {
    id: "sopranino-altissimo", name: "Sopranino altissimo", nav: "Altissimo",
    about: "Ben Perkoff uses the octave key and usually the low E♭ key to stabilize these pitches on his Selmer Mark VI.",
    technique: altissimo,
    reference: {title: "Ben Perkoff’s sopranino fingerings", url: "https://www.kingperkoff.com/Sopranino%20Sax%20Altissimo%20chart.pdf"},
    notes: rows(parseSax, [
      restricted("F#6", "T pD pEb 12- bis G# | --- altF# Eb", ["sopranino-sax"]),
      restricted("G6", "T pD pEb 1-- bis G# | --- altF# Eb", ["sopranino-sax"]),
      restricted("G#6", "T pD pEb 1-- bis lowBb | sBb 1--", ["sopranino-sax"]),
      restricted("A6", "T -23 | sBb --- Eb", ["sopranino-sax"]),
      restricted("A#6", "T 123 bis | sC --- Eb", ["sopranino-sax"]),
      restricted("B6", "T pD pEb -23 G# | --- Eb", ["sopranino-sax"]),
      restricted("C7", "T pD pEb -23 G# | sC --- Eb", ["sopranino-sax"]),
      restricted("C#7", "T 1-- bis | --- Eb", ["sopranino-sax"]),
      restricted("D7", "T 1-- G# | --- Eb", ["sopranino-sax"]),
    ]),
  },
];
