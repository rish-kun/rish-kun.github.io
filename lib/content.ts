export const me = {
  name: "Rishit Verma",
  email: "mail.rishit.verma@gmail.com",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  resume: "/resume.pdf",
};

export type Project = {
  name: string;
  year: string;
  summary: string;
  details: string[];
  stack: string[];
  links?: { label: string; href: string }[];
  private?: boolean;
};

export const secondary: Project[] = [
  {
    name: "BITS fest backend",
    year: "2025–26",
    private: true,
    summary:
      "The Django backend behind registration, payments, QR entry, notifications and food ordering for Oasis and APOGEE.",
    details: [
      "It handled ₹2 Cr+ in fest revenue for 6,000+ participants. The TOTP QR entry system served 50,000+ requests across 100+ events, and the real-time Firestore food-ordering backend processed 50,000+ orders.",
      "I automated 10,000+ transactional emails and dynamic FCM notifications through Amazon SES and Celery queues.",
      "It ran as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting and IP-restricted, SSH-tunnelled admin access, watched by Prometheus, Loki, Grafana and Sentry.",
    ],
    stack: ["Django", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
  },
  {
    name: "University admin systems",
    year: "2025–26",
    private: true,
    summary: "Internal administrative and student-service platforms for BITS Pilani campus operations.",
    details: [
      "I modelled the official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem, with Express.js APIs and MongoDB enforcing wing preferences and batch-specific occupancy rules.",
      "I'm building the Student Welfare Division portal redesign with a React frontend and a Go API, alongside the student services ERP and a complaints workflow.",
    ],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
  },
  {
    name: "Self-evolving agent harness",
    year: "2026",
    private: true,
    summary:
      "A domain-agnostic Python harness that improves an agent's plugins and loop against paired, noise-gated evals inside isolated sandboxes.",
    details: [
      "A fixed agent loop, the kernel, runs an ordered list of small plugins while a proposer model reads prior runs and suggests one change at a time. A change is kept only if it beats measured noise on paired tasks: same task, same seed, calibrated from repeated baseline runs.",
      "A grep test keeps the core from ever naming a domain, tool, language or answer format. Task semantics live in swappable evaluator modules.",
      "Trust is split across a host CLI, a sandboxed core and one sandboxed worker per task. The host brokers model and tool calls over JSON lines with allow-listed egress, and the proposer never sees the validation or test split.",
    ],
    stack: ["Python", "Sandboxing", "AI agents", "Evals"],
  },
  {
    name: "Hushnote",
    year: "2026",
    summary:
      "A local-first meeting notebook for Apple Silicon Macs. It records system audio, transcribes and diarizes on-device, and rejects summary claims it cannot cite.",
    details: [
      "It captures system audio through CoreAudio process taps, with no virtual audio device, writing 48 kHz mono LPCM incrementally to numbered CAF takes so a crash never leaves a zero-byte recording.",
      "Two WhisperKit passes run: live streaming during capture, then an accuracy-first pass over the full file. FluidAudio attributes speakers, and transcripts are indexed in SQLite with GRDB and FTS5.",
      "A local llama-server or an optional cloud provider sits behind one summarizer protocol. Any summary or answer that cannot cite a transcript segment is rejected.",
    ],
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite", "macOS"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
  },
  {
    name: "DealProof",
    year: "2026",
    summary:
      "An acquisition-target screening agent, built for ContextCon 05, that checks seller claims against external records and holds outreach until a human approves.",
    details: [
      "It confirms the legal entity on corroborating identifiers before attaching records, then weighs seller claims against live Crustdata and web sources into a cited ledger: supported, contradicted, cannot verify, not checked.",
      "The final disposition comes from deterministic policy rules, not model judgment, backed by about 770 pytest tests.",
      "Resumable PostgreSQL step workers use SELECT … FOR UPDATE SKIP LOCKED with 60-second leases. A cost ledger enforces per-case credit budgets, and each email needs named approval and is sent exactly once.",
    ],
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
    summary: "An eligibility-aware job and internship finder backed by live employer inventories.",
    details: [
      "A solo project, and the largest single workstream on my 2026 timeline: 579 commits in October alone. It matches candidates against live employer listings and filters on role eligibility.",
    ],
    stack: ["Solo project"],
  },
];

export const experience = [
  {
    role: "CoSTAAn, Department of Visual Media",
    org: "BITS Pilani",
    dates: "May 2026 – now",
    text: "I was elected one of nine CoSTAA members from 1,100+ batchmates to run APOGEE '27, the 45th edition of our technical fest: 70+ student bodies, 6,000+ expected attendees and a ₹1.6 Cr+ budget. I also lead the 50-member product and design team behind the fest websites, portals and media.",
  },
  {
    role: "Software engineering intern",
    org: "Vitalize Healthcare",
    dates: "May – Jul 2026",
    text: "I built the backend of a hospital management platform in a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated it as a Unified Health Interface node on India's ABDM network. Services ran in Docker on AWS EC2 with the frontend on Cloudflare Workers, and I shipped 20+ screens by orchestrating coding agents held to the design system through skills and MCP.",
  },
  {
    role: "Senior analyst",
    org: "The Wall Street Club",
    dates: "Sep 2024 – now",
    text: "At India's oldest undergraduate investment fund, I integrated 5Swans, a Singapore quant firm, through a Redis Streams pipeline that deploys live trading strategies. I built the club's website, its recruitment platform (600+ applications) and an internal investing tracker, and wrote 7+ equity research theses.",
  },
];

export const skills: [string, string][] = [
  ["Languages", "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java"],
  ["Backend and web", "Django, NestJS, Express.js, FastAPI, Node.js, React, Next.js"],
  ["Data and queues", "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery"],
  [
    "Infrastructure",
    "Docker, AWS (EC2, SES), Cloudflare Workers, Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry",
  ],
];
