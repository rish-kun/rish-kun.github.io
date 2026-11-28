import type { Config } from "tailwindcss";

/**
 * Every value here points at a CSS variable defined in app/globals.css.
 * Change a token there, not here. Colours flip with the theme on their own,
 * so `dark:` is almost never needed.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./content/**/*.{ts,tsx}",
  ],
  darkMode: [
    "variant",
    [
      "&:where([data-theme=dark], [data-theme=dark] *)",
      "@media (prefers-color-scheme: dark) { &:where(:root:not([data-theme=light]), :root:not([data-theme=light]) *) }",
    ],
  ],
  theme: {
    screens: {
      sm: "560px",
      md: "760px",
      lg: "1040px",
      xl: "1200px",
    },
    colors: {
      transparent: "transparent",
      current: "currentColor",
      paper: "var(--paper)",
      sunk: "var(--sunk)",
      ink: "var(--ink)",
      "ink-2": "var(--ink-2)",
      "ink-3": "var(--ink-3)",
      rule: "var(--rule)",
      accent: "var(--accent)",
      "accent-wash": "var(--accent-wash)",
    },
    fontFamily: {
      serif: ["var(--font-serif)", "Georgia", "Times New Roman", "serif"],
      sans: ["var(--font-sans)", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      mono: ["var(--font-mono)", "ui-monospace", "SF Mono", "Menlo", "monospace"],
    },
    // Type scale. Serif sizes are named by role, sans sizes by step.
    fontSize: {
      // sans (interface)
      "2xs": ["0.75rem", { lineHeight: "1.4" }], // 12
      xs: ["0.8125rem", { lineHeight: "1.5" }], // 13
      sm: ["0.875rem", { lineHeight: "1.5" }], // 14
      base: ["0.9375rem", { lineHeight: "1.55" }], // 15
      // mono
      code: ["0.78125rem", { lineHeight: "1.5", letterSpacing: "-0.01em" }], // 12.5
      // serif (reading)
      deck: ["clamp(1.125rem, 1.05rem + 0.3vw, 1.25rem)", { lineHeight: "1.45", letterSpacing: "-0.006em" }],
      standfirst: ["clamp(1.1875rem, 1.1rem + 0.45vw, 1.375rem)", { lineHeight: "1.46", letterSpacing: "-0.008em" }],
      reading: ["clamp(1.125rem, 1.08rem + 0.25vw, 1.21875rem)", { lineHeight: "1.58", letterSpacing: "-0.003em" }],
      row: ["clamp(1.375rem, 1.25rem + 0.6vw, 1.6875rem)", { lineHeight: "1.12", letterSpacing: "-0.018em" }],
      h2: ["clamp(1.5rem, 1.35rem + 0.7vw, 1.875rem)", { lineHeight: "1.15", letterSpacing: "-0.018em" }],
      story: ["clamp(2.125rem, 1.6rem + 2.2vw, 2.875rem)", { lineHeight: "1.03", letterSpacing: "-0.025em" }],
      title: ["clamp(2.25rem, 1.3rem + 4.2vw, 3.875rem)", { lineHeight: "1.04", letterSpacing: "-0.027em" }],
      display: ["clamp(2.375rem, 0.9rem + 6.1vw, 4.875rem)", { lineHeight: "1.03", letterSpacing: "-0.028em" }],
    },
    spacing: {
      px: "1px",
      0: "0",
      0.5: "2px",
      1: "4px",
      1.5: "6px",
      2: "8px",
      3: "12px",
      4: "16px",
      5: "20px",
      6: "24px",
      8: "32px",
      10: "40px",
      12: "48px",
      14: "56px",
      16: "64px",
      22: "88px",
      pad: "var(--pad)",
      gap: "var(--gap)",
    },
    borderRadius: { none: "0", sm: "2px", full: "9999px" },
    extend: {
      maxWidth: {
        page: "1280px",
        measure: "640px",
      },
      transitionTimingFunction: { ed: "cubic-bezier(.2,0,0,1)" },
      transitionDuration: { fast: "160ms", draw: "280ms" },
    },
  },
  plugins: [],
};

export default config;
