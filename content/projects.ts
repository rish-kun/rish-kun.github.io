import type { Project, ProjectGroup } from "./types";

/**
 * All projects. To add one, append an object here; it appears on /projects/
 * and gets a page at /projects/<slug>/. Set `selected` to show it on Home.
 * Facts trace to docs/copy/portfolio-copy.md and the public READMEs.
 */
export const projects: Project[] = [
  {
    slug: "claude-tracker",
    story: [
      "cctrack is how a team that shares Claude subscriptions sees where its Claude Code plan usage goes. I wrote it as four parts that are tested and released together: a Rust CLI, a Go API on Postgres, a React dashboard and a Claude Code plugin.",
      "It is built so that only counts leave a developer’s machine. The CLI reads session transcripts locally and uploads token counts, model usage, speed and session metadata. Prompts, responses and file contents stay where they are.",
    ],
    detailTitles: ["Parse locally, upload counts", "Sign-in and the plugin", "Shared account pools", "CI and releases"],
    tables: [
      {
        caption: "What CI runs on every push and pull request.",
        head: ["Component", "Path", "Check"],
        rows: [
          ["Go API", "apps/server", "Go tests against Postgres 17"],
          ["Rust CLI", "apps/cli", "cargo test --locked"],
          ["React dashboard", "apps/web", "TypeScript, Vitest, Vite"],
          ["Claude Code plugin", "plugin/cctrack", "Plugin tests"],
        ],
        mono: [1],
      },
      {
        caption: "Release binaries. Each is a single self-contained file with a SHA-256 checksum beside it.",
        head: ["Machine", "Target"],
        rows: [
          ["macOS, Apple silicon", "aarch64-apple-darwin"],
          ["macOS, Intel", "x86_64-apple-darwin"],
          ["Linux x86_64, static", "x86_64-unknown-linux-musl"],
          ["Linux arm64, static", "aarch64-unknown-linux-musl"],
        ],
        mono: [1],
      },
    ],
    timeline: ["claude-tracker"],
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
    story: [
      "llmcache is a semantic cache that sits in front of an OpenAI-compatible LLM API. It looks for an exact match first, then for the nearest stored prompt by embedding, and calls the model only on a miss.",
      "I built it around parts I could measure: a contiguous vector store scanned with NEON and AVX2 kernels, a memory budget with cost-aware eviction, checksummed snapshots, and an offline eval with hard negatives. The eval is also why I don’t claim a semantic hit rate. None of the three local embedding models I tested met the bar of zero held-out false hits and at least 20% paraphrase recall.",
    ],
    detailTitles: ["Exact match, then a SIMD scan", "A memory budget with cost-aware eviction", "Checksummed snapshots", "An offline eval with hard negatives"],
    tables: [
      {
        caption:
          "One full nearest-neighbour scan, SIMD against scalar. Same store, query and seed; only the dot-product kernel differs. Median CPU time on an Apple Silicon MacBook Air, Apple Clang 21, Release build, NEON kernel, 10 repetitions per cell.",
        head: ["Store × dimensions", "Scalar", "SIMD", "Speedup", "SIMD throughput"],
        rows: [
          ["10,000 × 768", "3,277 µs", "1,097 µs", "2.99×", "26.1 GiB/s"],
          ["100,000 × 768", "32,714 µs", "10,943 µs", "2.99×", "26.1 GiB/s"],
          ["10,000 × 1536", "7,438 µs", "2,740 µs", "2.71×", "20.9 GiB/s"],
          ["100,000 × 1024", "46,691 µs", "16,335 µs", "2.86×", "23.4 GiB/s"],
        ],
        numeric: [1, 2, 3, 4],
      },
      {
        caption:
          "Why the store is one contiguous block. Same kernel and data, one heap allocation per vector against a single row-major block.",
        head: ["Store × dimensions", "One allocation per vector", "Contiguous", "Change"],
        rows: [
          ["1,000 × 768", "25.7 GiB/s", "26.4 GiB/s", "+2.8%"],
          ["10,000 × 768", "22.5 GiB/s", "26.4 GiB/s", "+17.1%"],
          ["50,000 × 768", "25.8 GiB/s", "26.3 GiB/s", "+1.9%"],
          ["100,000 × 768", "22.1 GiB/s", "26.3 GiB/s", "+18.9%"],
        ],
        numeric: [1, 2, 3],
      },
    ],
    timeline: ["semantic-cache"],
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
    story: [
      "I built the Django backend behind registration, payments, QR entry, notifications and food ordering for Oasis and APOGEE, BITS Pilani’s cultural and technical fests, and ran it in production with the Department of Visual Media.",
    ],
    detailTitles: ["Registration, payments, entry and food", "Email and notifications", "Operations"],
    role: "Backend, Department of Visual Media",
    timeline: ["BITS fest backends (Oasis & Apogee)"],
    note: "The repositories are private, so there is nothing to link to.",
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
    story: [
      "I work on BITS Pilani’s internal administrative systems: the official hostel allocation portal, the Student Welfare Division portal redesign, a student services ERP and a complaints workflow.",
    ],
    detailTitles: ["Hostel allocation", "Welfare portal, ERP and complaints"],
    timeline: ["Campus systems (ERP, complaints)", "BITS student welfare portal"],
    note: "The repositories are private, so there is nothing to link to.",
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
    story: [
      "This is a Python harness for improving an agent by changing its plugins and, rarely, its loop. A change is kept only if it beats measured noise on paired tasks.",
      "These are design notes. The repository is private and I’m not publishing numbers or results yet.",
    ],
    detailTitles: ["Kernel, plugins, proposer and gate", "A core that names no domain", "Three trust boundaries", "Splits the proposer never sees"],
    note: "The repository is private and no results are published.",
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
    story: [
      "Hushnote is a meeting notebook for Apple Silicon Macs that keeps the work on the machine. It records the audio the Mac is playing, transcribes it on-device, labels speakers, and accepts a summary claim only if it cites the transcript.",
    ],
    detailTitles: ["Capture", "Speech", "Summaries with citations"],
    timeline: ["hushnote"],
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
    story: [
      "DealProof does the first-pass screening of an acquisition or investment target. I built it for ContextCon 05. It confirms which legal entity a company is, checks each claim the seller makes against outside records, and decides the next step with fixed rules.",
      "A wrong answer is treated as worse than “cannot verify”. A named person approves any email before it goes to the seller, and it is sent once.",
    ],
    detailTitles: ["Identity first, then a claim ledger", "Rules decide, not the model", "Restartable, budgeted, send-once"],
    tables: [
      {
        caption:
          "Measured cost of the live showcase run on 22 Nov 2026, in Crustdata credits. All model calls together cost $0.018. Each case has a default budget of 150 credits.",
        head: ["Run", "Credits"],
        rows: [
          ["Verify one company with 9 claims", "8.7"],
          ["Discover and enrich 25 companies", "50.1"],
          ["Investor search", "59.2"],
        ],
        numeric: [1],
      },
    ],
    timeline: ["DealProof (ContextCon)"],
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
    story: [
      "Openlane is a job and internship finder that filters on eligibility and is backed by live employer inventories. It is a solo project.",
    ],
    detailTitles: ["Where it stands"],
    role: "Solo project",
    timeline: ["Openlane: job & internship finder"],
    note: "The repository is private, so there is nothing to link to.",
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
