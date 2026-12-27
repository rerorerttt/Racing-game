import { defineConfig } from "vite";

export default defineConfig({
  base: "/Racing-game/",
  build: {
    target: "es2022",
    sourcemap: false,
    chunkSizeWarningLimit: 1800
  }
});
