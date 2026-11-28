export type Fact = { value: string; label: string };
export type Point = { h: string; p: string };
export type LinkT = { label: string; href: string };

export type Story = {
  id: string;
  /** the thing in the room */
  object: string;
  kicker: string;
  title: string;
  lede: string;
  points: Point[];
  facts?: Fact[];
  stack?: string[];
  links?: LinkT[];
  isPrivate?: boolean;
  figure?: "tracker" | "cache" | "timeline" | "now" | "about";
  /** one line for the plain view */
  plain: string;
  /** camera: focus point, world span to fit, azimuth/elevation in degrees */
  cam: { p: [number, number, number]; span: number; az?: number; el?: number };
};

export const LINKS = {
  resume: "/resume.pdf",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  email: "mail.rishit.verma@gmail.com",
};

export const STORIES: Story[] = [
  {
    id: "tracker",
    object: "The monitor",
    kicker: "Start here · 2026",
    title: "claude-tracker",
    lede: "When a team shares a few Claude subscriptions, someone has to know where the plan is going. I built claude-tracker to answer that without reading anyone’s work.",
    figure: "tracker",
    points: [
      {
        h: "Counts leave the machine. Words don’t.",
        p: "A standalone Rust CLI, cctrack, parses Claude Code session transcripts locally and uploads token counts, model usage, speed and session metadata to a Go API backed by Neon Postgres. Prompts, responses and file contents never leave the machine.",
      },
      {
        h: "A gate inside Claude Code",
        p: "A Claude Code plugin (hooks and a skill) gates session work on an active login and uploads usage after every turn. Sign-in is Google OAuth, restricted to configured Workspace domains or allowlisted emails.",
      },
      {
        h: "Shared pools I can revoke",
        p: "It supports shared CLIProxyAPI account pools, locally or over Tailscale. Each device gets its own key, which I approve and revoke from the admin dashboard, and token revocation is instant.",
      },
      {
        h: "Shipped like a product",
        p: "CI runs across all four components on every push and pull request: Go tests against Postgres 17, cargo test --locked, TypeScript with Vitest and Vite, and plugin tests. Releases publish four macOS and Linux musl binaries with SHA-256 checksums. Older CLIs get 426 Upgrade Required and hold their usage locally until they update.",
      },
    ],
    facts: [
      { value: "0", label: "prompts, responses or files uploaded" },
      { value: "4", label: "components tested in CI on every push" },
      { value: "4", label: "release binaries, each with a SHA-256 checksum" },
    ],
    stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/claude-tracker" },
      { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
    ],
    plain: "Tracks Claude Code plan usage across a team sharing subscriptions: Rust CLI, Go API, Postgres, React dashboard and a Claude Code plugin. Only counts leave the machine.",
    cam: { p: [1.45, 1.55, -2.4], span: 3.3, az: 30, el: 22 },
  },
  {
    id: "cache",
    object: "The little rack",
    kicker: "Start here · 2026",
    title: "semantic-cache",
    lede: "An in-memory semantic cache in C++20 that sits in front of an OpenAI-compatible LLM API. I built it around things I can measure: a contiguous SIMD vector scan, cost-aware eviction and checksummed snapshots.",
    figure: "cache",
    points: [
      {
        h: "Exact match first, then a flat scan",
        p: "A lookup checks normalized exact matches, then runs a nearest-neighbour scan over prompt embeddings. They live in FlatVectorStore, one contiguous row-major std::vector<float> instead of a heap allocation per entry, and the dot products run on NEON and AVX2 kernels.",
      },
      {
        h: "Eviction that knows what an answer cost",
        p: "The cache holds a deterministic, accounted memory budget. Greedy-Dual-Size eviction weighs each entry by its generation latency and token count, and removes it transactionally across the entry store, exact index, vector index and priority heap.",
      },
      {
        h: "Snapshots that fail safe",
        p: "Warm state persists to a versioned, CRC-32 checksummed little-endian binary snapshot, written to a temp file, flushed and synced, then atomically renamed. A corrupt or unreadable snapshot is left untouched, never overwritten.",
      },
      {
        h: "Evals with hard negatives",
        p: "An offline replay harness runs 190 labelled prompts across 25 clusters, including 50 hard negatives like “sort a list in Python” against “sort a list in C++”. The clusters split 15/10 for threshold calibration and held-out testing across local embedding models.",
      },
    ],
    facts: [
      { value: "10.9 ms", label: "to scan 100,000 vectors of 768 dimensions (Apple Silicon, NEON)" },
      { value: "2.99×", label: "faster than the scalar kernel" },
      { value: "26.3 GiB/s", label: "held from 1,000 to 100,000 vectors" },
      { value: "190", label: "eval prompts, 50 of them hard negatives" },
    ],
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
    plain: "In-memory semantic cache in C++20 in front of an OpenAI-compatible API: SIMD flat scan (100k × 768-d in ~10.9 ms, 2.99× scalar), GDS eviction, CRC-32 snapshots, 190-prompt eval.",
    cam: { p: [2.3, 0.9, 0.9], span: 2.7, az: 48, el: 26 },
  },
  {
    id: "fest",
    object: "The fest poster",
    kicker: "Production · 2025–2026",
    title: "BITS fest backend",
    lede: "I run backend infrastructure for Oasis and APOGEE, BITS Pilani’s cultural and technical fests, through the Department of Visual Media. During a fest, this Django backend is how people register, pay, get through the gate and order food.",
    isPrivate: true,
    points: [
      {
        h: "The gate and the food court",
        p: "A TOTP QR entry system served 50,000+ requests across 100+ events, and a real-time Firestore food-ordering backend processed 50,000+ orders.",
      },
      {
        h: "Everything that has to be sent",
        p: "10,000+ transactional emails and dynamic FCM notifications go out through Amazon SES and Celery queues.",
      },
      {
        h: "How it stays up",
        p: "Dockerized services behind NGINX, with Cloudflare DDoS protection, rate limiting, and admin access that is IP-restricted and SSH-tunnelled. Prometheus, Loki, Grafana and Sentry tell me what it is doing.",
      },
    ],
    facts: [
      { value: "₹2 Cr+", label: "in fest revenue handled" },
      { value: "6,000+", label: "participants" },
      { value: "50,000+", label: "QR entry requests across 100+ events" },
      { value: "50,000+", label: "food orders" },
    ],
    stack: ["Django", "Python", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
    plain: "Production Django backend for Oasis and APOGEE: registration, payments, QR entry, notifications and food ordering. ₹2 Cr+ revenue, 6,000+ participants.",
    cam: { p: [1.95, 2.95, -3], span: 2.7, az: 26, el: 14 },
  },
  {
    id: "admin",
    object: "The bed",
    kicker: "Campus · 2025–2026",
    title: "University admin systems",
    lede: "Someone has to decide who sleeps where. I modelled BITS Pilani’s official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem.",
    isPrivate: true,
    points: [
      {
        h: "Hostel allocation",
        p: "Express.js APIs on MongoDB enforce wing preferences and batch-specific occupancy rules, so the allocation that comes out is one the hostels can actually hold.",
      },
      {
        h: "What I’m building now",
        p: "The Student Welfare Division portal redesign, with a React frontend and a Go API, alongside internal campus systems for a student services ERP and a complaints workflow.",
      },
    ],
    facts: [{ value: "5,000+", label: "students allocated to hostels" }],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
    plain: "Internal BITS Pilani platforms: hostel allocation for 5,000+ students as a multiple-knapsack problem, the Student Welfare Division portal, ERP and complaints workflows.",
    cam: { p: [-2.15, 0.9, 1.45], span: 4.4, az: 56, el: 30 },
  },
  {
    id: "harness",
    object: "The plant under glass",
    kicker: "Agents · 2026",
    title: "Self-evolving agent harness",
    lede: "A domain-agnostic Python harness that improves an agent the careful way: one proposed change at a time, kept only if it beats measured noise, all of it inside sandboxes.",
    isPrivate: true,
    points: [
      {
        h: "A kernel, plugins and a gate",
        p: "A fixed agent loop, the kernel, runs over an ordered list of small plugins. A proposer model reads prior runs and suggests one change. The gate keeps it only if it beats noise on paired tasks: same task, same seed, calibrated from repeated baseline runs. Plugins change every iteration; the kernel changes rarely, only after plugin search plateaus, and under a higher bar.",
      },
      {
        h: "A core that never names a domain",
        p: "A grep test enforces it: the core never names a domain, tool, language or answer format. Task semantics live in swappable evaluator modules. It ships with a toy evaluator and a codegen evaluator.",
      },
      {
        h: "Three trust boundaries",
        p: "A host CLI process, a sandboxed core, and one sandboxed worker per task. The host brokers model and tool calls over JSON lines, with allow-listed network egress.",
      },
      {
        h: "No peeking",
        p: "Data splits into search, validation and test. The proposer never sees validation or test, and test runs only for the final report, with every look logged. It works with Claude and any OpenAI-compatible backend, including local Ollama or vLLM, and has an offline mock-model demo.",
      },
    ],
    stack: ["Python", "Sandboxing", "AI Agents", "Evals"],
    plain: "Python harness that iterates on an agent’s plugins and loop against paired, noise-gated evals inside isolated sandboxes.",
    cam: { p: [-0.95, 1.3, -2.6], span: 1.9, az: 36, el: 22 },
  },
  {
    id: "hushnote",
    object: "The cassette",
    kicker: "macOS · 2026",
    title: "Hushnote",
    lede: "A local-first meeting notebook for Apple Silicon Macs. It records system audio, transcribes and labels speakers on-device, and refuses to summarise anything it can’t cite.",
    points: [
      {
        h: "Recording that survives a crash",
        p: "It captures system audio directly through CoreAudio process taps, with no virtual audio device, and writes 48 kHz mono LPCM incrementally to numbered CAF takes. A crash never leaves a zero-byte recording.",
      },
      {
        h: "Two passes, then speakers",
        p: "WhisperKit runs twice: live streaming during capture, then an accuracy-first pass over the full file after Stop. FluidAudio attributes speakers, and transcripts are indexed in SQLite with GRDB and FTS5.",
      },
      {
        h: "Cite it or drop it",
        p: "A local llama-server or an optional cloud provider sits behind one summarizer protocol. Any summary or Q&A claim that can’t cite a transcript segment is rejected.",
      },
    ],
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
    plain: "Local-first meeting notebook for Apple Silicon: records system audio, transcribes and diarizes on-device, and enforces citation checks on summaries.",
    cam: { p: [2.3, 1.25, -2.2], span: 1.7, az: 40, el: 26 },
  },
  {
    id: "dealproof",
    object: "The stack of papers",
    kicker: "ContextCon 05 · 2026",
    title: "DealProof",
    lede: "An acquisition-target screening agent I built for ContextCon 05. It checks what a seller claims against external records, and no email goes out until a named human approves it.",
    points: [
      {
        h: "A ledger of claims",
        p: "It confirms the legal entity on corroborating identifiers before attaching any record, then evaluates seller claims against live Crustdata and web sources. Each claim lands in a cited ledger as supported, contradicted, cannot_verify or not_checked.",
      },
      {
        h: "Rules decide, not vibes",
        p: "The final disposition comes from deterministic policy rules, not LLM judgment, backed by about 770 pytest tests.",
      },
      {
        h: "Workers that can be interrupted",
        p: "Resumable PostgreSQL step workers use SELECT ... FOR UPDATE SKIP LOCKED with 60-second leases. A cost ledger enforces a credit budget per case, and outreach is an immutable, idempotent, send-once email through Resend.",
      },
    ],
    facts: [{ value: "~770", label: "pytest tests behind the policy rules" }],
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "PostgreSQL", "Cloud Run"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/contextcon" },
      { label: "Live app", href: "https://dealproof-web-527967664479.asia-south1.run.app" },
    ],
    plain: "Acquisition-target screening agent: verifies seller claims against external records into a cited ledger and gates outreach on human approval.",
    cam: { p: [0.72, 1.15, -2.25], span: 1.7, az: 38, el: 38 },
  },
  {
    id: "openlane",
    object: "The corkboard",
    kicker: "Solo · 2026",
    title: "Openlane",
    lede: "An eligibility-aware job and internship finder backed by live employer inventories. It matches candidates against live listings and filters on whether they are actually eligible for the role.",
    isPrivate: true,
    points: [
      {
        h: "The tallest book on my shelf",
        p: "I built it solo, and it is the largest single workstream on my 2026 commit timeline: 579 commits in October 2026.",
      },
    ],
    facts: [{ value: "579", label: "commits in October 2026" }],
    stack: ["Solo project", "Private repository"],
    plain: "Eligibility-aware job and internship finder backed by live employer inventories. Solo project.",
    cam: { p: [-3, 2.5, -1.6], span: 2.8, az: 62, el: 16 },
  },
  {
    id: "timeline",
    object: "The bookshelf",
    kicker: "Commit history",
    title: "A book for every month",
    lede: "The books standing on this shelf are my last eight months of commits: the thicker and taller the book, the more I shipped. The fairy lights along the walls are every month since 2020.",
    figure: "timeline",
    points: [],
    plain: "",
    cam: { p: [-2.7, 1.25, -1.7], span: 3.6, az: 60, el: 27 },
  },
  {
    id: "now",
    object: "The window",
    kicker: "Pilani, Rajasthan",
    title: "What I’m doing now",
    lede: "I’m leading APOGEE ’27 operations as a CoSTAAn, shipping internal campus portals at BITS Pilani, and building developer tooling and evaluated AI agents. Right now I’m exploring agentic engineering and MLOps.",
    figure: "now",
    points: [],
    plain: "",
    cam: { p: [-1.4, 2.35, -3], span: 2.9, az: 28, el: 14 },
  },
  {
    id: "about",
    object: "The photo of Tokyo",
    kicker: "東京 → Pilani",
    title: "Where I’m from",
    lede: "I grew up in Tokyo, and my family still lives there. Now I’m a computer science student at BITS Pilani in Rajasthan, where the skyline outside my window is sand.",
    figure: "about",
    points: [],
    plain: "",
    cam: { p: [-3, 2.6, 1.5], span: 3, az: 64, el: 14 },
  },
  {
    id: "outside",
    object: "The running shoes",
    kicker: "Away from the desk",
    title: "Out of the chair",
    lede: "Outside tech, fitness comes first: I run and I go to the gym. The suitcase is for the other habit, travel planning, which is probably the same instinct that makes me like infrastructure.",
    points: [],
    plain: "",
    cam: { p: [-0.55, 0.35, 2.25], span: 2.7, az: 45, el: 30 },
  },
  {
    id: "kitchen",
    object: "The wok",
    kicker: "Away from the desk",
    title: "Dinner, music, deals",
    lede: "I cook. I’m always looking for music I haven’t heard yet. And I’m patient about hunting down a good deal on tech gadgets and clothes.",
    points: [],
    plain: "",
    cam: { p: [-1.75, 1.2, -2.6], span: 1.9, az: 36, el: 26 },
  },
];

