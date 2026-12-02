// Writes a drawing's file (src/notations/art/<id>.ts) from its description here (<id>.mjs): node scripts/drawings/build.mjs <id>...
// With no id, every drawing that has a description.
import { readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { file } from "./lib.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const made = readdirSync(here).filter((f) => f.endsWith(".mjs") && !["lib.mjs", "build.mjs"].includes(f)).map((f) => f.slice(0, -4));
for (const id of process.argv.length > 2 ? process.argv.slice(2) : made) {
  const { default: art } = await import(`./${id}.mjs`);
  writeFileSync(join(here, "../../src/notations/art", `${id}.ts`), file(art));
  console.log(id, art.groups.reduce((n, [, parts]) => n + parts.flat(Infinity).filter((p) => typeof p === "string" && /^(tube|shape|open|line|fill|shade|finish|hidden)$/.test(p)).length, 0), "parts");
}
