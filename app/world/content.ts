// Everything I say in the world. Facts come from docs/copy/portfolio-copy.md.

export const ME = {
  name: "Rishit Verma",
  line: "I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  email: "mail.rishit.verma@gmail.com",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  resume: "/resume.pdf",
};

export type Stat = { v: string; l: string };
export type Entry = {
  id: string;
  /** what the place is, in the world */
  place: string;
  title: string;
  meta: string;
  /** first-person dialogue */
  say: string[];
  stats?: Stat[];
  howTitle?: string;
  how?: { h: string; t: string }[];
  stack?: string[];
  links?: { label: string; href: string }[];
  note?: string;
  kind: "me" | "flagship" | "project" | "role" | "timeline" | "contact";
};

export const ENTRIES: Entry[] = [
  {
    id: "home",
    kind: "me",
    place: "ただいま · Home, Tokyo",
    title: "Hi, I'm Rishit.",
    meta: "BITS Pilani · CS '28",
    say: [
      "I grew up on streets like this one. My family still lives in Tokyo; I'm a computer science student at BITS Pilani in Rajasthan now (2024–2028), which is where this walk ends.",
      "I build backends, the infrastructure they run on, and AI agents with guardrails and evals. Right now I'm exploring agentic engineering and MLOps.",
      "I like systems you can verify from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.",
    ],
    howTitle: "What I work with",
    how: [
      { h: "Languages", t: "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java" },
      { h: "Backend & web", t: "Django, NestJS, Express.js, FastAPI, Node.js, React, Next.js" },
      { h: "Data & queues", t: "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery" },
      {
        h: "Infrastructure & observability",
        t: "Docker, AWS (EC2, SES), Cloudflare Workers, Google Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry",
      },
    ],
    note: "Currently: leading APOGEE '27 operations as a CoSTAAn, shipping internal campus portals at BITS Pilani, and building developer tooling and evaluated AI agents.",
    links: [{ label: "Resume (PDF)", href: ME.resume }],
  },
  {
    id: "cache",
    kind: "flagship",
    place: "自販機 · Vending corner",
    title: "semantic-cache",
    meta: "llmcache · 2026",
    say: [
      "A vending machine never brews the same drink twice. Ask for something it has already made and the can just drops.",
      "I built that for LLM calls: an in-memory semantic cache in C++20 that sits in front of an OpenAI-compatible API, built around contiguous SIMD vector search, cost-aware eviction and checksummed snapshots.",
    ],
    stats: [
      { v: "~10.9 ms", l: "to scan 100,000 × 768-d vectors (Apple Silicon, NEON)" },
      { v: "2.99×", l: "faster than the scalar kernel" },
      { v: "~26.3 GiB/s", l: "held from 1,000 to 100,000 vectors" },
      { v: "190 / 50", l: "labelled eval prompts / hard negatives" },
    ],
    howTitle: "How it works",
    how: [
      { h: "Exact match first", t: "I normalize the prompt and check for an exact hit before anything expensive runs." },
      {
        h: "Then one flat SIMD scan",
        t: "Embeddings live in FlatVectorStore: a single contiguous row-major std::vector<float>, not per-entry heap allocations. NEON and AVX2 dot-product kernels run a nearest-neighbour scan over it.",
      },
      {
        h: "Eviction that knows what a miss costs",
        t: "A deterministic accounted memory budget with Greedy-Dual-Size eviction, weighted by generation latency and token count. Evicted entries are removed transactionally across the entry store, exact index, vector index and priority heap.",
      },
      {
        h: "Snapshots I can trust",
        t: "Warm state persists to a versioned, CRC-32 checksummed little-endian binary snapshot, written via temp file, flush/sync and atomic rename. A corrupt or unreadable snapshot is left untouched, never overwritten.",
      },
      {
        h: "Evals with hard negatives",
        t: "An offline replay harness over 190 labelled prompts in 25 clusters, including 50 hard negatives like “sort a list in Python” vs “sort a list in C++”, split 15/10 for threshold calibration and held-out testing across local embedding models.",
      },
    ],
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
  },
  {
    id: "tracker",
    kind: "flagship",
    place: "郵便局 · Post office",
    title: "claude-tracker",
    meta: "cctrack · 2026",
    say: [
      "This post office doesn't read your letters. My team shares Claude subscriptions, and I wanted to see who uses how much without anyone's work leaving their laptop.",
      "So the transcripts stay at the counter and only numbers go out: a Rust CLI, a Go API, Postgres, a React dashboard and a Claude Code plugin.",
    ],
    stats: [
      { v: "0", l: "prompts, responses or file contents that leave the machine" },
      { v: "4", l: "components tested in CI on every push and PR" },
      { v: "4", l: "macOS and Linux musl release binaries, with SHA-256 checksums" },
      { v: "426", l: "Upgrade Required: old CLIs hold usage locally until updated" },
    ],
    howTitle: "How it works",
    how: [
      {
        h: "Parse locally, send counts",
        t: "A standalone Rust CLI (cctrack) parses local Claude Code session transcripts and uploads token counts, model usage, speed and session metadata to a Go API backed by Neon Postgres. Prompts, responses and file contents never leave the machine.",
      },
      {
        h: "A plugin at the door",
        t: "Sign-in is Google OAuth restricted to configured Workspace domains or allowlisted emails. A Claude Code plugin (hooks and a skill) gates session work on an active login and uploads usage after every turn.",
      },
      {
        h: "Shared account pools",
        t: "Shared CLIProxyAPI account pools work locally or over Tailscale, with per-device keys approved and revoked from the admin dashboard, and instant token revocation.",
      },
      {
        h: "Releases you can check",
        t: "CI runs across all four components: Go tests against Postgres 17, cargo test --locked, TypeScript/Vitest/Vite and plugin tests. Releases publish four macOS and Linux musl binaries with SHA-256 checksums.",
      },
    ],
    stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/claude-tracker" },
      { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
    ],
  },
  {
    id: "hush",
    kind: "project",
    place: "喫茶 · Listening café",
    title: "Hushnote",
    meta: "2026",
    say: [
      "A café where the tape recorder never phones home.",
      "Hushnote is my local-first meeting notebook for Apple Silicon Macs. It records system audio, transcribes and diarizes on-device, and enforces strict citation checks on summaries.",
    ],
    howTitle: "What's inside",
    how: [
      {
        h: "Capture without a virtual device",
        t: "I capture system audio directly through CoreAudio process taps, writing 48 kHz mono LPCM incrementally to numbered CAF takes, so a crash never leaves a zero-byte recording.",
      },
      {
        h: "Two passes, then an index",
        t: "Two WhisperKit passes (live streaming during capture, then an accuracy-first full-file pass after Stop), speakers attributed with FluidAudio, transcripts indexed in SQLite with GRDB and FTS5.",
      },
      {
        h: "No citation, no claim",
        t: "Local llama-server or optional cloud providers sit behind one summarizer protocol, and it rejects any summary or Q&A claim that cannot cite a transcript segment.",
      },
    ],
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
  },
  {
    id: "deal",
    kind: "project",
    place: "鑑定 · Appraiser",
    title: "DealProof",
    meta: "ContextCon 05 · 2026",
    say: [
      "An appraiser doesn't take the seller's word for it.",
      "DealProof is the acquisition-target screening agent I built for ContextCon 05. It verifies seller claims against external records, and no seller outreach goes out without a human approving it.",
    ],
    stats: [
      { v: "~770", l: "pytest tests behind the policy rules" },
      { v: "60 s", l: "leases on resumable Postgres step workers" },
    ],
    howTitle: "What's inside",
    how: [
      {
        h: "A cited claim ledger",
        t: "It confirms legal entity identity on corroborating identifiers before attaching records, then evaluates seller claims against live Crustdata and web sources into a ledger: supported, contradicted, cannot_verify, not_checked.",
      },
      {
        h: "Rules decide, not vibes",
        t: "The final disposition comes from deterministic policy rules rather than LLM judgment.",
      },
      {
        h: "Resumable and budgeted",
        t: "PostgreSQL step workers use SELECT ... FOR UPDATE SKIP LOCKED, per-case credit budgets live in a cost ledger, and emails are immutable, idempotent and send-once via Resend, only after named approval.",
      },
    ],
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "PostgreSQL", "Cloud Run"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/contextcon" },
      { label: "Live app", href: "https://dealproof-web-527967664479.asia-south1.run.app" },
    ],
  },
  {
    id: "board",
    kind: "timeline",
    place: "空港 · Departures board",
    title: "Commit timeline",
    meta: "since 2020",
    say: [
      "Look past this board at the skyline. Every tower is one month of my commits, starting with school projects in 2020; the taller the tower, the more I shipped.",
    ],
    note: "Counts default-branch commits authored by rish-kun. GitHub's contributor stats API excludes repositories with more than 10,000 commits.",
  },
  {
    id: "fest",
    kind: "project",
    place: "Main gate, BITS Pilani",
    title: "BITS fest backend",
    meta: "Oasis & Apogee · 2025–2026 · private",
    say: [
      "Every fest starts at this gate, and I run what's behind it.",
      "Through the Department of Visual Media I build and operate the production Django backend for BITS Pilani's cultural and technical fests: registration, payments, QR entry, notifications and food ordering.",
    ],
    stats: [
      { v: "₹2 Cr+", l: "in fest revenue handled" },
      { v: "6,000+", l: "participants" },
      { v: "50,000+", l: "TOTP QR entry requests across 100+ events" },
      { v: "50,000+", l: "food orders through a real-time Firestore backend" },
    ],
    howTitle: "What's behind the gate",
    how: [
      {
        h: "Mail and notifications",
        t: "10,000+ transactional emails and dynamic FCM notifications automated through Amazon SES and Celery queues.",
      },
      {
        h: "Run like production",
        t: "Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunneled admin access, and Prometheus, Loki, Grafana and Sentry for observability.",
      },
    ],
    stack: ["Django", "Python", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
    note: "Private repository, so there is no public link.",
  },
  {
    id: "admin",
    kind: "project",
    place: "Clock tower",
    title: "University admin systems",
    meta: "BITS Pilani · 2025–2026 · private",
    say: [
      "The clock tower keeps the campus on time. I work on the less visible part: the internal systems that campus operations run on.",
    ],
    stats: [{ v: "5,000+", l: "students in the official hostel allocation" }],
    howTitle: "What I built",
    how: [
      {
        h: "Hostel allocation as a knapsack",
        t: "I modeled BITS Pilani's official hostel allocation as a capacity-constrained multiple-knapsack problem, backed by Express.js APIs and MongoDB to enforce wing preferences and batch-specific occupancy rules.",
      },
      {
        h: "Student Welfare Division portal",
        t: "I'm building the portal redesign with a React frontend and a Go API, alongside internal campus systems for a student services ERP and a complaints workflow.",
      },
    ],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
    note: "Private repositories, so there is no public link.",
  },
  {
    id: "costaan",
    kind: "role",
    place: "The stage, loading in",
    title: "APOGEE '27",
    meta: "CoSTAAn, Dept. of Visual Media · May 2026 – present",
    say: [
      "This stage is my job this year. I'm a CoSTAAn: Head of Fest and Department on the Committee of Students for Academic Activities, the apex governing body of APOGEE '27, BITS Pilani's technical fest.",
    ],
    stats: [
      { v: "1 of 9", l: "elected from 1,100+ batchmates" },
      { v: "70+", l: "student bodies to coordinate for the 45th edition" },
      { v: "6,000+", l: "expected attendees" },
      { v: "₹1.6 Cr+", l: "fest budget" },
    ],
    howTitle: "What I do",
    how: [
      { h: "Run the fest", t: "I direct planning and execution for the whole edition." },
      {
        h: "Lead the makers",
        t: "I lead a 50-member product and design team delivering websites, portals and media for BITS Pilani's cultural and technical fests.",
      },
    ],
  },
  {
    id: "wsc",
    kind: "role",
    place: "Chai stall, with charts",
    title: "The Wall Street Club",
    meta: "Senior Analyst · Sep 2024 – present",
    say: [
      "Most of my market arguments happen over chai. I'm a Senior Analyst at The Wall Street Club, India's oldest undergraduate investment fund (AUM > ₹15 lakhs).",
    ],
    stats: [
      { v: "30%", l: "YoY fund returns my theses contributed to" },
      { v: "7+", l: "equity research and valuation theses" },
      { v: "600+", l: "applications through the recruitment platform" },
    ],
    howTitle: "What I built there",
    how: [
      {
        h: "A live strategy pipeline",
        t: "I integrated 5Swans, a Singapore-based quant firm, through a Redis Streams pipeline deploying live trading strategies.",
      },
      {
        h: "The club's software",
        t: "The website, the recruitment platform (4,000+ views, 600+ applications) and an internal investing tracker.",
      },
    ],
  },
  {
    id: "harness",
    kind: "project",
    place: "Workshop",
    title: "Self-evolving agent harness",
    meta: "2026 · private",
    say: [
      "In here a robot is rebuilding its own arm, and it only gets to keep the change if it measurably helps.",
      "It's a domain-agnostic Python harness that iterates on an agent's plugins and loop against paired, noise-gated evals inside isolated sandboxes.",
    ],
    howTitle: "How it works",
    how: [
      {
        h: "A fixed kernel, swappable plugins",
        t: "A fixed agent loop (the kernel) runs over an ordered list of small plugins while a proposer model reads prior runs and suggests one change at a time. Plugins change every iteration; the kernel changes rarely, only after plugin search plateaus, under a higher bar.",
      },
      {
        h: "A gate that beats noise",
        t: "A change is kept only if it beats measured noise on paired tasks: same task, same seed, calibrated from repeated baseline runs.",
      },
      {
        h: "A core that knows no domain",
        t: "A grep test enforces that the core never names a domain, tool, language or answer format. Task semantics live in swappable evaluator modules (a toy evaluator and a codegen evaluator ship with it).",
      },
      {
        h: "Three trust boundaries",
        t: "A host CLI process, a sandboxed core, and one sandboxed worker per task. Model and tool calls are brokered by the host over JSON lines with allow-listed network egress.",
      },
      {
        h: "Honest data splits",
        t: "Search, validation and test sets: the proposer never sees validation or test, and test runs only for the final report with every look logged. It supports Claude and any OpenAI-compatible backend (including local Ollama or vLLM), plus an offline mock-model demo.",
      },
    ],
    stack: ["Python", "Sandboxing", "AI Agents", "Evals"],
    note: "Private repository, so there is no public link.",
  },
  {
    id: "vitalize",
    kind: "role",
    place: "Health centre",
    title: "Vitalize Healthcare",
    meta: "Software Engineering Intern · May – Jul 2026",
    say: [
      "My summer internship: an AI-powered hospital management platform digitizing hospital operations.",
    ],
    stats: [
      { v: "100 Cr+", l: "records on the ABDM network it joined" },
      { v: "3.5L+", l: "facilities on that network" },
      { v: "20+", l: "frontend screens shipped" },
    ],
    howTitle: "What I did",
    how: [
      {
        h: "Backend on a FHIR schema",
        t: "I built the backend inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India's ABDM network.",
      },
      { h: "Deploys", t: "Backend services containerized with Docker on AWS EC2; the frontend deployed on Cloudflare Workers." },
      {
        h: "Agents on a leash",
        t: "I shipped the screens by orchestrating coding agents that enforced the design system through skills and MCP.",
      },
    ],
  },
  {
    id: "openlane",
    kind: "project",
    place: "The highway out",
    title: "Openlane",
    meta: "2026 · solo · private",
    say: [
      "Past the campus wall the road opens up. Openlane is my eligibility-aware job and internship finder, backed by live employer inventories: it only shows you the lanes you can actually take.",
    ],
    stats: [{ v: "579", l: "commits in October 2026, the largest single workstream on my timeline" }],
    stack: ["Solo project", "Private repository"],
    note: "Private repository, so there is no public link.",
  },
  {
    id: "camp",
    kind: "me",
    place: "Camp, at dusk",
    title: "Off the clock",
    meta: "outside tech",
    say: [
      "This is where I stop for the day.",
      "The shoes by the tent are for running, and there's a gym day in between. The pot on the fire is dinner, because I like to cook. The map is the next trip, planned further ahead than it needs to be. The speaker is whatever music I dug up this week. And the crate with the sale tags is the gadgets and clothes I hunted down a deal on.",
    ],
    note: "Tokyo is home and Pilani is where I work. I carry a bit of both.",
  },
  {
    id: "contact",
    kind: "contact",
    place: "Signpost, end of the road",
    title: "Say hello",
    meta: "you walked the whole way",
    say: ["Reach out by email for engineering roles or technical conversations. I'd like to hear from you."],
    links: [
      { label: ME.email, href: `mailto:${ME.email}` },
      { label: "GitHub", href: ME.github },
      { label: "LinkedIn", href: ME.linkedin },
      { label: "Resume (PDF)", href: ME.resume },
    ],
  },
];

export const entry = (id: string) => ENTRIES.find((e) => e.id === id)!;
