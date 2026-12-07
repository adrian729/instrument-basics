import { defineConfig } from "vite";
import { compactDrawings } from "./compact-drawings.ts";

export default defineConfig({
  base: "./", // (served from a sub-path on GitHub Pages)
  plugins: [compactDrawings()],
  build: {
    target: "es2022", assetsInlineLimit: 0,
    rolldownOptions: { input: ["index.html", "palette.html", "reviews/trumpet-model.html", "reviews/flute-model.html", "reviews/piccolo-model.html"] },
  },
  server: { port: 5174, strictPort: true },
  preview: { port: 8899, strictPort: true },
});
