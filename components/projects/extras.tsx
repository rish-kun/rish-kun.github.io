import type { ComponentType, ReactNode } from "react";
import { TextLink } from "@/components/ui";
import type { Evidence } from "@/content/projects";
import { ClaudeTrackerFlow, SemanticCacheFlow } from "./diagrams";
import { Code } from "./Inline";
import { ScanTable } from "./Numbers";

/**
 * Detail-page material that content/projects.ts has no field for yet.
 * Everything is optional: a project with no entry here still gets a complete
 * page from its content/projects.ts object (summary, how, numbers, stack, links).
 *
 * To add a project, add it to content/projects.ts. Add an entry here only if
 * it needs a first-person intro, a diagram, extra figures or its own bars on
 * the commit timeline.
 *
 * Sources: docs/copy/portfolio-copy.md and the public READMEs of
 * claude-tracker, semantic-cache, hushnote and contextcon. No other facts.
 */
export type ProjectExtras = {
  /** Completes the display line after the project name, set in the quiet tone. Present tense. */
  tagline?: string;
  /** First-person what and why, shown under the display line. */
  intro?: ReactNode[];
  /** Flagships: a one-line path for the index row. */
  path?: string;
  /** Flagships: more sourced figures for the index row's aside. value ≤ 10 chars, caption ≤ 26. */
  figures?: Evidence[];
  /** The “How it works” diagram. */
  Diagram?: ComponentType;
  /** Sidenotes for `how` paragraphs, keyed by paragraph index. */
  notes?: Record<number, ReactNode>;
  /** Figures from the README that content/projects.ts does not list. */
  moreNumbers?: [value: string, label: ReactNode][];
  /** A table or figure under the numbers. */
  NumbersExtra?: ComponentType;
  /** Where the numbers come from. Defaults to the repository README or the resume. */
  source?: ReactNode;
  /** Extra cells for the facts strip: role, status, dates. Only what a source states. */
  facts?: { key: string; value: string }[];
  /** `label` values in timeline.json that are this project. Draws its own commit bars. */
  timeline?: string[];
  /** Mono caption under those bars when the labels cover less than the whole project. */
  timelineNote?: string;
};

