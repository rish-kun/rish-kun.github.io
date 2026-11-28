// Shared facts for the round-4 concept prototypes.
// Everything here comes from docs/copy/portfolio-copy.md and the project READMEs,
// rewritten in first person. No new facts.

export const links = {
  email: "mail.rishit.verma@gmail.com",
  mailto: "mailto:mail.rishit.verma@gmail.com",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  resume: "/resume.pdf",
  timeline: "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json",
  events: "https://api.github.com/users/rish-kun/events/public",
};

export type Project = {
  slug: string;
  name: string;
  alias?: string;
  year: string;
  flagship?: boolean;
  privateRepo?: boolean;
  line: string;
  details: string[];
  stack: string[];
  github?: string;
  live?: string;
};

export const projects: Project[] = [
  {
    slug: "claude-tracker",
    name: "claude-tracker",
    alias: "cctrack",
    year: "2026",
    flagship: true,
    line: "My team shares Claude subscriptions. I built the thing that shows where the plan goes, without anyone's prompts leaving their laptop.",
    details: [
      "A standalone Rust CLI parses Claude Code session transcripts locally and uploads token counts, model, speed and session metadata to a Go API on Neon Postgres. Prompts, responses and file contents never leave the machine.",
      "Login is Google OAuth, restricted to our Workspace domains or allowlisted emails. A Claude Code plugin (hooks and a skill) gates session work on being logged in and uploads usage after every turn.",
      "It supports shared CLIProxyAPI account pools, locally or over Tailscale. I approve and revoke per-device keys from the admin dashboard, and revocation is instant.",
      "CI runs all four components on every push: Go tests against Postgres 17, cargo test --locked, TypeScript with Vitest and Vite, and the plugin tests. Releases ship four macOS and Linux musl binaries with SHA-256 checksums. Older CLIs get 426 Upgrade Required and hold usage locally until they update.",
    ],
    stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
    github: "https://github.com/rish-kun/claude-tracker",
    live: "https://claude-tracker-inky.vercel.app",
  },
  {
    slug: "semantic-cache",
    name: "semantic-cache",
    alias: "llmcache",
    year: "2026",
    flagship: true,
    line: "An in-memory semantic cache in C++20 that sits in front of an LLM API. Exact match first, then a SIMD scan over prompt embeddings.",
    details: [
      "It checks normalised exact matches first, then scans prompt embeddings stored in one contiguous row-major block of floats with NEON and AVX2 dot-product kernels. On Apple Silicon, 100,000 768-d vectors scan in about 10.9 ms, 2.99× over scalar, holding about 26.3 GiB/s from 1,000 to 100,000 vectors.",
      "A deterministic memory budget is enforced with Greedy-Dual-Size eviction weighted by generation latency and token count. Evicted entries are removed transactionally from the entry store, exact index, vector index and priority heap.",
      "Warm state persists to a versioned, CRC-32 checksummed little-endian snapshot: temp file, flush and sync, atomic rename. Corrupt snapshots are left untouched, never overwritten.",
      "An offline replay eval harness runs 190 labelled prompts across 25 clusters, including 50 hard negatives like “sort a list in Python” vs “sort a list in C++”, split 15/10 for calibration and held-out testing.",
    ],
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    github: "https://github.com/rish-kun/semantic-cache",
  },
  {
    slug: "fest-backend",
    name: "BITS fest backend",
    alias: "Oasis & Apogee",
    year: "2025–2026",
    privateRepo: true,
    line: "The Django backend behind registration, payments, QR entry, notifications and food ordering for BITS Pilani's cultural and tech fests.",
    details: [
      "It handled ₹2 Cr+ in fest revenue and 6,000+ participants, a TOTP QR entry system serving 50,000+ requests across 100+ events, and a real-time Firestore food-ordering backend that processed 50,000+ orders.",
      "10,000+ transactional emails and dynamic FCM notifications went out through Amazon SES and Celery queues.",
      "It ran as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunnelled admin access, and Prometheus, Loki, Grafana and Sentry watching it.",
    ],
    stack: ["Django", "Python", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
  },
  {
    slug: "dealproof",
    name: "DealProof",
    alias: "ContextCon 05",
    year: "2026",
    line: "An acquisition-screening agent that checks seller claims against external records and won't email a seller until a named human approves.",
    details: [
      "It confirms the legal entity on corroborating identifiers before attaching records, then evaluates seller claims against live Crustdata and web sources into a cited claim ledger: supported, contradicted, cannot_verify, not_checked.",
      "The final disposition comes from deterministic policy rules, not LLM judgment, backed by about 770 pytest tests.",
      "Resumable PostgreSQL step workers (SELECT ... FOR UPDATE SKIP LOCKED, 60s leases), per-case credit budgets in a cost ledger, and named approval for immutable, idempotent send-once emails.",
    ],
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "PostgreSQL", "Cloud Run"],
    github: "https://github.com/rish-kun/contextcon",
    live: "https://dealproof-web-527967664479.asia-south1.run.app",
  },
  {
    slug: "hushnote",
    name: "Hushnote",
    year: "2026",
    line: "A local-first meeting notebook for Apple Silicon Macs: records system audio, transcribes and labels speakers on-device, and rejects any summary claim it can't cite.",
    details: [
      "It captures system audio through CoreAudio process taps, no virtual audio device, writing 48 kHz mono LPCM incrementally so a crash never leaves a zero-byte recording.",
      "Two WhisperKit passes (live while recording, then an accuracy-first pass after Stop), FluidAudio for speakers, and SQLite with FTS5 for search.",
      "Summaries run on a local llama-server or an optional cloud provider. Any claim that can't cite a transcript segment is rejected.",
    ],
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    github: "https://github.com/rish-kun/hushnote",
  },
  {
    slug: "campus-systems",
    name: "University admin systems",
    alias: "BITS Pilani",
    year: "2025–2026",
    privateRepo: true,
    line: "Hostel allocation for 5,000+ students, modelled as a capacity-constrained multiple-knapsack problem, plus the campus portals around it.",
    details: [
      "I modelled BITS Pilani's official hostel allocation as a multiple-knapsack problem, with Express.js APIs and MongoDB enforcing wing preferences and batch-specific occupancy rules.",
      "I'm building the Student Welfare Division portal redesign (React frontend, Go API), alongside a student services ERP and a complaints workflow.",
    ],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
  },
  {
    slug: "agent-harness",
    name: "Self-evolving agent harness",
    year: "2026",
    privateRepo: true,
    line: "A Python harness that improves an agent's plugins and loop, keeping a change only if it beats measured noise on paired evals.",
    details: [
      "A fixed agent loop runs over an ordered list of small plugins while a proposer model suggests one change at a time. A gate keeps the change only if it beats noise on paired tasks: same task, same seed.",
      "The core never names a domain, tool, language or answer format, and a grep test enforces that. Task semantics live in swappable evaluators.",
      "Three trust boundaries: a host CLI, a sandboxed core, and one sandboxed worker per task, with model and tool calls brokered by the host over JSON lines.",
    ],
    stack: ["Python", "Sandboxing", "AI agents", "Evals"],
  },
  {
    slug: "openlane",
    name: "Openlane",
    year: "2026",
    privateRepo: true,
    line: "An eligibility-aware job and internship finder backed by live employer inventories. Solo, and the biggest single bar on my commit timeline: 579 commits in October 2026.",
    details: [
      "It matches candidates against live employer listings while filtering on role eligibility.",
    ],
    stack: ["Solo project", "Private repository"],
  },
];

export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);

export function relTime(iso: string, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 90) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 36) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}
