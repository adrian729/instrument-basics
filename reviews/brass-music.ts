import { euphoniumChart } from "../src/data/brass/euphonium-chart";
import type { BrassModelId } from "../src/data/brass/models";
import { piccoloTrumpetChart } from "../src/data/brass/piccolo-trumpet";
import { threeValves } from "../src/data/brass/three-valves";
import type { Slide } from "../src/data/instrument";
import { brassTransposition } from "../src/data/brass/models";

export function playingChart(model: BrassModelId, slides: Slide[], shift = brassTransposition[model], compensating = false) {
  if (model === "piccolo-trumpet") return piccoloTrumpetChart(shift);
  if (model === "euphonium") return euphoniumChart(compensating);
  return threeValves(slides, model, shift);
}

// Representative playing positions. A player's actual draw depends on the horn and the ensemble.
export function slideDraw(note: string, valve: number) {
  if (valve === 3) return note === "C#4" ? 1 : .6;
  return note === "A5" ? .85 : .4;
}

// Each fully depressed piston inserts its branch once. Both legs of an extended
// crook lengthen that branch; withdrawing an unused slide cannot change the pitch.
export function freePitch(fundamental: number, harmonic: number, down: Set<string>, draws: Map<string, number>, compensating = false) {
  let ratio = 1;
  // With the fourth valve down, the compensating loops scale each engaged
  // upper valve's added length to the longer open F tubing.
  const fourthLength = compensating && down.has("v4") ? 2 ** (5 / 12) : 1;
  for (const [i, semitones] of [2, 1, 3, 5].entries()) {
    if (!down.has("v" + (i + 1))) continue;
    ratio += (2 ** (semitones / 12) - 1) * (i < 3 ? fourthLength : 1);
    ratio += 2 * (draws.get("s" + (i + 1)) ?? 0) / (343 / (2 * fundamental));
  }
  return fundamental * harmonic / ratio;
}
