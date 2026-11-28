import timeline from "./timeline-fallback.json";

export type Palette = {
  /** Cloth colour of the boards. */
  cover: string;
  /** Primary printing ink on the cover. */
  ink: string;
  /** Foil / second colour. */
  foil: string;
  /** A deeper tone of the cloth used for art and the spine shading. */
  deep: string;
  /** Endpaper colour. */
  end: string;
  /** A readable mid-tone of the book for text on paper (chapter numbers, drop caps). */
  tone: string;
};

export type Edition = {
  first: string; // "2026-07"
  last: string;
  commits: number;
  months: number; // months with at least one commit — "printings"
  series: { month: string; commits: number }[];
};

export type Book = {
  slug: string;
  vol: number;
  roman: string;
  title: string;
  subtitle: string;
  /** One or two first-person sentences for the jacket. */
  blurb: string;
  /** Trim size in millimetres (width × height). */
  trim: { w: number; h: number };
  /** Timeline labels that make up this volume's printing history. */
  groups: string[];
  palette: Palette;
  /** CSS font-family for the cover and chapter display type. */
  face: string;
  faceName: string;
  stack: string[];
  links: { label: string; href: string }[];
  isPrivate: boolean;
  flagship: boolean;
  /** Key figures, shown as the jacket's specification list. */
  specs: [string, string][];
};

type RawGroup = { label: string; commits: number };
type RawMonth = { month: string; total: number; groups: RawGroup[] };

const MONTHS = (timeline as { months: RawMonth[] }).months;

