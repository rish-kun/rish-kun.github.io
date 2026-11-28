/**
 * The floor plan. World units are CSS pixels at 100% zoom. Everything sits on a
 * 24-unit module; structural axes every 480 (A–F) and at the corridor lines (1–4).
 */

export type Rect = { x: number; y: number; w: number; h: number };
export type Door = { side: "t" | "b" | "l" | "r"; at: number; w?: number; hinge?: "start" | "end" };

export type RoomId =
  | "hello"
  | "tracker"
  | "cache"
  | "fest"
  | "campus"
  | "harness"
  | "hushnote"
  | "dealproof"
  | "openlane"
  | "record"
  | "experience"
  | "contact";

export type Room = {
  id: RoomId;
  no: string;
  name: string;
  meta: string;
  rect: Rect;
  doors: Door[];
  /** The figure set large in the room when seen from a distance. */
  cover: { big: string; small: string; serif?: boolean };
  flagship?: boolean;
};

export const MODULE = 24;

export const BUILDING: Rect = { x: 0, y: 0, w: 2400, h: 1776 };

/** Corridors: open ground between rooms. */
export const CORRIDORS: Rect[] = [
  { x: 0, y: 720, w: 2400, h: 48 },
  { x: 2352, y: 768, w: 48, h: 480 },
  { x: 0, y: 1248, w: 2400, h: 48 },
];

export const ROOMS: Room[] = [
  {
    id: "hello",
    no: "00",
    name: "Hello",
    meta: "About me",
    rect: { x: 0, y: 0, w: 480, h: 720 },
    doors: [
      { side: "b", at: 216 },
      { side: "r", at: 576, hinge: "end" },
    ],
    cover: { big: "Hi, I’m Rishit.", small: "Tokyo → BITS Pilani", serif: true },
  },
  {
    id: "tracker",
    no: "01",
    name: "claude-tracker",
    meta: "Rust · Go · Postgres · React",
    rect: { x: 480, y: 0, w: 960, h: 720 },
    doors: [{ side: "b", at: 456 }],
    cover: { big: "Counts cross. Prompts don’t.", small: "Team usage for shared Claude plans", serif: true },
    flagship: true,
  },
  {
    id: "cache",
    no: "02",
    name: "semantic-cache",
    meta: "C++20 · SIMD · NEON / AVX2",
    rect: { x: 1440, y: 0, w: 960, h: 720 },
    doors: [{ side: "b", at: 456, hinge: "end" }],
    cover: { big: "10.9 ms", small: "to scan 100,000 × 768 floats" },
    flagship: true,
  },
  {
    id: "fest",
    no: "03",
    name: "BITS fest backends",
    meta: "Django · Celery · NGINX",
    rect: { x: 0, y: 768, w: 528, h: 480 },
    doors: [{ side: "t", at: 240 }],
    cover: { big: "₹2 Cr+", small: "in fest payments, 6,000+ people" },
  },
  {
    id: "campus",
    no: "04",
    name: "Campus systems",
    meta: "Go · Express · MongoDB",
    rect: { x: 528, y: 768, w: 432, h: 480 },
    doors: [{ side: "t", at: 192 }],
    cover: { big: "5,000+", small: "students in the hostel allocator" },
  },
  {
    id: "harness",
    no: "05",
    name: "Agent harness",
    meta: "Python · sandboxes · evals",
    rect: { x: 960, y: 768, w: 528, h: 480 },
    doors: [{ side: "t", at: 240, hinge: "end" }],
    cover: { big: "One change", small: "at a time, kept only if it beats noise", serif: true },
  },
  {
    id: "hushnote",
    no: "06",
    name: "hushnote",
    meta: "Swift · CoreAudio · WhisperKit",
    rect: { x: 1488, y: 768, w: 456, h: 480 },
    doors: [{ side: "t", at: 192 }],
    cover: { big: "On-device", small: "record, transcribe, cite", serif: true },
  },
  {
    id: "dealproof",
    no: "07",
    name: "DealProof",
    meta: "FastAPI · Postgres · Cloud Run",
    rect: { x: 1944, y: 768, w: 408, h: 480 },
    doors: [
      { side: "t", at: 168 },
      { side: "r", at: 312 },
    ],
    cover: { big: "~770", small: "tests behind a deterministic verdict" },
  },
  {
    id: "contact",
    no: "11",
    name: "Contact",
    meta: "Email · GitHub · Résumé",
    rect: { x: 0, y: 1296, w: 336, h: 480 },
    doors: [{ side: "t", at: 144 }],
    cover: { big: "Write to me", small: "Email, GitHub, résumé", serif: true },
  },
  {
    id: "experience",
    no: "10",
    name: "Experience",
    meta: "Vitalize · CoSTAAn · WSC",
    rect: { x: 336, y: 1296, w: 816, h: 480 },
    doors: [{ side: "t", at: 384 }],
    cover: { big: "3 roles", small: "an internship and two at BITS" },
  },
  {
    id: "record",
    no: "09",
    name: "The record",
    meta: "Commits since 2020",
    rect: { x: 1152, y: 1296, w: 960, h: 480 },
    doors: [{ side: "t", at: 456, hinge: "end" }],
    cover: { big: "6,658", small: "commits, refreshed weekly" },
  },
  {
    id: "openlane",
    no: "08",
    name: "Openlane",
    meta: "Private · solo",
    rect: { x: 2112, y: 1296, w: 288, h: 480 },
    doors: [{ side: "t", at: 120 }],
    cover: { big: "579", small: "commits in Oct 2026" },
  },
];

