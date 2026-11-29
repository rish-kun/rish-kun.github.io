import type { Hue } from "@/lib/kit/looks";

/**
 * Colours for the Open Graph images. The OG renderer can't read CSS
 * variables, so these are copied by hand: the canvas and text tokens from
 * the dark theme in app/globals.css, and the dark palettes from
 * components/kit/kit.css (`--kit-<hue>-0`, `-chip`, `-2`, `-3`, `-glow`).
 * If either stylesheet changes, change this file to match.
 */
export const OG_INK = {
  bg: "#0a0a0b",
  raise: "#121214",
  line: "#1f1f23",
  lineStrong: "#2d2d33",
  text: "#ededef",
  text2: "#a1a1a9",
  text3: "#85858d",
} as const;

export interface OgHue {
  /** Cover wash (`-0`). */
  wash: string;
  /** Icon-tile fill (`-chip`). */
  chip: string;
  /** Outlines (`-2`). */
  mid: string;
  /** Glyph and label ink (`-3`). */
  ink: string;
  /** The light (`-glow`). */
  glow: string;
}

export const OG_HUES: Record<Hue, OgHue> = {
  grey: { wash: "#1f2023", chip: "#26272b", mid: "#4f5157", ink: "#c2c3c8", glow: "#b9bdc9" },
  clay: { wash: "#2b211b", chip: "#3d2a1f", mid: "#8a5a3c", ink: "#eab08c", glow: "#f08a4f" },
  amber: { wash: "#292414", chip: "#3a3018", mid: "#86702a", ink: "#e6c877", glow: "#f2c14a" },
  green: { wash: "#18271f", chip: "#1d3528", mid: "#3f7d5a", ink: "#8fd3aa", glow: "#46c985" },
  teal: { wash: "#152629", chip: "#17343a", mid: "#33797c", ink: "#84d0d0", glow: "#2fc4c2" },
  blue: { wash: "#172231", chip: "#1c2f47", mid: "#3f6aa3", ink: "#9cc3f0", glow: "#5b97f0" },
  violet: { wash: "#211d33", chip: "#2d2748", mid: "#6658a8", ink: "#c0b4f5", glow: "#9a82ff" },
  rose: { wash: "#2c1a22", chip: "#40222e", mid: "#93506a", ink: "#f0a6c0", glow: "#f06a9a" },
};

/** "#rrggbb" at an alpha, as rgba(). */
export function alpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
