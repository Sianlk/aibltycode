import { defineConfig } from "vite";
import { resolve } from "node:path";

// This artifact can be hosted on its own origin without the adult PWA,
// accounts, backend settings or bundled adult code.
export default defineConfig({
  root: resolve(import.meta.dirname, "kids"),
  publicDir: false,
  base: "./",
  build: {
    outDir: resolve(import.meta.dirname, "dist-kids"),
    emptyOutDir: true,
    modulePreload: { polyfill: false },
  },
});