export const ROOM = Object.fromEntries(ROOMS.map((r) => [r.id, r])) as Record<RoomId, Room>;

/** Rooms in reading order (the schedule in the title block). */
export const ORDER: RoomId[] = [
  "hello",
  "tracker",
  "cache",
  "fest",
  "campus",
  "harness",
  "hushnote",
  "dealproof",
  "openlane",
  "record",
  "experience",
  "contact",
];

/** Structural axes: lettered columns, numbered rows. */
export const AXES_X = [0, 480, 960, 1440, 1920, 2400].map((x, i) => ({ v: x, label: "ABCDEF"[i] }));
export const AXES_Y = [0, 744, 1272, 1776].map((y, i) => ({ v: y, label: String(i + 1) }));

/** Suggested route through the building (corridor centrelines). */
export const ROUTE: [number, number][] = [
  [-168, 744],
  [2376, 744],
  [2376, 1272],
  [-168, 1272],
];

/** What the whole drawing occupies, including dimensions and margins. */
export const SHEET: Rect = { x: -200, y: -168, w: 2760, h: 2072 };

export type Stop = {
  room: RoomId;
  title: string;
  text: string;
  /** Optional close-up inside the room (world units). */
  rect?: Rect;
};

export const STOPS: Stop[] = [
  {
    room: "hello",
    title: "Hi, I’m Rishit",
    text: "This plan is my portfolio. Every room is something I built or did. I’ll walk you through the ones I’d show first.",
  },
  {
    room: "tracker",
    title: "claude-tracker",
    text: "My team shares Claude subscriptions, so I built the tool that shows who uses what: a Rust CLI, a Go API, Postgres, a dashboard and a Claude Code plugin.",
  },
  {
    room: "tracker",
    title: "The line nothing crosses",
    text: "The CLI reads transcripts on your laptop and uploads only counts. Prompts, responses and files never leave the machine.",
    rect: { x: 504, y: 176, w: 912, h: 352 },
  },
  {
    room: "cache",
    title: "semantic-cache",
    text: "A C++20 cache in front of an LLM API. Exact match first, then a nearest-neighbour scan over prompt embeddings.",
  },
  {
    room: "cache",
    title: "One flat scan",
    text: "100,000 vectors of 768 floats in one contiguous array, scanned with NEON or AVX2 in about 10.9 ms. That’s 2.99× the scalar loop.",
    rect: { x: 1464, y: 300, w: 912, h: 240 },
  },
  {
    room: "fest",
    title: "Fest backends",
    text: "The Django backend behind BITS Pilani’s fests: ₹2 Cr+ in payments, 6,000+ participants, 50,000+ QR entry checks.",
  },
  {
    room: "harness",
    title: "Also built",
    text: "Campus systems, an agent harness that keeps a change only if it beats measured noise, a local-first Mac notebook, and a claim-checking agent.",
    rect: { x: 528, y: 744, w: 1824, h: 528 },
  },
  {
    room: "record",
    title: "The record",
    text: "Every commit since 2020, refreshed weekly from GitHub. Private work is shown by theme, never by name.",
  },
  {
    room: "experience",
    title: "Where I’ve worked",
    text: "An internship building a hospital platform’s backend, and two roles at BITS: running APOGEE ’27 and the Wall Street Club’s infrastructure.",
  },
  {
    room: "contact",
    title: "That’s the walk",
    text: "Wander anywhere you like. If something here is useful to you, write to me.",
  },
];

/** Door geometry in world units: the gap on the wall plus the leaf. */
export function doorGeom(r: Rect, d: Door) {
  const w = d.w ?? 40;
  let x1: number, y1: number, x2: number, y2: number;
  if (d.side === "t" || d.side === "b") {
    const y = d.side === "t" ? r.y : r.y + r.h;
    x1 = r.x + d.at;
    x2 = x1 + w;
    y1 = y2 = y;
  } else {
    const x = d.side === "l" ? r.x : r.x + r.w;
    y1 = r.y + d.at;
    y2 = y1 + w;
    x1 = x2 = x;
  }
  return { x1, y1, x2, y2, w };
}
