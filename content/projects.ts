/**
 * Every project, in display order. Adding a project is one object in this array;
 * the Projects index, its detail page (/projects/<slug>/) and Home's selected
 * work all derive from it. Copy traces to docs/copy/portfolio-copy.md.
 */

export type ProjectArea = "systems" | "agents" | "campus";
export type ProjectLink = { label: string; href: string };
export type ProjectNumber = { value: string; label: string };

export type Project = {
  slug: string;
  name: string;
  /** Binary or short name, e.g. "cctrack". */
  alias?: string;
  year: string;
  area: ProjectArea;
  /** Flagships get a still and lead the index. */
  flagship?: boolean;
  /** Home shows flagships as stills and `highlight` projects as a quiet row. */
  highlight?: boolean;
  visibility: "public" | "private";
  summary: string;
  /** Shorter line for rows and captions. Falls back to `summary`. */
  short?: string;
  /** "How it works", one paragraph per step. */
  how: string[];
  /** Real, sourced figures only. */
  numbers: ProjectNumber[];
  stack: string[];
  links: ProjectLink[];
  /** Slug in content/research, when a write-up exists. */
  research?: string;
};

export const projects: Project[] = [
  {
    slug: "claude-tracker",
    name: "claude-tracker",
    alias: "cctrack",
    year: "2026",
    area: "systems",
    flagship: true,
    visibility: "public",
    summary:
      "Tracks Claude Code plan usage across a team sharing Claude subscriptions, with a Rust CLI, Go API, Postgres storage, React dashboard, and a Claude Code plugin.",
    short:
      "Tracks Claude Code plan usage across a team sharing Claude subscriptions. A Rust CLI parses session transcripts locally; prompts, responses and file contents never leave the machine.",
    how: [
      "Parses local Claude Code session transcripts in a standalone Rust CLI (cctrack) and uploads token counts, model usage, speed, and session metadata to a Go API backed by Neon Postgres. Prompts, responses, and file contents never leave the machine.",
      "Authenticates users through Google OAuth restricted to configured Workspace domains or allowlisted emails. A Claude Code plugin (hooks and skill) gates session work on active login and uploads usage after every turn.",
      "Supports shared CLIProxyAPI account pools locally or over Tailscale, with per-device keys approved and revoked from the admin dashboard and instant token revocation.",
      "Runs CI across all four components on every push and pull request (Go tests against Postgres 17, cargo test --locked, TypeScript/Vitest/Vite, and plugin tests), and publishes four macOS and Linux musl release binaries with SHA-256 checksums. Older CLIs receive 426 Upgrade Required and hold usage locally until updated.",
    ],
    numbers: [
      { value: "4", label: "components tested in CI on every push" },
      { value: "4", label: "macOS and Linux musl release binaries, SHA-256 checksummed" },
      { value: "426", label: "Upgrade Required for older CLIs; usage is held locally" },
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
    area: "systems",
    flagship: true,
    visibility: "public",
    summary:
      "An in-memory semantic cache in C++20 sitting in front of an OpenAI-compatible LLM API, built around contiguous SIMD vector search, cost-aware eviction, and checksummed snapshots.",
    how: [
      "Checks normalized exact matches first, then runs a nearest-neighbor scan over prompt embeddings stored in FlatVectorStore, a single contiguous row-major std::vector<float> rather than per-entry heap allocations, using NEON and AVX2 dot-product kernels. On Apple Silicon (Release, NEON), scanning 100,000 768-d vectors takes ~10.9 ms (2.99× over scalar) and holds ~26.3 GiB/s from 1,000 to 100,000 vectors.",
      "Enforces a deterministic accounted memory budget with Greedy-Dual-Size (GDS) eviction weighted by generation latency and token count, transactionally removing evicted entries across the entry store, exact index, vector index, and priority heap.",
      "Persists warm cache state to a versioned, CRC-32 checksummed little-endian binary snapshot written via temp file, flush/sync, and atomic rename; corrupt or unreadable snapshots are left untouched rather than overwritten.",
      "Ships an offline replay eval harness over 190 labelled prompts across 25 clusters (including 50 hard negatives like “sort a list in Python” vs “sort a list in C++”) split 15/10 for threshold calibration and held-out testing across local embedding models.",
    ],
    numbers: [
      { value: "~10.9 ms", label: "to scan 100,000 768-d vectors (Apple Silicon, Release, NEON)" },
      { value: "2.99×", label: "over the scalar kernel" },
      { value: "~26.3 GiB/s", label: "held from 1,000 to 100,000 vectors" },
      { value: "190", label: "labelled eval prompts in 25 clusters, 50 hard negatives" },
    ],
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
    research: "semantic-cache-eval",
  },
  {
    slug: "fest-backend",
    name: "BITS fest backend",
    alias: "Oasis and APOGEE",
    year: "2025–2026",
    area: "campus",
    highlight: true,
    visibility: "private",
    summary:
      "Production Django backend powering registration, payments, QR entry, notifications, and food ordering for BITS Pilani’s cultural and technical fests.",
    short: "Registration, payments, QR entry and food ordering for Oasis and APOGEE.",
    how: [
      "Handled ₹2 Cr+ in fest revenue and 6,000+ participants, plus a TOTP QR entry system serving 50,000+ requests across 100+ events and a real-time Firestore food-ordering backend processing 50,000+ orders.",
      "Automated 10,000+ transactional emails and dynamic FCM notifications through Amazon SES and Celery queues.",
      "Operated as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunneled admin access, and Prometheus, Loki, Grafana, and Sentry observability.",
    ],
    numbers: [
      { value: "₹2 Cr+", label: "fest revenue" },
      { value: "6,000+", label: "participants" },
      { value: "50,000+", label: "orders" },
      { value: "100+", label: "events on TOTP QR entry" },
      { value: "10,000+", label: "transactional emails" },
    ],
    stack: ["Django", "Python", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
    links: [],
  },
  {
    slug: "university-admin-systems",
    name: "University admin systems",
    alias: "BITS Pilani",
    year: "2025–2026",
    area: "campus",
    visibility: "private",
    summary:
      "Internal administrative and student-service platforms built for BITS Pilani campus operations.",
    how: [
      "Modeled BITS Pilani’s official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem, backed by Express.js APIs and MongoDB to enforce wing preferences and batch-specific occupancy rules.",
      "Building the Student Welfare Division portal redesign with a React frontend and Go API, alongside internal campus systems for student services ERP and a complaints workflow.",
    ],
    numbers: [{ value: "5,000+", label: "students in the official hostel allocation" }],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
    links: [],
  },
  {
    slug: "self-evolving-harness",
    name: "Self-evolving agent harness",
    year: "2026",
    area: "agents",
    visibility: "private",
    summary:
      "A domain-agnostic Python harness that iterates on an agent’s plugins and loop against paired noise-gated evals inside isolated sandboxes.",
    how: [
      "Runs a fixed agent loop (the kernel) over an ordered list of small plugins while a proposer model reads prior runs and suggests one change at a time. A gate keeps a change only if it beats measured noise on paired tasks (same task, same seed, calibrated from repeated baseline runs); plugins change every iteration, while the kernel changes rarely, only after plugin search plateaus, under a higher bar.",
      "Enforces a domain-agnostic core with a grep test so the core never names a domain, tool, language, or answer format. Task semantics live in swappable evaluator modules (shipped with a toy evaluator and a codegen evaluator).",
      "Separates trust across three boundaries: a host CLI process, a sandboxed core, and one sandboxed worker per task. Model and tool calls are brokered by the host over JSON lines with allow-listed network egress.",
      "Splits data into search, validation, and test sets: the proposer never sees validation or test, and test runs only for the final report with every look logged. Supports Claude and any OpenAI-compatible backend (including local Ollama or vLLM), plus an offline mock-model demo.",
    ],
    numbers: [],
    stack: ["Python", "Sandboxing", "AI agents", "Evals"],
    links: [],
    research: "self-evolving-harness",
  },
  {
    slug: "hushnote",
    name: "Hushnote",
    year: "2026",
    area: "systems",
    visibility: "public",
    summary:
      "Local-first meeting notebook for Apple Silicon Macs that records system audio, transcribes and diarizes on-device, and enforces strict citation checks on summaries.",
    how: [
      "Captures system audio directly via CoreAudio process taps without a virtual audio device, writing 48 kHz mono LPCM incrementally to numbered CAF takes so crashes never leave zero-byte recordings.",
      "Runs two WhisperKit passes (live streaming during capture, then an accuracy-first full-file pass after Stop), attributes speakers with FluidAudio, and indexes transcripts in SQLite (GRDB + FTS5).",
      "Supports local llama-server or optional cloud providers behind one summarizer protocol, rejecting any summary or Q&A claim that cannot cite a transcript segment.",
    ],
    numbers: [
      { value: "48 kHz", label: "mono LPCM, written incrementally to numbered CAF takes" },
      { value: "2", label: "WhisperKit passes: live, then accuracy-first" },
    ],
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
  },
  {
    slug: "dealproof",
    name: "DealProof",
    year: "2026",
    area: "agents",
    visibility: "public",
    summary:
      "Acquisition-target screening agent built for ContextCon 05 that verifies seller claims against external records and gates seller outreach on human approval.",
    how: [
      "Confirms legal entity identity on corroborating identifiers before attaching records, then evaluates seller claims against live Crustdata and web sources into a cited claim ledger (supported, contradicted, cannot_verify, not_checked).",
      "Uses deterministic policy rules rather than LLM judgment for the final disposition, backed by ~770 pytest tests.",
      "Runs resumable PostgreSQL step workers (SELECT ... FOR UPDATE SKIP LOCKED with 60s leases), enforces per-case credit budgets in a cost ledger, and requires named approval for immutable, idempotent send-once emails via Resend.",
    ],
    numbers: [
      { value: "~770", label: "pytest tests behind the policy rules" },
      { value: "60 s", label: "leases on resumable Postgres step workers" },
    ],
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
    area: "agents",
    visibility: "private",
    summary: "Eligibility-aware job and internship finder backed by live employer inventories.",
    how: [
      "Solo project representing the largest single workstream on the 2026 commit timeline (579 commits in October 2026), built to match candidates against live employer listings while filtering on role eligibility.",
    ],
    numbers: [{ value: "579", label: "commits in October 2026" }],
    stack: ["Solo project", "Private repository"],
    links: [],
  },
];

export const flagships = projects.filter((p) => p.flagship);
export const highlights = projects.filter((p) => p.highlight);
export const otherProjects = projects.filter((p) => !p.flagship);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export const areaLabels: Record<ProjectArea, string> = {
  systems: "Systems",
  agents: "Agents",
  campus: "Campus",
};
