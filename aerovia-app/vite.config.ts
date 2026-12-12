/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Publicado em /meus-estudos/aerovia/ (GitHub Pages): caminhos relativos.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { outDir: "../aerovia", emptyOutDir: true, target: "es2020", chunkSizeWarningLimit: 2000 },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
