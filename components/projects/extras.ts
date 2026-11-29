/**
 * Page-level detail for each project, keyed by slug. `content/projects.ts`
 * stays the list of projects; this file adds the headline, the properties
 * strip, extra sourced numbers, a stack table, and the two things a listing
 * leads with: the project's `tension` line and its `decision` record. A
 * project with no entry here still gets a complete page built from
 * `content/projects.ts` alone.
 *
 * In `tension` and in a decision record, a number in braces ("{~10.9 ms}")
 * is a receipt: it must be the `value` of one of the project's sourced
 * numbers, and the build fails if it is not (see <Sourced> in parts.tsx).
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

/**
 * One decision, written the same way on every project that has one: what
 * forced it, what I chose, and what the evidence showed (a negative result
 * or "none yet" counts). Every line has to be backed by the page or by one
 * of the links.
 */
export interface DecisionRecord {
  /** The choice in a few words. Names the record where several are listed. */
  title: string;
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
  /** The path through the system in a few words, shown on the index. */
  flow?: string[];
  /** Sourced numbers beyond the three in content/projects.ts. */
  numbers?: Metric[];
  /** Replaces the flat tag list under "Stack". */
  stack?: StackLayer[];
  /** Shown under "Numbers" when there are none to show. */
  noNumbers?: string;
  /** The page has no "How it works" section (too little is public), so nothing links to that anchor. */
  noHow?: boolean;
  /**
   * The engineering tension and what came of it, in one sentence: what the
   * project is, the constraint or choice, and the result. It leads the
   * project wherever it is listed (Home, the projects index). Without one a
   * listing falls back to `benefit` or `short`.
   */
  tension?: string;
  /** The decision record under the title of the project's page. Only where every line has a source. */
  decision?: DecisionRecord;
}

const RESUME_FESTS = "Resume · Production Backend for BITS Festivals";

