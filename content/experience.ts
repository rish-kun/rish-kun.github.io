/**
 * Roles, newest first. Adding a role is one object in this array.
 * `snapshot` is the one-line version used on Home; `bullets` are shown on About.
 */

export type Role = {
  id: string;
  title: string;
  org: string;
  /** One line on what the organisation or body is. */
  context: string;
  /** Display strings, e.g. "May 2026" and "Present". */
  start: string;
  end: string;
  bullets: string[];
  snapshot: string;
  /** Show on Home's experience snapshot. */
  featured?: boolean;
  /** Slug in content/projects.ts, when the role has a project page. */
  project?: string;
};

export const experience: Role[] = [
  {
    id: "costaan",
    title: "CoSTAAn, Dept. of Visual Media",
    org: "BITS Pilani",
    context:
      "Head of fest and department. The Committee of Students for Academic Activities is the apex governing body of APOGEE ’27, BITS Pilani’s technical fest.",
    start: "May 2026",
    end: "Present",
    bullets: [
      "Elected 1 of 9 CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE’s 45th edition.",
      "Directing planning and execution for 6,000+ expected attendees and a ₹1.6 Cr+ fest budget.",
      "Leading a 50-member product and design team delivering websites, portals, and media for BITS Pilani’s cultural and technical fests.",
    ],
    snapshot:
      "Elected 1 of 9 from 1,100+ batchmates. Leading a 50-member product and design team for APOGEE ’27.",
    featured: true,
  },
  {
    id: "vitalize",
    title: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    context: "An AI-powered hospital management platform digitizing hospital operations.",
    start: "May 2026",
    end: "Jul 2026",
    bullets: [
      "Built the backend inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India’s ABDM network (100 Cr+ records, 3.5L+ facilities).",
      "Containerized backend services with Docker on AWS EC2 and deployed the frontend on Cloudflare Workers.",
      "Shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    ],
    snapshot:
      "Backend in a NestJS monorepo on a FHIR-compliant schema, integrated as a Unified Health Interface node on ABDM.",
    featured: true,
  },
  {
    id: "fest-backends",
    title: "Fest backends, Oasis and APOGEE",
    org: "Dept. of Visual Media, BITS Pilani",
    context:
      "The production backend behind registration, payments, QR entry, notifications, and food ordering for BITS Pilani’s cultural and technical fests.",
    start: "Apr 2025",
    end: "May 2026",
    bullets: [
      "Handled ₹2 Cr+ in fest revenue and 6,000+ participants through a Django registration and payment system.",
      "Ran a TOTP QR entry system serving 50,000+ requests across 100+ events, and a real-time Firestore food-ordering backend processing 50,000+ orders.",
      "Operated Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunneled admin access, and Prometheus, Loki, Grafana, and Sentry observability.",
    ],
    snapshot:
      "Registration, payments, QR entry and food ordering for ₹2 Cr+ in fest revenue and 6,000+ participants.",
    project: "fest-backend",
  },
  {
    id: "wall-street-club",
    title: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    context: "India’s oldest undergraduate investment fund (AUM > ₹15 lakhs).",
    start: "Sep 2024",
    end: "Present",
    bullets: [
      "Integrated 5Swans, a Singapore-based quant firm, via a Redis Streams pipeline deploying live trading strategies.",
      "Built the club’s website, recruitment platform (4,000+ views, 600+ applications), and internal investing tracker.",
      "Authored 7+ equity research and fundamental valuation theses contributing to 30% YoY fund returns.",
    ],
    snapshot:
      "A Redis Streams pipeline deploying live trading strategies with 5Swans, plus the club’s site and recruitment platform.",
    featured: true,
  },
];

export const featuredExperience = experience.filter((r) => r.featured);

/** "May 2026 – now" for rails, "May – Jul 2026" when both ends share a year. */
export function formatRange(role: Pick<Role, "start" | "end">): string {
  if (role.end === "Present") return `${role.start} – now`;
  const [sm, sy] = role.start.split(" ");
  const [, ey] = role.end.split(" ");
  return sy === ey ? `${sm} – ${role.end}` : `${role.start} – ${role.end}`;
}
