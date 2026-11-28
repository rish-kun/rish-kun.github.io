export const LINKS = {
  email: "mail.rishit.verma@gmail.com",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  resume: "/resume.pdf",
};

export const POSITIONING =
  "I build backends, the infrastructure they run on, and AI agents with guardrails and evals.";
export const NOW = "Right now I’m exploring agentic engineering and MLOps.";

/* ───────────────────────── Flagships (plate steps) ───────────────────────── */

export type Step =
  | {
      kind: "head";
      state: string;
      project: "semantic-cache" | "claude-tracker";
      accent: "red" | "blue";
      no: string;
      summary: string;
      meta: [string, string][];
      links: { label: string; href: string }[];
    }
  | {
      kind: "step";
      state: string;
      no: string;
      title: string;
      body: string[];
      facts?: [string, string][];
    };

export const STEPS: Step[] = [
  {
    kind: "head",
    state: "sc-path",
    project: "semantic-cache",
    accent: "red",
    no: "A",
    summary:
      "An in-memory semantic cache in C++20 that sits in front of an OpenAI-compatible LLM API. I built it around contiguous SIMD vector search, cost-aware eviction and checksummed snapshots.",
    meta: [
      ["Year", "2026"],
      ["Stack", "C++20, SIMD (NEON / AVX2), CMake, Python"],
      ["Binary", "llmcache"],
    ],
    links: [{ label: "Source on GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
  },
  {
    kind: "step",
    state: "sc-path",
    no: "A1",
    title: "The lookup path",
    body: [
      "Every request checks a normalized exact-match index first. Only on a miss do I embed the prompt and run a nearest-neighbour scan over every stored embedding.",
      "A hit above the calibrated similarity threshold returns the cached answer without calling the model. A miss goes to the LLM, and the answer is inserted for next time.",
    ],
  },
  {
    kind: "step",
    state: "sc-scan",
    no: "A2",
    title: "One flat, SIMD-scanned store",
    body: [
      "Embeddings live in FlatVectorStore: a single contiguous, row-major std::vector<float>, not a heap allocation per entry. NEON and AVX2 dot-product kernels stream straight through it.",
    ],
    facts: [
      ["100k × 768-d scan", "~10.9 ms"],
      ["Over scalar", "2.99×"],
      ["Throughput", "~26.3 GiB/s"],
      ["Held from", "1k → 100k vectors"],
    ],
  },
  {
    kind: "step",
    state: "sc-evict",
    no: "A3",
    title: "A budget it can prove",
    body: [
      "Memory is a deterministic, accounted budget. Greedy-Dual-Size eviction weighs each entry by generation latency and token count, and removes it from the entry store, exact index, vector index and priority heap in one transaction.",
      "Warm state persists to a versioned, CRC-32 checksummed little-endian snapshot: temp file, flush and sync, atomic rename. A corrupt or unreadable snapshot is left untouched, never overwritten.",
    ],
  },
  {
    kind: "step",
    state: "sc-eval",
    no: "A4",
    title: "Measured before it’s trusted",
    body: [
      "An offline replay harness runs 190 labelled prompts across 25 clusters, including 50 hard negatives such as “sort a list in Python” against “sort a list in C++”. Clusters split 15 / 10 between threshold calibration and held-out testing, across local embedding models.",
      "None of the three local models I tested has met my bar of zero false hits at 20% recall yet, so I publish the method, not a hit rate.",
    ],
  },
  {
    kind: "head",
    state: "ct-boundary",
    project: "claude-tracker",
    accent: "blue",
    no: "B",
    summary:
      "Tracks Claude Code plan usage across a team that shares subscriptions: a Rust CLI, a Go API on Postgres, a React dashboard and a Claude Code plugin.",
    meta: [
      ["Year", "2026"],
      ["Stack", "Rust, Go, PostgreSQL, TypeScript, React, GitHub Actions"],
      ["Binary", "cctrack"],
    ],
    links: [
      { label: "Source on GitHub", href: "https://github.com/rish-kun/claude-tracker" },
      { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
    ],
  },
  {
    kind: "step",
    state: "ct-boundary",
    no: "B1",
    title: "Only numbers cross the line",
    body: [
      "cctrack, a standalone Rust CLI, parses Claude Code session transcripts on your own machine. It uploads token counts, model usage, speed and session metadata to a Go API backed by Neon Postgres.",
      "Prompts, responses and file contents never leave the machine. On the plate, that rule is a grid line only the blue number cells may cross.",
    ],
  },
  {
    kind: "step",
    state: "ct-gate",
    no: "B2",
    title: "Signed in, or gated",
    body: [
      "Sign-in is Google OAuth restricted to configured Workspace domains or allowlisted emails. A Claude Code plugin (hooks and a skill) gates session work on an active login and uploads usage after every turn.",
      "Shared CLIProxyAPI account pools run locally or over Tailscale, with per-device keys the admin approves and revokes, and instant token revocation.",
    ],
  },
  {
    kind: "step",
    state: "ct-ship",
    no: "B3",
    title: "Shipped like a product",
    body: [
      "CI tests all four components on every push and pull request: Go against Postgres 17, cargo test --locked, TypeScript with Vitest and Vite, and the plugin tests.",
      "Releases publish four macOS and Linux musl binaries with SHA-256 checksums. Older CLIs get 426 Upgrade Required and hold usage locally until they update.",
    ],
  },
];

/* ───────────────────────── Also built ───────────────────────── */

export type Project = {
  name: string;
  year: string;
  summary: string;
  details: string[];
  stack: string;
  link?: { label: string; href: string };
  privateNote?: string;
};

export const PROJECTS: Project[] = [
  {
    name: "BITS fest backend",
    year: "2025–26",
    summary:
      "The production Django backend behind registration, payments, QR entry, notifications and food ordering for Oasis and APOGEE.",
    details: [
      "Handled ₹2 Cr+ in fest revenue and 6,000+ participants, a TOTP QR entry system serving 50,000+ requests across 100+ events, and a real-time Firestore food-ordering backend processing 50,000+ orders.",
      "Automated 10,000+ transactional emails and dynamic FCM notifications through Amazon SES and Celery queues.",
      "Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunnelled admin access, and Prometheus, Loki, Grafana and Sentry observability.",
    ],
    stack: "Django, Python, Docker, NGINX, Celery, Firestore, Prometheus, Grafana, Loki",
    privateNote: "Private",
  },
  {
    name: "University admin systems",
    year: "2025–26",
    summary: "Internal administrative and student-service platforms for BITS Pilani campus operations.",
    details: [
      "Modelled BITS Pilani’s official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem, on Express.js APIs and MongoDB, enforcing wing preferences and batch-specific occupancy rules.",
      "Building the Student Welfare Division portal redesign (React frontend, Go API), alongside internal systems for a student-services ERP and a complaints workflow.",
    ],
    stack: "Go, Express.js, MongoDB, React, TypeScript",
    privateNote: "Private",
  },
  {
    name: "Self-evolving agent harness",
    year: "2026",
    summary:
      "A domain-agnostic Python harness that improves an agent’s plugins and loop against paired, noise-gated evals inside isolated sandboxes.",
    details: [
      "A fixed agent loop (the kernel) runs an ordered list of small plugins while a proposer model reads prior runs and suggests one change at a time. A change is kept only if it beats measured noise on paired tasks: same task, same seed, calibrated from repeated baseline runs.",
      "A grep test keeps the core from ever naming a domain, tool, language or answer format; task semantics live in swappable evaluator modules.",
      "Three trust boundaries: a host CLI process, a sandboxed core, and one sandboxed worker per task, with model and tool calls brokered over JSON lines and allow-listed egress.",
      "Search, validation and test splits: the proposer never sees validation or test, and every look at test is logged.",
    ],
    stack: "Python, sandboxing, AI agents, evals",
    privateNote: "Private",
  },
  {
    name: "hushnote",
    year: "2026",
    summary:
      "A local-first meeting notebook for Apple Silicon Macs: records system audio, transcribes and diarizes on-device, and refuses uncited summaries.",
    details: [
      "Captures system audio through CoreAudio process taps without a virtual audio device, writing 48 kHz mono LPCM incrementally to numbered CAF takes so a crash never leaves a zero-byte recording.",
      "Two WhisperKit passes (live during capture, then accuracy-first after Stop), speakers attributed with FluidAudio, transcripts indexed in SQLite with GRDB and FTS5.",
      "Local llama-server or optional cloud providers behind one summarizer protocol, rejecting any claim that can’t cite a transcript segment.",
    ],
    stack: "Swift, CoreAudio, WhisperKit, SQLite (GRDB / FTS5), macOS",
    link: { label: "GitHub", href: "https://github.com/rish-kun/hushnote" },
  },
  {
    name: "DealProof",
    year: "2026",
    summary:
      "An acquisition-target screening agent, built for ContextCon 05, that verifies seller claims against external records and gates outreach on human approval.",
    details: [
      "Confirms legal-entity identity on corroborating identifiers, then checks seller claims against live Crustdata and web sources into a cited claim ledger: supported, contradicted, cannot_verify, not_checked.",
      "Deterministic policy rules, not LLM judgement, decide the final disposition, backed by ~770 pytest tests.",
      "Resumable Postgres step workers (SELECT … FOR UPDATE SKIP LOCKED, 60 s leases), per-case credit budgets in a cost ledger, and named approval for immutable, send-once emails.",
    ],
    stack: "Python, FastAPI, Next.js, TypeScript, PostgreSQL, Cloud Run",
    link: { label: "GitHub", href: "https://github.com/rish-kun/contextcon" },
  },
  {
    name: "Openlane",
    year: "2026",
    summary: "An eligibility-aware job and internship finder backed by live employer inventories.",
    details: [
      "A solo project and the largest single workstream on my timeline: 579 commits in October 2026, matching candidates against live employer listings while filtering on role eligibility.",
    ],
    stack: "Solo project",
    privateNote: "Private",
  },
];

/* ───────────────────────── Experience ───────────────────────── */

export const EXPERIENCE = [
  {
    role: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    dates: "May – Jul 2026",
    context: "An AI-powered hospital management platform digitizing hospital operations.",
    bullets: [
      "Built the backend in a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India’s ABDM network (100 Cr+ records, 3.5 L+ facilities).",
      "Containerized backend services with Docker on AWS EC2 and deployed the frontend on Cloudflare Workers.",
      "Shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    ],
  },
  {
    role: "CoSTAAn, Head of Fest & Department",
    org: "Dept. of Visual Media, BITS Pilani",
    dates: "May 2026 – now",
    context: "The apex student body running APOGEE ’27, BITS Pilani’s technical fest.",
    bullets: [
      "Elected 1 of 9 CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE’s 45th edition.",
      "Directing planning and execution for 6,000+ expected attendees and a ₹1.6 Cr+ budget.",
      "Leading a 50-member product and design team building the websites, portals and media for BITS Pilani’s fests.",
    ],
  },
  {
    role: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    dates: "Sep 2024 – now",
    context: "India’s oldest undergraduate investment fund (AUM > ₹15 lakh).",
    bullets: [
      "Integrated 5Swans, a Singapore-based quant firm, through a Redis Streams pipeline that deploys live trading strategies.",
      "Built the club’s website, recruitment platform (4,000+ views, 600+ applications) and internal investing tracker.",
      "Wrote 7+ equity research and valuation theses, contributing to 30% YoY fund returns.",
    ],
  },
];

export const ABOUT = [
  "I’m a computer science student at BITS Pilani (B.E., 2024–2028). I grew up in Tokyo, where my family still lives, and now I spend most of my time on backend services, the deployment and observability around them, and AI agents held in place by deterministic rules and offline evals.",
  "At university I run backend infrastructure for BITS Pilani’s cultural and technical fests through the Department of Visual Media, and I work on the university’s administrative systems. I prefer systems you can check from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets instead of unmeasured claims.",
  NOW,
];

export const OFF_HOURS: [string, string][] = [
  ["Grew up", "Tokyo"],
  ["Now", "Pilani, Rajasthan"],
  ["Training", "Running and the gym"],
  ["Kitchen", "Cooking"],
  ["Planning", "Travel itineraries"],
  ["Listening", "Music discovery"],
  ["Hobby", "Deal-hunting"],
  ["Learning", "Agentic engineering, MLOps"],
];

export const SKILLS: [string, string][] = [
  ["Languages", "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java"],
  ["Backend & web", "Django, NestJS, Express.js, FastAPI, Node.js, React, Next.js"],
  ["Data & queues", "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery"],
  [
    "Infra & observability",
    "Docker, AWS (EC2, SES), Cloudflare Workers, Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry",
  ],
];
