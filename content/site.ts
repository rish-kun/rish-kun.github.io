/**
 * Site-wide copy and links. Every fact here traces to docs/copy/portfolio-copy.md.
 * See CONTENT.md for how to edit.
 */

export type ContactLink = {
  label: string;
  href: string;
  /** What to show as the value in key/value contact rows. */
  display: string;
  external?: boolean;
};

export const site = {
  name: "Rishit Verma",
  url: "https://rish-kun.github.io",
  title: "Rishit Verma — Backend, Infrastructure & AI Agents",
  description:
    "Computer science student at BITS Pilani (2024–2028). I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  ogDescription: "Backend, infrastructure, and AI agents with guardrails and evals.",

  /** Mono label that sits in the margin beside the Home statement. */
  affiliation: ["BITS Pilani", "CS ’28"],

  /** The Home statement. `lead` is set in ink, `rest` in the quieter tone. */
  statement: {
    lead: "I build backends, the infrastructure they run on,",
    rest: "and AI agents with guardrails and evals.",
  },

  /**
   * OWNER RULE: headlines and the first screen are about what I build and am
   * working on NOW, written for people hiring. Background (Tokyo, school) goes
   * lower on About.
   *
   * TODO(owner): availability. Do not state “open to internships” or similar
   * anywhere until the owner confirms the wording. When confirmed, add
   * `availability: "…"` here and render it under the Home statement.
   */
  now: {
    /** YYYY-MM. Shown as “November 2026”. Update it whenever this block changes. */
    updated: "2026-11",
    /** Slugs from content/projects.ts, linked in the “Right now I’m building …” line. */
    building: ["claude-tracker", "semantic-cache", "self-evolving-agent-harness"],
    /** Completes the sentence after the project names. */
    also: "exploring agentic engineering and MLOps, and leading APOGEE ’27 as a CoSTAAn.",
  },

  /** “Built for” on Home: plain text names, no logos. */
  builtFor: ["BITS Pilani", "Department of Visual Media", "Vitalize Healthcare", "The Wall Street Club", "APOGEE"],

  /** The two clocks beside the Home statement: where I study and where I grew up. */
  clocks: [
    { place: "Pilani", timeZone: "Asia/Kolkata" },
    { place: "Tokyo", timeZone: "Asia/Tokyo" },
  ],

  contact: {
    line: "Reach out by email for engineering roles or technical conversations.",
    email: "mail.rishit.verma@gmail.com",
  },

  resume: { href: "/resume.pdf", note: "PDF · 1 page" },

  nav: [
    { label: "Projects", href: "/projects/" },
    { label: "Research", href: "/research/" },
    { label: "About", href: "/about/" },
  ],

  colophon: "BITS Pilani · 2026",
} as const;

export const links: Record<"email" | "github" | "linkedin" | "resume", ContactLink> = {
  email: {
    label: "Email",
    href: "mailto:mail.rishit.verma@gmail.com",
    display: "mail.rishit.verma@gmail.com",
  },
  github: {
    label: "GitHub",
    href: "https://github.com/rish-kun",
    display: "rish-kun",
    external: true,
  },
  linkedin: {
    label: "LinkedIn",
    href: "https://linkedin.com/in/rish-kun",
    display: "in/rish-kun",
    external: true,
  },
  resume: {
    label: "Resume",
    href: "/resume.pdf",
    display: "PDF",
  },
};
