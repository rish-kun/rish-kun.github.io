import type { Cv } from "./gfx";

/** A sprite standing on the ground line; x is its left edge in world pixels. */
export type Piece = { x: number; cv: Cv; front?: boolean; shadow?: boolean; lift?: number };
/** Additive light. y is pixels above the ground line. */
export type Light = {
  x: number;
  y: number;
  r: number;
  col: string;
  a?: number;
  flicker?: number;
  squash?: number;
  day?: boolean;
};
export type Emitter = { x: number; y: number; kind: "steam" | "note" | "spark" | "fire" | "ember" };
export type Lamp = { x: number; y: number };

export type ZoneId = "tokyo" | "campus" | "desert";
export type Station = {
  id: string;
  x: number;
  /** marker height above ground */
  h: number;
  zone: ZoneId;
  place: string;
  title: string;
};

export type Built = {
  pieces: Piece[];
  lights: Light[];
  emitters: Emitter[];
  lamps: Lamp[];
  /** named anchor points for dynamic details, world x / y-above-ground */
  marks: Record<string, { x: number; y: number; w?: number; h?: number }>;
};

export const TOKYO = { start: 0, end: 1640 };
export const RAJ = { start: 2000, end: 4290 };
export const DESERT_X = 3640;
export const DOOR_OUT = 1556; // airport gate in Tokyo
export const DOOR_IN = 2046; // arrivals in Pilani

export const STATIONS: Station[] = [
  { id: "home", x: 58, h: 50, zone: "tokyo", place: "ただいま · Home", title: "Hi, I'm Rishit" },
  { id: "cache", x: 372, h: 74, zone: "tokyo", place: "自販機 · Vending corner", title: "semantic-cache" },
  { id: "tracker", x: 640, h: 104, zone: "tokyo", place: "郵便局 · Post office", title: "claude-tracker" },
  { id: "hush", x: 908, h: 98, zone: "tokyo", place: "喫茶 · Listening café", title: "Hushnote" },
  { id: "deal", x: 1162, h: 106, zone: "tokyo", place: "鑑定 · Appraiser", title: "DealProof" },
  { id: "board", x: 1436, h: 98, zone: "tokyo", place: "空港 · Departures", title: "Commit timeline" },
  { id: "fest", x: 2280, h: 138, zone: "campus", place: "Main gate", title: "BITS fest backend" },
  { id: "admin", x: 2545, h: 160, zone: "campus", place: "Clock tower", title: "University admin systems" },
  { id: "costaan", x: 2815, h: 122, zone: "campus", place: "The stage", title: "APOGEE '27" },
  { id: "wsc", x: 3040, h: 90, zone: "campus", place: "Chai stall", title: "The Wall Street Club" },
  { id: "harness", x: 3255, h: 106, zone: "campus", place: "Workshop", title: "Self-evolving agent harness" },
  { id: "vitalize", x: 3475, h: 94, zone: "campus", place: "Health centre", title: "Vitalize Healthcare" },
  { id: "openlane", x: 3800, h: 110, zone: "desert", place: "Highway", title: "Openlane" },
  { id: "camp", x: 4035, h: 72, zone: "desert", place: "Camp", title: "Off the clock" },
  { id: "contact", x: 4200, h: 84, zone: "desert", place: "Signpost", title: "Say hello" },
];
