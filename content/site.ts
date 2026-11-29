/** Site-wide identity and contact details. One place, used everywhere. */
export const site = {
  name: "Rishit Verma",
  firstName: "Rishit",
  url: "https://rish-kun.github.io",
  title: "Rishit Verma — Backend, Infrastructure & AI Agents",
  description:
    "Computer science student at BITS Pilani (2024–2028). I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  positioning:
    "I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  /** Short role line under my name in the sidebar. */
  focus: "Backend, infra, AI agents",
  school: "Computer science at BITS Pilani, class of 2028",
  /*
   * TODO(owner): availability. The site does not say whether I am open to
   * internships or roles. If you want that stated, set this to a short
   * line (e.g. "Open to summer 2027 internships") and it will show next to
   * the contact buttons on Home. Leave it null until you confirm.
   */
  availability: "Open to internships." as string | null,
  /** Places I have built for, shown as a plain text strip on Home. */
  builtFor: ["BITS Pilani", "Dept. of Visual Media", "Vitalize Healthcare", "The Wall Street Club", "APOGEE ’27"],
  email: "mail.rishit.verma@gmail.com",
  github: { handle: "rish-kun", href: "https://github.com/rish-kun" },
  linkedin: { handle: "in/rish-kun", href: "https://linkedin.com/in/rish-kun" },
  resume: "/resume.pdf",
  contactLine: "Reach out by email for engineering roles or technical conversations.",
} as const;

export const mailto = `mailto:${site.email}`;
