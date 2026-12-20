import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        glass: { DEFAULT: "rgba(10,14,22,0.55)", strong: "rgba(10,14,22,0.78)" },
        line: "rgba(255,255,255,0.12)",
        accent: { DEFAULT: "#5eead4", 300: "#99f6e4", 400: "#5eead4", 500: "#2dd4bf" },
        warn: "#fbbf24",
        bad: "#f87171",
        good: "#4ade80",
        ink: { 100: "#f4f7fb", 200: "#dbe3ee", 300: "#aab6c7", 400: "#7d8a9e", 500: "#5b6779" },
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "slide-up": { from: { transform: "translateY(12px)", opacity: "0" }, to: { transform: "none", opacity: "1" } },
        pop: { "0%": { transform: "scale(.6)", opacity: "0" }, "60%": { transform: "scale(1.08)", opacity: "1" }, "100%": { transform: "scale(1)" } },
      },
      animation: {
        "fade-in": "fade-in .2s ease-out",
        "slide-up": "slide-up .22s ease-out",
        pop: "pop .35s ease-out",
      },
    },
  },
  plugins: [],
} satisfies Config;
