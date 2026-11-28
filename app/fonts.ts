import {
  Newsreader,
  Instrument_Sans,
  IBM_Plex_Mono,
  Bodoni_Moda,
  Big_Shoulders,
  Cormorant_Garamond,
  Unbounded,
  Libre_Caslon_Display,
  Syne,
} from "next/font/google";

/* House faces: text and interface. */
export const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--f-serif",
  display: "swap",
});
export const sans = Instrument_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--f-sans",
  display: "swap",
});
export const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--f-mono",
  display: "swap",
});

/* Cover faces: each volume is set in its own type. Not preloaded. */
export const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--f-bodoni",
  display: "swap",
  preload: false,
});
export const shoulders = Big_Shoulders({
  subsets: ["latin"],
  variable: "--f-shoulders",
  display: "swap",
  preload: false,
});
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--f-cormorant",
  display: "swap",
  preload: false,
});
export const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--f-unbounded",
  display: "swap",
  preload: false,
});
export const caslon = Libre_Caslon_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--f-caslon",
  display: "swap",
  preload: false,
});
export const syne = Syne({
  subsets: ["latin"],
  variable: "--f-syne",
  display: "swap",
  preload: false,
});

export const fontVars = [serif, sans, mono, bodoni, shoulders, cormorant, unbounded, caslon, syne]
  .map((f) => f.variable)
  .join(" ");
