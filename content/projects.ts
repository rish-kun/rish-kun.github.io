/**
 * Projects. Add one by appending an object to `projects`; the index, the
 * sidebar (when `pinned`), Home (when `featured`) and ⌘K all read this file.
 * See CONTENT.md.
 */

export type ProjectArea = "Backend" | "Infrastructure" | "AI agents" | "Developer tools" | "Apps";

export interface Metric {
  /** The number as shown, e.g. "~10.9 ms". */
  value: string;
  /** What it measures, written to follow the value. */
  label: string;
  /** Where the number comes from. Required: no source, no metric. */
  source: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: string;
  name: string;
  /** CLI or binary name, shown in mono next to the name. */
  command?: string;
  year: string;
  /** One or two sentences. */
  summary: string;
  /** One short line for tables, the sidebar and search. */
  short: string;
  /** What it does for the people using it, in plain words. A listing shows it when the project has no tension line (components/projects/extras.ts). */
  benefit?: string;
  /** Index into `metrics` of the one number shown beside the benefit. Defaults to the first. */
  proof?: number;
  areas: ProjectArea[];
  visibility: "public" | "private";
  /** The two I point people at first. */
  flagship?: boolean;
  /** Listed under Projects in the sidebar. */
  pinned?: boolean;
  /** Shown in "Selected work" on Home. */
  featured?: boolean;
  /**
   * The one featured project Home tells as a story: its cover, its tension
   * line and its decision record. Set it on one project that is `featured`
   * and has a decision record (components/projects/extras.ts).
   */
  lead?: boolean;
  /** How it works, one paragraph per item. */
  details: string[];
  metrics: Metric[];
  stack: string[];
  links: ProjectLink[];
  /** Slugs of related research entries. */
  research?: string[];
}

