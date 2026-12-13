import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { navy: { DEFAULT: "#142B3B", 600: "#1D3B50", 50: "#EEF2F5" }, gold: { DEFAULT: "#C5A46D", 600: "#A88752" }, ivory: "#F8F7F4", charcoal: "#252525", muted: "#777777" },
      fontFamily: { serif: ["'Playfair Display'", "Georgia", "serif"], sans: ["Inter", "system-ui", "sans-serif"] },
      maxWidth: { site: "1240px" },
    },
  },
  plugins: [],
} satisfies Config;
