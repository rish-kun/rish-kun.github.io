import type { Config } from "tailwindcss";

// Colours resolve to CSS variables (see app/globals.css) so light and dark
// share one set of class names.
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        page: token("page"),
        surface: token("surface"),
        sunken: token("sunken"),
        ink: token("ink"),
        body: token("body"),
        muted: token("muted"),
        line: token("line"),
        "line-strong": token("line-strong"),
        accent: token("accent"),
        "accent-soft": token("accent-soft"),
        "accent-ink": token("accent-ink"),
      },
      fontFamily: {
        sans: ["var(--font-open-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      fontSize: {
        // One scale for the whole site: size / line-height.
        meta: ["0.8125rem", "1.25rem"],
        sm: ["0.875rem", "1.375rem"],
        base: ["1rem", "1.625rem"],
        lead: ["1.125rem", "1.75rem"],
        h3: ["1.125rem", "1.5rem"],
        h2: ["1.5rem", "2rem"],
        h1: ["2rem", "2.375rem"],
      },
      maxWidth: {
        site: "70rem",
        prose: "42rem",
      },
    },
  },
  plugins: [],
};

export default config;
