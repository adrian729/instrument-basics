// Every note of the Boehm piccolo, from its lowest D to the D three octaves up, at written pitch (it sounds an
// octave higher). Each note's first fingering is the standard one; the rest are alternatives, for tuning,
// soft or loud playing, or response. From The Woodwind Fingering Guide's piccolo pages
// (wfg.woodwind.org/flute/picc_alt_1.html, _2, _3), its comments adapted: a choice of its alternatives, one
// or a few for each purpose. A piccolo has no foot joint, so
// nothing here uses the flute's low C♯, C or B keys. (The notation: notations/flute/notation.ts.)
import { parseFlute, type FluteFingering } from "../../notations/flute/notation";
import { rows, type Register } from "../types";

export const PICCOLO: Register<FluteFingering>[] = [
  {
    id: "low", name: "First octave", nav: "1st octave",
    about: "The low register, with a slow, relaxed air stream. All six fingers down is the lowest note: there's no foot joint below it.",
    notes: rows(parseFlute, [
      ["D4", ["B 123 | 123", "The lowest note. Right pinky off the E♭ key."]],
      ["D#4", "B 123 | 123 Eb"],
      ["E4", "B 123 | 12- Eb"],
      ["F4", "B 123 | 1-- Eb"],
      ["F#4", "B 123 | --3 Eb", ["B 123 | -2- Eb", "Flatter. Good for fast slurs with E."]],
      ["G4", "B 123 | --- Eb"],
      ["G#4", "B 123 G# | --- Eb"],
      ["A4", "B 12- | --- Eb", ["B 12- G# | 1-- Eb", "Good for ff."]],
      ["A#4", ["Bb 1-- | --- Eb", "The B♭ thumb lever. Not in passages that also have B."], ["B 1-- | 1-- Eb", "One-and-one: right 1 down. Good for ff, and fine next to B."], ["B 1-- | --- Eb side", "The side B♭ lever, with the side of right 1. Good in fast passages."]],
      ["B4", "B 1-- | --- Eb"],
      ["C5", "- 1-- | --- Eb"],
      ["C#5", ["- --- | --- Eb", "Can be unstable and sharp."], ["- --- | 123 Eb", "Better in tune."]],
    ]),
  },
  {
    id: "middle", name: "Second octave", nav: "2nd",
    about: "From E up, the first octave's fingers again, with faster, more focused air. D and D♯ lift the left index finger.",
    notes: rows(parseFlute, [
      ["D5", ["B -23 | 123", "Left 1 up, right pinky off E♭. Tends to be sharp."]],
      ["D#5", ["B -23 | 123 Eb", "Left 1 up."]],
      ["E5", "B 123 | 12- Eb", ["B 123 | 12- Eb trD", "The D trill key added keeps it from cracking."]],
      ["F5", "B 123 | 1-- Eb", ["B 123 | 1-- Eb trD", "Sharper. Keeps it from cracking."]],
      ["F#5", "B 123 | --3 Eb", ["B 123 | -2- Eb", "Flatter. Good for fast slurs with E."]],
      ["G5", "B 123 | --- Eb"],
      ["G#5", "B 123 G# | --- Eb"],
      ["A5", "B 12- | --- Eb", ["B 12- G# | 1-- Eb", "Good for ff."]],
      ["A#5", ["Bb 1-- | --- Eb", "The B♭ thumb lever."], ["B 1-- | 1-- Eb", "One-and-one. Good for ff."], ["B 1-- | --- Eb side", "The side B♭ lever. Good in fast passages."]],
      ["B5", "B 1-- | --- Eb", ["B 1-- | --3 Eb", "Brighter. Good for ff."]],
      ["C6", "- 1-- | --- Eb", ["- 1-- | --3 Eb", "Brighter. Good for ff."], ["- 123 | 1-3", "Sharp, but good for pp, with an excellent response."]],
      ["C#6", ["- --- | --- Eb", "Can be sharp."], ["- --- | 123 Eb", "Better in tune."]],
    ]),
  },
  {
    id: "high", name: "Third octave", nav: "3rd",
    about: "Where piccolo and flute charts differ: F♯ and G♯ have piccolo fingerings of their own, and the flute's are kept as alternatives. Fast, narrow air, the throat open.",
    notes: rows(parseFlute, [
      ["D6", "B -23 | --- Eb", ["B -23 G# | 1-- Eb", "Sharp."], ["B -23 G# | -2- Eb", "Sharper. Good for pp."]],
      ["D#6", "B 123 G# | 123 Eb"],
      ["E6", "B 12- | 12- Eb", ["B 12- | 12- Eb trD", "The D trill key added keeps it from cracking."], ["B 12- | 12-", "Right pinky off. Hard to crack, a little flatter."]],
      ["F6", "B 1-3 | 1-- Eb", ["B 1-3 | 1-3 Eb", "Flatter. Good for ff."]],
      ["F#6", ["B 1-3 | -23", "The piccolo's fingering. Good for hard attacks."], ["B 1-3 | --3 Eb", "The flute's fingering. Slower to speak: avoid hard attacks."]],
      ["G6", "- 123 | --- Eb"],
      ["G#6", ["- -23 G# | -23 Eb", "The piccolo's fingering."], ["- -23 G# | --- Eb", "The flute's fingering. Sharper."]],
      ["A6", "B -2- | 1-- Eb", ["B -2- | 1-3", "Brighter. Good for ff."], ["B -2- | 1--", "Speaks more easily, but sharp."]],
      ["A#6", ["B --- | 1-- trD", "Left hand off but the thumb; right 1 and the D trill key."], ["Bb 1-3 | --- trD#", "The B♭ thumb lever and the D♯ trill key. In tune."]],
      ["B6", ["B 1-3 | --- trD#", "The D♯ trill key, right pinky off."], ["B 1-3 | --- trD", "The D trill key instead. In tune."], ["B 1-3 | -23 Eb trD#", "In tune, and speaks easily."]],
      ["C7", ["- 123 G# | 1--", "The top of the usual range."], ["- 123 G# | 1-- trD", "Speaks better."], ["B 123 G# | 1-- trD#", "Quick to speak and more in tune. Good for staccato."], ["- 1-3 | --- trD#", "Good for long ff notes. Trills easily with B."]],
    ]),
  },
  {
    id: "extreme", name: "Fourth octave", nav: "4th",
    technique: "Narrow the air jet and direct it higher across the embouchure hole. Use the cross-fingering shown to stabilize the upper partial and check its pitch against a reference.",
    reference: {title: "The Woodwind Fingering Guide · fourth octave", url: "https://www.wfg.woodwind.org/flute/picc_alt_3.html"},
    about: "Beyond the usual written range: rarely asked for, and needing strong, very fast air. Loud, and hard to tune.",
    notes: rows(parseFlute, [
      ["C#7", "- -23 G# | 1--", ["- -2- G# | 1--", "Sharper."], ["- -23 G# | 1-3 Eb trD#", "Flat, and speaks easily."]],
      ["D7", "B --3 | 12-", ["B --3 | 12- Eb", "With the E♭ key: the top notes differ from piccolo to piccolo, so try each."], ["Bb --- | --3 Eb", "The B♭ thumb lever, right 3 and the E♭ key: if the others are hard to make speak on yours."]],
    ]),
  },
];
