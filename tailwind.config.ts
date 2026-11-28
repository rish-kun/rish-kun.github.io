import type { Config } from "tailwindcss";

/*
 * Tailwind is here for one-off layout utilities. Every colour, radius and
 * font maps to a CSS variable defined in app/globals.css, so utilities stay
 * on the design system in both themes: `text-ink-2`, `bg-subtle`,
 * `border-line`, `rounded-l`, `font-mono`. Inside the pane the same
 * utilities resolve to the pane palette, because `.pane` re-points the
 * variables.
 */
const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./content/**/*.{ts,tsx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        subtle: "var(--bg-subtle)",
        inset: "var(--bg-inset)",
        raise: "var(--bg-raise)",
        line: "var(--line)",
        "line-strong": "var(--line-strong)",
        ink: "var(--text)",
        "ink-2": "var(--text-2)",
        "ink-3": "var(--text-3)",
        accent: "var(--accent)",
        "accent-soft": "var(--accent-soft)",
        "accent-text": "var(--accent-text)",
        ok: "var(--ok)",
        warn: "var(--warn)",
        bad: "var(--bad)",
      },
      fontFamily: {
        sans: ["var(--sans)"],
        mono: ["var(--mono)"],
      },
      borderRadius: {
        s: "var(--r-s)",
        m: "var(--r-m)",
        l: "var(--r-l)",
      },
      spacing: {
        s1: "4px",
        s2: "8px",
        s3: "12px",
        s4: "16px",
        s5: "24px",
        s6: "32px",
        s7: "48px",
        s8: "64px",
        s9: "96px",
      },
      screens: {
        // md: paper and pane sit side by side. lg: the sidebar is on screen too.
        md: "941px",
        lg: "1181px",
      },
    },
  },
  plugins: [],
};

export default config;
