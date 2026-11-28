import type { Config } from "tailwindcss";

/*
 * Tailwind is here for one-off layout utilities. Every colour, radius and
 * font maps to a CSS variable defined in app/globals.css, so utilities stay
 * on the design system in both themes: `text-ink-2`, `bg-sheet`,
 * `bg-inset`, `border-line`, `rounded-l`, `font-serif`.
 *
 * Tailwind generates a utility for any class name it sees in the source,
 * so component classes must not reuse a utility's name (`ring`, `table`,
 * `hidden`, `flex`…). That is why a chip's status mark is `mk-ring`.
 */
const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./content/**/*.{ts,tsx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        sheet: "var(--sheet)",
        bg: "var(--sheet)",
        subtle: "var(--inset)",
        inset: "var(--inset)",
        raise: "var(--raise)",
        line: "var(--line)",
        "line-strong": "var(--line-2)",
        "line-ui": "var(--line-ui)",
        ink: "var(--ink)",
        "ink-2": "var(--ink-2)",
        "ink-3": "var(--ink-3)",
        accent: "var(--accent)",
        "accent-soft": "var(--accent-soft)",
        "accent-text": "var(--accent-text)",
        ok: "var(--ok)",
        warn: "var(--warn)",
        bad: "var(--bad)",
      },
      fontFamily: {
        serif: ["var(--serif)"],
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
        md: "881px",
        lg: "1181px",
      },
    },
  },
  plugins: [],
};

export default config;
