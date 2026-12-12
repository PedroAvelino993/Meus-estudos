import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: { 950: "#05080f", 900: "#070b14", 850: "#0a101c", 800: "#0d1524", 700: "#121c30", 600: "#1a2740", 500: "#25365a" },
        line: "rgba(148, 178, 230, 0.14)",
        sky: { DEFAULT: "#38bdf8" },
        cyan: { 300: "#67e8f9", 400: "#22d3ee", 500: "#06b6d4" },
        amber: { 300: "#fcd34d", 400: "#fbbf24", 500: "#f59e0b" },
        good: "#34d399",
        bad: "#f87171",
        ink: { 100: "#e8eef9", 200: "#c9d5ea", 300: "#9fb0cc", 400: "#7487a8", 500: "#55667f" },
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
        display: ['"Barlow Semi Condensed"', '"Inter Variable"', "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        panel: "0 10px 40px -12px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.04)",
        glow: "0 0 0 1px rgba(34,211,238,0.35), 0 0 24px -4px rgba(34,211,238,0.45)",
      },
      keyframes: {
        "slide-in": { from: { transform: "translateX(16px)", opacity: "0" }, to: { transform: "none", opacity: "1" } },
        "slide-up": { from: { transform: "translateY(16px)", opacity: "0" }, to: { transform: "none", opacity: "1" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        pulseRing: { "0%": { transform: "scale(.8)", opacity: ".9" }, "100%": { transform: "scale(2.2)", opacity: "0" } },
      },
      animation: {
        "slide-in": "slide-in .22s ease-out",
        "slide-up": "slide-up .24s ease-out",
        "fade-in": "fade-in .2s ease-out",
      },
    },
  },
  plugins: [
    // Os painéis mudam de largura (celular, tablet, desktop, com ou sem o painel da direita):
    // o layout interno segue a largura do painel (classe .cq), não a da janela.
    plugin(({ addVariant }) => {
      addVariant("cq", "@container (min-width: 480px)");
      addVariant("cq2", "@container (min-width: 600px)");
    }),
  ],
} satisfies Config;
