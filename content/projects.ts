/**
 * All projects. Adding one = adding one object to `projects` below.
 * Source of truth for every fact: docs/copy/portfolio-copy.md (which cites the
 * repo READMEs and the resume). Do not add numbers that are not there.
 */

export type ProjectKind = "Systems" | "Developer tool" | "Agents" | "Production" | "App";

/**
 * The evidence figure shown in the aside of a row: one sourced number.
 * Use value "—" when there is no number to stand behind; never invent one.
 * Keep `value` ≤ 10 characters and `caption` ≤ 26 characters so it fits 208px.
 */
export type Evidence = { value: string; caption: string };

export type ProjectLink = { label: string; href: string };

export type Project = {
  slug: string;
  name: string;
  /** Binary / package name if it differs, e.g. `cctrack`. */
  alias?: string;
  year: string;
  kind: ProjectKind;
  /** Private projects have no public link; rows say “Private”. */
  visibility: "public" | "private";
  /** “Start here” group on /projects/. */
  flagship?: boolean;
  /** Shown on Home under Selected work, in this order. */
  selected?: boolean;
  /** One sentence for rows. */
  blurb: string;
  /** The full one-line summary for the detail page. */
  summary: string;
  evidence: Evidence;
  /** “How it works” — one paragraph per item. */
  how: string[];
  /** Real figures only: [value, what it measures]. */
  numbers?: [value: string, label: string][];
  stack: string[];
  links: ProjectLink[];
};

