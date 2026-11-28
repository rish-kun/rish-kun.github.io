/**
 * Page-level detail for each project, keyed by slug. `content/projects.ts`
 * stays the list of projects; this file adds what only the project pages
 * need: the headline, the sections of the page, extra
 * sourced numbers and a stack table. A project with no entry here still
 * gets a complete page built from `content/projects.ts` alone.
 *
 * No JSX in this file: the sidebar (lib/sections/projects.ts) and the ⌘K
 * index (lib/search/sources/projects.ts) import it. The words and the
 * exhibits for each row live in components/projects/bodies/.
 */
import type { Metric, Project } from "@/content/projects";
import type { PageSection } from "@/lib/sections/types";

export interface StackLayer {
  layer: string;
  tools: string;
  /** Where it lives in the repo, shown in mono. */
  path?: string;
}

/**
 * One H2 section of a project page, between the title and "Numbers".
 * A section starts a new `prose | exhibit` row unless `join` is set, in
 * which case it shares the row above and that row's exhibits stay beside it.
 */
export interface ProjectRow extends PageSection {
  join?: boolean;
}

export interface ProjectExtra {
  /** The page H1: present tense where the work is current, first person. */
  headline: string;
  /** First-person lede. Falls back to the project's summary. */
  lede?: string;
  /** A line of the project card, e.g. { label: "Built for", value: "…" }. */
  context?: { label: string; value: string };
  /**
   * The page's sections, in order. Each id needs a row with the same id in
   * components/projects/bodies/; the build fails if the two disagree.
   * Defaults to "What it is" and "How it works" sharing the title's row.
   */
  rows?: ProjectRow[];
  /** Month range, only when the resume backs it. Falls back to the year. */
  when?: string;
  /** The path through the system in a few words, shown on the index. */
  flow?: string[];
  /** Sourced numbers beyond the three in content/projects.ts. */
  numbers?: Metric[];
  /** Replaces the flat tag list under "Stack". */
  stack?: StackLayer[];
  /** Said once, beside the project card, when there are no numbers to show. */
  noNumbers?: string;
}

const WHAT: ProjectRow = { id: "overview", title: "What it is" };
const HOW: ProjectRow = { id: "how-it-works", title: "How it works" };

const RESUME_FESTS = "Resume · Production Backend for BITS Festivals";

