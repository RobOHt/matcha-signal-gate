import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: path.resolve(__dirname),
  base: "./",
  plugins: [react()],
  resolve: { alias: { "@core": path.resolve(__dirname, "../src") } },
  // PGlite loads its own .wasm and .data files next to its module, so it must not be pre-bundled.
  optimizeDeps: { exclude: ["@electric-sql/pglite"] },
  build: { outDir: path.resolve(__dirname, "dist"), emptyOutDir: true, target: "es2022" },
});
