import type { Role, School, SkillGroup } from "./types";

/** Newest first. Add a role by adding an object; set `snapshot` to show it on Home. */
export const roles: Role[] = [
  {
    id: "costaan",
    title: "CoSTAAn, Dept. of Visual Media",
    org: "BITS Pilani",
    dates: "May 2026 – now",
    context:
      "Head of fest and department. CoSTAA, the Committee of Students for Academic Activities, is the apex governing body of APOGEE ’27, BITS Pilani’s technical fest.",
    short: "Elected 1 of 9 from 1,100+ batchmates to run APOGEE ’27",
    bullets: [
      "Elected 1 of 9 CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE’s 45th edition.",
      "Directing planning and execution for 6,000+ expected attendees and a ₹1.6 Cr+ fest budget.",
      "Leading a 50-member product and design team delivering websites, portals, and media for BITS Pilani’s cultural and technical fests.",
    ],
    snapshot: true,
  },
  {
    id: "vitalize",
    title: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    dates: "May – Jul 2026",
    context: "An AI-powered hospital management platform digitizing hospital operations.",
    short: "NestJS backend on a FHIR-compliant schema, integrated with India’s ABDM network",
    bullets: [
      "Built the backend inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India’s ABDM network (100 Cr+ records, 3.5L+ facilities).",
      "Containerized backend services with Docker on AWS EC2 and deployed the frontend on Cloudflare Workers.",
      "Shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    ],
    snapshot: true,
  },
  {
    id: "dvm-fests",
    title: "Fest backends, Dept. of Visual Media",
    org: "BITS Pilani",
    dates: "Apr 2025 – May 2026",
    context: "Production backends for Oasis and APOGEE, BITS Pilani’s cultural and technical fests.",
    short: "Registration, payments, QR entry and food ordering for Oasis and APOGEE",
    bullets: [
      "Built the Django registration and payment system that handled ₹2 Cr+ in fest revenue and 6,000+ participants.",
      "Ran a TOTP QR entry system across 100+ events serving 50,000+ requests, and a Firestore food-ordering backend that processed 50,000+ orders.",
      "Automated 10,000+ transactional emails and FCM notifications through Amazon SES and Celery, with Prometheus, Loki, Grafana and Sentry for observability.",
    ],
  },
  {
    id: "wsc",
    title: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    dates: "Sep 2024 – now",
    context: "India’s oldest undergraduate investment fund (AUM > ₹15 lakhs).",
    short: "Redis Streams pipeline for live trading strategies",
    bullets: [
      "Integrated 5Swans, a Singapore-based quant firm, via a Redis Streams pipeline deploying live trading strategies.",
      "Built the club’s website, recruitment platform (4,000+ views, 600+ applications), and internal investing tracker.",
      "Authored 7+ equity research and fundamental valuation theses contributing to 30% YoY fund returns.",
    ],
    snapshot: true,
  },
];

export const skills: SkillGroup[] = [
  {
    label: "Languages",
    items: ["C++", "Python", "TypeScript", "Go", "Rust", "Swift", "SQL", "Java"],
  },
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
    detail: "B.E., Computer Science",
    years: "2024 – 2028",
  },
  {
    name: "India International School in Japan",
    place: "Tokyo, Japan",
    detail: "Class XII (CBSE)",
    years: "2024",
  },
];