export const projects: Project[] = [
  {
    slug: "claude-tracker",
    name: "claude-tracker",
    command: "cctrack",
    year: "2026",
    summary:
      "Tracks Claude Code plan usage for a team sharing Claude subscriptions: Rust CLI, Go API, Postgres, React dashboard, and Claude Code plugin.",
    short: "Claude Code usage tracking for teams sharing subscriptions.",
    benefit: "Tracks shared Claude Code subscription usage per person, device, and session.",
    areas: ["Developer tools", "Backend"],
    visibility: "public",
    flagship: true,
    pinned: true,
    featured: true,
    details: [
      "Parses local Claude Code session transcripts in a standalone Rust CLI (cctrack) and uploads token counts, model usage, speed, and session metadata (plus an optional 1–2 line session summary) to a Go API backed by Neon Postgres. Raw prompts, responses, and file contents never leave the machine.",
      "Authenticates users through Google OAuth restricted to configured Workspace domains or allowlisted emails. A Claude Code plugin (hooks and skill) gates session work on active login and uploads usage after every turn.",
      "Supports shared CLIProxyAPI account pools locally or over Tailscale, with per-device keys approved and revoked from the admin dashboard and instant token revocation.",
      "Runs CI across all four components on every push to main and every pull request (Go tests against Postgres 17, cargo test --locked, TypeScript/Vitest/Vite, and plugin tests), and publishes four macOS and Linux musl release binaries with SHA-256 checksums. Older CLIs receive 426 Upgrade Required and hold usage locally until updated.",
    ],
    metrics: [
      {
        value: "0",
        label: "raw prompts, responses, or file contents leave the machine",
        source: "claude-tracker · docs/setup.md, “What is collected”",
      },
      {
        value: "4 components",
        label: "tested in CI on every push to main and PR",
        source: "claude-tracker · .github/workflows/ci.yml",
      },
      {
        value: "4 binaries",
        label: "macOS and Linux musl, with SHA-256 checksums",
        source: "claude-tracker · .github/workflows/release.yml",
      },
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
    command: "llmcache",
    year: "2026",
    summary:
      "In-memory C++20 semantic cache for OpenAI-compatible chat-completions endpoints with contiguous SIMD vector search, cost-aware eviction, and checksummed snapshots.",
    short: "C++20 semantic cache for LLM responses with SIMD search.",
    benefit: "Answers repeat and near-repeat prompts from memory before calling the LLM.",
    areas: ["Infrastructure"],
    visibility: "public",
    flagship: true,
    pinned: true,
    featured: true,
    lead: true,
    details: [
      "Checks normalized exact matches first, then runs a nearest-neighbour scan over prompt embeddings stored in FlatVectorStore, a single contiguous row-major std::vector<float> rather than per-entry heap allocations, using NEON and AVX2 dot-product kernels. On Apple Silicon (Release, NEON), scanning 100,000 768-d vectors takes ~10.9 ms (2.99× over scalar) at 26.1 GiB/s. In a separate layout comparison, the contiguous block holds 26.3–26.4 GiB/s from 1,000 to 100,000 vectors.",
      "Enforces a deterministic accounted memory budget with Greedy-Dual-Size (GDS) eviction weighted by generation latency and token count, transactionally removing evicted entries across the entry store, exact index, vector index, and priority heap.",
      "Persists warm cache state to a versioned, CRC-32 checksummed little-endian binary snapshot written via temp file, flush/sync, and atomic rename; corrupt or unreadable snapshots are left untouched rather than overwritten.",
      "Ships an offline replay eval harness over 190 labelled prompts across 25 clusters (including 50 hard negatives like “sort a list in Python” vs “sort a list in C++”) split 15/10 for threshold calibration and held-out testing across local embedding models.",
    ],
    metrics: [
      {
        value: "~10.9 ms",
        label: "to scan 100,000 768-d vectors on NEON",
        source: "semantic-cache · README.md, “Vector search performance”",
      },
      {
        value: "2.99×",
        label: "over the scalar dot-product kernel",
        source: "semantic-cache · README.md, “Vector search performance”",
      },
      {
        value: "190 prompts",
        label: "in offline eval (50 hard negatives)",
        source: "semantic-cache · README.md, “The eval harness”",
      },
    ],
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
    research: ["evaluating-semantic-caching"],
  },
  {
    slug: "bits-fest-backend",
    name: "BITS fest backend",
    year: "2025–2026",
    summary:
      "Production Django backend that powered registration, payments, QR entry, notifications, and food ordering for BITS Pilani’s cultural and technical fests, Oasis and Apogee.",
    short: "Registration, payments, QR entry, and food ordering for Oasis and Apogee.",
    benefit: "Powered registration, payments, QR entry, and food ordering for Oasis and Apogee.",
    areas: ["Backend", "Infrastructure"],
    visibility: "private",
    pinned: true,
    featured: true,
    details: [
      "Handled ₹2 Cr+ in fest revenue and 6,000+ participants, plus a TOTP QR entry system serving 50,000+ requests across 100+ events and a real-time Firestore food-ordering backend processing 50,000+ orders.",
      "Automated 10,000+ transactional emails and dynamic FCM notifications through Amazon SES and Celery queues.",
      "Operated as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunnelled admin access, and Prometheus, Loki, Grafana, and Sentry observability.",
    ],
    metrics: [
      {
        value: "₹2 Cr+",
        label: "in fest revenue handled",
        source: "Resume · Production Backend for BITS Festivals (stated there as $240K+)",
      },
      { value: "6,000+", label: "participants registered", source: "Resume · Production Backend for BITS Festivals" },
      {
        value: "50,000+",
        label: "food orders processed via Firestore",
        source: "Resume · Production Backend for BITS Festivals",
      },
    ],
    stack: ["Django", "Python", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
    links: [],
  },
  {
    slug: "university-admin-systems",
    name: "University admin systems",
    year: "2025–2026",
    summary: "Internal administrative and student-service platforms for BITS Pilani campus operations.",
    short: "Hostel allocation, student welfare portal, ERP, and complaints.",
    areas: ["Backend"],
    visibility: "private",
    details: [
      "Modelled BITS Pilani’s official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem, backed by Express.js APIs and MongoDB to enforce wing preferences and batch-specific occupancy rules.",
      "Building the Student Welfare Division portal redesign with a React frontend and Go API, alongside internal campus systems for student services ERP and a complaints workflow.",
    ],
    metrics: [
      {
        value: "5,000+",
        label: "students covered by the hostel allocation model",
        source: "Resume · Hostel Allocation Portal",
      },
    ],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
    links: [],
  },
  {
    slug: "agent-harness",
    name: "Self-evolving agent harness",
    year: "2026",
    summary:
      "Domain-agnostic Python harness that iterates on an agent’s plugins and loop against paired, noise-gated evals in isolated sandboxes.",
    short: "Iterates on an agent’s plugins against paired, noise-gated evals.",
    areas: ["AI agents"],
    visibility: "private",
    details: [
      "Runs a fixed agent loop (the kernel) over an ordered list of small plugins while a proposer model reads prior runs and suggests one change at a time. A gate keeps a change only if it beats measured noise on paired tasks (same task, same seed, calibrated from repeated baseline runs); plugins change every iteration, while the kernel changes rarely, only after plugin search plateaus, under a higher bar.",
      "Enforces a domain-agnostic core with a grep test so the core never names a domain, tool, language, or answer format. Task semantics live in swappable evaluator modules (shipped with a toy evaluator and a codegen evaluator).",
      "Separates trust across three boundaries: a host CLI process, a sandboxed core, and one sandboxed worker per task. Model and tool calls are brokered by the host over JSON lines with allow-listed network egress.",
      "Splits data into search, validation, and test sets: the proposer never sees validation or test, and test runs only for the final report with every look logged. Supports Claude and any OpenAI-compatible backend (including local Ollama or vLLM), plus an offline mock-model demo.",
    ],
    metrics: [],
    stack: ["Python", "Sandboxing", "AI agents", "Evals"],
    links: [],
    research: ["self-evolving-agent-harness"],
  },
  {
    slug: "hushnote",
    name: "Hushnote",
    year: "2026",
    summary:
      "Local-first meeting notebook for Apple Silicon Macs that records system audio, transcribes and diarizes on-device, and enforces strict citation checks on summaries.",
    short: "Local-first meeting notebook for Apple Silicon Macs.",
    areas: ["Apps", "AI agents"],
    visibility: "public",
    details: [
      "Captures system audio directly via CoreAudio process taps without a virtual audio device, writing 48 kHz mono LPCM incrementally to numbered CAF takes so crashes never leave zero-byte recordings.",
      "Runs two WhisperKit passes (live streaming during capture, then an accuracy-first full-file pass after Stop), attributes speakers with FluidAudio, and indexes transcripts in SQLite (GRDB + FTS5).",
      "Supports local llama-server or optional cloud providers behind one summarizer protocol, rejecting any summary or Q&A claim that cannot cite a transcript segment.",
    ],
    metrics: [],
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
  },
  {
    slug: "dealproof",
    name: "DealProof",
    year: "2026",
    summary:
      "Acquisition-target screening agent built for ContextCon 05 that verifies seller claims against external records and gates seller outreach on human approval.",
    short: "Acquisition-target screening agent with a cited claim ledger.",
    areas: ["AI agents", "Backend"],
    visibility: "public",
    details: [
      "Confirms legal entity identity on corroborating identifiers before attaching records, then evaluates seller claims against live Crustdata and web sources into a cited claim ledger (supported, contradicted, partially_corroborated, conflicting_evidence, cannot_verify, not_checked).",
      "Uses deterministic policy rules rather than LLM judgment for the final disposition, backed by ~770 pytest tests.",
      "Runs resumable PostgreSQL step workers (SELECT ... FOR UPDATE SKIP LOCKED with 60s leases), enforces per-case credit budgets in a cost ledger, and requires named approval for immutable, idempotent send-once emails via Resend.",
    ],
    metrics: [
      {
        value: "~770",
        label: "API pytest tests covering the pass-mark rows",
        source: "contextcon · README.md, “4. Pass mark”",
      },
    ],
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "PostgreSQL", "Cloud Run"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/contextcon" },
    ],
  },
  {
    slug: "openlane",
    name: "Openlane",
    year: "2026",
    summary: "Eligibility-aware job and internship finder backed by live employer inventories.",
    short: "Eligibility-aware job and internship finder.",
    areas: ["Backend"],
    visibility: "private",
    details: [
      "A solo project and my largest workstream in October 2026 (579 commits), built to match candidates against live employer listings while filtering on role eligibility.",
    ],
    metrics: [
      {
        value: "579",
        label: "commits in October 2026, the largest workstream that month",
        source: "timeline.json · 2026-10",
      },
    ],
    stack: ["Solo project", "Private repository"],
    links: [],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const flagshipProjects = projects.filter((p) => p.flagship);
export const pinnedProjects = projects.filter((p) => p.pinned);
export const featuredProjects = projects.filter((p) => p.featured);
/** Home's featured story, and the rest of "Selected work" in their listed order. */
export const leadProject = featuredProjects.find((p) => p.lead);
export const briefProjects = featuredProjects.filter((p) => p !== leadProject);
export const projectHref = (slug: string) => `/projects/${slug}/`;
/** The one number shown beside a project's benefit line. */
export const proofOf = (p: Project): Metric | undefined => p.metrics[p.proof ?? 0];
