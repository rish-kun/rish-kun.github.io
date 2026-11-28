/**
 * Site-wide facts: who I am, the "now" strip, contact links, navigation.
 * Every string here traces to docs/copy/portfolio-copy.md or the resume.
 */

export type NavItem = { label: string; href: string };
export type ExternalLink = { label: string; href: string; external?: boolean };

export type City = {
  name: string;
  /** IANA time zone, used by the live clocks. */
  timeZone: string;
  note: string;
  tone: "warm" | "cool";
};

export type NowItem = { label: string; title: string; text: string };

export const site = {
  name: "Rishit Verma",
  url: "https://rish-kun.github.io",
  title: "Rishit Verma — Backend, Infrastructure & AI Agents",
  description:
    "Computer science student at BITS Pilani (2024–2028). I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  eyebrow: "Computer science at BITS Pilani, class of 2028",
  /**
   * The headline on Home. It says what I build now; background (Tokyo, school)
   * belongs lower down and on About. Split so the second half sets in the quieter tone.
   */
  positioning: {
    lead: "I build backends, the infrastructure they run on,",
    rest: "and AI agents with guardrails and evals.",
  },
  intro: [
    "I’m a computer science student at BITS Pilani, where I lead APOGEE ’27 as a CoSTAAn, built the backends behind the university’s fests, and work on its administrative systems. Right now I’m exploring agentic engineering and MLOps.",
    "I like systems you can verify from code and tests: explicit budgets, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.",
  ],
  /**
   * TODO(owner): availability. Set this to one short line (for example what
   * kind of role and from when) once you have confirmed it. While it is null
   * the site says nothing about availability anywhere.
   */
  availability: null as string | null,
  footerLine:
    "Backends, infrastructure, and AI agents with guardrails and evals. BITS Pilani, 2024–2028.",
  contactLine: {
    lead: "Reach out by email",
    rest: "for engineering roles or technical conversations.",
  },
  email: "mail.rishit.verma@gmail.com",
  resume: "/resume.pdf",
} as const;

export const nav: NavItem[] = [
  { label: "Projects", href: "/projects/" },
  { label: "Research", href: "/research/" },
  { label: "About", href: "/about/" },
];

export const links = {
  email: { label: "Email", href: `mailto:${site.email}` },
  github: { label: "GitHub", href: "https://github.com/rish-kun", external: true },
  linkedin: { label: "LinkedIn", href: "https://linkedin.com/in/rish-kun", external: true },
  resume: { label: "Resume (PDF)", href: site.resume },
} satisfies Record<string, ExternalLink>;

/** The two ends of the horizon. Pilani is the warm end, Tokyo the cool end. */
export const cities: [City, City] = [
  { name: "Pilani", timeZone: "Asia/Kolkata", note: "where I study", tone: "warm" },
  { name: "Tokyo", timeZone: "Asia/Tokyo", note: "where I grew up", tone: "cool" },
];

/**
 * The "currently" block in Home's opening: what I'm building (slugs in
 * content/projects.ts, linked to their pages) and what else has my attention.
 */
export const currently = {
  building: ["claude-tracker", "semantic-cache", "self-evolving-harness"],
  also: ["Exploring agentic engineering and MLOps", "leading APOGEE ’27 as a CoSTAAn"],
};

/** Home's "Now" strip. Update `updated` (YYYY-MM) whenever the items change. */
export const now: { updated: string; items: NowItem[] } = {
  updated: "2026-11",
  items: [
    {
      label: "Exploring",
      title: "Agentic engineering and MLOps",
      text: "Developer tooling, and AI agents constrained by deterministic rules and offline evals.",
    },
    {
      label: "Organising",
      title: "APOGEE ’27, as a CoSTAAn",
      text: "One of nine students coordinating 70+ student bodies for the fest’s 45th edition.",
    },
    {
      label: "Studying and shipping",
      title: "CS at BITS Pilani",
      text: "A B.E. in computer science, 2024–2028, with internal campus portals built alongside it.",
    },
  ],
};

/**
 * Places I've built for, as plain text under the home stage. Each one is a
 * role in content/experience.ts or a project in content/projects.ts.
 */
export const builtFor: string[] = [
  "BITS Pilani",
  "Dept. of Visual Media",
  "Vitalize Healthcare",
  "The Wall Street Club",
  "APOGEE",
];
