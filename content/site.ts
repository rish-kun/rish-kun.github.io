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
  // TODO(owner): availability. Nothing on the site says whether I am open to
  // internships or roles. If you want that stated, add it here (for example
  // availability: "Open to summer 2027 internships") and say so — it is not
  // shown anywhere until then.
  kicker: "Computer science at BITS Pilani, class of 2028",
  /** The positioning line. The part in *asterisks* is set in italic. */
  headline: "I build backends, the infrastructure they run on, and AI agents with *guardrails and evals*.",
  /**
   * rich — the "Currently" line directly under the headline. What I am
   * building and working on now; keep it to one sentence.
   */
  currently:
    "Currently building [claude-tracker](/projects/claude-tracker/), [semantic-cache](/projects/semantic-cache/) and a [self-evolving agent harness](/projects/agent-harness/), exploring agentic engineering and MLOps, and leading APOGEE ’27 as a CoSTAAn.",
  /** The two buttons under the headline. */
  cta: {
    primary: { label: "See my work", href: "/#work" },
    secondary: { label: "Résumé", href: "/resume.pdf" },
  },
  /** A quiet strip under the stage: places I have built for. Plain text, no logos. */
  places: ["BITS Pilani", "Dept. of Visual Media", "APOGEE", "Oasis", "Vitalize Healthcare", "The Wall Street Club"],
  byline: ["B.E. Computer Science, BITS Pilani", "Class of 2028"],
  /** rich — paragraphs of the standfirst. [^n] refers to notes[n-1]. */
  intro: [
    "I’m Rishit. Most of what I make sits behind something else: the Django backend that ran registration and payments for our fests,[^1] a C++ cache in front of an LLM API,[^2] a Rust CLI that counts a team’s Claude Code usage without uploading a word of it.[^3]",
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
  /** Section openers: a short label, a large headline, and a line of supporting copy. */
  sections: {
    intro: { label: "In brief" },
    work: {
      label: "Selected work",
      title: "Systems I’ve built, *with the numbers*.",
      note: "Three of eight projects. Start with the first two.",
    },
    now: {
      label: "Right now",
      title: "What I’m working on *right now*.",
      note: "Agents and their evals, a technical fest, and the campus systems in between.",
    },
    research: {
      label: "Research",
      title: "Studies and working notes.",
      note: "Written up with the method and the misses left in.",
    },
    experience: {
      label: "Experience",
      title: "Where I work and lead.",
      note: "The short version. Bullets, skills and the résumé are on About.",
    },
    contact: {
      label: "Contact",
      title: "Get in touch.",
      note: "Email is the fastest way to reach me.",
    },
  },
} as const;

/** Where the commit data lives. The site bundles a copy and refreshes from this URL in the browser. */
export const timelineUrl = "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";
