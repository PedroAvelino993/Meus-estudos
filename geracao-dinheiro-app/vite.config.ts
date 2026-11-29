import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// Publicado em GitHub Pages: caminhos relativos
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { outDir: "../geracao-dinheiro", emptyOutDir: true, chunkSizeWarningLimit: 1200 },
});
