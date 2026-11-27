import type { Config } from "tailwindcss";

// Tailwind is only used for its reset (see app/globals.css); the design
// itself is plain CSS driven by custom properties.
const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: { extend: {} },
  plugins: [],
};

export default config;
