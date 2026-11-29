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
  /** Names inside `lead` that link to their pages. `lead` itself stays plain text (lib/kit/status.ts reads it). */
  mentions?: { label: string; href: string }[];
}

export const standing: NowRow[] = [
  {
    when: "Now",
    lead: "Exploring agentic engineering and MLOps.",
    rest: " The design of the self-evolving agent harness I’m building is written up in",
    link: { label: "my working notes", href: "/research/self-evolving-agent-harness/" },
    live: true,
  },
  {
    when: "Building",
    lead: "claude-tracker, semantic-cache, and a self-evolving agent harness.",
    rest: "",
    mentions: [
      { label: "claude-tracker", href: "/projects/claude-tracker/" },
      { label: "semantic-cache", href: "/projects/semantic-cache/" },
      { label: "self-evolving agent harness", href: "/projects/agent-harness/" },
    ],
  },
  {
    when: "May 2026 →",
    lead: "Leading APOGEE ’27 as a CoSTAAn.",
    rest: " I was elected 1 of 9 from 1,100+ batchmates, and I coordinate 70+ student bodies and a 50-member product and design team.",
  },
  {
    when: "Ongoing",
    lead: "Shipping internal campus portals at BITS Pilani,",
    rest: " including the Student Welfare Division portal redesign with a React frontend and a Go API.",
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
    lead: "Worked on DealProof, my ContextCon 05 project,",
    rest: " an acquisition-target screening agent that checks seller claims against outside records. 263 commits.",
    link: { label: "DealProof", href: "/projects/dealproof/" },
  },
  {
    when: "Oct 2026",
    lead: "Built Openlane,",
    rest: " an eligibility-aware job and internship finder. It is a solo project and my largest workstream that month, at 579 commits.",
    link: { label: "Openlane", href: "/projects/openlane/" },
  },
  {
    when: "Oct 2026",
    lead: "Worked on claude-tracker,",
    rest: " which shows a team sharing Claude subscriptions its Claude Code usage without raw prompts leaving anyone’s machine. 95 commits.",
    link: { label: "claude-tracker", href: "/projects/claude-tracker/" },
  },
  {
    when: "Aug 2026",
    lead: "Worked on Hushnote,",
    rest: " a local-first meeting notebook for Apple Silicon Macs. 86 commits.",
    link: { label: "Hushnote", href: "/projects/hushnote/" },
  },
  {
    when: "Jun – Jul 2026",
    lead: "Wrote semantic-cache,",
    rest: " a C++20 cache in front of an LLM API, and the offline eval that told me not to quote a hit rate.",
    link: { label: "semantic-cache", href: "/projects/semantic-cache/" },
  },
  {
    when: "May – Jul 2026",
    lead: "Interned at Vitalize Healthcare,",
    rest: " building the backend of a hospital management platform and connecting it to India’s ABDM network.",
  },
];
