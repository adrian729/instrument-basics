// Front projection of the same fitted surfaces used by the rotatable model.
import { readFileSync } from "node:fs";

const plate = JSON.parse(readFileSync(new URL("./brass/horns/mellophone.json", import.meta.url), "utf8"));
const buttons = [516.5, 578, 639];

export default {
  outline: .65,
  extra: { sketchMargin: 14 },
  head: [
    "Yamaha YMP-204MS. Reconstructed from Yamaha Corporation’s studio photograph. CC BY-SA 4.0.",
    "Built by scripts/drawings/build.mjs from scripts/drawings/brass/horns.",
  ],
  width: 1280,
  height: 731,
  scale: 0.2578125,
  box: [-240.48, -85.33, 1411.88, 762.03],
  marks: buttons.map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 275.5], to: [[490.67, 577, 662.33][n], 177.15] })),
  notes: [{ at: [-3.39, 386.5], text: ["mouthpiece"], anchor: "end" }, { at: [1275, 348], text: ["bell"], anchor: "start" }],
  groups: [["The YMP-204MS in the studio view.", plate]],
};
