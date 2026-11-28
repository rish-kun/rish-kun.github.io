import type { Config } from "tailwindcss";

// Tailwind only supplies the base reset here; the design lives in app/globals.css.
const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: { extend: {} },
  plugins: [],
};

export default config;
