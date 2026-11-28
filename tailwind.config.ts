import type { Config } from "tailwindcss";

/**
 * Every colour is a CSS variable defined once in app/globals.css (light + dark).
 * Never hard-code a hex in a component: use these names.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./content/**/*.{ts,tsx}",
  ],
  theme: {
    screens: {
      sm: "640px",
      // The one layout breakpoint: below it the three-part grid is a single column.
      lg: "1024px",
    },
    extend: {
      colors: {
        bg: "var(--bg)",
        raise: "var(--raise)",
        ink: {
          DEFAULT: "var(--ink)",
          2: "var(--ink-2)",
          3: "var(--ink-3)",
        },
        rule: {
          DEFAULT: "var(--rule)",
          2: "var(--rule-2)",
        },
        accent: "var(--accent)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SF Mono", "Menlo", "monospace"],
      },
      fontSize: {
        // name: [size, { lineHeight, letterSpacing }] — px values in comments
        mono: ["0.75rem", { lineHeight: "1.25rem", letterSpacing: "0" }], // 12/20
        small: ["0.8125rem", { lineHeight: "1.25rem", letterSpacing: "-0.003em" }], // 13/20
        body: ["0.9375rem", { lineHeight: "1.5rem", letterSpacing: "-0.006em" }], // 15/24
        prose: ["1rem", { lineHeight: "1.6875rem", letterSpacing: "-0.006em" }], // 16/27
        h2: ["1.0625rem", { lineHeight: "1.6875rem", letterSpacing: "-0.012em" }], // 17/27
        lede: ["1.25rem", { lineHeight: "1.75rem", letterSpacing: "-0.015em" }], // 20/28
        "display-sm": ["1.5rem", { lineHeight: "1.9375rem", letterSpacing: "-0.022em" }], // 24/31
        display: ["1.875rem", { lineHeight: "2.375rem", letterSpacing: "-0.026em" }], // 30/38
      },
      spacing: {
        // 4 · 8 · 12 · 16 · 24 · 32 · 48 come from the default scale (1,2,3,4,6,8,12)
        14: "3.5rem", // 56  section gap, mobile
        18: "4.5rem", // 72  section gap
        28: "7rem", // 112 footer gap
      },
      maxWidth: {
        measure: "600px",
      },
      transitionTimingFunction: {
        site: "cubic-bezier(.2,.7,.2,1)",
      },
    },
  },
  plugins: [],
};

export default config;
