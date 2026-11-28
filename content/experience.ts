/**
 * Roles, skills and education. Adding a role = adding one object to `roles`.
 * Facts come from docs/copy/portfolio-copy.md §5 and the resume.
 */

export type Role = {
  id: string;
  title: string;
  org: string;
  /** Mono, shown in the aside. Keep ≤ 24 characters. */
  dates: string;
  /** One line of context, shown on Home and above the bullets on About. */
  context: string;
  bullets: string[];
  /** One sourced figure for the aside on Home. value ≤ 10 chars, caption ≤ 26. */
  evidence: { value: string; caption: string };
  /** Shown in the Home snapshot (in list order). */
  home?: boolean;
};

export const roles: Role[] = [
  {
    id: "costaan",
    title: "CoSTAAn",
    org: "Department of Visual Media, BITS Pilani",
    dates: "May 2026 – now",
    context: "Head of fest and department for APOGEE ’27, BITS Pilani’s technical fest.",
    evidence: { value: "1 of 9", caption: "elected from 1,100+" },
    bullets: [
      "Elected 1 of 9 CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE’s 45th edition.",
      "Directing planning and execution for 6,000+ expected attendees and a ₹1.6 Cr+ fest budget.",
      "Leading a 50-member product and design team delivering websites, portals, and media for BITS Pilani’s cultural and technical fests.",
    ],
    home: true,
  },
  {
    id: "vitalize",
    title: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    dates: "May – Jul 2026",
    context: "Backend for an AI-powered hospital management platform digitizing hospital operations.",
    evidence: { value: "20+", caption: "frontend screens shipped" },
    bullets: [
      "Built the backend inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India’s ABDM network (100 Cr+ records, 3.5L+ facilities).",
      "Containerized backend services with Docker on AWS EC2 and deployed the frontend on Cloudflare Workers.",
      "Shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    ],
    home: true,
  },
  {
    id: "dvm-backends",
    title: "Fest backends, Oasis and APOGEE",
    org: "Department of Visual Media, BITS Pilani",
    dates: "Apr 2025 – May 2026",
    context: "The production Django backend for BITS Pilani’s cultural and technical fests.",
    evidence: { value: "₹2 Cr+", caption: "fest revenue handled" },
    bullets: [
      "Built the registration and payment system that handled ₹2 Cr+ in fest revenue and 6,000+ participants.",
      "Scaled a TOTP QR entry system across 100+ events serving 50,000+ requests, and a real-time Firestore food-ordering backend processing 50,000+ orders.",
      "Ran it as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, and Prometheus, Loki, Grafana, and Sentry observability.",
    ],
  },
  {
    id: "wsc",
    title: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    dates: "Sep 2024 – now",
    context: "India’s oldest undergraduate investment fund (AUM > ₹15 lakhs).",
    evidence: { value: "600+", caption: "recruitment applications" },
    bullets: [
      "Integrated 5Swans, a Singapore-based quant firm, via a Redis Streams pipeline deploying live trading strategies.",
      "Built the club’s website, recruitment platform (4,000+ views, 600+ applications), and internal investing tracker.",
      "Authored 7+ equity research and fundamental valuation theses contributing to 30% YoY fund returns.",
    ],
    home: true,
  },
];

export const homeRoles = roles.filter((r) => r.home);

export type SkillGroup = { group: string; items: string[] };

export const skills: SkillGroup[] = [
  {
    group: "Languages",
    items: ["C++", "Python", "TypeScript", "Go", "Rust", "Swift", "SQL", "Java"],
  },
  {
    group: "Backend & web",
    items: ["Django", "NestJS", "Express.js", "FastAPI", "Node.js", "React", "Next.js"],
  },
  {
    group: "Data & queues",
    items: ["PostgreSQL", "Redis", "MongoDB", "SQLite", "Firestore", "Celery"],
  },
  {
    group: "Infrastructure & observability",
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

export type School = { degree: string; school: string; place: string; dates: string };

export const education: School[] = [
  {
    degree: "B.E., Computer Science Engineering",
    school: "Birla Institute of Technology and Science, Pilani",
    place: "Pilani, India",
    dates: "2024 – 2028",
  },
  {
    degree: "Class XII (CBSE)",
    school: "India International School in Japan",
    place: "Tokyo, Japan",
    dates: "2024",
  },
];