export const projects: Project[] = [
  {
    slug: "claude-tracker",
    name: "claude-tracker",
    alias: "cctrack",
    year: "2026",
    kind: "Developer tool",
    visibility: "public",
    flagship: true,
    selected: true,
    blurb:
      "Tracks Claude Code plan usage across a team sharing Claude subscriptions. Prompts, responses and file contents never leave the machine.",
    summary:
      "Tracks Claude Code plan usage across a team sharing Claude subscriptions, with a Rust CLI, Go API, Postgres storage, React dashboard, and a Claude Code plugin.",
    evidence: { value: "0", caption: "prompts leave the machine" },
    how: [
      "A standalone Rust CLI (`cctrack`) parses local Claude Code session transcripts and uploads token counts, model usage, speed, and session metadata to a Go API backed by Neon Postgres. Prompts, responses, and file contents never leave the machine.",
      "Users authenticate through Google OAuth restricted to configured Workspace domains or allowlisted emails. A Claude Code plugin (hooks and skill) gates session work on active login and uploads usage after every turn.",
      "It supports shared CLIProxyAPI account pools locally or over Tailscale, with per-device keys approved and revoked from the admin dashboard and instant token revocation.",
      "CI runs across all four components on every push and pull request (Go tests against Postgres 17, `cargo test --locked`, TypeScript/Vitest/Vite, and plugin tests), and publishes four macOS and Linux musl release binaries with SHA-256 checksums. Older CLIs receive `426 Upgrade Required` and hold usage locally until updated.",
    ],
    numbers: [
      ["4", "components tested in CI on every push and pull request"],
      ["4", "macOS and Linux musl release binaries, each with a SHA-256 checksum"],
      ["0", "prompts, responses or file contents uploaded"],
    ],
    stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/claude-tracker" },
      { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
    ],
  },
  {
    slug: "semantic-cache",
    name: "semantic-cache",
    alias: "llmcache",
    year: "2026",
    kind: "Systems",
    visibility: "public",
    flagship: true,
    selected: true,
    blurb:
      "An in-memory semantic cache in C++20 that sits in front of an OpenAI-compatible LLM API, built around contiguous SIMD vector search.",
    summary:
      "An in-memory semantic cache in C++20 sitting in front of an OpenAI-compatible LLM API, built around contiguous SIMD vector search, cost-aware eviction, and checksummed snapshots.",
    evidence: { value: "~10.9 ms", caption: "to scan 100,000 × 768-d" },
    how: [
      "It checks normalized exact matches first, then runs a nearest-neighbor scan over prompt embeddings stored in `FlatVectorStore`, a single contiguous row-major `std::vector<float>` rather than per-entry heap allocations, using NEON and AVX2 dot-product kernels. On Apple Silicon (Release, NEON), scanning 100,000 768-d vectors takes ~10.9 ms (2.99× over scalar) and holds ~26.3 GiB/s from 1,000 to 100,000 vectors.",
      "It enforces a deterministic accounted memory budget with Greedy-Dual-Size (GDS) eviction weighted by generation latency and token count, transactionally removing evicted entries across the entry store, exact index, vector index, and priority heap.",
      "Warm cache state persists to a versioned, CRC-32 checksummed little-endian binary snapshot written via temp file, flush/sync, and atomic rename; corrupt or unreadable snapshots are left untouched rather than overwritten.",
      "It ships an offline replay eval harness over 190 labelled prompts across 25 clusters (including 50 hard negatives like `sort a list in Python` vs `sort a list in C++`), split 15/10 for threshold calibration and held-out testing across local embedding models.",
    ],
    numbers: [
      ["~10.9 ms", "to scan 100,000 768-d vectors (Apple Silicon, Release, NEON)"],
      ["2.99×", "over the scalar kernel on the same scan"],
      ["~26.3 GiB/s", "held from 1,000 to 100,000 vectors"],
      ["190", "labelled eval prompts across 25 clusters, 50 of them hard negatives"],
    ],
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
  },
  {
    slug: "bits-fest-backend",
    name: "BITS fest backend",
    year: "2025–2026",
    kind: "Production",
    visibility: "private",
    selected: true,
    blurb:
      "The production Django backend behind registration, payments, QR entry, notifications and food ordering for BITS Pilani’s cultural and technical fests.",
    summary:
      "Production Django backend powering registration, payments, QR entry, notifications, and food ordering for BITS Pilani’s cultural and technical fests, Oasis and APOGEE.",
    evidence: { value: "₹2 Cr+", caption: "fest revenue handled" },
    how: [
      "Handled ₹2 Cr+ in fest revenue and 6,000+ participants, plus a TOTP QR entry system serving 50,000+ requests across 100+ events and a real-time Firestore food-ordering backend processing 50,000+ orders.",
      "Automated 10,000+ transactional emails and dynamic FCM notifications through Amazon SES and Celery queues.",
      "Operated as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunneled admin access, and Prometheus, Loki, Grafana, and Sentry observability.",
    ],
    numbers: [
      ["₹2 Cr+", "in fest revenue"],
      ["6,000+", "participants"],
      ["50,000+", "QR entry requests across 100+ events"],
      ["50,000+", "food orders processed"],
      ["10,000+", "transactional emails sent"],
    ],
    stack: ["Django", "Python", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
    links: [],
  },
  {
    slug: "university-admin-systems",
    name: "University admin systems",
    year: "2025–2026",
    kind: "Production",
    visibility: "private",
    blurb:
      "Internal administrative and student-service platforms for BITS Pilani campus operations, including the official hostel allocation.",
    summary:
      "Internal administrative and student-service platforms built for BITS Pilani campus operations.",
    evidence: { value: "5,000+", caption: "students in hostel allocation" },
    how: [
      "Modeled BITS Pilani’s official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem, backed by Express.js APIs and MongoDB to enforce wing preferences and batch-specific occupancy rules.",
      "Building the Student Welfare Division portal redesign with a React frontend and Go API, alongside internal campus systems for student services ERP and a complaints workflow.",
    ],
    numbers: [["5,000+", "students in the official hostel allocation"]],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
    links: [],
  },
  {
    slug: "self-evolving-agent-harness",
    name: "Self-evolving agent harness",
    year: "2026",
    kind: "Agents",
    visibility: "private",
    blurb:
      "A domain-agnostic Python harness that iterates on an agent’s plugins and loop against paired, noise-gated evals inside isolated sandboxes.",
    summary:
      "A domain-agnostic Python harness that iterates on an agent’s plugins and loop against paired noise-gated evals inside isolated sandboxes.",
    evidence: { value: "—", caption: "no results claimed yet" },
    how: [
      "It runs a fixed agent loop (the kernel) over an ordered list of small plugins while a proposer model reads prior runs and suggests one change at a time. A gate keeps a change only if it beats measured noise on paired tasks (same task, same seed, calibrated from repeated baseline runs); plugins change every iteration, while the kernel changes rarely, only after plugin search plateaus, under a higher bar.",
      "A grep test enforces a domain-agnostic core, so the core never names a domain, tool, language, or answer format. Task semantics live in swappable evaluator modules (shipped with a toy evaluator and a codegen evaluator).",
      "Trust is separated across three boundaries: a host CLI process, a sandboxed core, and one sandboxed worker per task. Model and tool calls are brokered by the host over JSON lines with allow-listed network egress.",
      "Data is split into search, validation, and test sets: the proposer never sees validation or test, and test runs only for the final report with every look logged. It supports Claude and any OpenAI-compatible backend (including local Ollama or vLLM), plus an offline mock-model demo.",
    ],
    stack: ["Python", "Sandboxing", "AI Agents", "Evals"],
    links: [],
  },
  {
    slug: "hushnote",
    name: "Hushnote",
    year: "2026",
    kind: "App",
    visibility: "public",
    blurb:
      "A local-first meeting notebook for Apple Silicon Macs that records system audio, transcribes and diarizes on-device, and rejects summary claims it cannot cite.",
    summary:
      "Local-first meeting notebook for Apple Silicon Macs that records system audio, transcribes and diarizes on-device, and enforces strict citation checks on summaries.",
    evidence: { value: "2", caption: "on-device transcription passes" },
    how: [
      "It captures system audio directly via CoreAudio process taps without a virtual audio device, writing 48 kHz mono LPCM incrementally to numbered CAF takes so crashes never leave zero-byte recordings.",
      "It runs two WhisperKit passes (live streaming during capture, then an accuracy-first full-file pass after Stop), attributes speakers with FluidAudio, and indexes transcripts in SQLite (GRDB + FTS5).",
      "It supports local `llama-server` or optional cloud providers behind one summarizer protocol, rejecting any summary or Q&A claim that cannot cite a transcript segment.",
    ],
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
  },
  {
    slug: "dealproof",
    name: "DealProof",
    year: "2026",
    kind: "Agents",
    visibility: "public",
    blurb:
      "An acquisition-target screening agent that verifies seller claims against external records and gates seller outreach on human approval.",
    summary:
      "Acquisition-target screening agent built for ContextCon 05 that verifies seller claims against external records and gates seller outreach on human approval.",
    evidence: { value: "~770", caption: "pytest tests behind the rules" },
    how: [
      "It confirms legal entity identity on corroborating identifiers before attaching records, then evaluates seller claims against live Crustdata and web sources into a cited claim ledger (`supported`, `contradicted`, `cannot_verify`, `not_checked`).",
      "The final disposition uses deterministic policy rules rather than LLM judgment, backed by ~770 pytest tests.",
      "It runs resumable PostgreSQL step workers (`SELECT ... FOR UPDATE SKIP LOCKED` with 60s leases), enforces per-case credit budgets in a cost ledger, and requires named approval for immutable, idempotent send-once emails via Resend.",
    ],
    numbers: [["~770", "pytest tests"]],
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "PostgreSQL", "Cloud Run"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/contextcon" },
      { label: "Live app", href: "https://dealproof-web-527967664479.asia-south1.run.app" },
    ],
  },
  {
    slug: "openlane",
    name: "Openlane",
    year: "2026",
    kind: "App",
    visibility: "private",
    blurb: "An eligibility-aware job and internship finder backed by live employer inventories.",
    summary: "Eligibility-aware job and internship finder backed by live employer inventories.",
    evidence: { value: "579", caption: "commits in October 2026" },
    how: [
      "A solo project and the largest single workstream on my 2026 commit timeline (579 commits in October 2026), built to match candidates against live employer listings while filtering on role eligibility.",
    ],
    numbers: [["579", "commits in October 2026"]],
    stack: ["Solo project", "Private repository"],
    links: [],
  },
];

export const flagships = projects.filter((p) => p.flagship);
export const others = projects.filter((p) => !p.flagship);
export const selectedProjects = projects.filter((p) => p.selected);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** “Rust · Go · PostgreSQL · 2026” — the mono line under a row. Pass year=false where the year has its own column. */
export function projectMeta(p: Project, max = 3, year = true): string {
  const parts = p.stack[0] === "Solo project" ? [] : p.stack.slice(0, max);
  return [...parts, ...(p.visibility === "private" ? ["Private"] : []), ...(year ? [nowrapYear(p.year)] : [])].join(" · ");
}

/** Word joiners keep “2025–2026” on one line. */
export function nowrapYear(year: string): string {
  return year.replace("–", "\u2060–\u2060");
}
