/**
 * Projects. Add one by appending an object to `projects` — nothing else needs
 * to change: the index, the detail route and the home page read from here.
 * Order in this file is the order on the site.
 */

export type ProjectKind = "Developer tool" | "Systems" | "Production" | "AI agent" | "App";
export type ProjectStrand = "Backend" | "Infrastructure" | "AI agents";

export type ProjectLink = { label: string; href: string };
export type Stat = { value: string; label: string };

export type Project = {
  slug: string;
  title: string;
  /** Binary or package name, if it differs from the title. */
  alias?: string;
  year: string;
  kind: ProjectKind;
  strands: ProjectStrand[];
  /** Flagships lead the index and get a figure. */
  featured?: boolean;
  /** Private projects have no links; the site says so instead. */
  visibility: "public" | "private";
  /** One line for rows and tables. */
  summary: string;
  /** rich — a slightly longer deck for stories and the detail header. */
  deck: string;
  /** rich — "How it works", one paragraph per item. */
  how: string[];
  /** Real, sourced numbers only. */
  stats: Stat[];
  stack: string[];
  links: ProjectLink[];
};

export const projects: Project[] = [
  {
    slug: "claude-tracker",
    title: "claude-tracker",
    alias: "cctrack",
    year: "2026",
    kind: "Developer tool",
    strands: ["Backend", "Infrastructure"],
    featured: true,
    visibility: "public",
    summary:
      "Tracks Claude Code plan usage across a team sharing Claude subscriptions, with a Rust CLI, Go API, Postgres storage, React dashboard and a Claude Code plugin.",
    deck: "Tracks Claude Code plan usage across a team sharing Claude subscriptions. A Rust CLI parses session transcripts locally; only the counts are uploaded.",
    how: [
      "Parses local Claude Code session transcripts in a standalone Rust CLI (`cctrack`) and uploads token counts, model usage, speed, and session metadata to a Go API backed by Neon Postgres. Prompts, responses, and file contents never leave the machine.",
      "Authenticates users through Google OAuth restricted to configured Workspace domains or allowlisted emails. A Claude Code plugin (hooks and skill) gates session work on active login and uploads usage after every turn.",
      "Supports shared CLIProxyAPI account pools locally or over Tailscale, with per-device keys approved and revoked from the admin dashboard and instant token revocation.",
      "Runs CI across all four components on every push and pull request (Go tests against Postgres 17, `cargo test --locked`, TypeScript/Vitest/Vite, and plugin tests), and publishes four macOS and Linux musl release binaries with SHA-256 checksums. Older CLIs receive `426 Upgrade Required` and hold usage locally until updated.",
    ],
    stats: [
      { value: "4", label: "components tested on every push" },
      { value: "4", label: "release binaries, SHA-256 checksummed" },
    ],
    stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/claude-tracker" },
      { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
    ],
  },
  {
    slug: "semantic-cache",
    title: "semantic-cache",
    alias: "llmcache",
    year: "2026",
    kind: "Systems",
    strands: ["Infrastructure", "AI agents"],
    featured: true,
    visibility: "public",
    summary:
      "An in-memory semantic cache in C++20 in front of an OpenAI-compatible LLM API, built around contiguous SIMD vector search, cost-aware eviction and checksummed snapshots.",
    deck: "An in-memory semantic cache in C++20 in front of an OpenAI-compatible LLM API, built around contiguous SIMD vector search, cost-aware eviction and checksummed snapshots.",
    how: [
      "Checks normalized exact matches first, then runs a nearest-neighbor scan over prompt embeddings stored in `FlatVectorStore` — a single contiguous row-major `std::vector<float>` rather than per-entry heap allocations — using NEON and AVX2 dot-product kernels. On Apple Silicon (Release, NEON), scanning 100,000 768-d vectors takes ~10.9 ms (2.99× over scalar) and holds ~26.3 GiB/s from 1,000 to 100,000 vectors.",
      "Enforces a deterministic accounted memory budget with Greedy-Dual-Size (GDS) eviction weighted by generation latency and token count, transactionally removing evicted entries across the entry store, exact index, vector index, and priority heap.",
      "Persists warm cache state to a versioned, CRC-32 checksummed little-endian binary snapshot written via temp file, flush/sync, and atomic rename; corrupt or unreadable snapshots are left untouched rather than overwritten.",
      "Ships an offline replay eval harness over 190 labelled prompts across 25 clusters (including 50 hard negatives like `sort a list in Python` vs `sort a list in C++`) split 15/10 for threshold calibration and held-out testing across local embedding models.",
    ],
    stats: [
      { value: "10.9 ms", label: "to scan 100,000 768-d vectors" },
      { value: "2.99×", label: "NEON over scalar" },
      { value: "190", label: "labelled eval prompts" },
    ],
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
  },
  {
    slug: "bits-fest-backend",
    title: "BITS fest backend",
    year: "2025–2026",
    kind: "Production",
    strands: ["Backend", "Infrastructure"],
    visibility: "private",
    summary:
      "Production Django backend powering registration, payments, QR entry, notifications and food ordering for BITS Pilani’s cultural and technical fests.",
    deck: "Registration, payments, QR entry, notifications and food ordering for Oasis and APOGEE, BITS Pilani’s cultural and technical fests.",
    how: [
      "Handled ₹2 Cr+ in fest revenue and 6,000+ participants, plus a TOTP QR entry system serving 50,000+ requests across 100+ events and a real-time Firestore food-ordering backend processing 50,000+ orders.",
      "Automated 10,000+ transactional emails and dynamic FCM notifications through Amazon SES and Celery queues.",
      "Operated as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunneled admin access, and Prometheus, Loki, Grafana, and Sentry observability.",
    ],
    stats: [
      { value: "₹2 Cr+", label: "fest revenue handled" },
      { value: "6,000+", label: "participants" },
      { value: "50,000+", label: "food orders" },
    ],
    stack: ["Django", "Python", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
    links: [],
  },
  {
    slug: "university-admin-systems",
    title: "University admin systems",
    year: "2025–2026",
    kind: "Production",
    strands: ["Backend"],
    visibility: "private",
    summary: "Internal administrative and student-service platforms built for BITS Pilani campus operations.",
    deck: "Internal administrative and student-service platforms built for BITS Pilani campus operations: hostel allocation, the student welfare portal, an ERP and a complaints workflow.",
    how: [
      "Modeled BITS Pilani’s official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem, backed by Express.js APIs and MongoDB to enforce wing preferences and batch-specific occupancy rules.",
      "Building the Student Welfare Division portal redesign with a React frontend and Go API, alongside internal campus systems for student services ERP and a complaints workflow.",
    ],
    stats: [{ value: "5,000+", label: "students in hostel allocation" }],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
    links: [],
  },
  {
    slug: "agent-harness",
    title: "Self-evolving agent harness",
    year: "2026",
    kind: "AI agent",
    strands: ["AI agents"],
    visibility: "private",
    summary:
      "A domain-agnostic Python harness that iterates on an agent’s plugins and loop against paired noise-gated evals inside isolated sandboxes.",
    deck: "A domain-agnostic Python harness that iterates on an agent’s plugins and loop against paired, noise-gated evals inside isolated sandboxes.",
    how: [
      "Runs a fixed agent loop (the kernel) over an ordered list of small plugins while a proposer model reads prior runs and suggests one change at a time. A gate keeps a change only if it beats measured noise on paired tasks (same task, same seed, calibrated from repeated baseline runs); plugins change every iteration, while the kernel changes rarely — only after plugin search plateaus — under a higher bar.",
      "Enforces a domain-agnostic core with a grep test so the core never names a domain, tool, language, or answer format. Task semantics live in swappable evaluator modules (shipped with a toy evaluator and a codegen evaluator).",
      "Separates trust across three boundaries: a host CLI process, a sandboxed core, and one sandboxed worker per task. Model and tool calls are brokered by the host over JSON lines with allow-listed network egress.",
      "Splits data into search, validation, and test sets: the proposer never sees validation or test, and test runs only for the final report with every look logged. Supports Claude and any OpenAI-compatible backend (including local Ollama or vLLM), plus an offline mock-model demo.",
    ],
    stats: [],
    stack: ["Python", "Sandboxing", "AI Agents", "Evals"],
    links: [],
  },
  {
    slug: "hushnote",
    title: "Hushnote",
    year: "2026",
    kind: "App",
    strands: ["AI agents"],
    visibility: "public",
    summary:
      "Local-first meeting notebook for Apple Silicon Macs that records system audio, transcribes and diarizes on-device, and enforces strict citation checks on summaries.",
    deck: "A local-first meeting notebook for Apple Silicon Macs. It records system audio, transcribes and diarizes on-device, and rejects any summary claim it cannot cite.",
    how: [
      "Captures system audio directly via CoreAudio process taps without a virtual audio device, writing 48 kHz mono LPCM incrementally to numbered CAF takes so crashes never leave zero-byte recordings.",
      "Runs two WhisperKit passes (live streaming during capture, then an accuracy-first full-file pass after Stop), attributes speakers with FluidAudio, and indexes transcripts in SQLite (GRDB + FTS5).",
      "Supports local `llama-server` or optional cloud providers behind one summarizer protocol, rejecting any summary or Q&A claim that cannot cite a transcript segment.",
    ],
    stats: [],
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
  },
  {
    slug: "dealproof",
    title: "DealProof",
    year: "2026",
    kind: "AI agent",
    strands: ["AI agents", "Backend"],
    visibility: "public",
    summary:
      "Acquisition-target screening agent built for ContextCon 05 that verifies seller claims against external records and gates seller outreach on human approval.",
    deck: "An acquisition-target screening agent built for ContextCon 05. It verifies seller claims against external records and gates seller outreach on human approval.",
    how: [
      "Confirms legal entity identity on corroborating identifiers before attaching records, then evaluates seller claims against live Crustdata and web sources into a cited claim ledger (`supported`, `contradicted`, `cannot_verify`, `not_checked`).",
      "Uses deterministic policy rules rather than LLM judgment for the final disposition, backed by ~770 pytest tests.",
      "Runs resumable PostgreSQL step workers (`SELECT ... FOR UPDATE SKIP LOCKED` with 60s leases), enforces per-case credit budgets in a cost ledger, and requires named approval for immutable, idempotent send-once emails via Resend.",
    ],
    stats: [{ value: "~770", label: "pytest tests" }],
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "PostgreSQL", "Cloud Run"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/contextcon" },
      { label: "Live app", href: "https://dealproof-web-527967664479.asia-south1.run.app" },
    ],
  },
  {
    slug: "openlane",
    title: "Openlane",
    year: "2026",
    kind: "App",
    strands: ["Backend"],
    visibility: "private",
    summary: "Eligibility-aware job and internship finder backed by live employer inventories.",
    deck: "An eligibility-aware job and internship finder backed by live employer inventories.",
    how: [
      "Solo project representing the largest single workstream on the 2026 commit timeline (579 commits in October 2026), built to match candidates against live employer listings while filtering on role eligibility.",
    ],
    stats: [{ value: "579", label: "commits in October 2026" }],
    stack: ["Solo project", "Private repository"],
    links: [],
  },
];

export const projectHref = (slug: string) => `/projects/${slug}/`;

export function getProject(slug: string): Project {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`content/projects.ts: no project with slug "${slug}"`);
  return p;
}

export const featuredProjects = () => projects.filter((p) => p.featured);
export const otherProjects = () => projects.filter((p) => !p.featured);
