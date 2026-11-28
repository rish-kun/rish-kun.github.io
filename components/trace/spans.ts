import { LINKS } from "@/lib/me";

export type Svc = "life" | "campus" | "work" | "proj";

export type Span = {
  id: string;
  name: string;
  svc: Svc;
  depth: number;
  /** Months since 2020-01. null start = began before the trace; null end = still in flight. */
  start: number | null;
  end: number | null;
  /** Labels in my public commit timeline that belong to this span. */
  groups?: string[];
  commits?: number;
  title: string;
  body: string;
  attrs: [string, string][];
  links?: [string, string][];
  child?: "cache" | "tracker";
};

/** Month index: ym(2024, 9) is September 2024. */
export const ym = (y: number, m: number) => (y - 2020) * 12 + (m - 1);

export const SVC_LABEL: Record<Svc, string> = {
  life: "life",
  campus: "campus",
  work: "work",
  proj: "projects",
};

export const SPANS: Span[] = [
  {
    id: "root",
    name: "GET /rishit",
    svc: "life",
    depth: 0,
    start: null,
    end: null,
    title: "GET /rishit",
    body: "I'm Rishit Verma, a computer science student at BITS Pilani. I build backends, the infrastructure they run on, and AI agents with guardrails and evals. This request started in Tokyo and it hasn't returned yet.",
    attrs: [
      ["http.status", "200, still responding"],
      ["focus", "backend · infrastructure · AI agents"],
      ["exploring", "agentic engineering, MLOps"],
    ],
    links: [
      ["Email", LINKS.email],
      ["GitHub", LINKS.github],
      ["LinkedIn", LINKS.linkedin],
      ["Resume (PDF)", LINKS.resume],
    ],
  },
  {
    id: "tokyo",
    name: "tokyo.grow_up",
    svc: "life",
    depth: 1,
    start: null,
    end: ym(2024, 8),
    title: "Tokyo",
    body: "I grew up in Tokyo, and my family still lives there. I finished Class XII at India International School in Japan before university.",
    attrs: [
      ["home", "Tokyo, Japan"],
      ["family", "still there"],
      ["span.start", "before this trace begins"],
    ],
  },
  {
    id: "early",
    name: "school.first_commits",
    svc: "proj",
    depth: 2,
    start: ym(2020, 6),
    end: ym(2024, 1),
    groups: ["Early projects (school years)"],
    commits: 422,
    title: "First commits",
    body: "Where the commit history starts. Python, Django and Discord bots, written while I was still in school.",
    attrs: [
      ["first.commit", "June 2020"],
      ["stack", "Python · Django · Discord bots"],
    ],
  },
  {
    id: "offline",
    name: "life.away_from_keyboard",
    svc: "life",
    depth: 1,
    start: null,
    end: null,
    title: "Away from the keyboard",
    body: "Running and the gym, cooking, planning trips, finding new music, and hunting down deals on gadgets and clothes. This span never closes.",
    attrs: [
      ["fitness", "running, gym"],
      ["kitchen", "cooking"],
      ["also", "travel planning, music discovery, deal hunting"],
    ],
  },
  {
    id: "bits",
    name: "bits_pilani.be_cs",
    svc: "campus",
    depth: 1,
    start: ym(2024, 8),
    end: null,
    title: "BITS Pilani",
    body: "B.E. Computer Science, 2024 to 2028. I live on campus in Pilani, Rajasthan, and almost every span below started here.",
    attrs: [
      ["degree", "B.E. Computer Science"],
      ["years", "2024–2028"],
      ["location", "Pilani, Rajasthan"],
    ],
  },
  {
    id: "wsc",
    name: "wall_street_club.analyst",
    svc: "campus",
    depth: 2,
    start: ym(2024, 9),
    end: null,
    groups: ["WSC finance club: web & trading infra"],
    commits: 434,
    title: "The Wall Street Club",
    body: "I'm a senior analyst at India's oldest undergraduate investment fund. I connected 5Swans, a Singapore quant firm, through a Redis Streams pipeline that deploys live trading strategies, and I built the club's website, recruitment platform and investing tracker.",
    attrs: [
      ["fund.aum", "> ₹15 lakh"],
      ["fund.return", "30% YoY"],
      ["recruitment", "4,000+ views, 600+ applications"],
      ["theses", "7+ equity research theses"],
    ],
  },
  {
    id: "dvm",
    name: "dvm.fest_backends",
    svc: "campus",
    depth: 2,
    start: ym(2025, 1),
    end: ym(2026, 11),
    groups: ["BITS fest backends (Oasis & Apogee)", "DVM: fest websites & portals"],
    commits: 1498,
    title: "Fest backends for Oasis and APOGEE",
    body: "With DVM, the Department of Visual Media, I run the Django backend behind BITS Pilani's cultural and technical fests: registration, payments, QR entry, notifications and food ordering. It runs as Docker services behind NGINX and Cloudflare, with Prometheus, Loki, Grafana and Sentry watching. The code is private.",
    attrs: [
      ["revenue", "₹2 Cr+"],
      ["participants", "6,000+"],
      ["qr.requests", "50,000+ across 100+ events"],
      ["food.orders", "50,000+"],
      ["emails", "10,000+ via SES and Celery"],
    ],
  },
  {
    id: "campus",
    name: "campus.admin_systems",
    svc: "campus",
    depth: 2,
    start: ym(2025, 10),
    end: null,
    groups: ["Campus systems (ERP, complaints)", "BITS student welfare portal"],
    commits: 632,
    title: "Campus admin systems",
    body: "I modelled BITS Pilani's official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem. Now I'm rebuilding the Student Welfare Division portal with a React frontend and a Go API, alongside a student-services ERP and a complaints workflow.",
    attrs: [
      ["hostel.students", "5,000+"],
      ["model", "multiple knapsack, capacity-constrained"],
      ["stack", "Go · Express.js · MongoDB · React"],
    ],
  },
  {
    id: "vitalize",
    name: "vitalize.swe_intern",
    svc: "work",
    depth: 2,
    start: ym(2026, 5),
    end: ym(2026, 8),
    title: "Vitalize Healthcare",
    body: "A summer on an AI-powered hospital management platform. I built backend inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India's ABDM network. I also shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    attrs: [
      ["dates", "May–Jul 2026"],
      ["abdm.network", "100 Cr+ records, 3.5L+ facilities"],
      ["deploy", "Docker on EC2, Cloudflare Workers"],
    ],
  },
  {
    id: "costaa",
    name: "costaa.apogee_27",
    svc: "campus",
    depth: 2,
    start: ym(2026, 5),
    end: null,
    title: "CoSTAAn, APOGEE '27",
    body: "I was elected one of nine CoSTAA members from 1,100+ batchmates to run the 45th edition of APOGEE, BITS Pilani's technical fest. I coordinate 70+ student bodies and lead a 50-member product and design team.",
    attrs: [
      ["attendees", "6,000+ expected"],
      ["budget", "₹1.6 Cr+"],
      ["team", "50 people, product and design"],
    ],
  },
  {
    id: "harness",
    name: "agent_harness.evolve",
    svc: "proj",
    depth: 2,
    start: ym(2026, 2),
    end: null,
    groups: ["Coding-agent research"],
    commits: 140,
    title: "Self-evolving agent harness",
    body: "A harness that improves an agent one plugin at a time. A proposer model reads earlier runs and suggests one change; a gate keeps it only if it beats measured noise on paired tasks. The proposer never sees validation or test data. It's private, so there is no link and I quote no results.",
    attrs: [
      ["trust.boundaries", "host CLI · sandboxed core · one worker per task"],
      ["splits", "search / validation / test"],
      ["stack", "Python"],
    ],
  },
  {
    id: "cache",
    name: "semantic-cache",
    svc: "proj",
    depth: 2,
    start: ym(2026, 7),
    end: ym(2026, 9),
    groups: ["semantic-cache"],
    commits: 31,
    title: "semantic-cache",
    body: "A C++20 cache that sits in front of an LLM API. It checks for an exact match, then scans prompt embeddings for a near neighbour, and calls the LLM only when both miss. Below is one request through it, with the numbers I measured.",
    attrs: [
      ["scan", "100,000 × 768 in 10.9 ms"],
      ["speedup", "2.99× over scalar"],
      ["eviction", "Greedy-Dual-Size"],
      ["snapshot", "CRC-32, atomic rename"],
    ],
    links: [["GitHub", LINKS.cache]],
    child: "cache",
  },
  {
    id: "hushnote",
    name: "hushnote",
    svc: "proj",
    depth: 2,
    start: ym(2026, 8),
    end: ym(2026, 12),
    groups: ["hushnote"],
    commits: 87,
    title: "Hushnote",
    body: "A local-first meeting notebook for Apple Silicon Macs. It records system audio through CoreAudio process taps, transcribes and diarizes on the device, and rejects any summary claim that can't cite a transcript segment.",
    attrs: [
      ["audio", "48 kHz mono, incremental CAF takes"],
      ["stack", "Swift · WhisperKit · SQLite FTS5"],
    ],
    links: [["GitHub", "https://github.com/rish-kun/hushnote"]],
  },
  {
    id: "tracker",
    name: "claude-tracker",
    svc: "proj",
    depth: 2,
    start: ym(2026, 10),
    end: null,
    groups: ["claude-tracker"],
    commits: 96,
    title: "claude-tracker",
    body: "I track Claude Code plan usage across a team that shares Claude subscriptions. A Rust CLI parses transcripts on your machine and uploads counts only; a Go API stores them in Postgres; a React dashboard shows who used what. Below is one turn, start to finish.",
    attrs: [
      ["leaves.machine", "counts only"],
      ["ci", "4 components on every push"],
      ["release", "4 binaries, SHA-256 checksums"],
    ],
    links: [
      ["GitHub", LINKS.tracker],
      ["Live dashboard", LINKS.trackerLive],
    ],
    child: "tracker",
  },
  {
    id: "openlane",
    name: "openlane",
    svc: "proj",
    depth: 2,
    start: ym(2026, 10),
    end: ym(2026, 11),
    groups: ["Openlane: job & internship finder"],
    commits: 579,
    title: "Openlane",
    body: "An eligibility-aware job and internship finder backed by live employer inventories. It's a solo project, private for now, and it took 579 commits in October 2026 alone.",
    attrs: [["visibility", "private"]],
  },
  {
    id: "dealproof",
    name: "dealproof",
    svc: "proj",
    depth: 2,
    start: ym(2026, 11),
    end: ym(2026, 12),
    groups: ["DealProof (ContextCon)"],
    commits: 263,
    title: "DealProof",
    body: "An acquisition-screening agent I built for ContextCon 05. It checks a seller's claims against outside records into a cited ledger, and deterministic policy rules, not an LLM, decide the outcome. Nothing is emailed without a named human approving it.",
    attrs: [
      ["tests", "~770 pytest tests"],
      ["workers", "Postgres, SKIP LOCKED, 60 s leases"],
    ],
    links: [
      ["GitHub", "https://github.com/rish-kun/contextcon"],
      ["Live app", "https://dealproof-web-527967664479.asia-south1.run.app"],
    ],
  },
];