export const extras: Record<string, ProjectExtras> = {
  "claude-tracker": {
    tagline: "tracks Claude Code plan usage across a team that shares Claude subscriptions.",
    intro: [
      <>
        I built it as four parts: a Rust CLI (<Code>cctrack</Code>), a Go API on Postgres, React dashboards, and a
        Claude Code plugin that gates work on login and uploads usage after every turn.
      </>,
      <>It uploads counts and session metadata. Prompts, responses and file contents never leave the machine.</>,
    ],
    path: "transcripts → cctrack → Go API → Postgres → dashboard",
    figures: [
      { value: "4", caption: "components tested in CI" },
      { value: "4", caption: "release binaries, checksummed" },
    ],
    Diagram: ClaudeTrackerFlow,
    source: (
      <>
        Source: the{" "}
        <TextLink href="https://github.com/rish-kun/claude-tracker">claude-tracker repository</TextLink> (README, setup
        docs and CI workflows).
      </>
    ),
    timeline: ["claude-tracker"],
  },

  "semantic-cache": {
    tagline: "is an in-memory semantic cache in C++20 that sits in front of an LLM API.",
    intro: [
      <>
        I wrote it to answer repeated prompts without a model call: an exact-match lookup first, then a
        nearest-neighbour search over prompt embeddings, and on a miss it calls the LLM and indexes the result.
      </>,
      <>
        I kept a flat store instead of an approximate index because scanning 100,000 768-d vectors takes about 11 ms,
        against 90–100 ms to embed a prompt with the two larger local models. Search is not the bottleneck at this
        scale.
      </>,
    ],
    path: "prompt → exact index → embed → SIMD flat scan → LLM on a miss",
    figures: [
      { value: "2.99×", caption: "over the scalar kernel" },
      { value: "0 of 3", caption: "models cleared the bar" },
    ],
    Diagram: SemanticCacheFlow,
    notes: {
      3: (
        <>
          None of the three local embedding models cleared the bar of zero held-out false hits and at least 20%
          paraphrase recall, so I don’t claim a semantic hit rate.{" "}
          <TextLink href="/research/evaluating-semantic-caching/">Read the study</TextLink>
        </>
      ),
    },
    moreNumbers: [
      [
        "22.1 → 26.3",
        "GiB/s at 100,000 vectors, after moving from one allocation per vector to one contiguous block (+18.9%)",
      ],
      ["0 of 3", "local embedding models cleared zero held-out false hits with at least 20% paraphrase recall"],
    ],
    NumbersExtra: ScanTable,
    source: (
      <>
        Source: the <TextLink href="https://github.com/rish-kun/semantic-cache">semantic-cache README</TextLink>.
        Measured on an Apple Silicon MacBook Air, Apple Clang 21, Release build, NEON kernel; median CPU time over 10
        repetitions.
      </>
    ),
    timeline: ["semantic-cache"],
  },

  "bits-fest-backend": {
    tagline: "is the production Django backend behind BITS Pilani’s cultural and technical fests.",
    intro: [
      <>
        I built and ran it through the Department of Visual Media: registration, payments, QR entry, notifications
        and food ordering for Oasis and APOGEE.
      </>,
      <>The code is private, so this page describes the system and the load it carried.</>,
    ],
    facts: [{ key: "With", value: "Department of Visual Media" }],
    timeline: ["BITS fest backends (Oasis & Apogee)"],
  },

  "university-admin-systems": {
    tagline: "are the internal platforms behind BITS Pilani campus operations.",
    intro: [
      <>
        I work on the university’s administrative systems: the official hostel allocation, the Student Welfare
        Division portal redesign, and internal ERP and complaints workflows.
      </>,
      <>All of it is private university code, so there are no links here.</>,
    ],
    timeline: ["Campus systems (ERP, complaints)", "BITS student welfare portal"],
    timelineNote: "ERP, complaints and welfare portal",
  },

  "self-evolving-agent-harness": {
    tagline: "iterates on an agent’s plugins and loop against paired, noise-gated evals.",
    intro: [
      <>
        I’m building it to improve an agent one change at a time: a proposer model suggests a change, and a gate keeps
        it only if it beats measured noise on paired tasks.
      </>,
      <>
        The repository is private and no results are public yet, so this page describes the design and claims no
        numbers.
      </>,
    ],
    facts: [{ key: "Status", value: "In progress" }],
  },

  hushnote: {
    tagline: "is a local-first meeting notebook for Apple Silicon Macs.",
    intro: [
      <>
        I built it to record whatever my Mac is playing, transcribe it on-device, label the speakers, and keep the
        result in a notebook I can write in while it listens.
      </>,
      <>It is a developer-signed prototype. Nothing leaves the Mac unless I choose a cloud summarizer.</>,
    ],
    moreNumbers: [
      ["2", "WhisperKit passes: live streaming during capture, then an accuracy-first pass over the whole file"],
      ["48 kHz", "mono LPCM, written incrementally to a numbered CAF per take"],
    ],
    facts: [{ key: "Status", value: "Prototype" }],
    timeline: ["hushnote"],
  },

  dealproof: {
    tagline: "screens acquisition targets and checks each seller claim against outside records.",
    intro: [
      <>
        It is a screening agent I worked on for ContextCon 05. It finds companies that match a thesis, confirms which
        legal entity each one is, checks each claim the seller makes against independent records, and decides the next
        step by fixed rules.
      </>,
      <>
        A wrong answer is worse than <Code>cannot_verify</Code>, and the rules are built that way. A person approves
        any message before it goes to the seller, and it is sent once.
      </>,
    ],
    moreNumbers: [
      ["8.7 credits", "of Crustdata spend to verify one company with 9 claims (live showcase run, 22 November 2026)"],
      ["50.1 credits", "to discover and enrich 25 companies in that run"],
      ["$0.018", "for all model calls in that run"],
      ["60 s", "step leases, reclaimed on restart"],
    ],
    facts: [{ key: "Built for", value: "ContextCon 05" }],
    timeline: ["DealProof (ContextCon)"],
  },

  openlane: {
    tagline: "is an eligibility-aware job and internship finder backed by live employer inventories.",
    intro: [
      <>
        It is a solo project in a private repository, and the largest single workstream on my 2026 commit timeline.
      </>,
    ],
    source: <>Source: my commit timeline, in the Activity section of the projects page.</>,
    facts: [{ key: "Role", value: "Solo" }],
    timeline: ["Openlane: job & internship finder"],
  },
};
