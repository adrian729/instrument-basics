// The review model and the fingering guide share the same exterior geometry.
// The projected plate is generated offline from the YTR-8335LA model.
import { readFileSync } from "node:fs";

const plate = JSON.parse(readFileSync(new URL("./brass/ytr8335la/plate.json", import.meta.url), "utf8"));

export default {
  outline: .61,
  head: [
    "Yamaha YTR-8335LA, modelled from Yamaha Corporation’s studio photograph and projected from the player’s right. CC BY-SA 4.0.",
    "Built by scripts/drawings/build.mjs from scripts/drawings/brass/ytr8335la. Edit the model to change the instrument’s geometry.",
  ],
  width: 1400,
  height: 439,
  scale: 0.23571430000000002,
  box: [-263.03, -93.33, 1544.24, 608.7],
  marks: [533, 593, 653].map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 101.5], to: [[497.17, 590.5, 683.83][n], -11.3] })),
  notes: [
    { at: [-21.21, 208.5], text: ["mouthpiece"], anchor: "end" },
    { at: [1425.45, 157.5], text: ["bell"], anchor: "start" },
    { at: [260, 500], text: ["1st valve slide", "left thumb"], to: [444, 268] },
    { at: [770, 500], text: ["3rd valve slide", "ring: left ring finger"], to: [788, 274] },
    { at: [1270, 410], text: ["main tuning slide"], to: [1084, 296] },
  ],
  groups: [["The assembled instrument in depth order, with light following the metal surfaces.", plate]],
};
