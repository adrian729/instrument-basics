// Front projection of the same fitted surfaces used by the rotatable model.
import { readFileSync } from "node:fs";

const plate = JSON.parse(readFileSync(new URL("./brass/horns/baritone-horn.json", import.meta.url), "utf8"));
const buttons = [312.3, 234.3, 156.2];

export default {
  outline: .65,
  extra: { sketchMargin: 14 },
  head: [
    "Yamaha YBH-301. Reconstructed from Yamaha Corporation’s studio photograph. CC BY-SA 4.0.",
    "Built by scripts/drawings/build.mjs from scripts/drawings/brass/horns.",
  ],
  width: 900, height: 1772, scale: 0.317, box: [-292, -12, 950, 1786],
  marks: buttons.map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x + 0.4, 517.5 + [-2.5, 0, 2][n]], to: [x + 0.4, 438] })),
  notes: [
    { at: [850, 672], text: ["mouthpiece"] }, { at: [836, 62], text: ["bell"], anchor: "start" },
    { at: [-26, 1250], text: ["3rd valve slide"], anchor: "end", to: [23, 1250] },
    { at: [640, 1010], text: ["1st valve slide"], anchor: "start", to: [393, 1010] },
    { at: [640, 1420], text: ["main tuning slide"], anchor: "start", to: [367, 1420] },
  ],
  groups: [["The YBH-301 in the studio view.", plate]],
};
