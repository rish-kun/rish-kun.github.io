export type Project = {
  name: string;
  alias?: string;
  year: string;
  summary: string;
  points?: string[];
  stack: string[];
  links?: { label: string; href: string }[];
  private?: boolean;
  /** Label of this project's group in the commit timeline, if it has one. */
  timelineLabel?: string;
  hidden?: boolean;
};

/** Flip to true once github.com/rish-kun/opspilot is public. */
const SHOW_OPSPILOT = false;

export const config = {
  name: "Rishit Verma",
  eyebrow: "BITS Pilani · CS ’28",
  positioning:
    "I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  focus: ["Backend", "Infrastructure", "AI Agents"],
  now: "Right now I’m exploring agentic engineering and MLOps.",
  currently:
    "Leading APOGEE ’27 operations as a CoSTAAn, shipping internal campus portals at BITS Pilani, and building developer tooling and evaluated AI agents.",
  email: "mail.rishit.verma@gmail.com",
  resume: "/resume.pdf",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",

  about:
    "I am a computer science student at BITS Pilani (B.E., 2024–2028), previously based in Tokyo. I focus on backend services, the deployment and observability infrastructure around them, and AI agents constrained by deterministic rules and offline evals. I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.",

  skills: [
    ["Languages", "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java"],
    ["Backend & web", "Django, NestJS, Express.js, FastAPI, Node.js, React, Next.js"],
    ["Data & queues", "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery"],
    [
      "Infrastructure & observability",
      "Docker, AWS (EC2, SES), Cloudflare Workers, Google Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry",
    ],
  ] as [string, string][],

  featured: [
    {
      name: "claude-tracker",
      alias: "cctrack",
      year: "2026",
      timelineLabel: "claude-tracker",
      summary:
        "Tracks Claude Code plan usage across a team sharing Claude subscriptions, with a Rust CLI, Go API, Postgres storage, React dashboard, and a Claude Code plugin.",
      points: [
        "A standalone Rust CLI parses local Claude Code session transcripts and uploads token counts, model usage, speed, and session metadata to a Go API backed by Neon Postgres. Prompts, responses, and file contents never leave the machine.",
        "Google OAuth restricted to configured Workspace domains or allowlisted emails. A Claude Code plugin gates session work on active login and uploads usage after every turn.",
        "CI runs across all four components on every push and pull request, and releases publish four macOS and Linux musl binaries with SHA-256 checksums.",
      ],
      stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
      links: [
        { label: "GitHub", href: "https://github.com/rish-kun/claude-tracker" },
        { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
      ],
    },
    {
      name: "semantic-cache",
      alias: "llmcache",
      year: "2026",
      timelineLabel: "semantic-cache",
      summary:
        "An in-memory semantic cache in C++20 sitting in front of an OpenAI-compatible LLM API, built around contiguous SIMD vector search, cost-aware eviction, and checksummed snapshots.",
      points: [
        "Checks normalized exact matches first, then scans prompt embeddings held in a single contiguous std::vector<float> with NEON and AVX2 dot-product kernels. On Apple Silicon, scanning 100,000 768-d vectors takes ~10.9 ms, 2.99× over scalar.",
        "A deterministic accounted memory budget with Greedy-Dual-Size eviction weighted by generation latency and token count.",
        "Warm state persists to a versioned, CRC-32 checksummed snapshot written via temp file, flush/sync, and atomic rename.",
        "An offline replay eval harness over 190 labelled prompts across 25 clusters, including 50 hard negatives.",
      ],
      stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
      links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
    },
  ] as Project[],

  secondary: (
    [
      {
        name: "BITS Fest Backend",
        alias: "Oasis & Apogee",
        year: "2025–2026",
        private: true,
        summary:
          "Production Django backend powering registration, payments, QR entry, notifications, and food ordering for BITS Pilani’s cultural and technical fests. Handled ₹2 Cr+ in fest revenue and 6,000+ participants.",
        stack: ["Django", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
      },
      {
        name: "University Admin Systems",
        year: "2025–2026",
        private: true,
        summary:
          "Internal administrative and student-service platforms for BITS Pilani campus operations, including the official hostel allocation for 5,000+ students, modeled as a capacity-constrained multiple-knapsack problem.",
        stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
      },
      {
        name: "Self-Evolving Agent Harness",
        year: "2026",
        private: true,
        summary:
          "A domain-agnostic Python harness that iterates on an agent’s plugins and loop against paired noise-gated evals inside isolated sandboxes.",
        stack: ["Python", "Sandboxing", "AI Agents", "Evals"],
      },
      {
        name: "Hushnote",
        year: "2026",
        summary:
          "Local-first meeting notebook for Apple Silicon Macs that records system audio, transcribes and diarizes on-device, and enforces strict citation checks on summaries.",
        stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)"],
        links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
      },
      {
        name: "DealProof",
        year: "2026",
        summary:
          "Acquisition-target screening agent built for ContextCon 05 that verifies seller claims against external records and gates seller outreach on human approval.",
        stack: ["Python", "FastAPI", "Next.js", "PostgreSQL", "Cloud Run"],
        links: [
          { label: "GitHub", href: "https://github.com/rish-kun/contextcon" },
          { label: "Live app", href: "https://dealproof-web-527967664479.asia-south1.run.app" },
        ],
      },
      {
        name: "Openlane",
        year: "2026",
        private: true,
        summary:
          "Eligibility-aware job and internship finder backed by live employer inventories. A solo project, and the largest single workstream on the 2026 commit timeline.",
        stack: ["Solo project"],
      },
      {
        name: "OpsPilot",
        year: "2026",
        hidden: !SHOW_OPSPILOT,
        summary:
          "Operations agent with a planner, tool layer, deterministic safety guardrails, and an eval pipeline, built with team SENTINALS at the Vayu AI hackathon.",
        stack: ["Python", "AI Agents", "Safety Evals"],
        links: [{ label: "GitHub", href: "https://github.com/rish-kun/opspilot" }],
      },
    ] as Project[]
  ).filter((project) => !project.hidden),

  experience: [
    {
      role: "Software Engineering Intern",
      org: "Vitalize Healthcare",
      dates: "May 2026 – Jul 2026",
      line: "Built the backend inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India’s ABDM network.",
    },
    {
      role: "CoSTAAn, Dept. of Visual Media",
      org: "BITS Pilani",
      dates: "May 2026 – Present",
      line: "Elected 1 of 9 CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE’s 45th edition, leading a 50-member product and design team.",
    },
    {
      role: "Senior Analyst",
      org: "The Wall Street Club, BITS Pilani",
      dates: "Sep 2024 – Present",
      line: "Integrated 5Swans, a Singapore-based quant firm, via a Redis Streams pipeline deploying live trading strategies, and built the club’s website and recruitment platform.",
    },
  ],

  timeline: {
    heading: "Commit timeline",
    intro:
      "Monthly commits across my public, private, and organization repositories, refreshed weekly from GitHub’s contributor stats. Private and org repositories are grouped by project theme instead of named. Select any month to inspect the breakdown.",
    footnote:
      "Counts default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes repositories with more than 10,000 commits.",
  },

  contactLine: "Reach out by email for engineering roles or technical conversations.",
};
