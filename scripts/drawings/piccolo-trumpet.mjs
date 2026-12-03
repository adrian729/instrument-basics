// The live guide and the comparison use the studio projection of the rotatable model.
import { readFileSync } from "node:fs";

const plate = JSON.parse(readFileSync(new URL("./brass/ytr9835/plate.json", import.meta.url), "utf8"));

export default {
  outline: .61,
  head: [
    "Yamaha YTR-9835. Reconstructed from Yamaha Corporation’s studio photograph and projected from the player’s right. CC BY-SA 4.0.",
    "Built by scripts/drawings/build.mjs from scripts/drawings/brass/ytr9835.",
  ],
  width: 1400,
  height: 596,
  scale: 0.23571430000000002,
  box: [-263.03, -93.33, 1544.24, 723.27],
  marks: [[418.5, 407.5], [505.5, 500.83], [592.5, 594.17], [678.5, 687.5]].map(([x, to], n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 88.5], to: [to, -25.3] })),
  notes: [
    { at: [-16, 264.7], text: ["mouthpiece"], anchor: "end" },
    { at: [1418, 181.5], text: ["bell"], anchor: "start" },
    { at: [50, 430], text: ["tuning: the", "leadpipe slides"], to: [253.5, 268.5] },
    { at: [200, 655], text: ["1st valve slide"], to: [291, 465] },
    { at: [1054, 324], text: ["3rd valve slide ring"], to: [815, 312] },
    { at: [940, 560], text: ["4th valve slide"], to: [904, 460] },
  ],
  groups: [["The four-valve piccolo trumpet seen from the player’s right.", plate]],
};
