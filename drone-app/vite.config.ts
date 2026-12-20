/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Publicado em /Meus-estudos/drone/ (GitHub Pages, HTTPS): caminhos relativos.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "../drone",
    emptyOutDir: true,
    target: "es2020",
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: { manualChunks: { three: ["three"], tiles: ["3d-tiles-renderer"] } },
    },
  },
  server: { host: true },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