export const STORY_BY_ID: Record<string, Story> = Object.fromEntries(STORIES.map((s) => [s.id, s]));

export const EXPERIENCE = [
  {
    role: "CoSTAAn, Department of Visual Media",
    org: "BITS Pilani",
    dates: "May 2026 – present",
    text: "I was elected one of 9 CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE’s 45th edition. I direct planning for 6,000+ expected attendees and a ₹1.6 Cr+ budget, and lead a 50-member product and design team building websites, portals and media for our fests.",
  },
  {
    role: "Software engineering intern",
    org: "Vitalize Healthcare",
    dates: "May – Jul 2026",
    text: "I built the backend of an AI-powered hospital management platform in a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated it as a Unified Health Interface node on India’s ABDM network. I containerized services with Docker on AWS EC2, deployed the frontend on Cloudflare Workers, and shipped 20+ screens by orchestrating coding agents that enforced the design system through skills and MCP.",
  },
  {
    role: "Senior analyst",
    org: "The Wall Street Club, BITS Pilani",
    dates: "Sep 2024 – present",
    text: "At India’s oldest undergraduate investment fund, I integrated 5Swans, a Singapore-based quant firm, through a Redis Streams pipeline that deploys live trading strategies. I built the club’s website, its recruitment platform (4,000+ views, 600+ applications) and an internal investing tracker, and wrote 7+ equity research and valuation theses.",
  },
];

export const SKILLS = [
  { group: "Languages", items: "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java" },
  { group: "Backend & web", items: "Django, NestJS, Express.js, FastAPI, Node.js, React, Next.js" },
  { group: "Data & queues", items: "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery" },
  {
    group: "Infrastructure",
    items: "Docker, AWS (EC2, SES), Cloudflare Workers, Google Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry",
  },
];

export const ABOUT =
  "I focus on backend services, the deployment and observability infrastructure around them, and AI agents constrained by deterministic rules and offline evals. I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.";
