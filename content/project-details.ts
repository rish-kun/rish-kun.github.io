/**
 * The long version of each project, for /projects/<slug>/. Keyed by the slug
 * in content/projects.ts. Everything here is optional: a project with no
 * entry still gets a page built from its `deck`, `how`, `stats`, `stack` and
 * `links`.
 *
 * Facts come from docs/copy/portfolio-copy.md and the public READMEs only.
 * Text fields marked "rich" take the inline syntax in CONTENT.md
 * (*italic*, `code`, [link](url), [^1] note refs).
 */
import type { Note } from "./site";

export type ProjectTable = {
  title: string;
  /** rich */
  caption?: string;
  head: string[];
  /** rich — one array per row, one string per cell */
  rows: string[][];
  /** Zero-based indexes of right-aligned (numeric) columns. */
  numeric?: number[];
};

export type ProjectListing = { title: string; code: string; /** rich */ caption?: string };

export type ProjectDetail = {
  /** Only when sourced. */
  role?: string;
  /** One short line on where the project stands. */
  status?: string;
  /** rich — the what and why, in first person. [^n] refers to notes[n-1]. */
  overview: string[];
  /** Evidence for the claims in `overview`. */
  notes?: Note[];
  /** A heading for each paragraph of `how` in content/projects.ts, in order. */
  steps?: string[];
  listing?: ProjectListing;
  tables?: ProjectTable[];
};

const README = {
  tracker: { label: "Repository README", href: "https://github.com/rish-kun/claude-tracker" },
  cache: { label: "Repository README", href: "https://github.com/rish-kun/semantic-cache" },
  hushnote: { label: "Repository README", href: "https://github.com/rish-kun/hushnote" },
  dealproof: { label: "Repository README", href: "https://github.com/rish-kun/contextcon" },
};

