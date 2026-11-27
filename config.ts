// Site content. Copy source: docs/copy/portfolio-copy.md (gh-revamp).
// Text wrapped in `backticks` is rendered as inline code by <RichText />.

export type Area =
  | "Backend"
  | "Infrastructure"
  | "AI agents"
  | "Developer tools"
  | "macOS";

export type Project = {
  slug: string;
  name: string;
  /** Binary or short name, shown in monospace next to the title. */
  alias?: string;
  year: string;
  visibility: "public" | "private";
  featured: boolean;
  areas: Area[];
  summary: string;
  /** One verifiable line shown under the summary of a featured project. */
  proof?: string;
  details: string[];
  stack: string[];
  links: { label: string; href: string }[];
};

/**
 * OPSPILOT: flip to true once github.com/rish-kun/opspilot is public.
 * While false, the OpsPilot entry below stays in the code but is never rendered.
 */
export const SHOW_OPSPILOT = false;

const allProjects: Project[] = [
  {
    slug: "claude-tracker",
    name: "claude-tracker",
    alias: "cctrack",
    year: "2026",
    visibility: "public",
    featured: true,
    areas: ["Developer tools", "Backend"],
    summary:
      "Tracks Claude Code plan usage across a team sharing Claude subscriptions, with a Rust CLI, Go API, Postgres storage, React dashboard, and a Claude Code plugin.",
    proof: "Prompts, responses, and file contents never leave the machine.",
    details: [
      "Parses local Claude Code session transcripts in a standalone Rust CLI (`cctrack`) and uploads token counts, model usage, speed, and session metadata to a Go API backed by Neon Postgres. Prompts, responses, and file contents never leave the machine.",
      "Authenticates users through Google OAuth restricted to configured Workspace domains or allowlisted emails. A Claude Code plugin (hooks and skill) gates session work on active login and uploads usage after every turn.",
      "Supports shared CLIProxyAPI account pools locally or over Tailscale, with per-device keys approved and revoked from the admin dashboard and instant token revocation.",
      "Runs CI across all four components on every push and pull request (Go tests against Postgres 17, `cargo test --locked`, TypeScript/Vitest/Vite, and plugin tests), and publishes four macOS and Linux musl release binaries with SHA-256 checksums. Older CLIs receive `426 Upgrade Required` and hold usage locally until updated.",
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
    visibility: "public",
    featured: true,
    areas: ["Infrastructure"],
    summary:
      "An in-memory semantic cache in C++20 sitting in front of an OpenAI-compatible LLM API, built around contiguous SIMD vector search, cost-aware eviction, and checksummed snapshots.",
    proof:
      "On Apple Silicon (Release, NEON), scanning 100,000 768-d vectors takes ~10.9 ms (2.99× over scalar).",
    details: [
      "Checks normalized exact matches first, then runs a nearest-neighbor scan over prompt embeddings stored in `FlatVectorStore`, a single contiguous row-major `std::vector<float>` rather than per-entry heap allocations, using NEON and AVX2 dot-product kernels. On Apple Silicon (Release, NEON), scanning 100,000 768-d vectors takes ~10.9 ms (2.99× over scalar) and holds ~26.3 GiB/s from 1,000 to 100,000 vectors.",
      "Enforces a deterministic accounted memory budget with Greedy-Dual-Size (GDS) eviction weighted by generation latency and token count, transactionally removing evicted entries across the entry store, exact index, vector index, and priority heap.",
      "Persists warm cache state to a versioned, CRC-32 checksummed little-endian binary snapshot written via temp file, flush/sync, and atomic rename; corrupt or unreadable snapshots are left untouched rather than overwritten.",
      "Ships an offline replay eval harness over 190 labelled prompts across 25 clusters (including 50 hard negatives like `sort a list in Python` vs `sort a list in C++`) split 15/10 for threshold calibration and held-out testing across local embedding models.",
    ],
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" },
    ],
  },
  {
    slug: "fest-backend",
    name: "BITS Fest Backend",
    alias: "Oasis & Apogee",
    year: "2025–2026",
    visibility: "private",
    featured: false,
    areas: ["Backend", "Infrastructure"],
    summary:
      "Production Django backend powering registration, payments, QR entry, notifications, and food ordering for BITS Pilani's cultural and technical fests.",
    details: [
      "Handled ₹2 Cr+ in fest revenue and 6,000+ participants, plus a TOTP QR entry system serving 50,000+ requests across 100+ events and a real-time Firestore food-ordering backend processing 50,000+ orders.",
      "Automated 10,000+ transactional emails and dynamic FCM notifications through Amazon SES and Celery queues.",
      "Operated as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunneled admin access, and Prometheus, Loki, Grafana, and Sentry observability.",
    ],
    stack: [
      "Django",
      "Python",
      "Docker",
      "NGINX",
      "Celery",
      "Firestore",
      "Prometheus",
      "Grafana",
      "Loki",
    ],
    links: [],
  },
  {
    slug: "university-admin-systems",
    name: "University Admin Systems",
    alias: "BITS Pilani",
    year: "2025–2026",
    visibility: "private",
    featured: false,
    areas: ["Backend"],
    summary:
      "Internal administrative and student-service platforms built for BITS Pilani campus operations.",
    details: [
      "Modeled BITS Pilani's official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem, backed by Express.js APIs and MongoDB to enforce wing preferences and batch-specific occupancy rules.",
      "Building the Student Welfare Division portal redesign with a React frontend and Go API, alongside internal campus systems for student services ERP and a complaints workflow.",
    ],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
    links: [],
  },
  {
    slug: "agent-harness",
    name: "Self-Evolving Agent Harness",
    year: "2026",
    visibility: "private",
    featured: false,
    areas: ["AI agents"],
    summary:
      "A domain-agnostic Python harness that iterates on an agent's plugins and loop against paired noise-gated evals inside isolated sandboxes.",
    details: [
      "Runs a fixed agent loop (the kernel) over an ordered list of small plugins while a proposer model reads prior runs and suggests one change at a time. A gate keeps a change only if it beats measured noise on paired tasks (same task, same seed, calibrated from repeated baseline runs); plugins change every iteration, while the kernel changes rarely, only after plugin search plateaus, under a higher bar.",
      "Enforces a domain-agnostic core with a grep test so the core never names a domain, tool, language, or answer format. Task semantics live in swappable evaluator modules (shipped with a toy evaluator and a codegen evaluator).",
      "Separates trust across three boundaries: a host CLI process, a sandboxed core, and one sandboxed worker per task. Model and tool calls are brokered by the host over JSON lines with allow-listed network egress.",
      "Splits data into search, validation, and test sets: the proposer never sees validation or test, and test runs only for the final report with every look logged. Supports Claude and any OpenAI-compatible backend (including local Ollama or vLLM), plus an offline mock-model demo.",
    ],
    stack: ["Python", "Sandboxing", "AI Agents", "Evals"],
    links: [],
  },
  {
    slug: "hushnote",
    name: "Hushnote",
    year: "2026",
    visibility: "public",
    featured: false,
    areas: ["macOS"],
    summary:
      "Local-first meeting notebook for Apple Silicon Macs that records system audio, transcribes and diarizes on-device, and enforces strict citation checks on summaries.",
    details: [
      "Captures system audio directly via CoreAudio process taps without a virtual audio device, writing 48 kHz mono LPCM incrementally to numbered CAF takes so crashes never leave zero-byte recordings.",
      "Runs two WhisperKit passes (live streaming during capture, then an accuracy-first full-file pass after Stop), attributes speakers with FluidAudio, and indexes transcripts in SQLite (GRDB + FTS5).",
      "Supports local `llama-server` or optional cloud providers behind one summarizer protocol, rejecting any summary or Q&A claim that cannot cite a transcript segment.",
    ],
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
  },
  {
    slug: "dealproof",
    name: "DealProof",
    alias: "ContextCon 05",
    year: "2026",
    visibility: "public",
    featured: false,
    areas: ["AI agents", "Backend"],
    summary:
      "Acquisition-target screening agent built for ContextCon 05 that verifies seller claims against external records and gates seller outreach on human approval.",
    details: [
      "Confirms legal entity identity on corroborating identifiers before attaching records, then evaluates seller claims against live Crustdata and web sources into a cited claim ledger (`supported`, `contradicted`, `cannot_verify`, `not_checked`).",
      "Uses deterministic policy rules rather than LLM judgment for the final disposition, backed by ~770 pytest tests.",
      "Runs resumable PostgreSQL step workers (`SELECT ... FOR UPDATE SKIP LOCKED` with 60s leases), enforces per-case credit budgets in a cost ledger, and requires named approval for immutable, idempotent send-once emails via Resend.",
    ],
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "PostgreSQL", "Cloud Run"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/contextcon" },
      {
        label: "Live app",
        href: "https://dealproof-web-527967664479.asia-south1.run.app",
      },
    ],
  },
  {
    slug: "openlane",
    name: "Openlane",
    year: "2026",
    visibility: "private",
    featured: false,
    areas: [],
    summary:
      "Eligibility-aware job and internship finder backed by live employer inventories.",
    details: [
      "Solo project representing the largest single workstream on the 2026 commit timeline (579 commits in October 2026), built to match candidates against live employer listings while filtering on role eligibility.",
    ],
    stack: [],
    links: [],
  },
  // OPSPILOT: hidden until the repo is public. Controlled by SHOW_OPSPILOT above.
  {
    slug: "opspilot",
    name: "OpsPilot",
    year: "2026",
    visibility: "public",
    featured: false,
    areas: ["AI agents"],
    summary:
      "Operations agent with a planner, tool layer, deterministic safety guardrails, and an eval pipeline, built with team SENTINALS at the Vayu AI hackathon.",
    details: [
      "Separates agent planning and tool execution from an explicit safety layer that checks actions against policy rules before execution.",
      "Includes a single-command evaluation pipeline covering deterministic policy checks and mocked-LLM test runs, configurable against any OpenAI-compatible endpoint.",
    ],
    stack: ["Python", "AI Agents", "Safety Evals"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/opspilot" }],
  },
];

