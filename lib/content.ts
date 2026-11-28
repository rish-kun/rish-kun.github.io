export const LINKS = {
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  email: "mail.rishit.verma@gmail.com",
  resume: "/resume.pdf",
};

export type Lineup = {
  name: string;
  year: string;
  line: string;
  detail: string;
  stack: string[];
  figure?: { value: string; label: string };
  href?: string;
  hrefLabel?: string;
  privateNote?: string;
};

export const LINEUP: Lineup[] = [
  {
    name: "BITS fest backend",
    year: "2025–26",
    line: "The Django backend behind registration, payments, QR entry and food ordering for Oasis and APOGEE.",
    detail:
      "TOTP QR entry served 50,000+ requests across 100+ events. A real-time Firestore ordering backend took 50,000+ orders, and Celery pushed 10,000+ SES emails. It all ran in Docker behind NGINX and Cloudflare, watched by Prometheus, Loki, Grafana and Sentry.",
    stack: ["Django", "Celery", "Docker", "NGINX", "Grafana"],
    figure: { value: "₹2 Cr+", label: "fest revenue · 6,000+ participants" },
    privateNote: "Private",
  },
  {
    name: "University admin systems",
    year: "2025–26",
    line: "Internal platforms that run student services at BITS Pilani.",
    detail:
      "I modelled the official hostel allocation as a capacity-constrained multiple-knapsack problem, with Express.js and MongoDB enforcing wing preferences and batch rules. Now I'm building the Student Welfare Division portal redesign (React + Go), plus ERP and complaints workflows.",
    stack: ["Go", "Express.js", "MongoDB", "React"],
    figure: { value: "5,000+", label: "students allocated to hostels" },
    privateNote: "Private",
  },
  {
    name: "Self-evolving agent harness",
    year: "2026",
    line: "A harness that changes an agent one plugin at a time and keeps a change only if it beats measured noise.",
    detail:
      "A fixed kernel runs ordered plugins. A proposer suggests one change, and a gate compares paired tasks (same task, same seed) against noise calibrated from repeated baselines. A grep test keeps the core domain-agnostic. Host, core and each worker run in separate sandboxes, and the proposer never sees validation or test data.",
    stack: ["Python", "Sandboxing", "Evals"],
    figure: { value: "3", label: "sandboxed trust boundaries" },
    privateNote: "Private",
  },
  {
    name: "hushnote",
    year: "2026",
    line: "A local-first meeting notebook for Apple Silicon. It rejects any summary claim that can't cite the transcript.",
    detail:
      "CoreAudio process taps capture system audio without a virtual device, writing 48 kHz LPCM to numbered takes so a crash never leaves an empty file. Two WhisperKit passes, FluidAudio diarization, and SQLite FTS5 search.",
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite"],
    figure: { value: "48 kHz", label: "captured on-device, no virtual driver" },
    href: "https://github.com/rish-kun/hushnote",
    hrefLabel: "GitHub",
  },
  {
    name: "DealProof",
    year: "2026",
    line: "An acquisition-screening agent for ContextCon 05. It checks seller claims against outside records and waits for a human before any outreach.",
    detail:
      "Claims go into a cited ledger (supported, contradicted, cannot_verify, not_checked). The final disposition comes from deterministic rules, not an LLM. Resumable Postgres workers use SKIP LOCKED leases, every case has a credit budget, and each email needs named approval and is sent exactly once.",
    stack: ["Python", "FastAPI", "Next.js", "Postgres"],
    figure: { value: "~770", label: "pytest tests" },
    href: "https://github.com/rish-kun/contextcon",
    hrefLabel: "GitHub",
  },
  {
    name: "Openlane",
    year: "2026",
    line: "An eligibility-aware job and internship finder built on live employer inventories.",
    detail:
      "A solo project, and the tallest bar on my commit timeline. It matches candidates to live listings and filters on role eligibility.",
    stack: ["Solo project"],
    figure: { value: "579", label: "commits in October 2026" },
    privateNote: "Private",
  },
];

export type Role = { title: string; org: string; dates: string; context: string; points: string[] };

export const EXPERIENCE: Role[] = [
  {
    title: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    dates: "May – Jul 2026",
    context: "AI-powered hospital management platform.",
    points: [
      "Built backend services in a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a UHI node on India's ABDM network (100 Cr+ records, 3.5L+ facilities).",
      "Containerised services with Docker on AWS EC2 and deployed the frontend on Cloudflare Workers.",
      "Shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    ],
  },
  {
    title: "CoSTAAn, Dept. of Visual Media",
    org: "BITS Pilani · APOGEE '27",
    dates: "May 2026 – now",
    context: "Apex student body for APOGEE, BITS Pilani's technical fest.",
    points: [
      "Elected 1 of 9 from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE's 45th edition.",
      "Directing planning for 6,000+ expected attendees and a ₹1.6 Cr+ budget.",
      "Leading a 50-member product and design team that ships the fest websites, portals and media.",
    ],
  },
  {
    title: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    dates: "Sep 2024 – now",
    context: "India's oldest undergraduate investment fund.",
    points: [
      "Integrated 5Swans, a Singapore quant firm, through a Redis Streams pipeline that deploys live trading strategies.",
      "Built the club's website, recruitment platform (4,000+ views, 600+ applications) and investing tracker.",
      "Wrote 7+ equity research theses that fed into 30% YoY fund returns.",
    ],
  },
];

export const SKILLS: { area: string; items: string }[] = [
  { area: "Languages", items: "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java" },
  { area: "Backend & web", items: "Django, NestJS, Express, FastAPI, Node.js, React, Next.js" },
  { area: "Data & queues", items: "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery" },
  {
    area: "Infra & observability",
    items: "Docker, AWS, Cloudflare Workers, Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry",
  },
];
