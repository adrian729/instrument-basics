// The fingering chart and review show the same surfaces as the rotatable flugelhorn.
import { readFileSync } from "node:fs";

const plate = JSON.parse(readFileSync(new URL("./brass/yfh8310z/plate.json", import.meta.url), "utf8"));

export default {
  outline: .61,
  extra: { sketchMargin: 12 },
  head: [
    "Yamaha YFH-8310Z. Reconstructed from Yamaha Corporation’s studio photograph and projected from the player’s right. CC BY-SA 4.0.",
    "Built by scripts/drawings/build.mjs from scripts/drawings/brass/yfh8310z.",
  ],
  width: 1400,
  height: 677,
  scale: 0.23571430000000002,
  box: [-263.03, -93.33, 1544.24, 846.7],
  marks: [[583.5, 552.17], [649.5, 645.5], [714.5, 738.83]].map(([x, to], n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 97], to: [to, -12.3] })),
  notes: [
    { at: [16, 318.5], text: ["mouthpiece"], anchor: "end" },
    { at: [1378, 223.5], text: ["bell"], anchor: "start" },
    { at: [30, 770], text: ["tuning: the", "leadpipe slides"], to: [188, 318] },
    { at: [430, 770], text: ["1st valve slide"], to: [548, 493] },
    { at: [900, 770], text: ["3rd valve slide", "trigger: left hand"], to: [817, 439] },
  ],
  groups: [["The three-valve B-flat flugelhorn seen from the player’s right.", plate]],
};