export const extras: Record<string, ProjectExtra> = {
  "claude-tracker": {
    headline: "I’m building claude-tracker to track Claude Code usage for teams sharing subscriptions.",
    lede: "I built a Rust CLI that parses local Claude Code session transcripts and uploads usage counts and session metadata to a Go API and React dashboard.",
    tension:
      "Claude Code usage per person, counted locally: prompts, responses and files stay on the machine.",
    decision: {
      title: "Transcripts are parsed on the machine",
      constraint:
        "Teams need usage per person, but local transcripts also contain raw prompts and code.",
      choice:
        "Parse transcripts locally in the Rust CLI and upload only usage counts, session metadata, and an optional 1–2 line summary.",
      evidence:
        "Uploads contain token counts, model, speed, session metadata, and an optional 1–2 line summary. Raw prompts, responses, and file contents never leave the machine.",
      links: [
        {
          label: "What is collected",
          href: "https://github.com/rish-kun/claude-tracker/blob/main/docs/setup.md#what-is-collected",
        },
        { label: "Data flow", href: "#how-it-works" },
      ],
    },
    context: { label: "Runs as", value: "CLI, plugin, API, and dashboard" },
    flow: ["Session transcripts", "cctrack (Rust)", "Go API", "Postgres", "React dashboard"],
    numbers: [
      {
        value: "426",
        label: "HTTP status returned to outdated CLIs; usage buffers locally until updated",
        source: "claude-tracker · docs/setup.md, §4",
      },
      {
        value: "2 s",
        label: "timeout on the online login check at session start",
        source: "claude-tracker · apps/cli/src/hook.rs, lines 300–301",
      },
    ],
    stack: [
      { layer: "CLI", tools: "Rust: Google login, transcript parsing, upload", path: "apps/cli" },
      { layer: "API", tools: "Go, serving /api/*", path: "apps/server" },
      { layer: "Storage", tools: "PostgreSQL on Neon" },
      { layer: "Dashboard", tools: "TypeScript, React, Vite", path: "apps/web" },
      { layer: "Plugin", tools: "Claude Code hooks and skill", path: "plugin/cctrack" },
      { layer: "Contract", tools: "OpenAPI", path: "api/openapi.yaml" },
      { layer: "CI and releases", tools: "GitHub Actions", path: ".github/workflows" },
    ],
  },
  "semantic-cache": {
    headline: "I’m building semantic-cache, an in-memory C++20 cache for LLM APIs.",
    lede: "I built an in-memory cache that checks normalized exact matches first, then runs a SIMD nearest-neighbour scan over prompt embeddings before calling the LLM.",
    tension:
      "A C++20 LLM cache with no approximate index: a NEON scan of 100,000 768-dimensional vectors takes {~10.9 ms} on Apple Silicon.",
    decision: {
      title: "An exact scan instead of an approximate index",
      constraint:
        "Every semantic lookup embeds the prompt first, which takes 90–100 ms median on the two larger local models I tested.",
      choice: "Run an exact flat SIMD scan over one contiguous float array instead of an approximate index.",
      evidence:
        "On Apple Silicon, the NEON scan covers 100,000 768-dimensional vectors in {~10.9 ms} ({2.99×} scalar, {26.1 GiB/s}), so search is not the bottleneck at this scale. The open problem is embedding quality: none of the three local models reached both zero held-out false hits and at least 20% paraphrase recall.",
      links: [
        { label: "Benchmark", href: "https://github.com/rish-kun/semantic-cache#simd-vs-scalar" },
        { label: "Held-out results", href: "/research/evaluating-semantic-caching/#results" },
      ],
    },
    context: { label: "Runs as", value: "In-memory cache, REPL, and eval harness" },
    flow: ["Prompt", "Exact match", "Embed", "SIMD flat scan", "LLM on a miss"],
    numbers: [
      {
        value: "26.1 GiB/s",
        label: "SIMD scan throughput at 100,000 × 768",
        source: "semantic-cache · README.md, “SIMD vs scalar”",
      },
      {
        value: "+18.9%",
        label: "throughput gain at 100,000 vectors from contiguous layout (same kernel and data)",
        source: "semantic-cache · README.md, “Why the layout is contiguous”",
      },
      {
        value: "25 clusters",
        label: "of prompts, 15 for calibration and 10 held out",
        source: "semantic-cache · README.md, “Embedding-model evidence”",
      },
      {
        value: "0 of 3",
        label: "local embedding models achieved zero held-out false hits with at least 20% paraphrase recall",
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
    headline: "I built and ran the production backend for BITS Pilani’s fests, Oasis and Apogee.",
    lede: "A Django backend for registration, payments, QR entry, notifications, and food ordering, operated through the Department of Visual Media.",
    tension:
      "Powered registration, payments, QR entry, and food ordering for Oasis and Apogee, handling {₹2 Cr+} in fest revenue.",
    context: { label: "Built for", value: "Dept. of Visual Media, BITS Pilani" },
    when: "Apr 2025 – May 2026",
    numbers: [
      { value: "50,000+", label: "requests served by the TOTP QR entry system", source: RESUME_FESTS },
      { value: "100+", label: "events covered by QR entry", source: RESUME_FESTS },
      { value: "10,000+", label: "transactional emails sent through Amazon SES and Celery", source: RESUME_FESTS },
    ],
  },
  "university-admin-systems": {
    headline: "I build BITS Pilani’s internal campus systems: hostel allocation, student welfare, ERP, and complaints.",
    lede: "Administrative and student-service platforms for campus operations. I modelled the hostel allocation and I’m building the Student Welfare Division portal redesign now.",
    tension:
      "BITS Pilani’s official hostel allocation for {5,000+} students, modelled as a capacity-constrained multiple-knapsack problem.",
    decision: {
      title: "Hostel allocation as a multiple-knapsack problem",
      constraint:
        "The official hostel allocation has to respect capacity, wing preferences, and batch-specific occupancy rules.",
      choice:
        "Model it as a capacity-constrained multiple-knapsack problem, with Express.js APIs over MongoDB enforcing the preferences and occupancy rules.",
      evidence: "The model covered the official allocation for {5,000+} students.",
      links: [{ label: "The systems", href: "#how-it-works" }],
    },
    context: { label: "Built for", value: "BITS Pilani campus operations" },
  },
  "agent-harness": {
    headline: "I’m building an agent harness that keeps changes only when they beat measured noise.",
    lede: "A fixed kernel loop runs an ordered list of small plugins. A proposer model suggests one change at a time, and a gate keeps it only if it beats measured baseline noise on paired tasks.",
    tension:
      "An agent harness that keeps a change only if it beats measured run-to-run noise on paired tasks.",
    decision: {
      title: "A change has to beat measured noise",
      constraint: "When an agent change scores higher, it may not have beaten run-to-run noise.",
      choice:
        "A proposer suggests one change at a time. It runs on paired tasks (same task, same seed) and stays only if it beats noise calibrated from repeated baseline runs.",
      evidence: "I haven’t published eval results for the harness. These are design notes, and they claim no results.",
      links: [
        { label: "Noise gate", href: "/research/self-evolving-agent-harness/#gate" },
        { label: "One iteration", href: "#how-it-works" },
      ],
    },
    context: { label: "Runs as", value: "Python CLI with sandboxed workers" },
    noNumbers: "I haven’t published eval results for the harness.",
  },
  hushnote: {
    headline: "I built Hushnote, a local-first meeting notebook for Apple Silicon Macs.",
    lede: "It records system audio, transcribes and labels speakers on-device, and rejects any summary claim that can’t cite the transcript.",
    tension:
      "A local-first meeting notebook for Apple Silicon Macs that rejects any summary claim it can’t cite to the transcript.",
    context: { label: "Runs on", value: "Apple Silicon, macOS 15 or newer" },
    numbers: [
      {
        value: "48 kHz",
        label: "mono LPCM, streamed incrementally to numbered CAF takes",
        source: "hushnote · README.md, “Capture — AudioPipeline/”",
      },
      {
        value: "2 passes",
        label: "of WhisperKit: live streaming during capture, full-file accuracy pass after Stop",
        source: "hushnote · README.md, “Speech — SpeechPipeline/”",
      },
    ],
  },
  dealproof: {
    headline: "I built DealProof, an agent that screens acquisition targets and cites every claim it checks.",
    lede: "Built for ContextCon 05. It confirms which legal entity a company is, checks seller claims against external records, and lets fixed rules, not the model, decide the next step.",
    tension:
      "An acquisition-screening agent where deterministic policy rules, not the model, decide the screening disposition, backed by {~770} pytest tests.",
    decision: {
      title: "Rules set the disposition; the model only extracts and drafts",
      constraint: "In first-pass screening of an acquisition target, a wrong answer is worse than “cannot verify”.",
      choice:
        "The model only extracts and drafts. Deterministic policy rules decide the screening disposition. The email to the seller needs a named approver and is sent at most once.",
      evidence:
        "{~770} pytest tests cover the pass-mark checks, including copied announcements, sources that disagree, a silent source, and a skipped check.",
      links: [
        { label: "Pass mark", href: "https://github.com/rish-kun/contextcon#4-pass-mark" },
        { label: "Claim statuses", href: "#ledger" },
      ],
    },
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
        label: "worker lease per step, guarded by a fencing token",
        source: "contextcon · README.md, §6",
      },
    ],
  },
  openlane: {
    headline: "I built Openlane, an eligibility-aware job and internship finder.",
    lede: "A solo project that matches candidates against live employer listings and filters on role eligibility.",
    tension:
      "An eligibility-aware job and internship finder, and my largest workstream in October 2026 at {579} commits.",
    context: { label: "Role", value: "Solo project" },
    noHow: true,
  },
};