export const projectDetails: Record<string, ProjectDetail> = {
  "claude-tracker": {
    status: "Public, with a live dashboard",
    overview: [
      "claude-tracker tracks Claude Code plan usage across a team that shares Claude subscriptions. I built it as four parts: a Rust CLI called `cctrack`, a Go API on Postgres, a React dashboard, and a Claude Code plugin.",
      "The rule I built it around is that the CLI reads session transcripts on the machine and uploads only counts: tokens, model usage, speed and session metadata. Prompts, responses and file contents never leave the machine.[^1]",
      "The plugin does the routine part. It gates session work on an active login and uploads usage after every turn. All four parts are tested on every push.[^2]",
    ],
    notes: [
      {
        text: "What is collected is listed in the setup guide, `docs/setup.md`, in the repository.",
        source: { label: "rish-kun/claude-tracker", href: "https://github.com/rish-kun/claude-tracker" },
      },
      {
        text: "Go tests against Postgres 17, `cargo test --locked`, TypeScript with Vitest and Vite, and the plugin tests.",
        source: { label: "rish-kun/claude-tracker", href: "https://github.com/rish-kun/claude-tracker" },
      },
    ],
    steps: ["Parse locally, upload counts", "Sign-in and the plugin", "Shared account pools", "CI, releases and upgrades"],
    tables: [
      {
        title: "The four parts, and what CI runs for each",
        caption: "Run on every push and pull request.",
        head: ["Part", "Where it lives", "What it is", "Check"],
        rows: [
          ["CLI", "`apps/cli`", "Rust CLI, `cctrack`: Google login, transcript parsing, upload", "`cargo test --locked`"],
          ["API", "`apps/server`", "Go API under `/api/*`, Postgres", "Go tests against Postgres 17"],
          ["Dashboard", "`apps/web`", "Vite and React dashboards", "TypeScript, Vitest, Vite"],
          ["Plugin", "`plugin/cctrack`", "Claude Code hooks and a skill", "Plugin tests"],
        ],
      },
    ],
  },

  "semantic-cache": {
    status: "Request pipeline and eval harness built",
    overview: [
      "semantic-cache (the binary is `llmcache`) is an in-memory cache that sits in front of an OpenAI-compatible LLM API. It tries an exact match first, then a nearest-neighbour search over prompt embeddings. On a miss it calls the LLM and indexes the result.",
      "I kept the vector store flat on purpose. Every embedding lives in one contiguous block, so a scan walks memory in a straight line and the SIMD kernel pays off: 100,000 768-d vectors take about 10.9 ms.[^1] Against the 90–100 ms median embedding latency of the two larger local models I tested, search is not the bottleneck at this scale, which is my argument for the flat store over an approximate index.",
      "I don’t quote a hit rate for it. On held-out prompts, none of the three local embedding models I tried cleared the bar of zero false hits and at least 20% paraphrase recall.[^2]",
    ],
    notes: [
      {
        text: "Median CPU time on an Apple Silicon MacBook Air: Apple Clang 21, Release build, NEON kernel, 10 repetitions per cell.",
        source: README.cache,
      },
      {
        text: "190 labelled prompts in 25 clusters, 50 of them hard negatives; thresholds calibrated on 15 clusters and tested on the 10 held out.",
        source: { label: "Evaluating semantic caching", href: "/research/semantic-cache-eval/" },
      },
    ],
    steps: [
      "Exact match, then a flat SIMD scan",
      "A memory budget with cost-aware eviction",
      "Checksummed snapshots",
      "An offline eval with hard negatives",
    ],
    listing: {
      title: "How an entry is ranked for eviction",
      code: "replacement_cost = latency_weight * generation_latency_seconds\n                 + token_weight * (input_tokens + output_tokens)\npriority = inflation + replacement_cost / max(size_bytes, 1)",
      caption:
        "Greedy-Dual-Size. Both weights default to 1.0. A hit refreshes the priority, and an eviction advances `inflation` to the evicted priority, so responses that are reused or expensive to regenerate outlast large, cheap ones.",
    },
    tables: [
      {
        title: "SIMD against scalar",
        caption: "Both columns scan the same store with the same query; only the dot-product kernel differs. Median CPU time.",
        head: ["Store × dimensions", "Scalar", "SIMD", "Speed-up", "SIMD throughput"],
        rows: [
          ["10,000 × 768", "3,277 µs", "1,097 µs", "2.99×", "26.1 GiB/s"],
          ["100,000 × 768", "32,714 µs", "10,943 µs", "2.99×", "26.1 GiB/s"],
          ["10,000 × 1536", "7,438 µs", "2,740 µs", "2.71×", "20.9 GiB/s"],
          ["100,000 × 1024", "46,691 µs", "16,335 µs", "2.86×", "23.4 GiB/s"],
        ],
        numeric: [1, 2, 3, 4],
      },
      {
        title: "One block against one allocation per vector",
        caption:
          "Same kernel, same data. The old layout lost throughput as the store grew; the contiguous block holds 26.3–26.4 GiB/s at every size.",
        head: ["Store × dimensions", "One allocation per vector", "Contiguous", "Change"],
        rows: [
          ["1,000 × 768", "25.7 GiB/s", "26.4 GiB/s", "+2.8%"],
          ["10,000 × 768", "22.5 GiB/s", "26.4 GiB/s", "+17.1%"],
          ["50,000 × 768", "25.8 GiB/s", "26.3 GiB/s", "+1.9%"],
          ["100,000 × 768", "22.1 GiB/s", "26.3 GiB/s", "+18.9%"],
        ],
        numeric: [1, 2, 3],
      },
    ],
  },

  "bits-fest-backend": {
    role: "Backend, Department of Visual Media",
    status: "Ran in production for Oasis and APOGEE",
    overview: [
      "I ran the production backend for Oasis and APOGEE, BITS Pilani’s cultural and technical fests, through the Department of Visual Media. It covered registration, payments, QR entry, notifications and food ordering.",
      "It handled ₹2 Cr+ in fest revenue and 6,000+ participants.[^1] The code is private, so this page describes the system without linking to it.",
    ],
    notes: [
      {
        text: "The figures on this page are the ones on my résumé.",
        source: { label: "Résumé (PDF)", href: "/resume.pdf" },
      },
    ],
    steps: ["Registration, entry and food ordering", "Email and notifications", "How it was run"],
    tables: [
      {
        title: "Scale",
        head: ["What", "How much"],
        rows: [
          ["Fest revenue handled", "₹2 Cr+"],
          ["Participants", "6,000+"],
          ["QR entry requests", "50,000+, across 100+ events"],
          ["Food orders", "50,000+"],
          ["Transactional emails", "10,000+"],
        ],
        numeric: [1],
      },
    ],
  },

  "university-admin-systems": {
    status: "Hostel allocation built; the welfare portal is in progress",
    overview: [
      "These are internal administrative and student-service platforms I work on for BITS Pilani campus operations. The repositories are private.",
      "For the official hostel allocation I modelled the problem, for 5,000+ students, as a capacity-constrained multiple-knapsack problem. I’m now building the redesign of the Student Welfare Division portal, alongside a student services ERP and a complaints workflow.",
    ],
    steps: ["Hostel allocation", "Welfare portal, ERP and complaints"],
    tables: [
      {
        title: "The systems",
        head: ["System", "What it does", "Built with"],
        rows: [
          [
            "Hostel allocation",
            "Official allocation for 5,000+ students, enforcing wing preferences and batch-specific occupancy rules",
            "Express.js, MongoDB",
          ],
          ["Student Welfare Division portal", "Redesign of the portal", "React, Go"],
          ["Student services ERP", "Internal campus system", "—"],
          ["Complaints workflow", "Internal campus system", "—"],
        ],
      },
    ],
  },

  "agent-harness": {
    status: "In progress. No results claimed",
    overview: [
      "This is a Python harness that changes an agent in small, measured steps. A fixed loop, the kernel, runs an ordered list of small plugins. A proposer model reads earlier runs and suggests one change at a time.",
      "A change is kept only if it beats measured noise on paired tasks: the same task and the same seed, with the noise calibrated from repeated baseline runs.",
      "The repository is private and I’m not claiming results yet, so there are no numbers on this page. The design is written up in [the research notes](/research/agent-harness/).",
    ],
    steps: [
      "A kernel, plugins and a noise gate",
      "A core that names no domain",
      "Three trust boundaries",
      "Search, validation and test splits",
    ],
    tables: [
      {
        title: "Who is allowed to see what",
        head: ["Split", "The proposer", "Rule"],
        rows: [
          ["Search", "Sees it", "—"],
          ["Validation", "Never sees it", "—"],
          ["Test", "Never sees it", "Run only for the final report; every look is logged"],
        ],
      },
    ],
  },

  hushnote: {
    status: "Developer-signed prototype",
    overview: [
      "Hushnote is a local-first meeting notebook for Apple Silicon Macs. It records the audio the Mac is playing, transcribes it on-device, attributes speakers, and keeps the result in a workspace built for reading and writing.",
      "Nothing leaves the machine unless you choose a cloud summarizer, and that is an explicit choice. Summaries and answers are cited: a claim that cannot be tied to a transcript segment is rejected rather than shown.",
      "The Mac app is a developer-signed prototype. Share links are designed, but the web app that would serve them is not built yet.[^1]",
    ],
    notes: [
      {
        text: "The README lists what still needs checking on real hardware: call-app capture quality, long-session drift, thermals and sleep/wake.",
        source: README.hushnote,
      },
    ],
    steps: ["Capture", "Speech", "Insight"],
    tables: [
      {
        title: "Summarizers, and whether the transcript leaves the Mac",
        caption: "One protocol, chosen per install. Cloud providers receive transcript text only, and only after you select one.",
        head: ["Provider", "Transcript leaves the Mac"],
        rows: [
          ["Managed local `llama-server`", "No"],
          ["OpenAI API", "Yes"],
          ["Anthropic API", "Yes"],
          ["ChatGPT via Codex App Server", "Yes"],
          ["`claude`, `codex` or `opencode` CLIs", "Depends on the CLI’s own account"],
        ],
      },
    ],
  },

  dealproof: {
    status: "Built for ContextCon 05, with a live app",
    overview: [
      "DealProof does the first-pass screening of an acquisition or investment target, from the request to a sourced result. I built it for ContextCon 05.",
      "It finds companies that match a thesis, confirms which legal entity each one is, checks each claim the seller makes against independent records, and decides the next step by fixed rules. A person approves any message before it goes to the seller, and it is sent once.",
      "A wrong answer is worse than `cannot_verify`, and the rules are built that way: a claim no source can settle names the document that would settle it, and is never guessed.[^1]",
    ],
    notes: [
      {
        text: "About 770 pytest tests cover the pass criteria, including sources that disagree, a silent source and a skipped check.",
        source: README.dealproof,
      },
    ],
    steps: ["Identity first, then a claim ledger", "Rules decide, not the model", "Resumable workers, budgets and approval"],
    tables: [
      {
        title: "Measured cost",
        caption: "From the live showcase run on 22 November 2026. Credits are Crustdata credits; each case has a default budget of 150.",
        head: ["Run", "Cost"],
        rows: [
          ["Verify one company with 9 claims", "8.7 credits"],
          ["Discover and enrich 25 companies", "50.1 credits"],
          ["One investor search", "59.2 credits"],
          ["All model calls together", "$0.018"],
        ],
        numeric: [1],
      },
    ],
  },

  openlane: {
    role: "Solo project",
    status: "Private",
    overview: [
      "Openlane is an eligibility-aware job and internship finder backed by live employer inventories. It matches candidates against live employer listings and filters on role eligibility.",
      "It is a solo project and the repository is private. It is also the largest single workstream on my 2026 commit timeline: 579 commits in October 2026.[^1]",
    ],
    notes: [
      {
        text: "Select October 2026 in the commit history to see the month’s breakdown.",
        source: { label: "Commit history", href: "/projects/#commits" },
      },
    ],
    steps: ["What it does"],
  },
};

export const getProjectDetail = (slug: string): ProjectDetail | undefined => projectDetails[slug];
