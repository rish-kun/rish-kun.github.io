/**
 * Page-level detail for each project, keyed by slug. `content/projects.ts`
 * stays the list of projects; this file adds what only the project pages
 * need: the headline, the properties strip, extra sourced numbers and a
 * stack table. A project with no entry here still gets a complete page
 * built from `content/projects.ts` alone.
 *
 * No JSX in this file: the ⌘K index imports it (lib/search/sources/projects.ts).
 * Longer write-ups and diagrams live in components/projects/bodies/.
 */
import type { Metric, Project } from "@/content/projects";

export interface StackLayer {
  layer: string;
  tools: string;
  /** Where it lives in the repo, shown in mono. */
  path?: string;
}

/** Three short lines at the top of a flagship page: what forced the decision, what I chose, what the evidence showed. */
export interface DecisionRecord {
  constraint: string;
  choice: string;
  evidence: string;
  /** Where the evidence can be checked. Internal anchors or public URLs. */
  links: { label: string; href: string }[];
}

export interface ProjectExtra {
  /** The page H1: present tense where the work is current, first person. */
  headline: string;
  /** First-person lede. Falls back to the project's summary. */
  lede?: string;
  /** Third cell of the properties strip, e.g. { label: "Built for", value: "…" }. */
  context?: { label: string; value: string };
  /** Month range, only when the resume backs it. Falls back to the year. */
  when?: string;
  /** The path through the system in a few words. ⌘K shows it under "How … works". */
  flow?: string[];
  /** Sourced numbers beyond the three in content/projects.ts. */
  numbers?: Metric[];
  /** Replaces the flat tag list under "Stack". */
  stack?: StackLayer[];
  /** The page has no "How it works": too little of the project is public to describe it. ⌘K then offers no such result. */
  noHow?: true;
  /** Shown under "Numbers" when there are none to show. */
  noNumbers?: string;
  /** The decision record under the title. Flagships only; every line needs a source on the page or behind a link. */
  decision?: DecisionRecord;
}

const RESUME_FESTS = "Resume · Production Backend for BITS Festivals";

export const extras: Record<string, ProjectExtra> = {
  "claude-tracker": {
    headline: "I’m building claude-tracker, usage tracking for a team that shares Claude subscriptions.",
    lede: "A team sharing a few Claude subscriptions needs to know where the plan goes. I wrote a Rust CLI that parses Claude Code’s session transcripts on each machine and uploads usage counts and session metadata to a Go API, with a dashboard on top.",
    decision: {
      constraint:
        "The team needs usage per person, but the transcripts that hold it also hold everyone’s prompts and code.",
      choice: "Parse the transcripts on each machine in the Rust CLI, and send the Go API usage counts and session metadata, plus an optional 1–2 line summary.",
      evidence:
        "The upload is token counts, model, speed and session metadata, plus an optional 1–2 line summary. Raw prompts, responses and file contents never leave the machine.",
      links: [
        {
          label: "What is collected",
          href: "https://github.com/rish-kun/claude-tracker/blob/main/docs/setup.md#what-is-collected",
        },
        { label: "The data flow", href: "#how-it-works" },
      ],
    },
    context: { label: "Runs as", value: "CLI, plugin, API and dashboard" },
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
        source: "claude-tracker · apps/cli/src/hook.rs, lines 300–301",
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
    decision: {
      constraint:
        "Every semantic lookup embeds the prompt first, and the two larger local models I tested take 90–100 ms at the median to do that.",
      choice: "Keep an exact flat scan over one contiguous block of floats instead of reaching for an approximate index.",
      evidence:
        "The NEON scan covers 100,000 768-d vectors in about 10.9 ms, 2.99× the scalar kernel, so search is not the bottleneck at this size. The open problem is the embeddings: none of the three local models reached both zero held-out false hits and at least 20% paraphrase recall.",
      links: [
        { label: "Benchmark", href: "https://github.com/rish-kun/semantic-cache#simd-vs-scalar" },
        { label: "Held-out results", href: "/research/evaluating-semantic-caching/#results" },
      ],
    },
    context: { label: "Runs as", value: "In-memory cache with a REPL and an eval harness" },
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
    headline: "I’m building a harness that tests one change to an agent at a time and keeps it only if it beats measured noise.",
    lede: "A fixed agent loop runs an ordered list of small plugins. A proposer model suggests one change, and the change stays only if it beats measured noise on paired tasks.",
    context: { label: "Runs as", value: "Python CLI with sandboxed workers" },
    noNumbers: "I haven’t published any results for the harness.",
  },
  hushnote: {
    headline: "I built Hushnote, a local-first meeting notebook for Apple Silicon Macs.",
    lede: "It records the audio the Mac is playing, transcribes it on the device, labels the speakers, and only shows a summary claim that cites the transcript.",
    context: { label: "Runs on", value: "Apple Silicon, macOS 15 or newer" },
    numbers: [
      {
        value: "48 kHz",
        label: "mono LPCM, written to a CAF file as it is captured",
        source: "hushnote · README.md, “Capture — AudioPipeline/”",
      },
      {
        value: "2 passes",
        label: "of WhisperKit: live while recording, then the whole file after Stop",
        source: "hushnote · README.md, “Speech — SpeechPipeline/”",
      },
    ],
  },
  dealproof: {
    headline: "I built DealProof, an agent that screens acquisition targets and cites every claim it checks.",
    lede: "Built for ContextCon 05. It confirms which legal entity a company is, checks the seller’s claims against outside records, and lets fixed rules, not the model, decide the next step.",
    context: { label: "Built for", value: "ContextCon 05, Investing track" },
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
    noHow: true,
  },
};

export const getExtra = (slug: string): ProjectExtra | undefined => extras[slug];

/** Every sourced number for a project: the three from content, then the extras. */
export const allNumbers = (p: Project): Metric[] => [...p.metrics, ...(extras[p.slug]?.numbers ?? [])];

/**
 * content/projects.ts lists these two under Openlane's `stack`. They say who
 * built it and where the code lives, not what it is built with, so the page
 * shows them in the properties strip (Role, Source) and never as a stack.
 */
const NOT_STACK = new Set(["Solo project", "Private repository"]);

/** The technologies a project lists. Empty when it names none, and the page then has no Stack section. */
export const stackOf = (p: Project): string[] => p.stack.filter((s) => !NOT_STACK.has(s));

/** The anchor of the nth row in a project page's Numbers table. Search results for a number land here. */
export const numberId = (i: number) => `number-${i + 1}`;

/** Section anchors on a project page. Shared by the page, its "On this page" list and ⌘K. */
/** The anchor of the drawing a project page leads with. */
export const FIGURE_ID = "figure";

export const SECTION = {
  overview: { id: "overview", title: "What it is" },
  how: { id: "how-it-works", title: "How it works" },
  numbers: { id: "numbers", title: "Numbers" },
  stack: { id: "stack", title: "Stack" },
  links: { id: "links", title: "Links" },
  research: { id: "research", title: "Research" },
} as const;
