import { LINKS } from "@/lib/me";

export type ArtifactId = "projects" | "lookup" | "neon" | "bench" | "leaves" | "map";

export type Block =
  | { t: "h"; text: string }
  | { t: "p"; text: string }
  | { t: "tool"; name: string; arg: string; artifact: ArtifactId; ms: number };

export type QA = {
  id: string;
  /** The question as it appears in the conversation. */
  q: string;
  /** Free-typed questions are routed here when they match. */
  match: RegExp;
  blocks: Block[];
  follow: string[];
};

export const ARTIFACT_TITLE: Record<ArtifactId, string> = {
  projects: "projects",
  lookup: "lookup.diagram",
  neon: "dot_product_neon.cpp",
  bench: "bench_vector_scan",
  leaves: "what-leaves.json",
  map: "tokyo → pilani",
};

export const GREETING: Block[] = [
  { t: "h", text: "Hi, I'm Rishit." },
  {
    t: "p",
    text: "I build backends, the infrastructure they run on, and AI agents with guardrails and evals. I grew up in Tokyo, and these days I live on campus at BITS Pilani, where I study computer science.",
  },
  { t: "tool", name: "list_projects", arg: "", artifact: "projects", ms: 700 },
  {
    t: "p",
    text: "I've pulled up my projects, or you can ask me something. I wrote every answer on this page myself, so there is no model here to make things up about me.",
  },
];

export const QAS: QA[] = [
  {
    id: "building",
    q: "What are you building?",
    match: /build|working on|now|current|lately|doing/i,
    blocks: [
      {
        t: "p",
        text: "Right now I'm exploring agentic engineering and MLOps. In practice that means building tools around coding agents, then measuring whether they work.",
      },
      {
        t: "p",
        text: "Start with two. **claude-tracker** tracks Claude Code usage across a team that shares subscriptions: a Rust CLI, a Go API, Postgres and a React dashboard. **semantic-cache** is a C++20 cache that sits in front of an LLM API.",
      },
      { t: "tool", name: "list_projects", arg: "", artifact: "projects", ms: 600 },
      {
        t: "p",
        text: "On campus I'm leading APOGEE '27 operations as a CoSTAAn and shipping internal portals for BITS Pilani.",
      },
    ],
    follow: ["Show me semantic-cache", "How does claude-tracker work?"],
  },
  {
    id: "cache",
    q: "Show me semantic-cache",
    match: /cache|simd|neon|avx|c\+\+|cpp|vector|embedding|llmcache/i,
    blocks: [
      {
        t: "p",
        text: "**semantic-cache** sits in front of an LLM API. It looks for an exact match first, then searches prompt embeddings for a near neighbour, and calls the LLM only when both miss.",
      },
      { t: "tool", name: "open_diagram", arg: "llmcache/lookup", artifact: "lookup", ms: 900 },
      {
        t: "p",
        text: "The search is a flat scan, on purpose. Every embedding lives in one contiguous block of floats, so a NEON or AVX2 dot-product kernel can walk it in a straight line.",
      },
      { t: "tool", name: "read_file", arg: "src/math/dot_product_neon.cpp", artifact: "neon", ms: 800 },
      {
        t: "p",
        text: "On an Apple Silicon MacBook Air that scans 100,000 vectors of 768 dimensions in about 10.9 ms, which is 2.99× the scalar loop. Embedding the prompt takes 90 to 100 ms, so search isn't the bottleneck, and I kept the flat store instead of reaching for an approximate index.",
      },
      { t: "tool", name: "run", arg: "./build-release/bench_vector_scan", artifact: "bench", ms: 1300 },
      {
        t: "p",
        text: "And here is what I don't claim. I tested three local embedding models on 190 labelled prompts, 50 of them hard negatives like `sort a list in Python` against `sort a list in C++`. None cleared my bar of zero false hits with at least 20% recall, so I don't quote a hit rate anywhere. [The code is on GitHub](" +
          LINKS.cache +
          ").",
      },
    ],
    follow: ["How does claude-tracker work?", "What's the biggest thing you've run?"],
  },
  {
    id: "tracker",
    q: "How does claude-tracker work?",
    match: /track|cctrack|claude|usage|rust|go\b|dashboard|privacy/i,
    blocks: [
      {
        t: "p",
        text: "**claude-tracker** (the CLI is called `cctrack`) tracks Claude Code plan usage across a team that shares Claude subscriptions.",
      },
      {
        t: "p",
        text: "A Rust CLI parses the session transcripts on your machine and uploads counts only: tokens, model, speed and session metadata. Prompts, responses and file contents never leave.",
      },
      { t: "tool", name: "inspect_upload", arg: "apps/cli/src/wire.rs", artifact: "leaves", ms: 900 },
      {
        t: "p",
        text: "A Claude Code plugin gates work on login and syncs after every turn. The API is Go on Postgres, sign-in is Google OAuth limited to the domains you allow, and an admin can revoke a device's token at once.",
      },
      {
        t: "p",
        text: "CI tests all four components on every push, and each release ships four macOS and Linux binaries with SHA-256 checksums. It's [on GitHub](" +
          LINKS.tracker +
          "), with a [live dashboard](" +
          LINKS.trackerLive +
          ").",
      },
    ],
    follow: ["Show me semantic-cache", "Where did you grow up?"],
  },
  {
    id: "tokyo",
    q: "Where did you grow up?",
    match: /grow|grew|from|tokyo|japan|home|family|hobby|hobbies|fun|outside|free time|who are you|about/i,
    blocks: [
      { t: "p", text: "Tokyo. I grew up there, and my family still lives there." },
      { t: "tool", name: "open_map", arg: "tokyo → pilani", artifact: "map", ms: 800 },
      { t: "p", text: "Now I live on campus at BITS Pilani, in Rajasthan." },
      {
        t: "p",
        text: "Away from the keyboard it's running and the gym, cooking, planning trips, finding new music, and hunting down deals on gadgets and clothes.",
      },
    ],
    follow: ["What are you building?", "How do I reach you?"],
  },
  {
    id: "prod",
    q: "What's the biggest thing you've run?",
    match: /biggest|production|prod|scale|fest|oasis|apogee|dvm|django|experience|intern|job/i,
    blocks: [
      {
        t: "p",
        text: "The fest backends. With DVM, the Department of Visual Media, I run the Django backend behind Oasis and APOGEE, BITS Pilani's cultural and technical fests.",
      },
      {
        t: "p",
        text: "It has handled **₹2 Cr+** in revenue and **6,000+** participants: registration, payments, a TOTP QR entry system that served 50,000+ requests across 100+ events, and a Firestore food-ordering backend that took 50,000+ orders.",
      },
      {
        t: "p",
        text: "It runs as Docker services behind NGINX and Cloudflare, with Prometheus, Loki, Grafana and Sentry watching. The code is private, so I can't link it.",
      },
    ],
    follow: ["Show me semantic-cache", "How do I reach you?"],
  },
  {
    id: "contact",
    q: "How do I reach you?",
    match: /reach|contact|email|mail|hire|resume|cv|linkedin|github|talk/i,
    blocks: [
      {
        t: "p",
        text: "Email is best: [" +
          LINKS.emailText +
          "](" +
          LINKS.email +
          "). I'm also on [GitHub](" +
          LINKS.github +
          ") and [LinkedIn](" +
          LINKS.linkedin +
          "), and here is my [resume (PDF)](" +
          LINKS.resume +
          ").",
      },
    ],
    follow: ["What are you building?", "Show me semantic-cache"],
  },
  {
    id: "projects",
    q: "Just show me the projects",
    match: /project|work|portfolio|list|skim|everything/i,
    blocks: [
      { t: "tool", name: "list_projects", arg: "", artifact: "projects", ms: 400 },
      { t: "p", text: "Here they are. The first two are the ones I'd start with." },
    ],
    follow: ["Show me semantic-cache", "How does claude-tracker work?"],
  },
];

