/**
 * The About page: long-form text, skills, education.
 * Paragraphs are "rich" (see CONTENT.md); [^n] refers to notes[n-1].
 */
import type { Note } from "./site";

export const about = {
  kicker: "About",
  /** Present tense: what I work on. The part in *asterisks* is set in italic. */
  title: "I work on backend services, the infrastructure around them, and AI agents kept in check by *rules and evals*.",
  standfirst:
    "Right now that means building developer tooling and evaluated agents, leading APOGEE ’27 as a CoSTAAn, and exploring agentic engineering and MLOps. Before that, I built the registration and payment backends behind BITS Pilani’s fests. I’m a computer science student at BITS Pilani, class of 2028.",

  /** The first heading is for screen readers only; the text follows the standfirst directly. */
  sections: [
    {
      heading: "What I work on",
      paragraphs: [
        "I focus on backend services, the deployment and observability infrastructure around them, and AI agents constrained by deterministic rules and offline evals.",
        "At university I run backend infrastructure for BITS Pilani’s cultural and technical fests through the Department of Visual Media.[^1] I also work on the university’s administrative systems, including the hostel allocation portal,[^2] the Student Welfare Division portal redesign, and internal ERP and complaints workflows.",
        "My own recent work is developer tooling and evaluated agents: [claude-tracker](/projects/claude-tracker/), a team Claude Code usage tracker in Rust and Go; [semantic-cache](/projects/semantic-cache/), a C++20 semantic cache with SIMD search; and a [self-evolving agent harness](/projects/agent-harness/). Right now I’m exploring agentic engineering and MLOps.",
      ],
    },
    {
      heading: "How I work",
      paragraphs: [
        "I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.",
        "That includes saying so when a result is negative. When I evaluated my own semantic cache, none of the three local embedding models I tried cleared the bar, so I don’t quote a hit rate for it.[^3]",
      ],
    },
    {
      heading: "Background",
      paragraphs: [
        "I grew up in Tokyo and finished school there in 2024. The same year I moved to Pilani, in Rajasthan, to start a B.E. in computer science at BITS, where I’ll be until 2028.",
      ],
    },
    {
      heading: "Outside tech",
      paragraphs: [
        "Away from the keyboard I run and go to the gym, cook, plan trips, go looking for new music, and hunt for a good deal.",
      ],
    },
  ],

  notes: [
    {
      text: "₹2 Cr+ in fest revenue and 6,000+ participants across Oasis and APOGEE.",
      source: { label: "BITS fest backend", href: "/projects/bits-fest-backend/" },
    },
    {
      text: "Allocation for 5,000+ students, modeled as a capacity-constrained multiple-knapsack problem.",
      source: { label: "University admin systems", href: "/projects/university-admin-systems/" },
    },
    {
      text: "190 labelled prompts, 50 of them hard negatives; the bar was zero held-out false hits and at least 20% paraphrase recall.",
      source: { label: "Evaluating semantic caching", href: "/research/semantic-cache-eval/" },
    },
  ] satisfies Note[],

  /** The facts column in the margin. Work first, background last. */
  facts: [
    { label: "Focus", value: "Backend · Infrastructure · AI agents" },
    { label: "Currently", value: "CoSTAAn, APOGEE ’27 · Dept. of Visual Media" },
    { label: "Studying", value: "B.E. Computer Science, BITS Pilani, 2024–2028" },
    { label: "Based in", value: "Pilani, Rajasthan" },
  ],
} as const;

export type SkillGroup = { area: string; items: string[] };

export const skills: SkillGroup[] = [
  { area: "Languages", items: ["C++", "Python", "TypeScript", "Go", "Rust", "Swift", "SQL", "Java"] },
  {
    area: "Backend & web",
    items: ["Django", "NestJS", "Express.js", "FastAPI", "Node.js", "React", "Next.js"],
  },
  { area: "Data & queues", items: ["PostgreSQL", "Redis", "MongoDB", "SQLite", "Firestore", "Celery"] },
  {
    area: "Infrastructure & observability",
    items: [
      "Docker",
      "AWS (EC2, SES)",
      "Cloudflare Workers",
      "Google Cloud Run",
      "NGINX",
      "GitHub Actions",
      "Prometheus",
      "Grafana",
      "Loki",
      "Sentry",
    ],
  },
];

export type School = { school: string; place: string; detail: string; dates: string };

export const education: School[] = [
  {
    school: "Birla Institute of Technology and Science, Pilani",
    place: "Pilani, India",
    detail: "B.E., Computer Science",
    dates: "2024 – 2028",
  },
  {
    school: "India International School in Japan",
    place: "Tokyo, Japan",
    detail: "Class XII (CBSE)",
    dates: "2024",
  },
];
