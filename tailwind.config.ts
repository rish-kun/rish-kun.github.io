import type { Config } from "tailwindcss";

/**
 * Tailwind is here for one-off layout utilities. The design system itself
 * lives in styles/tokens.css (variables) and styles/ui.css (components);
 * the colours and fonts below only expose those tokens as utilities.
 */
const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./content/**/*.{ts,tsx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        "bg-2": "var(--bg-2)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        line: "var(--line)",
        "line-2": "var(--line-2)",
        text: "var(--text)",
        "text-2": "var(--text-2)",
        "text-3": "var(--text-3)",
        warm: "var(--warm)",
        cool: "var(--cool)",
        accent: "var(--accent)",
      },
      fontFamily: {
        sans: ["var(--sans)"],
        mono: ["var(--mono)"],
      },
      maxWidth: { wrap: "var(--w)" },
      transitionTimingFunction: { out: "var(--ease-out)" },
    },
  },
  plugins: [],
};

export default config;
