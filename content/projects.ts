import type { Project, ProjectGroup } from "./types";

/**
 * All projects. To add one, append an object here; it appears on /projects/
 * and gets a page at /projects/<slug>/. Set `selected` to show it on Home.
 * Facts trace to docs/copy/portfolio-copy.md and the public READMEs.
 */
export const projects: Project[] = [
  {
    slug: "claude-tracker",
    name: "claude-tracker",
    alias: "cctrack",
    year: "2026",
    order: 80,
    group: "start-here",
    kind: "tools",
    visibility: "public",
    summary:
      "Tracks Claude Code plan usage across a team sharing Claude subscriptions, with a Rust CLI, Go API, Postgres storage, React dashboard, and a Claude Code plugin.",
    details: [
      "Parses local Claude Code session transcripts in a standalone Rust CLI (cctrack) and uploads token counts, model usage, speed, and session metadata to a Go API backed by Neon Postgres. Prompts, responses, and file contents never leave the machine.",
      "Authenticates users through Google OAuth restricted to configured Workspace domains or allowlisted emails. A Claude Code plugin (hooks and skill) gates session work on active login and uploads usage after every turn.",
      "Supports shared CLIProxyAPI account pools locally or over Tailscale, with per-device keys approved and revoked from the admin dashboard and instant token revocation.",
      "Runs CI across all four components on every push and pull request (Go tests against Postgres 17, cargo test --locked, TypeScript/Vitest/Vite, and plugin tests), and publishes four macOS and Linux musl release binaries with SHA-256 checksums. Older CLIs receive 426 Upgrade Required and hold usage locally until updated.",
    ],
    figures: [
      { value: "0", label: "prompts, responses or file contents leave the machine" },
      { value: "4", label: "components tested in CI on every push and pull request" },
      { value: "4", label: "macOS and Linux release binaries, SHA-256 checksummed" },
    ],
    stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/claude-tracker" },
      { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
    ],
    selected: true,
  },
  {
    slug: "semantic-cache",
    name: "semantic-cache",
    alias: "llmcache",
    year: "2026",
    order: 70,
    group: "start-here",
    kind: "systems",
    visibility: "public",
    summary:
      "An in-memory semantic cache in C++20 sitting in front of an OpenAI-compatible LLM API, built around contiguous SIMD vector search, cost-aware eviction, and checksummed snapshots.",
    details: [
      "Checks normalized exact matches first, then runs a nearest-neighbor scan over prompt embeddings stored in FlatVectorStore, a single contiguous row-major std::vector<float> rather than per-entry heap allocations, using NEON and AVX2 dot-product kernels. On Apple Silicon (Release, NEON), scanning 100,000 768-d vectors takes ~10.9 ms (2.99× over scalar) and holds ~26.3 GiB/s from 1,000 to 100,000 vectors.",
      "Enforces a deterministic accounted memory budget with Greedy-Dual-Size (GDS) eviction weighted by generation latency and token count, transactionally removing evicted entries across the entry store, exact index, vector index, and priority heap.",
      "Persists warm cache state to a versioned, CRC-32 checksummed little-endian binary snapshot written via temp file, flush/sync, and atomic rename; corrupt or unreadable snapshots are left untouched rather than overwritten.",
      "Ships an offline replay eval harness over 190 labelled prompts across 25 clusters (including 50 hard negatives like “sort a list in Python” vs “sort a list in C++”) split 15/10 for threshold calibration and held-out testing across local embedding models.",
    ],
    figures: [
      { value: "~10.9", unit: "ms", label: "to scan 100,000 768-d vectors on Apple Silicon, NEON" },
      { value: "2.99", unit: "×", label: "over the scalar kernel, same store and query" },
      { value: "190", label: "labelled eval prompts, 50 of them hard negatives" },
    ],
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
    research: ["evaluating-semantic-caching"],
    selected: true,
  },
  {
    slug: "bits-fest-backend",
    name: "BITS fest backend",
    year: "2025–26",
    order: 60,
    group: "bits-pilani",
    kind: "campus",
    visibility: "private",
    summary:
      "Production Django backend powering registration, payments, QR entry, notifications, and food ordering for BITS Pilani’s cultural and technical fests.",
    details: [
      "Handled ₹2 Cr+ in fest revenue and 6,000+ participants, plus a TOTP QR entry system serving 50,000+ requests across 100+ events and a real-time Firestore food-ordering backend processing 50,000+ orders.",
      "Automated 10,000+ transactional emails and dynamic FCM notifications through Amazon SES and Celery queues.",
      "Operated as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunneled admin access, and Prometheus, Loki, Grafana, and Sentry observability.",
    ],
    figures: [
      { value: "₹2 Cr+", label: "in fest revenue handled" },
      { value: "6,000+", label: "participants registered" },
      { value: "50,000+", label: "food orders processed in real time" },
    ],
    stack: ["Django", "Python", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
    links: [],
    selected: true,
  },
  {
    slug: "university-admin-systems",
    name: "University admin systems",
    year: "2025–26",
    order: 50,
    group: "bits-pilani",
    kind: "campus",
    visibility: "private",
    summary:
      "Internal administrative and student-service platforms built for BITS Pilani campus operations.",
    details: [
      "Modeled BITS Pilani’s official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem, backed by Express.js APIs and MongoDB to enforce wing preferences and batch-specific occupancy rules.",
      "Building the Student Welfare Division portal redesign with a React frontend and Go API, alongside internal campus systems for student services ERP and a complaints workflow.",
    ],
    figures: [{ value: "5,000+", label: "students in the official hostel allocation" }],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
    links: [],
  },
  {
    slug: "agent-harness",
    name: "Self-evolving agent harness",
    year: "2026",
    order: 40,
    group: "also-built",
    kind: "agents",
    visibility: "private",
    summary:
      "A domain-agnostic Python harness that iterates on an agent’s plugins and loop against paired noise-gated evals inside isolated sandboxes.",
    details: [
      "Runs a fixed agent loop (the kernel) over an ordered list of small plugins while a proposer model reads prior runs and suggests one change at a time. A gate keeps a change only if it beats measured noise on paired tasks (same task, same seed, calibrated from repeated baseline runs); plugins change every iteration, while the kernel changes rarely, only after plugin search plateaus, under a higher bar.",
      "Enforces a domain-agnostic core with a grep test so the core never names a domain, tool, language, or answer format. Task semantics live in swappable evaluator modules (shipped with a toy evaluator and a codegen evaluator).",
      "Separates trust across three boundaries: a host CLI process, a sandboxed core, and one sandboxed worker per task. Model and tool calls are brokered by the host over JSON lines with allow-listed network egress.",
      "Splits data into search, validation, and test sets: the proposer never sees validation or test, and test runs only for the final report with every look logged. Supports Claude and any OpenAI-compatible backend (including local Ollama or vLLM), plus an offline mock-model demo.",
    ],
    stack: ["Python", "Sandboxing", "AI Agents", "Evals"],
    links: [],
    research: ["self-evolving-agent-harness"],
  },
  {
    slug: "hushnote",
    name: "Hushnote",
    year: "2026",
    order: 30,
    group: "also-built",
    kind: "tools",
    visibility: "public",
    summary:
      "Local-first meeting notebook for Apple Silicon Macs that records system audio, transcribes and diarizes on-device, and enforces strict citation checks on summaries.",
    details: [
      "Captures system audio directly via CoreAudio process taps without a virtual audio device, writing 48 kHz mono LPCM incrementally to numbered CAF takes so crashes never leave zero-byte recordings.",
      "Runs two WhisperKit passes (live streaming during capture, then an accuracy-first full-file pass after Stop), attributes speakers with FluidAudio, and indexes transcripts in SQLite (GRDB + FTS5).",
      "Supports local llama-server or optional cloud providers behind one summarizer protocol, rejecting any summary or Q&A claim that cannot cite a transcript segment.",
    ],
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
  },
  {
    slug: "dealproof",
    name: "DealProof",
    year: "2026",
    order: 20,
    group: "also-built",
    kind: "agents",
    visibility: "public",
    summary:
      "Acquisition-target screening agent built for ContextCon 05 that verifies seller claims against external records and gates seller outreach on human approval.",
    details: [
      "Confirms legal entity identity on corroborating identifiers before attaching records, then evaluates seller claims against live Crustdata and web sources into a cited claim ledger (supported, contradicted, cannot_verify, not_checked).",
      "Uses deterministic policy rules rather than LLM judgment for the final disposition, backed by ~770 pytest tests.",
      "Runs resumable PostgreSQL step workers (SELECT ... FOR UPDATE SKIP LOCKED with 60s leases), enforces per-case credit budgets in a cost ledger, and requires named approval for immutable, idempotent send-once emails via Resend.",
    ],
    figures: [{ value: "~770", label: "pytest tests behind the policy rules" }],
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
    order: 10,
    group: "also-built",
    kind: "tools",
    visibility: "private",
    summary: "Eligibility-aware job and internship finder backed by live employer inventories.",
    details: [
      "A solo project and the largest single workstream on my 2026 commit timeline (579 commits in October 2026), built to match candidates against live employer listings while filtering on role eligibility.",
    ],
    figures: [{ value: "579", label: "commits in October 2026" }],
    stack: ["Solo project", "Private repository"],
    links: [],
  },
];

export const projectGroups: { id: ProjectGroup; label: string }[] = [
  { id: "start-here", label: "Start here" },
  { id: "also-built", label: "Also built" },
  { id: "bits-pilani", label: "For BITS Pilani" },
];

export const projectsIntro =
  "Selected systems work, developer tools, and AI agents. Start with the first two.";

export const allProjects = [...projects].sort((a, b) => b.order - a.order);
export const selectedProjects = allProjects.filter((p) => p.selected);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
