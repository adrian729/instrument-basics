// Front projection of the same fitted surfaces used by the rotatable model.
import { readFileSync } from "node:fs";

const plate = JSON.parse(readFileSync(new URL("./brass/horns/euphonium.json", import.meta.url), "utf8"));
const buttons = [406.5, 325, 245];

export default {
  outline: .65,
  extra: { sketchMargin: 14 },
  head: [
    "Yamaha YEP-621S. Geometry reconstructed from Yamaha Corporation’s YEP-621 studio photograph. CC BY-SA 4.0.",
    "Built by scripts/drawings/build.mjs from scripts/drawings/brass/horns.",
  ],
  width: 1062, height: 1798, scale: 0.312, box: [-300, -12, 1105, 1812],
  marks: [
    ...buttons.map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, [514, 511, 514][n]], to: [x, 428] })),
    { key: "valve4", n: 4, at: [26, 960], to: [-14, 872] },
  ],
  notes: [
    { at: [1000, 778], text: ["mouthpiece"] }, { at: [1022, 62], text: ["bell"], anchor: "start" },
    { at: [-54, 866], text: ["4th valve", "left index"], anchor: "end" },
    { at: [-30, 1230], text: ["3rd valve slide"], anchor: "end", to: [112, 1230] },
    { at: [790, 1010], text: ["1st valve slide"], anchor: "start", to: [508, 1010] },
    { at: [790, 1300], text: ["main tuning slide"], anchor: "start", to: [480, 1300] },
  ],
  groups: [["The silver-plated YEP-621S in the studio view.", plate]],
};
