import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // celular deitado (pouca altura): layout em colunas
      screens: { short: { raw: "(orientation: landscape) and (max-height: 620px)" } },
      colors: {
        coal: { 950: "#050608", 900: "#08090d", 850: "#0c0e14", 800: "#11141c", 700: "#181c27", 600: "#222837", 500: "#2e3648" },
        blood: { 400: "#ff4d4d", 500: "#e62929", 600: "#c01818", 700: "#8f0f12" },
        gold: { 300: "#ffe08a", 400: "#f7c948", 500: "#e0a800" },
        ink: { 100: "#f2f4f8", 200: "#d5dae4", 300: "#a6aebd", 400: "#7a8396", 500: "#596274" },
        good: "#3ddc84",
        warn: "#ffb020",
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
        display: ['"Bebas Neue"', '"Barlow Semi Condensed"', "Impact", "sans-serif"],
        cond: ['"Barlow Semi Condensed"', '"Inter Variable"', "sans-serif"],
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "slide-up": { from: { transform: "translateY(18px)", opacity: "0" }, to: { transform: "none", opacity: "1" } },
        pop: { "0%": { transform: "scale(.92)", opacity: "0" }, "60%": { transform: "scale(1.02)", opacity: "1" }, "100%": { transform: "scale(1)" } },
        pulseglow: { "0%,100%": { boxShadow: "0 0 0 0 rgba(230,41,41,.55)" }, "50%": { boxShadow: "0 0 0 10px rgba(230,41,41,0)" } },
        caption: { "0%": { transform: "scale(1.6) skewX(-8deg)", opacity: "0" }, "12%": { transform: "scale(1) skewX(-8deg)", opacity: "1" }, "75%": { opacity: "1" }, "100%": { transform: "scale(.96) skewX(-8deg)", opacity: "0" } },
        shrink: { from: { transform: "scaleX(1)" }, to: { transform: "scaleX(0)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-4px)" } },
      },
      animation: {
        "fade-in": "fade-in .35s ease both",
        "slide-up": "slide-up .4s cubic-bezier(.2,.8,.2,1) both",
        pop: "pop .35s cubic-bezier(.2,.8,.2,1) both",
        pulseglow: "pulseglow 1.8s infinite",
        caption: "caption 1.6s ease-out both",
        float: "float 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
