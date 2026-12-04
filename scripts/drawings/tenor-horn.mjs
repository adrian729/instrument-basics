// Front projection of the same fitted surfaces used by the rotatable model.
import { readFileSync } from "node:fs";

const plate = JSON.parse(readFileSync(new URL("./brass/horns/tenor-horn.json", import.meta.url), "utf8"));
const buttons = [181.3, 140.5, 99.9];

export default {
  outline: .65,
  extra: { sketchMargin: 14 },
  head: [
    "Yamaha YAH-203. Reconstructed from Yamaha Corporation’s studio photograph. CC BY-SA 4.0.",
    "Built by scripts/drawings/build.mjs from scripts/drawings/brass/horns.",
  ],
  width: 500,
  height: 969,
  scale: 0.58,
  box: [-160, -10, 536, 980],
  marks: buttons.map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 330.5], to: [x + 0.2, 286] })),
  notes: [
    { at: [452, 466], text: ["mouthpiece"] },
    { at: [490, 46], text: ["bell"], anchor: "start" },
    { at: [-14, 640], text: ["3rd valve slide"], anchor: "end", to: [44, 640] },
    { at: [362, 612], text: ["1st valve slide"], anchor: "start", to: [190, 612] },
    { at: [362, 692], text: ["main tuning slide"], anchor: "start", to: [222, 656] },
  ],
  groups: [["The YAH-203 in the studio view.", plate]],
};
