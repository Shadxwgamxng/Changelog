import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        red: { DEFAULT: "#c1121f", dark: "#8d0e18" },
        navy: { DEFAULT: "#0b2545", deep: "#07152a" },
        paper: "#f2efe9",
        ink: "#0b1220",
        muted: "#5d6472",
        line: "#cfc8bb",
      },
      fontFamily: {
        display: ["Anton", "Impact", "sans-serif"],
        sans: ['"Inter Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