export const projects: Project[] = allProjects.filter(
  (p) => SHOW_OPSPILOT || p.slug !== "opspilot",
);

export const areas: Area[] = [
  "Backend",
  "Infrastructure",
  "AI agents",
  "Developer tools",
  "macOS",
];

export type Role = {
  role: string;
  org: string;
  start: string;
  end: string;
  current: boolean;
  context: string;
  bullets: string[];
};

export const experience: Role[] = [
  {
    role: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    start: "May 2026",
    end: "Jul 2026",
    current: false,
    context:
      "AI-powered hospital management platform digitizing hospital operations.",
    bullets: [
      "Built the backend inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India's ABDM network (100 Cr+ records, 3.5L+ facilities).",
      "Containerized backend services with Docker on AWS EC2 and deployed the frontend on Cloudflare Workers.",
      "Shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    ],
  },
  {
    role: "CoSTAAn (Head of Fest & Department), Dept. of Visual Media",
    org: "BITS Pilani",
    start: "May 2026",
    end: "Present",
    current: true,
    context:
      "Committee of Students for Academic Activities, the apex governing body of APOGEE '27, BITS Pilani's technical fest.",
    bullets: [
      "Elected 1 of 9 CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE's 45th edition.",
      "Directing planning and execution for 6,000+ expected attendees and a ₹1.6 Cr+ fest budget.",
      "Leading a 50-member product and design team delivering websites, portals, and media for BITS Pilani's cultural and technical fests.",
    ],
  },
  {
    role: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    start: "Sep 2024",
    end: "Present",
    current: true,
    context: "India's oldest undergraduate investment fund (AUM > ₹15 lakhs).",
    bullets: [
      "Integrated 5Swans, a Singapore-based quant firm, via a Redis Streams pipeline deploying live trading strategies.",
      "Built the club's website, recruitment platform (4,000+ views, 600+ applications), and internal investing tracker.",
      "Authored 7+ equity research and fundamental valuation theses contributing to 30% YoY fund returns.",
    ],
  },
];

export const config = {
  fullName: "Rishit Verma",
  login: "rish-kun",
  email: "mail.rishit.verma@gmail.com",
  resumePath: "/resume.pdf",
  avatar: { src: "/avatar.jpeg", alt: "Portrait of Rishit Verma" },
  meta: {
    title: "Rishit Verma — Backend, Infrastructure & AI Agents",
    description:
      "Computer science student at BITS Pilani (2024–2028). I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
    ogTitle: "Rishit Verma",
    ogDescription:
      "Backend, infrastructure, and AI agents with guardrails and evals.",
  },
  hero: {
    positioning:
      "I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
    subline:
      "Computer science student at BITS Pilani (2024–2028). Recent work spans a team Claude Code usage tracker in Rust and Go, a C++20 semantic cache with SIMD search, and production backends for university fests and campus administration.",
  },
  studying: "B.E. Computer Science, BITS Pilani, 2024–2028",
  agentProof: {
    slug: "agent-harness",
    lead: "For the agent side, see the",
    link: "Self-Evolving Agent Harness",
    tail: "(private): it iterates on an agent against paired noise-gated evals inside isolated sandboxes.",
  },
  now: {
    currently:
      "Leading APOGEE '27 operations as a CoSTAAn, shipping internal campus portals at BITS Pilani, and building developer tooling and evaluated AI agents.",
    exploring: "Right now I'm exploring agentic engineering and MLOps.",
  },
  about: [
    "I am a computer science student at BITS Pilani (B.E., 2024–2028), previously based in Tokyo. I focus on backend services, the deployment and observability infrastructure around them, and AI agents constrained by deterministic rules and offline evals. Right now I'm exploring agentic engineering and MLOps.",
    "At university, I run backend infrastructure for BITS Pilani's cultural and tech fests through the Department of Visual Media, and I also work on the university's administrative systems, including the hostel allocation portal, the student welfare division portal redesign, and internal ERP and complaints workflows.",
    "I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.",
  ],
  skills: [
    {
      group: "Languages",
      items: ["C++", "Python", "TypeScript", "Go", "Rust", "Swift", "SQL", "Java"],
    },
    {
      group: "Backend & web",
      items: [
        "Django",
        "NestJS",
        "Express.js",
        "FastAPI",
        "Node.js",
        "React",
        "Next.js",
      ],
    },
    {
      group: "Data & queues",
      items: ["PostgreSQL", "Redis", "MongoDB", "SQLite", "Firestore", "Celery"],
    },
    {
      group: "Infrastructure & observability",
      items: [
        "Docker",
        "AWS (EC2, SES)",
        "Cloudflare Workers",
        "Google Cloud Run",
        "NGINX",
        "GitHub Actions",
        "Prometheus",
        "Grafana",
        "Loki",
        "Sentry",
      ],
    },
  ],
  projectsIntro:
    "Selected systems work, developer tools, and AI agents. Start with the first two.",
  timeline: {
    source: "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json",
    intro:
      "Monthly commits across my public, private, and organization repositories, refreshed weekly from GitHub's contributor stats. Private and org repositories are grouped by project theme instead of named. Select or hover over any month to inspect the breakdown.",
    footnote:
      "Counts default-branch commits authored by rish-kun. GitHub's contributor stats API excludes repositories with more than 10,000 commits.",
  },
  contactLine:
    "Reach out by email for engineering roles or technical conversations.",
  social: [
    { label: "GitHub", href: "https://github.com/rish-kun" },
    { label: "LinkedIn", href: "https://linkedin.com/in/rish-kun" },
  ],
};
