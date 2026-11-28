export const ME = {
  name: "Rishit Verma",
  line: "I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  email: "mail.rishit.verma@gmail.com",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  resume: "/resume.pdf",
};

export type Link = { label: string; href: string };
export type Step = { h: string; p: string };
export type Place = {
  id: string;
  /** short pin label */
  name: string;
  /** what the landmark is, in the world */
  kind: string;
  title: string;
  sub?: string;
  lede: string;
  stats?: { v: string; l: string }[];
  stepsTitle?: string;
  steps?: Step[];
  body?: string[];
  /** what to look for in the scene */
  spot?: string;
  stack?: string[];
  links?: Link[];
  priv?: boolean;
  flagship?: boolean;
  project?: boolean;
  year?: string;
  /** camera target, pin position, and view (azimuth rad, elevation deg, distance) */
  look: [number, number, number];
  anchor: [number, number, number];
  view: { az: number; el: number; dist: number };
  hit: number;
};

export const PLACES: Place[] = [
  {
    id: "tokyo",
    name: "Tokyo",
    kind: "Where I grew up",
    title: "Tokyo, where it started",
    lede: "I grew up in Tokyo, and my family still lives there.",
    body: [
      "I went to school here (class XII at India International School in Japan) and wrote my first code here too: Python, Django and Discord bots, starting in 2020. Those commits are the oldest trees in the grove.",
      "Away from the keyboard I run and lift, cook, plan trips, dig for new music, and hunt for deals on gadgets and clothes.",
    ],
    spot: "The train leaves through the torii gate and crosses to Rajasthan. I made the same move in 2024.",
    look: [-36, 1.6, 4.5],
    anchor: [-36.5, 6.4, 7],
    view: { az: 0.55, el: 17, dist: 33 },
    hit: 5,
  },
  {
    id: "pilani",
    name: "Pilani",
    kind: "Where I live now",
    title: "Pilani, in the Rajasthan desert",
    lede: "In 2024 I moved from Tokyo to BITS Pilani, a campus in the Rajasthan desert, to study computer science (B.E., class of 2028).",
    body: [
      "Most of what stands on these islands got built from here: the fest backends, the campus systems, and the projects I started for myself.",
      "Right now I'm exploring agentic engineering and MLOps.",
    ],
    spot: "Follow the track east over the bridge and you're on campus.",
    look: [-15.5, 2.4, -13],
    anchor: [-16.5, 7.4, -15.6],
    view: { az: -0.3, el: 17, dist: 31 },
    hit: 4.5,
  },
  {
    id: "campus",
    name: "Campus",
    kind: "The clock tower",
    title: "What I do on campus",
    lede: "I'm a computer science student at BITS Pilani. I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
    stats: [
      { v: "1 of 9", l: "CoSTAA members, elected from 1,100+ batchmates" },
      { v: "70+", l: "student bodies I coordinate for APOGEE ’27" },
      { v: "50", l: "people on my product and design team" },
    ],
    stepsTitle: "Roles",
    steps: [
      {
        h: "Department of Visual Media",
        p: "I run backend infrastructure for BITS Pilani's cultural and tech fests through DVM, and I work on the university's administrative systems.",
      },
      {
        h: "CoSTAAn for APOGEE ’27",
        p: "CoSTAA is the apex student body of APOGEE, BITS Pilani's technical fest. I direct planning for its 45th edition: 6,000+ expected attendees and a ₹1.6 Cr+ budget, and I lead the 50-member team that ships the fests' websites, portals and media.",
      },
      {
        h: "The Wall Street Club",
        p: "Senior Analyst at India's oldest undergraduate investment fund. I integrated 5Swans, a Singapore-based quant firm, through a Redis Streams pipeline that deploys live trading strategies, built the club's website, recruitment platform (4,000+ views, 600+ applications) and investing tracker, and wrote 7+ equity research theses.",
      },
      {
        h: "Summer 2026 at Vitalize Healthcare",
        p: "I built the backend of a hospital management platform in a NestJS TypeScript monorepo on a FHIR-compliant schema, integrated it as a Unified Health Interface node on India's ABDM network, ran the services in Docker on AWS EC2, and shipped 20+ frontend screens by orchestrating coding agents.",
      },
    ],
    spot: "The small building with columns and a green chart is the Wall Street Club.",
    look: [9, 3.6, -3.4],
    anchor: [9, 12.9, -4.2],
    view: { az: -0.3, el: 15, dist: 40 },
    hit: 4.5,
  },
  {
    id: "post",
    name: "claude-tracker",
    kind: "The post office",
    title: "claude-tracker",
    sub: "cctrack",
    year: "2026",
    flagship: true,
    project: true,
    lede: "A usage tracker for a team sharing Claude subscriptions. I built it around one rule: prompts never leave the machine.",
    stats: [
      { v: "0", l: "prompts, responses or files that leave a laptop" },
      { v: "4", l: "parts: Rust CLI, Go API, React dashboard, Claude Code plugin" },
      { v: "4", l: "release binaries per version, each with a SHA-256 checksum" },
    ],
    stepsTitle: "How it works",
    steps: [
      {
        h: "Each house is a laptop",
        p: "cctrack, a standalone Rust CLI, parses Claude Code session transcripts right where they are written.",
      },
      {
        h: "Only envelopes of counts leave",
        p: "Token counts, model usage, speed and session metadata go to the API. Prompts, responses and file contents stay home.",
      },
      {
        h: "The post office is a Go API",
        p: "It stores everything in Neon Postgres. Sign-in is Google OAuth, limited to configured Workspace domains or allowlisted emails, and a React dashboard shows the team's usage.",
      },
      {
        h: "The gate is a Claude Code plugin",
        p: "Hooks and a skill gate session work on an active login and upload usage after every turn.",
      },
      {
        h: "Shared account pools",
        p: "CLIProxyAPI pools work locally or over Tailscale, with per-device keys approved and revoked from the admin dashboard, and instant token revocation.",
      },
      {
        h: "Crates on the platform",
        p: "CI runs all four components on every push and pull request (Go tests against Postgres 17, cargo test --locked, TypeScript, Vitest and Vite, plugin tests). Releases ship four macOS and Linux musl binaries with SHA-256 checksums. Older CLIs get 426 Upgrade Required and hold usage locally until they update.",
      },
    ],
    spot: "Watch the envelopes: they are the only thing that ever leaves a house.",
    stack: ["Rust", "Go", "PostgreSQL", "TypeScript", "React", "GitHub Actions"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/claude-tracker" },
      { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
    ],
    look: [36, 0.4, 10.6],
    anchor: [35.4, 4.4, 9.6],
    view: { az: -0.5, el: 20, dist: 30 },
    hit: 4,
  },
  {
    id: "lighthouse",
    name: "semantic-cache",
    kind: "The lighthouse library",
    title: "semantic-cache",
    sub: "llmcache",
    year: "2026",
    flagship: true,
    project: true,
    lede: "An in-memory semantic cache in C++20 that sits in front of an OpenAI-compatible LLM API. I built it around contiguous SIMD vector search, cost-aware eviction and checksummed snapshots.",
    stats: [
      { v: "~10.9 ms", l: "to scan 100,000 × 768-d vectors (Apple Silicon, NEON)" },
      { v: "2.99×", l: "faster than the scalar loop" },
      { v: "190", l: "labelled eval prompts, 50 of them hard negatives" },
    ],
    stepsTitle: "How it works",
    steps: [
      {
        h: "Exact match first",
        p: "A prompt is normalized and checked against an exact index before any vector work happens.",
      },
      {
        h: "Then the beam",
        p: "Every embedding lives in FlatVectorStore: one contiguous row-major std::vector<float>, not a heap allocation per entry. NEON and AVX2 dot-product kernels scan all of it, holding ~26.3 GiB/s from 1,000 to 100,000 vectors.",
      },
      {
        h: "A fixed memory budget",
        p: "Greedy-Dual-Size eviction weighs each entry by how long it took to generate and how many tokens it holds. An evicted entry is removed transactionally from the entry store, exact index, vector index and priority heap.",
      },
      {
        h: "Snapshots that can be trusted",
        p: "Warm state is written to a versioned, CRC-32 checksummed little-endian binary file through a temp file, flush/sync and atomic rename. A corrupt or unreadable snapshot is left untouched, never overwritten.",
      },
      {
        h: "Evals with hard negatives",
        p: "An offline replay harness runs 190 labelled prompts across 25 clusters, including 50 hard negatives like “sort a list in Python” vs “sort a list in C++”, split 15/10 for threshold calibration and held-out testing across local embedding models.",
      },
    ],
    spot: "The beam sweeps every shelf in one unbroken pass. That is the flat scan: no index, just contiguous memory and SIMD.",
    stack: ["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
    look: [33, 8.4, -17.6],
    anchor: [33, 16.4, -17.8],
    view: { az: 0.3, el: 14, dist: 38 },
    hit: 4.5,
  },
  {
    id: "fest",
    name: "Fest backend",
    kind: "The festival ground",
    title: "BITS fest backend",
    sub: "Oasis & APOGEE",
    year: "2025–2026",
    project: true,
    priv: true,
    lede: "The production Django backend behind BITS Pilani's cultural and technical fests: registration, payments, QR entry, notifications and food ordering.",
    stats: [
      { v: "₹2 Cr+", l: "fest revenue handled" },
      { v: "6,000+", l: "participants" },
      { v: "50,000+", l: "food orders processed" },
    ],
    stepsTitle: "What it carried",
    steps: [
      { h: "The gate", p: "A TOTP QR entry system that served 50,000+ requests across 100+ events." },
      { h: "The stalls", p: "A real-time Firestore food-ordering backend that processed 50,000+ orders." },
      {
        h: "The lanterns",
        p: "10,000+ transactional emails and dynamic FCM notifications, sent through Amazon SES and Celery queues.",
      },
      {
        h: "Keeping it standing",
        p: "Dockerized services behind NGINX, with Cloudflare DDoS protection and rate limiting, IP-restricted SSH-tunnelled admin access, and Prometheus, Loki, Grafana and Sentry watching it all.",
      },
    ],
    stack: ["Django", "Python", "Docker", "NGINX", "Celery", "Firestore", "Prometheus", "Grafana", "Loki"],
    look: [13, 1.4, 7.6],
    anchor: [12.5, 5.6, 7.9],
    view: { az: 0.3, el: 22, dist: 27 },
    hit: 4.5,
  },
  {
    id: "admin",
    name: "Admin systems",
    kind: "The hostel blocks",
    title: "University admin systems",
    year: "2025–2026",
    project: true,
    priv: true,
    lede: "Internal administrative and student-service platforms I build for BITS Pilani campus operations.",
    stats: [{ v: "5,000+", l: "students placed by the hostel allocation" }],
    stepsTitle: "What's inside",
    steps: [
      {
        h: "Hostel allocation",
        p: "I modelled BITS Pilani's official hostel allocation as a capacity-constrained multiple-knapsack problem, with Express.js APIs and MongoDB enforcing wing preferences and batch-specific occupancy rules.",
      },
      {
        h: "Student Welfare Division portal",
        p: "I'm building the redesign with a React frontend and a Go API.",
      },
      {
        h: "ERP and complaints",
        p: "Alongside it, internal campus systems for a student services ERP and a complaints workflow.",
      },
    ],
    stack: ["Go", "Express.js", "MongoDB", "React", "TypeScript"],
    look: [1.4, 1, 2.6],
    anchor: [1, 3.6, 2.4],
    view: { az: -0.55, el: 24, dist: 24 },
    hit: 4,
  },
  {
    id: "harness",
    name: "Agent harness",
    kind: "The workshop",
    title: "Self-evolving agent harness",
    year: "2026",
    project: true,
    priv: true,
    lede: "A domain-agnostic Python harness that iterates on an agent's plugins and loop against paired, noise-gated evals, inside isolated sandboxes.",
    stepsTitle: "How it works",
    steps: [
      {
        h: "Kernel and plugins",
        p: "A fixed agent loop (the kernel) runs over an ordered list of small plugins. A proposer model reads prior runs and suggests one change at a time.",
      },
      {
        h: "The gate",
        p: "A change is kept only if it beats measured noise on paired tasks: same task, same seed, calibrated from repeated baseline runs. Plugins change every iteration. The kernel changes rarely, only after plugin search plateaus, and under a higher bar.",
      },
      {
        h: "Three fences",
        p: "Trust is split across a host CLI process, a sandboxed core, and one sandboxed worker per task. The host brokers model and tool calls over JSON lines with allow-listed network egress.",
      },
      {
        h: "Honest splits",
        p: "Data is split into search, validation and test. The proposer never sees validation or test, and test runs only for the final report, with every look logged.",
      },
      {
        h: "No domain in the core",
        p: "A grep test keeps the core from ever naming a domain, tool, language or answer format. Task semantics live in swappable evaluator modules. It runs on Claude or any OpenAI-compatible backend, including local Ollama or vLLM.",
      },
    ],
    spot: "The blocks circling the tower are plugins. The nested fences are the trust boundaries.",
    stack: ["Python", "Sandboxing", "AI Agents", "Evals"],
    look: [10, -0.4, 24.8],
    anchor: [10, 3, 24.8],
    view: { az: -0.35, el: 26, dist: 21 },
    hit: 3.6,
  },
  {
    id: "hush",
    name: "Hushnote",
    kind: "The listening hut",
    title: "Hushnote",
    year: "2026",
    project: true,
    lede: "A local-first meeting notebook for Apple Silicon Macs. It records system audio, transcribes and diarizes on-device, and rejects any summary it can't cite.",
    stepsTitle: "How it works",
    steps: [
      {
        h: "Capture",
        p: "System audio comes straight from CoreAudio process taps, with no virtual audio device. 48 kHz mono LPCM is written incrementally to numbered CAF takes, so a crash never leaves a zero-byte recording.",
      },
      {
        h: "Two passes",
        p: "WhisperKit runs live during capture, then an accuracy-first pass over the full file after Stop. FluidAudio attributes speakers, and transcripts are indexed in SQLite (GRDB + FTS5).",
      },
      {
        h: "Cite or drop",
        p: "Summaries come from a local llama-server or an optional cloud provider behind one summarizer protocol. Any summary or Q&A claim that can't cite a transcript segment is rejected.",
      },
    ],
    spot: "This islet has no bridge and no track. It's local-first.",
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite (GRDB / FTS5)", "macOS"],
    links: [{ label: "GitHub", href: "https://github.com/rish-kun/hushnote" }],
    look: [-4, 0.4, 19],
    anchor: [-4.2, 2.6, 18.6],
    view: { az: 0.25, el: 20, dist: 15 },
    hit: 2.4,
  },
  {
    id: "dealproof",
    name: "DealProof",
    kind: "The customs house",
    title: "DealProof",
    year: "2026",
    project: true,
    lede: "An acquisition-target screening agent I built for ContextCon 05. It checks a seller's claims against external records, and nothing goes out to the seller without a human's approval.",
    stats: [
      { v: "~770", l: "pytest tests behind the policy rules" },
      { v: "4", l: "verdicts a claim can get" },
      { v: "60 s", l: "leases on the step workers" },
    ],
    stepsTitle: "How it works",
    steps: [
      {
        h: "Identity first",
        p: "It confirms the legal entity on corroborating identifiers before attaching any records.",
      },
      {
        h: "A cited claim ledger",
        p: "Seller claims are evaluated against live Crustdata and web sources and filed as supported, contradicted, cannot_verify or not_checked.",
      },
      {
        h: "Rules decide, not the model",
        p: "The final disposition comes from deterministic policy rules rather than LLM judgment.",
      },
      {
        h: "The barrier",
        p: "Resumable PostgreSQL step workers (SELECT ... FOR UPDATE SKIP LOCKED), per-case credit budgets in a cost ledger, and a named approval before an immutable, idempotent send-once email goes out through Resend.",
      },
    ],
    spot: "The four crates are the four verdicts. The barrier stays down until someone signs.",
    stack: ["Python", "FastAPI", "Next.js", "TypeScript", "PostgreSQL", "Cloud Run"],
    links: [
      { label: "GitHub", href: "https://github.com/rish-kun/contextcon" },
      { label: "Live app", href: "https://dealproof-web-527967664479.asia-south1.run.app" },
    ],
    look: [17.6, -1, 23],
    anchor: [17.4, 2.2, 22.6],
    view: { az: 0.75, el: 24, dist: 19 },
    hit: 3,
  },
  {
    id: "openlane",
    name: "Openlane",
    kind: "The station",
    title: "Openlane",
    year: "2026",
    project: true,
    priv: true,
    lede: "An eligibility-aware job and internship finder, backed by live employer inventories.",
    stats: [{ v: "579", l: "commits in October 2026 alone" }],
    body: [
      "It's a solo project, and the largest single workstream on my 2026 commit timeline. It matches candidates against live employer listings while filtering on role eligibility.",
    ],
    spot: "Every train on the islands stops here.",
    stack: ["Solo project", "Private repository"],
    look: [15.6, -1.2, 32.6],
    anchor: [15, 1.4, 31.6],
    view: { az: 0.1, el: 26, dist: 20 },
    hit: 3,
  },
  {
    id: "grove",
    name: "Commit grove",
    kind: "The orchard",
    title: "The commit grove",
    lede: "Every tree here is a month of my commits. Rows are years, columns are months, and the taller the tree, the more I shipped.",
    look: [-20, 2.4, 22.4],
    anchor: [-20, 6.4, 19.4],
    view: { az: -0.42, el: 31, dist: 27 },
    hit: 0,
  },
  {
    id: "hello",
    name: "Say hello",
    kind: "The balloon",
    title: "Say hello",
    lede: "Reach out by email for engineering roles or technical conversations.",
    links: [
      { label: ME.email, href: `mailto:${ME.email}` },
      { label: "GitHub", href: ME.github },
      { label: "LinkedIn", href: ME.linkedin },
      { label: "Resume (PDF)", href: ME.resume },
    ],
    spot: "The balloon is moored between Tokyo, the desert and campus. That's about where I am, too.",
    look: [-12, 5.6, 6],
    anchor: [-12, 11.2, 6],
    view: { az: 0.2, el: 9, dist: 27 },
    hit: 2.6,
  },
];

export const GROVE_NOTE =
  "Monthly commits across my public, private and organization repositories, refreshed weekly from GitHub's contributor stats. Private and org repositories are grouped by project theme instead of named.";
export const GROVE_FOOT =
  "Counts default-branch commits authored by rish-kun. GitHub's contributor stats API excludes repositories with more than 10,000 commits.";

export const EXPERIENCE = [
  {
    role: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    dates: "May 2026 – Jul 2026",
    points: [
      "I built the backend inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India's ABDM network (100 Cr+ records, 3.5L+ facilities).",
      "I containerized backend services with Docker on AWS EC2 and deployed the frontend on Cloudflare Workers.",
      "I shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    ],
  },
  {
    role: "CoSTAAn (Head of Fest & Department), Dept. of Visual Media",
    org: "BITS Pilani",
    dates: "May 2026 – Present",
    points: [
      "Elected 1 of 9 CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE's 45th edition.",
      "I direct planning and execution for 6,000+ expected attendees and a ₹1.6 Cr+ fest budget.",
      "I lead a 50-member product and design team delivering websites, portals and media for BITS Pilani's fests.",
    ],
  },
  {
    role: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    dates: "Sep 2024 – Present",
    points: [
      "I integrated 5Swans, a Singapore-based quant firm, via a Redis Streams pipeline deploying live trading strategies.",
      "I built the club's website, recruitment platform (4,000+ views, 600+ applications) and internal investing tracker.",
      "I wrote 7+ equity research and fundamental valuation theses contributing to 30% YoY fund returns.",
    ],
  },
];

export const SKILLS: [string, string][] = [
  ["Languages", "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java"],
  ["Backend & web", "Django, NestJS, Express.js, FastAPI, Node.js, React, Next.js"],
  ["Data & queues", "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery"],
  [
    "Infrastructure",
    "Docker, AWS (EC2, SES), Cloudflare Workers, Google Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry",
  ],
];
