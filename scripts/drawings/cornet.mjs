// The live guide and comparison use the same projection as the rotatable cornet.
import { readFileSync } from "node:fs";

const plate = JSON.parse(readFileSync(new URL("./brass/ycr6330ii/plate.json", import.meta.url), "utf8"));

export default {
  outline: .61,
  extra: { sketchMargin: 22 },
  head: [
    "Yamaha YCR-6330II. Reconstructed from Yamaha Corporation’s studio photograph and projected from the player’s right. CC BY-SA 4.0.",
    "Built by scripts/drawings/build.mjs from scripts/drawings/brass/ycr6330ii.",
  ],
  width: 1420,
  height: 744,
  scale: 0.23239439999999997,
  box: [-266.79, -94.67, 1566.3, 916.12],
  marks: [550, 646, 743].map((x, n) => ({ key: `valve${n + 1}`, n: n + 1, at: [x, 148], to: [x, 38.12] })),
  notes: [
    { at: [-18.52, 315.5], text: ["mouthpiece"], anchor: "end" },
    { at: [1440, 225], text: ["bell"], anchor: "start" },
    { at: [1180, 850], text: ["3rd valve slide", "ring: left ring finger"], to: [946, 458] },
    { at: [640, 850], text: ["1st valve slide", "hook: left thumb"], to: [404, 416] },
    { at: [200, 850], text: ["main tuning slide"], to: [306, 675] },
  ],
  groups: [["The three-valve B-flat cornet seen from the player’s right.", plate]],
};
