/**
 * The changelog stream. `standing` is what I'm doing at the moment (the
 * "In progress" group on Home and /changelog/). `log` is the dated record
 * underneath it ("Shipped"). content/changelog.ts turns both into entries.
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

  /* ---- Optional, read by content/changelog.ts. None of them changes the text above. ---- */

  /** Prints "+ project", "~ research" or "@ role" beside the entry. Defaults to "project". */
  kind?: "project" | "research" | "role";
  /** "YYYY-MM" that a source backs. Prints the tag ("2026.11") and sorts the row. */
  month?: string;
  /** "YYYY-MM" where a range starts: with `month` → "2026.06 – 2026.07", alone → "2026.05 →". */
  since?: string;
  /** What backs `month` / `since`. Required with either. */
  dated?: "resume" | "timeline";
  /**
   * A group label in timeline.json. Its commit count for `month` (or for
   * its latest months, when the row has no month) is printed with its source.
   */
  theme?: string;
  /** Slug in content/projects.ts. Its sourced metrics are printed under the entry. */
  project?: string;
  /** Id in content/experience.ts. Its numbers are printed under the entry. */
  role?: string;
  /** false keeps the row off Home; it still shows on /changelog/. */
  home?: boolean;
}

export const standing: NowRow[] = [
  {
    when: "Now",
    lead: "Exploring agentic engineering and MLOps.",
    rest: " The design of the self-evolving agent harness I’m building is written up in",
    link: { label: "my working notes", href: "/research/self-evolving-agent-harness/" },
    live: true,
    kind: "research",
  },
  {
    when: "Building",
    lead: "claude-tracker, semantic-cache, and a self-evolving agent harness.",
    rest: " Developer tooling and evaluated AI agents; the first two are public.",
    kind: "project",
  },
  {
    when: "May 2026 →",
    lead: "Leading APOGEE ’27 as a CoSTAAn.",
    rest: " I was elected 1 of 9 from 1,100+ batchmates, and I coordinate 70+ student bodies and a 50-member product and design team.",
    kind: "role",
    since: "2026-05",
    dated: "resume",
    role: "costaan",
  },
  {
    when: "Ongoing",
    lead: "Shipping internal campus portals at BITS Pilani,",
    rest: " including the Student Welfare Division portal redesign with a React frontend and a Go API.",
    kind: "project",
    theme: "BITS student welfare portal",
  },
  {
    when: "2024 – 2028",
    lead: "Studying computer science at BITS Pilani.",
    rest: " I grew up in Tokyo and moved to Pilani for my B.E.",
    kind: "role",
    dated: "resume",
    home: false,
  },
];

export const log: NowRow[] = [
  {
    when: "Nov 2026",
    lead: "Worked on DealProof, my ContextCon 05 project,",
    rest: " an acquisition-target screening agent that checks seller claims against outside records. 263 commits.",
    link: { label: "DealProof", href: "/projects/dealproof/" },
    month: "2026-11",
    dated: "timeline",
    theme: "DealProof (ContextCon)",
    project: "dealproof",
  },
  {
    when: "Oct 2026",
    lead: "Built Openlane,",
    rest: " an eligibility-aware job and internship finder. It is a solo project and my largest workstream that month, at 579 commits.",
    link: { label: "Openlane", href: "/projects/openlane/" },
    month: "2026-10",
    dated: "timeline",
    theme: "Openlane: job & internship finder",
    project: "openlane",
  },
  {
    when: "Oct 2026",
    lead: "Worked on claude-tracker,",
    rest: " which shows a team sharing Claude subscriptions its Claude Code usage without raw prompts leaving anyone’s machine. 95 commits.",
    link: { label: "claude-tracker", href: "/projects/claude-tracker/" },
    month: "2026-10",
    dated: "timeline",
    theme: "claude-tracker",
    project: "claude-tracker",
  },
  {
    when: "Aug 2026",
    lead: "Worked on Hushnote,",
    rest: " a local-first meeting notebook for Apple Silicon Macs. 86 commits.",
    link: { label: "Hushnote", href: "/projects/hushnote/" },
    month: "2026-08",
    dated: "timeline",
    theme: "hushnote",
    project: "hushnote",
  },
  {
    when: "Jun – Jul 2026",
    lead: "Wrote semantic-cache,",
    rest: " a C++20 cache in front of an LLM API, and the offline eval that told me not to quote a hit rate.",
    link: { label: "semantic-cache", href: "/projects/semantic-cache/" },
    since: "2026-06",
    month: "2026-07",
    dated: "resume",
    theme: "semantic-cache",
    project: "semantic-cache",
  },
  {
    when: "May – Jul 2026",
    lead: "Interned at Vitalize Healthcare,",
    rest: " building the backend of a hospital management platform and connecting it to India’s ABDM network.",
    kind: "role",
    since: "2026-05",
    month: "2026-07",
    dated: "resume",
    role: "vitalize",
  },
];
