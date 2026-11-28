/** All site copy lives here. Nothing in the components states a fact. */

export type ProjectLink = { label: string; href: string };

export type Featured = {
  id: string;
  name: string;
  year: string;
  summary: string;
  detail: string;
  stack: string[];
  links: ProjectLink[];
};

export type Secondary = {
  name: string;
  year: string;
  summary: string;
  href?: string;
};

export const config = {
  name: "Rishit",
  fullName: "Rishit Verma",
  eyebrow: "BITS Pilani · CS ’28",
  email: "mail.rishit.verma@gmail.com",
  resumePath: "/resume.pdf",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  siteRepo: "https://github.com/rish-kun/rish-kun.github.io",

  /** OpsPilot stays hidden until github.com/rish-kun/opspilot is public. */
  showOpsPilot: false,

  sentence: {
    /** Swappable slots of the hero sentence: "Rishit is <what> in <where>." */
    what: ["building agents", "shipping backends", "exploring MLOps", "writing evals"],
    where: ["Pilani", "Rajasthan", "India"],
  },

  positioning:
    "I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",

  now: {
    lead: "Right now I’m exploring agentic engineering and MLOps.",
    rest: "Leading APOGEE ’27 operations as a CoSTAAn, shipping internal campus portals at BITS Pilani, and building developer tooling and evaluated AI agents.",
  },

  about: [
    "I am a computer science student at BITS Pilani (B.E., 2024–2028), previously based in Tokyo. I focus on backend services, the deployment and observability infrastructure around them, and AI agents constrained by deterministic rules and offline evals.",
    "I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.",
  ],

  featured: [
    {
      id: "claude-tracker",
      name: "claude-tracker",
      year: "2026",
      summary:
        "Tracks Claude Code plan usage across a team sharing Claude subscriptions, with a Rust CLI, Go API, Postgres storage, React dashboard, and a Claude Code plugin.",
      detail:
        "The CLI parses local session transcripts and uploads token counts, model usage, speed, and session metadata. Prompts, responses, and file contents never leave the machine.",
      stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
      links: [
        { label: "GitHub", href: "https://github.com/rish-kun/claude-tracker" },
        { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
      ],
    },
    {
      id: "semantic-cache",
      name: "semantic-cache",
      year: "2026",
      summary:
        "An in-memory semantic cache in C++20 sitting in front of an OpenAI-compatible LLM API, built around contiguous SIMD vector search, cost-aware eviction, and checksummed snapshots.",
      detail:
        "On Apple Silicon (Release, NEON), scanning 100,000 768-d vectors takes ~10.9 ms, 2.99× over scalar. An offline replay eval covers 190 labelled prompts, 50 of them hard negatives.",
      stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
      links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
    },
  ] satisfies Featured[],

  secondary: [
    {
      name: "BITS Fest Backend",
      year: "2025–26",
      summary:
        "Production Django backend for registration, payments, QR entry, notifications, and food ordering at Oasis and Apogee. ₹2 Cr+ in fest revenue, 6,000+ participants.",
    },
    {
      name: "University Admin Systems",
      year: "2025–26",
      summary:
        "Hostel allocation for 5,000+ students modeled as a capacity-constrained multiple-knapsack problem, plus the Student Welfare Division portal redesign.",
    },
    {
      name: "Self-Evolving Agent Harness",
      year: "2026",
      summary:
        "A domain-agnostic Python harness that iterates on an agent’s plugins and loop against paired noise-gated evals inside isolated sandboxes.",
    },
    {
      name: "Hushnote",
      year: "2026",
      summary:
        "Local-first meeting notebook for Apple Silicon Macs: records system audio, transcribes and diarizes on-device, and enforces strict citation checks on summaries.",
      href: "https://github.com/rish-kun/hushnote",
    },
    {
      name: "DealProof",
      year: "2026",
      summary:
        "Acquisition-target screening agent built for ContextCon 05. Verifies seller claims against external records and gates seller outreach on human approval.",
      href: "https://github.com/rish-kun/contextcon",
    },
    {
      name: "Openlane",
      year: "2026",
      summary:
        "Eligibility-aware job and internship finder backed by live employer inventories. Solo project.",
    },
  ] satisfies Secondary[],

  /** Not rendered while showOpsPilot is false. */
  opsPilot: {
    name: "OpsPilot",
    year: "2026",
    summary:
      "Operations agent with a planner, tool layer, deterministic safety guardrails, and an eval pipeline, built with team SENTINALS at the Vayu AI hackathon.",
    href: "https://github.com/rish-kun/opspilot",
  } satisfies Secondary,

  experience: [
    {
      org: "Vitalize Healthcare",
      role: "Software Engineering Intern",
      dates: "May – Jul 2026",
      summary:
        "Built the backend of an AI-powered hospital management platform in a NestJS TypeScript monorepo on a FHIR-compliant schema, integrated as a Unified Health Interface node on India’s ABDM network.",
    },
    {
      org: "Dept. of Visual Media, BITS Pilani",
      role: "CoSTAAn (Head of Fest & Department)",
      dates: "May 2026 – Present",
      summary:
        "Elected 1 of 9 CoSTAA members from 1,100+ batchmates for APOGEE’s 45th edition. Leading a 50-member product and design team.",
    },
    {
      org: "The Wall Street Club, BITS Pilani",
      role: "Senior Analyst",
      dates: "Sep 2024 – Present",
      summary:
        "Integrated 5Swans, a Singapore-based quant firm, via a Redis Streams pipeline deploying live trading strategies. Built the club’s website and recruitment platform.",
    },
  ],

  skills: [
    { label: "Languages", items: "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java" },
    { label: "Backend & web", items: "Django, NestJS, Express.js, FastAPI, Node.js, React, Next.js" },
    { label: "Data & queues", items: "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery" },
    {
      label: "Infrastructure",
      items:
        "Docker, AWS (EC2, SES), Cloudflare Workers, Google Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry",
    },
  ],

  timeline: {
    dataUrl: "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json",
    profileUrl: "https://github.com/rish-kun",
    intro:
      "Monthly commits across my public, private, and organization repositories, refreshed weekly from GitHub’s contributor stats. Private and org repositories are grouped by project theme instead of named.",
    footnote:
      "Counts default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes repositories with more than 10,000 commits.",
  },

  presence: {
    eventsUrl: "https://api.github.com/users/rish-kun/events/public?per_page=30",
    timeZone: "Asia/Kolkata",
    place: "Pilani",
  },

  contactLine: "Reach out by email for engineering roles or technical conversations.",
};
