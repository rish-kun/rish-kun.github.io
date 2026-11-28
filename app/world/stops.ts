export type Rect = { x: number; y: number; w: number; h: number };
export type Stop = { title: string; text: string; rect: Rect; narrow?: Rect };

export const R = {
  tokyo: { x: 4380, y: 130, w: 2500, h: 1900 },
  hello: { x: 4420, y: 150, w: 2470, h: 1560 },
  tracker: { x: 4880, y: 2010, w: 2000, h: 1480 },
  cache: { x: 2760, y: 1620, w: 1850, h: 1420 },
  range: { x: 2560, y: 300, w: 2000, h: 1220 },
  pilani: { x: 130, y: 300, w: 2560, h: 1900 },
  desert: { x: 130, y: 2150, w: 2600, h: 1330 },
  margin: { x: 2800, y: 3020, w: 1800, h: 470 },
} satisfies Record<string, Rect>;

export const STOPS: Stop[] = [
  {
    title: "Hi, I'm Rishit",
    text: "I painted my work as a map: Tokyo, where I grew up, on the right; Pilani, where I study and build now, on the left. Drag to wander, pinch or ⌘-scroll to look closer, or let me walk you across.",
    rect: R.hello,
    narrow: { x: 4880, y: 180, w: 1500, h: 1900 },
  },
  {
    title: "claude-tracker",
    text: "The harbour is the project I'd show you first. Laptops read their own Claude Code transcripts and send only paper slips of counts to a counting house.",
    rect: R.tracker,
    narrow: { x: 4900, y: 2020, w: 1000, h: 1300 },
  },
  {
    title: "The line nothing else crosses",
    text: "Look closer and my notes appear. Prompts, responses and file contents stay on the laptop. Only token counts, models, speed and session metadata go over.",
    rect: { x: 4900, y: 2110, w: 1020, h: 800 },
    narrow: { x: 4930, y: 2130, w: 640, h: 800 },
  },
  {
    title: "semantic-cache",
    text: "On the hill, a library with an observatory: a C++20 cache in front of an LLM API. One long shelf, scanned 100,000 vectors at a time in about 10.9 ms.",
    rect: R.cache,
    narrow: { x: 2800, y: 1640, w: 1000, h: 1300 },
  },
  {
    title: "One long shelf",
    text: "No heap allocation per entry: every embedding sits on one contiguous shelf, and NEON or AVX2 kernels read several at a glance. That's the 2.99× over a scalar loop.",
    rect: { x: 2740, y: 1860, w: 1500, h: 760 },
    narrow: { x: 2960, y: 1880, w: 700, h: 780 },
  },
  {
    title: "The commit range",
    text: "Every peak is a month of my commits. The near ridge is the last eight months; the tall one is October 2026.",
    rect: R.range,
    narrow: { x: 3350, y: 380, w: 1150, h: 1150 },
  },
  {
    title: "Pilani",
    text: "Where I am now: fest backends that took ₹2 Cr+ in payments, hostel allocation for 5,000+ students, and the campus systems in between.",
    rect: R.pilani,
    narrow: { x: 1150, y: 760, w: 1100, h: 1300 },
  },
  {
    title: "Out in the desert",
    text: "The rest of what I've built travels as a caravan: an agent harness, a Mac app, a deal-screening agent, a job finder. And a little of who I am when I'm not shipping.",
    rect: R.desert,
    narrow: { x: 250, y: 2200, w: 1100, h: 1250 },
  },
  {
    title: "That's the map",
    text: "Wander wherever you like. If something here is useful to you, write to me.",
    rect: { x: 0, y: 0, w: 7000, h: 3600 },
    narrow: { x: 2850, y: 2960, w: 900, h: 560 },
  },
];

export const SCENES: { name: string; rect: Rect; color: string }[] = [
  { name: "tracker", rect: R.tracker, color: "#c94f3d" },
  { name: "cache", rect: R.cache, color: "#39406f" },
  { name: "range", rect: R.range, color: "#5d6388" },
  { name: "pilani", rect: R.pilani, color: "#c9643d" },
];