export const getExtra = (slug: string): ProjectExtra | undefined => extras[slug];

/** The one line a listing leads with: the tension where there is one, then the benefit, then the one-liner. */
export const lineOf = (p: Project): string => extras[p.slug]?.tension ?? p.benefit ?? p.short;

/** A line with its receipt braces taken out, for search, metadata and labels. */
export const plain = (text: string): string => text.replace(/[{}]/g, "");

/** Every sourced number for a project: the three from content, then the extras. */
export const allNumbers = (p: Project): Metric[] => [...p.metrics, ...(extras[p.slug]?.numbers ?? [])];

/** Entries in a project's `stack` that say how the work is run, not what it is built with. */
const NOT_A_STACK = new Set(["Solo project", "Private repository"]);

/** The technologies in a project's stack. Empty when the list names none, and the page then has no Stack section. */
export const stackOf = (p: Project): string[] => p.stack.filter((s) => !NOT_A_STACK.has(s));

/** The anchor of the nth row in a project page's Numbers list. Search results for a number land here. */
export const numberId = (i: number) => `number-${i + 1}`;

/** Section anchors on a project page. Shared by the page, its "On this page" list and ⌘K. */
export const SECTION = {
  decision: { id: "decision", title: "Decision record" },
  overview: { id: "overview", title: "Overview" },
  how: { id: "how-it-works", title: "How it works" },
  numbers: { id: "numbers", title: "Numbers" },
  stack: { id: "stack", title: "Stack" },
  links: { id: "links", title: "Links" },
  research: { id: "research", title: "Research" },
} as const;