export const extras: Record<string, ProjectExtra> = {
  "claude-tracker": {
    headline: "I’m building claude-tracker, usage tracking for a team that shares Claude subscriptions.",
    lede: "A team sharing a few Claude subscriptions needs to know where the plan goes. I wrote a Rust CLI that parses Claude Code’s session transcripts on each machine and uploads usage counts and session metadata to a Go API, with a dashboard on top.",
    context: { label: "Runs as", value: "CLI, plugin, API and dashboard" },
    rows: [
      WHAT,
      HOW,
      { id: "shared-pools", title: "Shared account pools" },
      { id: "releases", title: "Releases and old clients" },
    ],
    flow: ["Session transcripts", "cctrack (Rust)", "Go API", "Postgres", "React dashboard"],
    numbers: [
      {
        value: "426",
        label: "the status an outdated CLI gets; its usage is held locally and uploads after the update",
        source: "claude-tracker · docs/setup.md, §4",
      },
      {
        value: "2 s",
        label: "limit on the online login check at the start of a session",
        source: "claude-tracker · docs/setup.md, §3",
      },
    ],
    stack: [
      { layer: "CLI", tools: "Rust: Google login, transcript parsing, upload", path: "apps/cli" },
      { layer: "API", tools: "Go, serving /api/*", path: "apps/server" },
      { layer: "Storage", tools: "PostgreSQL on Neon" },
      { layer: "Dashboard", tools: "TypeScript, React, Vite", path: "apps/web" },
      { layer: "Plugin", tools: "Claude Code hooks and a skill", path: "plugin/cctrack" },
      { layer: "Contract", tools: "OpenAPI", path: "api/openapi.yaml" },
      { layer: "CI and releases", tools: "GitHub Actions", path: ".github/workflows" },
    ],
  },
  "semantic-cache": {
    headline: "I’m building semantic-cache, a C++20 cache that sits in front of an LLM API.",
    lede: "A call to an LLM is slow and costs tokens, and many prompts are repeats or near-repeats. I wrote a cache that answers from memory when it can: an exact match first, then a nearest-neighbour scan over prompt embeddings.",
    context: { label: "Runs as", value: "In-memory cache with a REPL and an eval harness" },
    rows: [
      WHAT,
      HOW,
      { id: "flat-store", title: "The flat store, and why it is flat" },
      { id: "eviction", title: "Eviction that knows what a response cost" },
      { id: "snapshots", title: "Snapshots that can’t half-write" },
      { id: "eval", title: "The eval harness" },
    ],
    flow: ["Prompt", "Exact match", "Embed", "SIMD flat scan", "LLM on a miss"],
    numbers: [
      {
        value: "26.1 GiB/s",
        label: "SIMD scan throughput at 100,000 × 768",
        source: "semantic-cache · README.md, “SIMD vs scalar”",
      },
      {
        value: "+18.9%",
        label: "throughput at 100,000 vectors from the contiguous layout, same kernel and data",
        source: "semantic-cache · README.md, “Why the layout is contiguous”",
      },
      {
        value: "25 clusters",
        label: "of prompts, 15 for calibration and 10 held out",
        source: "semantic-cache · README.md, “Embedding-model evidence”",
      },
      {
        value: "0 of 3",
        label: "local embedding models cleared zero held-out false hits with at least 20% paraphrase recall",
        source: "semantic-cache · README.md, “Embedding-model evidence”",
      },
    ],
    stack: [
      { layer: "Language", tools: "C++20" },
      { layer: "Vector search", tools: "NEON and AVX2 dot-product kernels, with a scalar fallback" },
      { layer: "Build", tools: "CMake 3.20+, libcurl, nlohmann_json" },
      { layer: "LLM API", tools: "Any OpenAI-compatible chat-completions endpoint" },
      { layer: "Embeddings", tools: "Local Ollama models in the eval" },
      { layer: "Eval scripts", tools: "Python", path: "tests/" },
    ],
  },
  "bits-fest-backend": {
    headline: "I built and ran the backend behind BITS Pilani’s two fests, Oasis and Apogee.",
    lede: "One production Django backend for registration, payments, QR entry, notifications and food ordering, run through the Department of Visual Media.",
    context: { label: "Built for", value: "Dept. of Visual Media, BITS Pilani" },
    when: "Apr 2025 – May 2026",
    rows: [{ ...WHAT, join: true }, HOW],
    numbers: [
      { value: "50,000+", label: "requests served by the TOTP QR entry system", source: RESUME_FESTS },
      { value: "100+", label: "events covered by QR entry", source: RESUME_FESTS },
      { value: "10,000+", label: "transactional emails sent through Amazon SES and Celery", source: RESUME_FESTS },
    ],
  },
  "university-admin-systems": {
    headline: "I work on BITS Pilani’s internal systems: hostel allocation, student welfare, ERP and complaints.",
    lede: "Administrative and student-service platforms for campus operations. I modelled the hostel allocation, and the Student Welfare Division portal is what I’m building now.",
    context: { label: "Built for", value: "BITS Pilani campus operations" },
  },
  "agent-harness": {
    headline: "I’m building a harness that improves an agent one measured change at a time.",
    lede: "A fixed agent loop runs an ordered list of small plugins. A proposer model suggests one change, and the change stays only if it beats measured noise on paired tasks.",
    context: { label: "Runs as", value: "Python CLI with sandboxed workers" },
    noNumbers:
      "There are no numbers here because I haven’t published any results for the harness. This page describes the design only.",
  },
  hushnote: {
    headline: "I built Hushnote, a local-first meeting notebook for Apple Silicon Macs.",
    lede: "It records the audio the Mac is playing, transcribes it on the device, labels the speakers, and only shows a summary claim that cites the transcript.",
    context: { label: "Runs on", value: "Apple Silicon, macOS 15 or newer" },
    rows: [{ ...WHAT, join: true }, HOW],
    numbers: [
      {
        value: "48 kHz",
        label: "mono LPCM, written to a CAF file as it is captured",
        source: "hushnote · README.md, “Capture”",
      },
      {
        value: "2 passes",
        label: "of WhisperKit: live while recording, then the whole file after Stop",
        source: "hushnote · README.md, “Speech”",
      },
    ],
  },
  dealproof: {
    headline: "I built DealProof, an agent that screens acquisition targets and cites every claim it checks.",
    lede: "Built for ContextCon 05. It confirms which legal entity a company is, checks the seller’s claims against outside records, and lets fixed rules, not the model, decide the next step.",
    context: { label: "Built for", value: "ContextCon 05, Investing track" },
    rows: [{ ...WHAT, join: true }, HOW, { id: "restart", title: "Budgets and restarts", join: true }],
    numbers: [
      {
        value: "150 credits",
        label: "default Crustdata budget per case, reserved before each paid call",
        source: "contextcon · README.md, §6",
      },
      {
        value: "8.7 credits",
        label: "to verify one company with 9 claims in the live showcase run on 22 Nov 2026",
        source: "contextcon · README.md, §6",
      },
      {
        value: "60 s",
        label: "lease a worker holds on a step, with a fencing token",
        source: "contextcon · README.md, §6",
      },
    ],
  },
  openlane: {
    headline: "Openlane is my eligibility-aware job and internship finder.",
    lede: "A solo project that matches candidates against live employer listings and filters on whether they are eligible for the role.",
    context: { label: "Role", value: "Solo project" },
    rows: [{ ...WHAT, join: true }],
  },
};

