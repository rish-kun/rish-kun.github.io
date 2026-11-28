/** Flip to true once github.com/rish-kun/opspilot is public. */
const SHOW_OPSPILOT = false;

export type LinkItem = { label: string; href: string };

export type Featured = {
  name: string;
  /** Where the name may break on a narrow screen. */
  nameParts: [string, string];
  alias: string;
  year: string;
  summary: string;
  figures: { value: string; unit?: string; caption: string }[];
  notes: string[];
  stack: string[];
  links: LinkItem[];
};

export type Entry = {
  name: string;
  year: string;
  summary: string;
  stack: string;
  href?: string;
};

export type Role = {
  org: string;
  title: string;
  dates: string;
  line: string;
};

const opsPilot: Entry = {
  name: "OpsPilot",
  year: "2026",
  summary:
    "Operations agent with a planner, tool layer, deterministic safety guardrails, and an eval pipeline, built with team SENTINALS at the Vayu AI hackathon.",
  stack: "Python · AI Agents · Safety Evals",
  href: "https://github.com/rish-kun/opspilot",
};

export const content = {
  name: "Rishit Verma",
  handle: "rish-kun",
  email: "mail.rishit.verma@gmail.com",
  resume: "/resume.pdf",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",

  statement:
    "Rishit Verma builds backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  /** The same sentence, broken by hand for each width. `true` = indented. */
  linesWide: [
    ["Rishit Verma", false],
    ["builds backends,", true],
    ["the infrastructure", false],
    ["they run on,", true],
    ["and AI agents with", false],
    ["guardrails and evals.", true],
  ] as [string, boolean][],
  linesNarrow: [
    ["Rishit Verma", false],
    ["builds backends,", true],
    ["the infrastructure", false],
    ["they run on,", true],
    ["and AI agents", false],
    ["with guardrails", true],
    ["and evals.", false],
  ] as [string, boolean][],

  intro:
    "Computer science student at BITS Pilani (2024–2028). Right now I'm exploring agentic engineering and MLOps.",
  currently:
    "Leading APOGEE '27 operations as a CoSTAAn, shipping internal campus portals at BITS Pilani, and building developer tooling and evaluated AI agents.",
  focus: ["Backend", "Infrastructure", "AI Agents"],

  featured: [
    {
      name: "claude-tracker",
      nameParts: ["claude-", "tracker"],
      alias: "cctrack",
      year: "2026",
      summary:
        "Tracks Claude Code plan usage across a team sharing Claude subscriptions, with a Rust CLI, Go API, Postgres storage, React dashboard, and a Claude Code plugin.",
      figures: [
        { value: "4", caption: "components tested in CI on every push and pull request" },
        { value: "4", caption: "macOS and Linux musl release binaries, each with a SHA-256 checksum" },
        { value: "426", caption: "Upgrade Required: older CLIs hold usage locally until updated" },
      ],
      notes: [
        "A standalone Rust CLI parses local session transcripts and uploads token counts, model usage, and session metadata to a Go API on Neon Postgres. Prompts, responses, and file contents never leave the machine.",
        "Google OAuth restricted to Workspace domains or allowlisted emails. A Claude Code plugin gates session work on login and uploads usage after every turn.",
      ],
      stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
      links: [
        { label: "GitHub", href: "https://github.com/rish-kun/claude-tracker" },
        { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
      ],
    },
    {
      name: "semantic-cache",
      nameParts: ["semantic-", "cache"],
      alias: "llmcache",
      year: "2026",
      summary:
        "An in-memory semantic cache in C++20 sitting in front of an OpenAI-compatible LLM API, built around contiguous SIMD vector search, cost-aware eviction, and checksummed snapshots.",
      figures: [
        { value: "10.9", unit: "ms", caption: "to scan 100,000 768-d vectors on Apple Silicon (Release, NEON)" },
        { value: "2.99", unit: "×", caption: "over the scalar kernel, with NEON and AVX2 dot products" },
        { value: "190", caption: "labelled prompts in the offline eval harness, 50 of them hard negatives" },
      ],
      notes: [
        "A deterministic memory budget with Greedy-Dual-Size eviction weighted by generation latency and token count.",
        "Warm state persists to a versioned, CRC-32 checksummed snapshot written by temp file, sync, and atomic rename. Corrupt snapshots are left untouched.",
      ],
      stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
      links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
    },
  ] as Featured[],

  more: [
    {
      name: "BITS fest backend",
      year: "2025–26",
      summary:
        "Production Django backend for Oasis and Apogee: registration, payments, QR entry, notifications, and food ordering. ₹2 Cr+ in fest revenue, 6,000+ participants, 50,000+ orders.",
      stack: "Django · Docker · NGINX · Celery · Firestore · Prometheus",
    },
    {
      name: "University admin systems",
      year: "2025–26",
      summary:
        "BITS Pilani's hostel allocation for 5,000+ students, modeled as a capacity-constrained multiple-knapsack problem, plus the Student Welfare Division portal redesign.",
      stack: "Go · Express.js · MongoDB · React",
    },
    {
      name: "Self-evolving agent harness",
      year: "2026",
      summary:
        "A domain-agnostic Python harness that iterates on an agent's plugins and loop against paired noise-gated evals inside isolated sandboxes.",
      stack: "Python · Sandboxing · Evals",
    },
    {
      name: "Hushnote",
      year: "2026",
      summary:
        "Local-first meeting notebook for Apple Silicon Macs that records system audio, transcribes and diarizes on-device, and rejects any summary claim it cannot cite.",
      stack: "Swift · CoreAudio · WhisperKit · SQLite",
      href: "https://github.com/rish-kun/hushnote",
    },
    {
      name: "DealProof",
      year: "2026",
      summary:
        "Acquisition-target screening agent built for ContextCon 05 that verifies seller claims against external records and gates outreach on human approval. ~770 pytest tests.",
      stack: "Python · FastAPI · Next.js · PostgreSQL · Cloud Run",
      href: "https://github.com/rish-kun/contextcon",
    },
    {
      name: "Openlane",
      year: "2026",
      summary:
        "Eligibility-aware job and internship finder backed by live employer inventories. A solo project, and the largest single workstream on the timeline above: 579 commits in October 2026.",
      stack: "Solo project",
    },
    ...(SHOW_OPSPILOT ? [opsPilot] : []),
  ] as Entry[],

  roles: [
    {
      org: "Vitalize Healthcare",
      title: "Software Engineering Intern",
      dates: "May – Jul 2026",
      line: "Built the backend of a hospital management platform in a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated it as a Unified Health Interface node on India's ABDM network.",
    },
    {
      org: "Dept. of Visual Media, BITS Pilani",
      title: "CoSTAAn (Head of Fest & Department)",
      dates: "May 2026 – Present",
      line: "Elected 1 of 9 CoSTAA members from 1,100+ batchmates. Leading a 50-member product and design team and coordinating 70+ student bodies for APOGEE's 45th edition.",
    },
    {
      org: "The Wall Street Club, BITS Pilani",
      title: "Senior Analyst",
      dates: "Sep 2024 – Present",
      line: "Integrated 5Swans, a Singapore-based quant firm, through a Redis Streams pipeline deploying live trading strategies. Built the club's website, recruitment platform, and investing tracker.",
    },
  ] as Role[],

  principle:
    "I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.",
  about:
    "Previously based in Tokyo. At university I run backend infrastructure for BITS Pilani's cultural and tech fests through the Department of Visual Media, and work on the university's administrative systems.",
  skills: [
    ["Languages", "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java"],
    ["Backend & web", "Django, NestJS, Express.js, FastAPI, Node.js, React, Next.js"],
    ["Data & queues", "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery"],
    [
      "Infrastructure",
      "Docker, AWS (EC2, SES), Cloudflare Workers, Google Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry",
    ],
  ] as [string, string][],

  contactLine: "Reach out by email for engineering roles or technical conversations.",

  timeline: {
    dataUrl: "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json",
    eventsUrl: "https://api.github.com/users/rish-kun/events/public",
    intro:
      "Monthly commits across my public, private, and organization repositories, refreshed weekly from GitHub's contributor stats. Private and org repositories are grouped by project theme instead of named. Select a month to see what it was spent on.",
    footnote:
      "Counts default-branch commits authored by rish-kun. GitHub's contributor stats API excludes repositories with more than 10,000 commits.",
  },
};
