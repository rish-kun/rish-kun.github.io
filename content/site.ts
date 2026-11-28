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
} as const;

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

/** About page prose. One string per paragraph. */
export const about = {
  lede: "I grew up in Tokyo and now study computer science at BITS Pilani, in Rajasthan.",
  story: [
    "I finished school in Tokyo, at India International School in Japan, and moved to Pilani in 2024 for a B.E. in Computer Science.",
    "I focus on backend services, the deployment and observability infrastructure around them, and AI agents constrained by deterministic rules and offline evals. Right now I’m exploring agentic engineering and MLOps.",
    "At university, I run backend infrastructure for BITS Pilani’s cultural and tech fests through the Department of Visual Media. I also work on the university’s administrative systems, including the hostel allocation portal, the Student Welfare Division portal redesign, and internal ERP and complaints workflows.",
  ],
  work: [
    "I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.",
  ],
  outside: [
    "Outside of tech I run and go to the gym, cook, plan trips, look for new music, and hunt for a good deal.",
  ],
};
