import type { Config } from "tailwindcss";
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { 950: "#070908", 900: "#0b0e0d", 850: "#0f1312", 800: "#131816", 700: "#1a211e", 600: "#242d29", 500: "#34403a" },
        mist: { 100: "#eef3ef", 200: "#d6ded8", 300: "#aab6ae", 400: "#86938b", 500: "#66726b" },
        emerald: { 300: "#6ee7b7", 400: "#34d399", 500: "#10b981", 600: "#059669", 700: "#047857", 900: "#06261c" },
        lime: { 300: "#d9f99d", 400: "#c6f135", 500: "#a3e635" },
      },
      fontFamily: {
        sans: ["'Inter Variable'", "system-ui", "sans-serif"],
        display: ["'Manrope Variable'", "'Inter Variable'", "sans-serif"],
        serif: ["'Instrument Serif'", "Georgia", "serif"],
        mono: ["'JetBrains Mono Variable'", "ui-monospace", "monospace"],
      },
      boxShadow: { glow: "0 0 0 1px rgba(52,211,153,.18), 0 20px 60px -20px rgba(16,185,129,.35)" },
    },
  },
  plugins: [],
} satisfies Config;
