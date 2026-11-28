import type { Config } from "tailwindcss";

/** Tailwind supplies the reset only; the design lives in app/globals.css. */
const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: { extend: {} },
  plugins: [],
};

export default config;
