// The workshop keeps editable, uncompressed GLBs. Serve and publish their verified compact derivatives.
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { copyFile, mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { packModel } from "./pack.mjs";

const assets = "reviews/instruments/assets";
const originals = "reviews/model-originals";
const decoder = "reviews/meshopt-decoder.js";
const report = "reviews/model-sizes.json";
const decoderFile = createRequire(import.meta.url).resolve("meshoptimizer/decoder.cjs");

export function compactModels() {
  let config, directory, cache, names;
  const jobs = new Map();
  async function prepare(file) {
    const source = join(directory, file);
    const {mtimeMs, size} = await stat(source);
    const previous = jobs.get(file);
    if (previous?.mtimeMs === mtimeMs && previous.size === size) return previous.job;
    const job = (async () => {
      // A newer edit must finish after an in-flight build of the same model.
      if (previous) await previous.job.catch(() => {});
      const {packed, stats} = await packModel(await readFile(source), {sharePayloads: file === "piccolo.glb"});
      await mkdir(cache, {recursive: true});
      const path = join(cache, file);
      const temp = path + "." + randomUUID() + ".tmp";
      try {
        await writeFile(temp, packed);
        await rename(temp, path);
      } finally { await rm(temp, {force:true}); }
      return {path, stats};
    })();
    jobs.set(file, {mtimeMs, size, job});
    try { return await job; }
    catch (error) { if (jobs.get(file)?.job === job) jobs.delete(file); throw error; }
  }
  async function sizes() {
    const rows = {};
    for (const file of names) rows[file.slice(0, -4)] = (await prepare(file)).stats;
    return rows;
  }
  return {
    name: "compact-playable-models",
    async configResolved(settings) {
      config = settings;
      directory = join(config.publicDir, assets);
      cache = join(config.cacheDir, "instrument-models");
      names = (await readdir(directory)).filter(f => f.endsWith(".glb")).sort();
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          const path = (req.url ?? "").split("?")[0].replace(/^\//, "");
          const file = path.split("/").at(-1);
          if (path === report) {
            res.setHeader("Content-Type","application/json");
            res.end(JSON.stringify(await sizes())); return;
          }
          if (path === decoder) {
            res.setHeader("Content-Type","text/javascript");
            res.end(await readFile(decoderFile)); return;
          }
          if (names.includes(file)) {
            if (path === originals + "/" + file) req.url = "/" + assets + "/" + file;
            if (path === assets + "/" + file) {
              const entry = await prepare(file);
              // Let Vite's normal file server handle HEAD, ranges and conditional requests.
              req.url = "/@fs/" + entry.path;
            }
          }
          next();
        } catch (error) { next(error); }
      });
    },
    async writeBundle(options) {
      const out = resolve(config.root, options.dir ?? config.build.outDir);
      const review = config.mode === "model-review";
      if (review) await mkdir(join(out, originals), {recursive: true});
      for (const file of names) {
        const {path} = await prepare(file);
        await copyFile(path, join(out, assets, file));
        if (review) await copyFile(join(directory,file), join(out, originals,file));
      }
      await copyFile(decoderFile, join(out, decoder));
      await copyFile(join(dirname(decoderFile), "LICENSE.md"), join(out, "reviews/meshopt-decoder.LICENSE.md"));
      if (review) await writeFile(join(out, report), JSON.stringify(await sizes()));
    },
  };
}
