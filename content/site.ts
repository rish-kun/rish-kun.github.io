/**
 * Site-wide facts: who I am, where to reach me, navigation, and the copy on
 * the front page. Text fields marked "rich" accept the small inline syntax
 * described in CONTENT.md (*italic*, `code`, [link](url), [^1] note refs).
 */

export const site = {
  name: "Rishit Verma",
  url: "https://rish-kun.github.io",
  title: "Rishit Verma — Backend, Infrastructure & AI Agents",
  description:
    "Computer science student at BITS Pilani (2024–2028). I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  ogDescription: "Backend, infrastructure, and AI agents with guardrails and evals.",
  place: "Pilani, Rajasthan",
  previously: "previously Tokyo",
  affiliation: "BITS Pilani",
} as const;

export const contact = {
  email: "mail.rishit.verma@gmail.com",
  github: { label: "GitHub", handle: "rish-kun", href: "https://github.com/rish-kun" },
  linkedin: { label: "LinkedIn", handle: "rish-kun", href: "https://linkedin.com/in/rish-kun" },
  resume: { label: "Résumé", href: "/resume.pdf" },
  line: "Reach out by email for engineering roles or technical conversations.",
} as const;

export type NavItem = { label: string; href: string };

export const nav: NavItem[] = [
  { label: "Projects", href: "/projects/" },
  { label: "Research", href: "/research/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/#contact" },
];

/** A numbered margin note. `href` points at the evidence for the claim. */
export type Note = {
  /** rich */
  text: string;
  source?: { label: string; href: string };
};

export const home = {
  kicker: "Computer science at BITS Pilani, class of 2028",
  /** The positioning line. The part in *asterisks* is set in italic. */
  headline: "I build backends, the infrastructure they run on, and AI agents with *guardrails and evals*.",
  byline: ["B.E. Computer Science, 2024–2028", "Grew up in Tokyo"],
  /** rich — paragraphs of the standfirst. [^n] refers to notes[n-1]. */
  intro: [
    "I’m Rishit. I grew up in Tokyo and now study computer science at BITS Pilani.",
    "Most of what I make sits behind something else: the Django backend that ran registration and payments for our fests,[^1] a C++ cache in front of an LLM API,[^2] a Rust CLI that counts a team’s Claude Code usage without uploading a word of it.[^3]",
    "I prefer systems you can verify from code and tests, so the claims on this site carry notes.",
  ],
  notes: [
    {
      text: "₹2 Cr+ in fest revenue and 6,000+ participants across Oasis and APOGEE.",
      source: { label: "BITS fest backend", href: "/projects/bits-fest-backend/" },
    },
    {
      text: "Scans 100,000 768-d vectors in about 10.9 ms on Apple Silicon, 2.99× over scalar.",
      source: { label: "semantic-cache", href: "/projects/semantic-cache/" },
    },
    {
      text: "Prompts, responses and file contents never leave the machine.",
      source: { label: "claude-tracker", href: "/projects/claude-tracker/" },
    },
  ] satisfies Note[],
  /** "Right now" — keep to three; each is a verb and one sentence. */
  now: [
    {
      verb: "Exploring",
      text: "Agentic engineering and MLOps, by building developer tooling and evaluated AI agents.",
    },
    {
      verb: "Leading",
      text: "APOGEE ’27 operations as a CoSTAAn, one of nine elected from a batch of 1,100+.",
    },
    {
      verb: "Shipping",
      text: "Internal campus portals at BITS Pilani.",
    },
  ],
  /** Slugs from content/projects.ts: the first is the lead story, the rest are briefs. */
  selectedWork: ["claude-tracker", "semantic-cache", "bits-fest-backend"],
  sections: {
    now: { title: "Right now", note: "What I’m spending my time on." },
    work: { title: "Selected work", note: "Three of eight projects. Start with the first two." },
    research: { title: "Research", note: "Studies and working notes, with the method and the misses left in." },
    experience: { title: "Experience", note: "The short version." },
    contact: { title: "Contact", note: "The fastest way to reach me." },
  },
} as const;

/** Where the commit data lives. The site bundles a copy and refreshes from this URL in the browser. */
export const timelineUrl = "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";
