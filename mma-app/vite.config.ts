/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Publicado em /Meus-estudos/mma/ (GitHub Pages): caminhos relativos.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { outDir: "../mma", emptyOutDir: true, target: "es2020", chunkSizeWarningLimit: 2000 },
  server: { host: true },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
