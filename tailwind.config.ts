import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        panel: "var(--panel)",
        ink: "var(--ink)",
        mute: "var(--mute)",
        line: "var(--line)",
        acc: "var(--acc)",
        "acc-ink": "var(--acc-ink)",
        chip: "var(--chip)",
        ok: "var(--ok)",
        bad: "var(--bad)",
      },
      fontFamily: {
        sans: ["var(--f-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--f-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