function editionFor(labels: string[]): Edition {
  const series: { month: string; commits: number }[] = [];
  for (const m of MONTHS) {
    const c = m.groups.filter((g) => labels.includes(g.label)).reduce((s, g) => s + g.commits, 0);
    series.push({ month: m.month, commits: c });
  }
  const firstIdx = series.findIndex((s) => s.commits > 0);
  let lastIdx = series.length - 1;
  while (lastIdx > 0 && series[lastIdx].commits === 0) lastIdx--;
  const span = firstIdx < 0 ? [] : series.slice(firstIdx, lastIdx + 1);
  return {
    first: span[0]?.month ?? "",
    last: span[span.length - 1]?.month ?? "",
    commits: span.reduce((s, x) => s + x.commits, 0),
    months: span.filter((x) => x.commits > 0).length,
    series: span,
  };
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTH_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export function monthLabel(m: string, long = false) {
  const [y, mm] = m.split("-").map(Number);
  return `${(long ? MONTH_LONG : MONTH_NAMES)[mm - 1]} ${y}`;
}
export function editionRange(e: Edition) {
  if (!e.first) return "";
  if (e.first === e.last) return monthLabel(e.first);
  const [y1] = e.first.split("-");
  const [y2] = e.last.split("-");
  const a = y1 === y2 ? MONTH_NAMES[Number(e.first.split("-")[1]) - 1] : monthLabel(e.first);
  return `${a} – ${monthLabel(e.last)}`;
}
export const fmt = (n: number) => n.toLocaleString("en-US");

export const BOOKS: Book[] = [
  {
    slug: "claude-tracker",
    vol: 1,
    roman: "I",
    title: "claude-tracker",
    subtitle: "Counting a team's tokens without reading a word",
    blurb:
      "I built it for a team that shares Claude subscriptions and wants to see who uses what. A Rust CLI reads transcripts on each machine; only the counts ever leave it.",
    trim: { w: 136, h: 206 },
    groups: ["claude-tracker"],
    palette: { cover: "#b0503a", ink: "#f6e9d7", foil: "#f6e9d7", deep: "#8a3b29", end: "#efe2cf", tone: "#a6452f" },
    face: "var(--f-mono)",
    faceName: "IBM Plex Mono",
    stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
    links: [
      { label: "Source", href: "https://github.com/rish-kun/claude-tracker" },
      { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
    ],
    isPrivate: false,
    flagship: true,
    specs: [
      ["Leaves the machine", "Counts only"],
      ["Components", "CLI · API · dashboard · plugin"],
      ["Release targets", "4, SHA-256 checksummed"],
      ["Old clients", "426, usage held locally"],
    ],
  },
  {
    slug: "semantic-cache",
    vol: 2,
    roman: "II",
    title: "semantic-cache",
    subtitle: "A hundred thousand vectors in eleven milliseconds",
    blurb:
      "A C++20 cache that sits in front of an LLM API and answers repeat questions from memory. It is built around the unglamorous parts: a flat SIMD scan, a strict memory budget, and snapshots that are never overwritten when corrupt.",
    trim: { w: 128, h: 198 },
    groups: ["semantic-cache"],
    palette: { cover: "#131b2f", ink: "#e3cf9c", foil: "#e3cf9c", deep: "#43507e", end: "#e9e3d3", tone: "#2f3f6e" },
    face: "var(--f-bodoni)",
    faceName: "Bodoni Moda",
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    links: [{ label: "Source", href: "https://github.com/rish-kun/semantic-cache" }],
    isPrivate: false,
    flagship: true,
    specs: [
      ["Flat scan, 100k × 768", "~10.9 ms"],
      ["Over scalar", "2.99×"],
      ["Bandwidth held", "~26.3 GiB/s"],
      ["Eval set", "190 prompts, 50 hard negatives"],
    ],
  },
  {
    slug: "fest-backend",
    vol: 3,
    roman: "III",
    title: "The Fest Backend",
    subtitle: "Oasis & Apogee, BITS Pilani",
    blurb:
      "The Django backend behind registration, payments, QR entry and food ordering for my university's two big fests. It has to hold up on the days when everyone arrives at once.",
    trim: { w: 150, h: 226 },
    groups: ["BITS fest backends (Oasis & Apogee)"],
    palette: { cover: "#1f3c31", ink: "#ecf0d6", foil: "#f08a62", deep: "#2c5144", end: "#e8ecd9", tone: "#2c5a48" },
    face: "var(--f-shoulders)",
    faceName: "Big Shoulders",
    stack: ["Django", "Python", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
    links: [],
    isPrivate: true,
    flagship: false,
    specs: [
      ["Fest revenue handled", "₹2 Cr+"],
      ["Participants", "6,000+"],
      ["QR entry requests", "50,000+ across 100+ events"],
      ["Food orders", "50,000+"],
    ],
  },
  {
    slug: "five-thousand-beds",
    vol: 4,
    roman: "IV",
    title: "Five Thousand Beds",
    subtitle: "Hostel allocation as a knapsack, and other campus systems",
    blurb:
      "I modelled my university's official hostel allocation as a multiple-knapsack problem, and now build the student welfare portal and internal campus tools.",
    trim: { w: 140, h: 212 },
    groups: ["Campus systems (ERP, complaints)", "BITS student welfare portal"],
    palette: { cover: "#e9e1d0", ink: "#1d1b18", foil: "#b23b2b", deep: "#cfc4ae", end: "#f3eee3", tone: "#b23b2b" },
    face: "var(--f-cormorant)",
    faceName: "Cormorant Garamond",
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
    links: [],
    isPrivate: true,
    flagship: false,
    specs: [
      ["Students allocated", "5,000+"],
      ["Model", "Capacity-constrained multiple knapsack"],
      ["Now building", "Welfare portal · ERP · complaints"],
    ],
  },
  {
    slug: "harness",
    vol: 5,
    roman: "V",
    title: "The Harness",
    subtitle: "An agent that changes itself only when the evals agree",
    blurb:
      "A domain-agnostic Python harness where a proposer model suggests one change at a time to an agent, and a noise-calibrated gate decides whether it stays.",
    trim: { w: 138, h: 208 },
    groups: ["Coding-agent research"],
    palette: { cover: "#1c1c1e", ink: "#e8e5dd", foil: "#f0643f", deep: "#2e2e31", end: "#e6e2d9", tone: "#cf4c2b" },
    face: "var(--f-unbounded)",
    faceName: "Unbounded",
    stack: ["Python", "Sandboxing", "AI agents", "Evals"],
    links: [],
    isPrivate: true,
    flagship: false,
    specs: [
      ["Changes per step", "One"],
      ["Trust boundaries", "Host · core · per-task worker"],
      ["Data splits", "Search · validation · test"],
    ],
  },
  {
    slug: "hushnote",
    vol: 6,
    roman: "VI",
    title: "hushnote",
    subtitle: "A meeting notebook that has to cite its sources",
    blurb:
      "A local-first meeting notebook for Apple Silicon Macs. It records, transcribes and diarises on the device, and rejects any summary line it can't point back to the transcript.",
    trim: { w: 122, h: 186 },
    groups: ["hushnote"],
    palette: { cover: "#dcd8e6", ink: "#26244d", foil: "#6b5fd0", deep: "#c3bdd6", end: "#f1eff5", tone: "#5a4fc0" },
    face: "var(--f-serif)",
    faceName: "Newsreader",
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    links: [{ label: "Source", href: "https://github.com/rish-kun/hushnote" }],
    isPrivate: false,
    flagship: false,
    specs: [
      ["Audio", "48 kHz mono LPCM, per-take CAF"],
      ["Transcription passes", "Two (live, then full file)"],
      ["Uncited claims", "Rejected"],
    ],
  },
  {
    slug: "dealproof",
    vol: 7,
    roman: "VII",
    title: "DealProof",
    subtitle: "Every claim gets a source, or an honest verdict",
    blurb:
      "An acquisition-screening agent I built for ContextCon 05. It checks a seller's claims against outside records, and a human has to approve before it writes to anyone.",
    trim: { w: 144, h: 216 },
    groups: ["DealProof (ContextCon)"],
    palette: { cover: "#f0ece2", ink: "#2238a0", foil: "#1b1b1b", deep: "#dcd5c4", end: "#f6f3ec", tone: "#2238a0" },
    face: "var(--f-caslon)",
    faceName: "Libre Caslon Display",
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "PostgreSQL", "Cloud Run"],
    links: [
      { label: "Source", href: "https://github.com/rish-kun/contextcon" },
      { label: "Live app", href: "https://dealproof-web-527967664479.asia-south1.run.app" },
    ],
    isPrivate: false,
    flagship: false,
    specs: [
      ["Claim verdicts", "4 states"],
      ["Tests", "~770 (pytest)"],
      ["Worker leases", "60 s, SKIP LOCKED"],
    ],
  },
  {
    slug: "openlane",
    vol: 8,
    roman: "VIII",
    title: "Openlane",
    subtitle: "Five hundred and seventy-nine commits in October",
    blurb:
      "An eligibility-aware job and internship finder backed by live employer listings. A solo project, and the tallest bar on my whole commit history.",
    trim: { w: 132, h: 200 },
    groups: ["Openlane: job & internship finder"],
    palette: { cover: "#a8c3d8", ink: "#10304a", foil: "#ffffff", deep: "#8fb0c8", end: "#eef3f7", tone: "#2b6488" },
    face: "var(--f-syne)",
    faceName: "Syne",
    stack: ["Solo project", "Private repository"],
    links: [],
    isPrivate: true,
    flagship: false,
    specs: [
      ["Commits in October 2026", "579"],
      ["Visibility", "Private"],
    ],
  },
];

export const EDITIONS: Record<string, Edition> = Object.fromEntries(
  BOOKS.map((b) => [b.slug, editionFor(b.groups)]),
);

/** Spine thickness in mm: the square root of the commits, plus boards. */
export function thickness(b: Book) {
  return Math.round((12 + 1.05 * Math.sqrt(EDITIONS[b.slug].commits)) * 10) / 10;
}

export const bySlug = (slug: string) => BOOKS.find((b) => b.slug === slug);

export const TOTAL_COMMITS = MONTHS.reduce((s, m) => s + m.total, 0);
export const FIRST_MONTH = MONTHS.find((m) => m.total > 0)?.month ?? "2020-06";

/** Printer's key: a real-book detail. The lowest number shown is the printing. */
export function printersKey(months: number) {
  const low = Math.max(1, Math.min(10, months));
  return Array.from({ length: 10 - low + 1 }, (_, i) => 10 - i).join(" ");
}
