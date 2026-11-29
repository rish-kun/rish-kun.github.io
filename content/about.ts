/** Skills, education and life outside tech, for /about/. See CONTENT.md. */

export const skills: { area: string; tools: string[] }[] = [
  { area: "Languages", tools: ["C++", "Python", "TypeScript", "Go", "Rust", "Swift", "SQL", "Java"] },
  {
    area: "Backend & web",
    tools: ["Django", "NestJS", "Express.js", "FastAPI", "Node.js", "React", "Next.js"],
  },
  { area: "Data & queues", tools: ["PostgreSQL", "Redis", "MongoDB", "SQLite", "Firestore", "Celery"] },
  {
    area: "Infrastructure & observability",
    tools: [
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

export const education: { school: string; detail: string; place: string; years: string }[] = [
  {
    school: "Birla Institute of Technology and Science, Pilani",
    detail: "B.E., Computer Science Engineering",
    place: "Pilani, India",
    years: "2024 – 2028",
  },
  {
    school: "India International School in Japan",
    detail: "Class XII (CBSE)",
    place: "Tokyo, Japan",
    years: "2024",
  },
  {
    school: "National Public School",
    detail: "Class X (CBSE)",
    place: "Chennai, India",
    years: "2022",
  },
];

/** Outside tech. Only things that are true; add detail when I have it. */
export const outside: string[] = ["Running", "Gym", "Cooking", "Travel planning", "Music discovery", "Deal-hunting"];

/**
 * The colophon on /about/: what the site is made of. Each line states something that can be checked
 * in this repository (the fonts in app/layout.tsx, the lights in components/ui/Page.tsx, the drawings
 * in components/kit/ and when they play in kit-motion.css, the receipts in components/ui/Fact.tsx
 * and lib/sources.ts). Keep it that way.
 */
export const colophon: { label: string; text: string; link?: { label: string; href: string } }[] = [
  { label: "Type", text: "Instrument Sans for text. Geist Mono for numbers, dates, and code." },
  {
    label: "Paper",
    text: "Every page sits on graph paper under one light: graphite on Home, vermilion on this page, and a project’s own hue on its page.",
  },
  {
    label: "Drawings",
    text: "The project covers and diagrams are drawn in code as SVG. A cover plays a short animation once when the preview beside the project index shows it or a project’s page opens, and stays still if you ask for reduced motion.",
  },
  {
    label: "Numbers",
    text: "An underlined figure opens a receipt saying where it comes from: the resume, the commit timeline, or a README, doc, or source file in a public repository.",
  },
  {
    label: "Index",
    text: "The project index, with a preview beside the row in focus, takes after the index on",
    link: { label: "portfolios.here", href: "https://portfolios.here/" },
  },
  {
    label: "Built with",
    text: "Next.js, React, TypeScript, and Tailwind CSS, exported as static files and served by GitHub Pages.",
    link: { label: "Source", href: "https://github.com/rish-kun/rish-kun.github.io" },
  },
];
