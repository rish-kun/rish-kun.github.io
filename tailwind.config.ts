import type { Config } from "tailwindcss";

/**
 * Every colour, font and easing here points at a CSS variable defined in
 * app/globals.css. Change values there, not here.
 */
const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    screens: { sm: "641px", md: "901px", lg: "1168px" },
    colors: {
      transparent: "transparent",
      current: "currentColor",
      bg: "var(--bg)",
      wash: "var(--wash)",
      ink: { DEFAULT: "var(--ink)", 2: "var(--ink-2)", 3: "var(--ink-3)" },
      rule: { DEFAULT: "var(--rule)", 2: "var(--rule-2)" },
      accent: { DEFAULT: "var(--accent)", wash: "var(--accent-wash)" },
      sand: "var(--sand)",
    },
    fontFamily: {
      serif: "var(--serif)",
      sans: "var(--sans)",
      mono: "var(--mono)",
      deva: "var(--deva)",
    },
    borderRadius: { none: "0", DEFAULT: "2px", full: "9999px" },
    extend: {
      spacing: { 18: "72px", 28: "112px", 40: "160px" },
      maxWidth: { page: "1168px", prose: "548px", measure: "40em" },
      transitionTimingFunction: { site: "var(--ease)" },
      transitionDuration: { fast: "180ms", move: "240ms" },
    },
  },
  plugins: [],
};

export default config;
