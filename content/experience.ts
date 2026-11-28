/**
 * Roles, newest first. Add a role by adding an object to `experience`.
 * Home shows `short`; About shows `context` and `bullets`.
 */

export type Role = {
  id: string;
  title: string;
  org: string;
  /** e.g. "May 2026 – now" */
  dates: string;
  /** Shown at the right of the row on About. */
  kind: "Internship" | "Campus" | "Club";
  /** What the organisation or body is, one line. */
  context: string;
  /** One sentence for the home page. */
  short: string;
  /** rich */
  bullets: string[];
};

export const experience: Role[] = [
  {
    id: "costaan",
    title: "CoSTAAn, Dept. of Visual Media",
    org: "BITS Pilani",
    dates: "May 2026 – now",
    kind: "Campus",
    context:
      "Head of fest and department. CoSTAA, the Committee of Students for Academic Activities, is the apex governing body of APOGEE ’27, BITS Pilani’s technical fest.",
    short: "One of nine elected to run APOGEE ’27, and lead of a 50-member product and design team.",
    bullets: [
      "Elected 1 of 9 CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE’s 45th edition.",
      "Directing planning and execution for 6,000+ expected attendees and a ₹1.6 Cr+ fest budget.",
      "Leading a 50-member product and design team delivering websites, portals, and media for BITS Pilani’s cultural and technical fests.",
    ],
  },
  {
    id: "vitalize",
    title: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    dates: "May – Jul 2026",
    kind: "Internship",
    context: "An AI-powered hospital management platform digitizing hospital operations.",
    short:
      "Backend for a hospital management platform: NestJS on a FHIR-compliant schema, integrated with India’s ABDM network.",
    bullets: [
      "Built the backend inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India’s ABDM network (100 Cr+ records, 3.5L+ facilities).",
      "Containerized backend services with Docker on AWS EC2 and deployed the frontend on Cloudflare Workers.",
      "Shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    ],
  },
  {
    id: "wsc",
    title: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    dates: "Sep 2024 – now",
    kind: "Club",
    context: "India’s oldest undergraduate investment fund (AUM > ₹15 lakhs).",
    short:
      "A Redis Streams pipeline deploying live trading strategies, the club’s recruitment platform, and 7+ equity research theses.",
    bullets: [
      "Integrated 5Swans, a Singapore-based quant firm, via a Redis Streams pipeline deploying live trading strategies.",
      "Built the club’s website, recruitment platform (4,000+ views, 600+ applications), and internal investing tracker.",
      "Authored 7+ equity research and fundamental valuation theses contributing to 30% YoY fund returns.",
    ],
  },
  {
    id: "dvm",
    title: "Fest backends",
    org: "Dept. of Visual Media, BITS Pilani",
    dates: "2025 – 2026",
    kind: "Campus",
    context: "The department that delivers the websites, portals and media for BITS Pilani’s cultural and technical fests.",
    short: "Backend infrastructure for Oasis and APOGEE: registration, payments, QR entry and food ordering.",
    bullets: [
      "Ran the production Django backend for registration, payments, QR entry, notifications and food ordering: ₹2 Cr+ in fest revenue and 6,000+ participants.",
      "Operated it as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, and Prometheus, Loki, Grafana and Sentry observability. [More on the project page](/projects/bits-fest-backend/).",
    ],
  },
];
