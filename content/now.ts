/**
 * The "Now" stream. `standing` is what I'm doing at the moment (shown on
 * Home and at the top of /now/). `log` is the dated record underneath it.
 *
 * Rule: a row only gets a month if a source backs it (the resume or the
 * commit timeline). Otherwise use "Now" or "Ongoing". See CONTENT.md.
 */

export interface NowRow {
  /** Left-hand label: "Now", "Ongoing", "May 2026 →", "Oct 2026". */
  when: string;
  /** Bold opening words. */
  lead: string;
  /** The rest of the sentence. May start with punctuation. */
  rest: string;
  /** Marks the newest row with the accent dot. One row only. */
  live?: boolean;
  link?: { label: string; href: string };
}

export const standing: NowRow[] = [
  {
    when: "Now",
    lead: "Exploring agentic engineering and MLOps.",
    rest: " I’m writing up the self-evolving agent harness design in",
    link: { label: "my working notes", href: "/research/self-evolving-agent-harness/" },
    live: true,
  },
  {
    when: "Building",
    lead: "claude-tracker, semantic-cache, and a self-evolving agent harness.",
    rest: " Developer tooling and evaluated AI agents; the first two are public.",
  },
  {
    when: "May 2026 →",
    lead: "Leading APOGEE ’27 as a CoSTAAn.",
    rest: " I was elected 1 of 9 from 1,100+ batchmates, coordinating 70+ student bodies and a 50-member product and design team.",
  },
  {
    when: "Ongoing",
    lead: "Shipping internal campus portals at BITS Pilani,",
    rest: " including the Student Welfare Division portal redesign with a React frontend and Go API.",
  },
  {
    when: "2024 – 2028",
    lead: "Studying computer science at BITS Pilani.",
    rest: " I grew up in Tokyo and moved to Pilani for my B.E.",
  },
];

export const log: NowRow[] = [
  {
    when: "Nov 2026",
    lead: "Built DealProof for ContextCon 05,",
    rest: " an acquisition-target screening agent that verifies seller claims against external records (263 commits).",
    link: { label: "DealProof", href: "/projects/dealproof/" },
  },
  {
    when: "Oct 2026",
    lead: "Built Openlane,",
    rest: " an eligibility-aware job and internship finder. A solo project and my largest workstream in October 2026 (579 commits).",
    link: { label: "Openlane", href: "/projects/openlane/" },
  },
  {
    when: "Oct 2026",
    lead: "Worked on claude-tracker,",
    rest: " tracking Claude Code usage for teams sharing subscriptions while keeping raw prompts local (95 commits).",
    link: { label: "claude-tracker", href: "/projects/claude-tracker/" },
  },
  {
    when: "Aug 2026",
    lead: "Built Hushnote,",
    rest: " a local-first meeting notebook for Apple Silicon Macs (86 commits).",
    link: { label: "Hushnote", href: "/projects/hushnote/" },
  },
  {
    when: "Jun – Jul 2026",
    lead: "Built semantic-cache,",
    rest: " a C++20 cache in front of an LLM API, and the offline eval behind why I don’t quote a hit rate.",
    link: { label: "semantic-cache", href: "/projects/semantic-cache/" },
  },
  {
    when: "May – Jul 2026",
    lead: "Interned at Vitalize Healthcare,",
    rest: " building a FHIR-compliant NestJS backend integrated with India’s ABDM health network.",
  },
];
