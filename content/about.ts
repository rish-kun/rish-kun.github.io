/**
 * About page content: the long first-person story, life outside work,
 * skills and education. Facts trace to docs/copy/portfolio-copy.md and the resume.
 */

export type SkillGroup = { label: string; items: string[] };
export type School = { name: string; place: string; detail: string; years: string };

export const about = {
  /** Present tense and about the work. Background sits lower on the page. */
  title: {
    lead: "I work on backend services, the infrastructure around them,",
    rest: "and AI agents held to rules and evals.",
  },
  lede: "Right now I’m building claude-tracker, semantic-cache and a self-evolving agent harness, exploring agentic engineering and MLOps, and leading APOGEE ’27 as a CoSTAAn. I’m a computer science student at BITS Pilani (B.E., 2024–2028).",
  work: {
    what: [
      "I focus on backend services, the deployment and observability infrastructure around them, and AI agents constrained by deterministic rules and offline evals.",
      "At university I run backend infrastructure for BITS Pilani’s cultural and tech fests through the Department of Visual Media. I also work on the university’s administrative systems: the hostel allocation portal, the Student Welfare Division portal redesign, and internal ERP and complaints workflows.",
    ],
    how: "I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.",
    /** Margin note beside the paragraph about verification. */
    howNote:
      "A concrete case: when I evaluated semantic-cache, none of the three local embedding models met the zero-false-hit bar, so the project quotes scan speed and method, not a hit rate.",
  },
  background: {
    text: "I finished school in Tokyo, at the India International School in Japan, and moved to Pilani in 2024 to study computer science at BITS. That is why this site keeps two clocks.",
  },
  outside: {
    intro: "Away from the keyboard, in no particular order:",
    items: ["Running and the gym", "Cooking", "Travel planning", "Music discovery", "Deal-hunting"],
  },
} as const;

export const skills: SkillGroup[] = [
  { label: "Languages", items: ["C++", "Python", "TypeScript", "Go", "Rust", "Swift", "SQL", "Java"] },
  {
    label: "Backend and web",
    items: ["Django", "NestJS", "Express.js", "FastAPI", "Node.js", "React", "Next.js"],
  },
  {
    label: "Data and queues",
    items: ["PostgreSQL", "Redis", "MongoDB", "SQLite", "Firestore", "Celery"],
  },
  {
    label: "Infrastructure and observability",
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

export const education: School[] = [
  {
    name: "Birla Institute of Technology and Science, Pilani",
    place: "Pilani, India",
    detail: "B.E., Computer Science Engineering",
    years: "2024 – 2028",
  },
  {
    name: "India International School in Japan",
    place: "Tokyo, Japan",
    detail: "Class XII (CBSE)",
    years: "2024",
  },
];