export const getExtra = (slug: string): ProjectExtra | undefined => extras[slug];

/** Every sourced number for a project: the three from content, then the extras. */
export const allNumbers = (p: Project): Metric[] => [...p.metrics, ...(extras[p.slug]?.numbers ?? [])];

/**
 * The id of the n-th number of a project, in `allNumbers` order. On a
 * flagship page it is a row of the Numbers table; elsewhere it is a line
 * of a receipts exhibit. A <Mark> in the prose and a ⌘K result both land
 * on `#lit-<this>`.
 */
export const numberLit = (slug: string, n: number) => `${slug}-n${n}`;

/** Fixed section anchors on a project page. Shared by the page, the sidebar and ⌘K. */
export const SECTION = {
  overview: WHAT,
  how: HOW,
  numbers: { id: "numbers", title: "Numbers" },
  stack: { id: "stack", title: "Stack" },
  links: { id: "links", title: "Links" },
  research: { id: "research", title: "Research" },
} as const;

/** A project without an entry above: "What it is" and "How it works" beside one set of exhibits. */
const DEFAULT_ROWS = (p: Project): ProjectRow[] => [
  { ...WHAT, join: true },
  ...(p.details.length ? [{ ...HOW, join: true }] : []),
];

export const projectRows = (p: Project): ProjectRow[] => extras[p.slug]?.rows ?? DEFAULT_ROWS(p);

/** Flagships list their numbers as a section of their own; other pages print them as receipts beside the text. */
export const hasNumbersSection = (p: Project) => !!p.flagship && allNumbers(p).length > 0;

/** Every H2 on a project page, in order. The sidebar lists these under the current project. */
export function sectionsOf(p: Project): PageSection[] {
  return [
    ...projectRows(p).map(({ id, title }) => ({ id, title })),
    ...(hasNumbersSection(p) ? [SECTION.numbers] : []),
    SECTION.stack,
    SECTION.links,
    ...(p.research?.length ? [SECTION.research] : []),
  ];
}