export const FALLBACK: QA = {
  id: "fallback",
  q: "",
  match: /$^/,
  blocks: [
    {
      t: "p",
      text: "I didn't write an answer for that one. There is no model behind this page, only things I typed out ahead of time. Try one of these.",
    },
  ],
  follow: ["What are you building?", "Show me semantic-cache", "Where did you grow up?"],
};

export const CHIPS = [
  "What are you building?",
  "Show me semantic-cache",
  "How does claude-tracker work?",
  "Where did you grow up?",
  "What's the biggest thing you've run?",
  "How do I reach you?",
];

export function route(text: string): QA {
  const exact = QAS.find((qa) => qa.q.toLowerCase() === text.trim().toLowerCase());
  if (exact) return exact;
  // Specific answers are listed before the catch-all project list, so the first match wins.
  return QAS.find((qa) => qa.match.test(text)) ?? FALLBACK;
}

/* ── tiny inline markup: **bold**, `code`, [label](href) ── */
export type Seg = { text: string; b?: boolean; code?: boolean; href?: string };

export function parse(md: string): Seg[] {
  const out: Seg[] = [];
  const re = /\*\*(.+?)\*\*|`(.+?)`|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md))) {
    if (m.index > last) out.push({ text: md.slice(last, m.index) });
    if (m[1]) out.push({ text: m[1], b: true });
    else if (m[2]) out.push({ text: m[2], code: true });
    else out.push({ text: m[3], href: m[4] });
    last = m.index + m[0].length;
  }
  if (last < md.length) out.push({ text: md.slice(last) });
  return out;
}

export function wordCount(segs: Seg[]): number {
  return segs.reduce((n, s) => n + s.text.split(/(?<=\s)/).length, 0);
}

/** The first `n` words of a parsed paragraph, keeping the markup intact. */
export function take(segs: Seg[], n: number): Seg[] {
  const out: Seg[] = [];
  let left = n;
  for (const s of segs) {
    if (left <= 0) break;
    const words = s.text.split(/(?<=\s)/);
    if (words.length <= left) {
      out.push(s);
      left -= words.length;
    } else {
      out.push({ ...s, text: words.slice(0, left).join("") });
      left = 0;
    }
  }
  return out;
}
