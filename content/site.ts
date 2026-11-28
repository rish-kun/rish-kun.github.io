import type { LinkItem, NowItem } from "./types";

/**
 * Site-wide facts and copy. First person, no invented facts:
 * everything here traces to docs/copy/portfolio-copy.md or the resume.
 */
export const site = {
  name: "Rishit Verma",
  url: "https://rish-kun.github.io",
  title: "Rishit Verma — Backend, Infrastructure & AI Agents",
  description:
    "Computer science student at BITS Pilani (2024–2028). I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  ogDescription: "Backend, infrastructure, and AI agents with guardrails and evals.",
  eyebrow: "BITS Pilani, CS ’28",
  positioning:
    "I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  email: "mail.rishit.verma@gmail.com",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  resume: "/resume.pdf",
  contactLine: "Reach out by email for engineering roles or technical conversations.",
  /**
   * TODO(owner): availability. Nothing on the site says whether I am open to
   * internships or roles. If you want that stated, set this to one short
   * sentence (e.g. the kind of role and dates); Home and About show it under
   * the intro when it is not empty.
   */
  availability: "",
} as const;

/** Home hero: what I am building and doing right now. Shown as "Currently" under the intro. */
export const currently: string[] = [
  "Building claude-tracker, semantic-cache and a self-evolving agent harness",
  "Exploring agentic engineering and MLOps",
  "CoSTAAn for APOGEE ’27",
];

export const nav: (LinkItem & { ja: string })[] = [
  { label: "Projects", href: "/projects/", ja: "制作" },
  { label: "Research", href: "/research/", ja: "研究" },
  { label: "About", href: "/about/", ja: "紹介" },
];

export const contactLinks: (LinkItem & { mark: "↗" | "↓" })[] = [
  { label: "GitHub", href: site.github, mark: "↗" },
  { label: "LinkedIn", href: site.linkedin, mark: "↗" },
  { label: "Resume (PDF)", href: site.resume, mark: "↓" },
];

/** The two homes. Times are computed live from these zones. */
export const homes = {
  tokyo: { label: "Tokyo", native: "東京", lang: "ja", zone: "Asia/Tokyo", abbr: "JST" },
  pilani: { label: "Pilani", native: "पिलानी", lang: "hi", zone: "Asia/Kolkata", abbr: "IST" },
} as const;

/** Home: a quiet line of places I have built for. Plain text, no logos. */
export const builtFor: string[] = [
  "BITS Pilani",
  "Dept. of Visual Media",
  "APOGEE",
  "Vitalize Healthcare",
  "The Wall Street Club",
];

/** Home → Now. Edit freely; keep it to four. */
export const now: NowItem[] = [
  {
    title: "Exploring agentic engineering and MLOps",
    detail: "Building developer tooling and evaluated AI agents.",
  },
  {
    title: "CoSTAAn for APOGEE ’27",
    detail: "Leading operations for the 45th edition of BITS Pilani’s technical fest.",
  },
  {
    title: "Shipping internal campus portals",
    detail:
      "The Student Welfare Division portal redesign, a student services ERP and a complaints workflow.",
  },
  {
    title: "Studying computer science",
    detail: "B.E. at BITS Pilani, 2024–2028.",
  },
];

/**
 * About page. Headline and lede are present tense and about the work;
 * background sits lower on the page. One string per paragraph.
 */
export const about = {
  headline:
    "I work on backend services, the infrastructure around them, and AI agents constrained by deterministic rules and offline evals.",
  lede: "Right now I’m exploring agentic engineering and MLOps, leading APOGEE ’27 operations as a CoSTAAn, and shipping internal campus portals at BITS Pilani.",
  focus: [
    "I’m a computer science student at BITS Pilani (B.E., 2024–2028). I focus on backend services, the deployment and observability infrastructure around them, and AI agents constrained by deterministic rules and offline evals.",
    "At university, I run backend infrastructure for BITS Pilani’s cultural and tech fests through the Department of Visual Media. I also work on the university’s administrative systems, including the hostel allocation portal, the Student Welfare Division portal redesign, and internal ERP and complaints workflows.",
  ],
  work: [
    "I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.",
  ],
  background: [
    "I grew up in Tokyo and finished school there, at India International School in Japan, then moved to Pilani, in Rajasthan, in 2024 for my degree. The two are always three and a half hours apart, which is where the clocks on this site come from.",
  ],
  outside: [
    "Outside of tech I run and go to the gym, cook, plan trips, look for new music, and hunt for a good deal.",
  ],
};
