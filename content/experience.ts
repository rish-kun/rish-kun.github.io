/**
 * Experience. Add a role by appending to `experience`; About, the Home
 * snapshot (when `snapshot`) and ⌘K read this file. See CONTENT.md.
 */

export interface RoleNumber {
  value: string;
  label: string;
}

export interface Role {
  /** Used for the anchor: /about/#exp-<id>. */
  id: string;
  title: string;
  org: string;
  /** One line on what the organisation or body is. */
  context: string;
  /** "YYYY-MM". */
  start: string;
  /** "YYYY-MM", or "present". */
  end: string;
  /** One sentence for the Home snapshot. */
  short: string;
  bullets: string[];
  /** Numbers worth finding from ⌘K. */
  numbers?: RoleNumber[];
  /** Shown in the Home snapshot. */
  snapshot?: boolean;
  /** Slug of the project this role built. About shows that project's drawing under the role, linked to its page. */
  project?: string;
}

export const experience: Role[] = [
  {
    id: "costaan",
    title: "CoSTAAn, Head of Fest & Department",
    org: "Dept. of Visual Media, BITS Pilani",
    context:
      "Committee of Students for Academic Activities, apex governing body of APOGEE ’27 (BITS Pilani’s technical fest).",
    start: "2026-05",
    end: "present",
    short: "Apex governing body of APOGEE ’27",
    bullets: [
      "Elected 1 of 9 CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE’s 45th edition.",
      "Directing planning and execution for 6,000+ expected attendees and a ₹1.6 Cr+ fest budget.",
      "Leading a 50-member product and design team delivering websites, portals, and media for BITS Pilani’s cultural and technical fests.",
    ],
    numbers: [
      { value: "1 of 9", label: "CoSTAA members, elected from 1,100+ batchmates" },
      { value: "₹1.6 Cr+", label: "APOGEE ’27 fest budget" },
      { value: "50", label: "people on the product and design team I lead" },
    ],
    snapshot: true,
  },
  {
    id: "vitalize",
    title: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    context: "AI-powered hospital management platform digitizing hospital operations.",
    start: "2026-05",
    end: "2026-07",
    short: "AI-powered hospital management platform",
    bullets: [
      "Built the backend inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India’s ABDM network (100 Cr+ records, 3.5L+ facilities).",
      "Containerized backend services with Docker on AWS EC2 and deployed the frontend on Cloudflare Workers.",
      "Shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    ],
    numbers: [{ value: "20+", label: "frontend screens shipped by orchestrating coding agents" }],
    snapshot: true,
  },
  {
    id: "wall-street-club",
    title: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    context: "India’s oldest undergraduate investment fund (AUM > ₹15 lakhs).",
    start: "2024-09",
    end: "present",
    short: "India’s oldest undergraduate investment fund",
    bullets: [
      "Integrated 5Swans, a Singapore-based quant firm, via a Redis Streams pipeline deploying live trading strategies.",
      "Built the club’s website, recruitment platform (4,000+ views, 600+ applications), and internal investing tracker.",
      "Authored 7+ equity research and fundamental valuation theses contributing to 30% YoY fund returns.",
    ],
    numbers: [{ value: "600+", label: "applications through the recruitment platform I built" }],
    snapshot: true,
  },
  {
    id: "dvm-fest-backends",
    title: "Fest backends, Oasis & Apogee",
    org: "Dept. of Visual Media, BITS Pilani",
    context: "Student department behind websites, portals, and media for BITS Pilani’s fests.",
    start: "2025-04",
    end: "2026-05",
    short: "Backends for BITS Pilani’s cultural and technical fests",
    bullets: [
      "Built the Django registration and payment system that handled ₹2 Cr+ in fest revenue and 6,000+ participants.",
      "Scaled a TOTP QR entry system across 100+ events (50,000+ requests) and a Firestore food-ordering backend (50,000+ orders).",
      "Ran it as Dockerized services behind NGINX and Cloudflare, with Prometheus, Loki, Grafana, and Sentry for observability.",
    ],    project: "bits-fest-backend",
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return { y, mon: MONTHS[m - 1] };
}

/** "May 2026 – now", "May – Jul 2026", "Apr 2025 – May 2026". */
export function formatRange(start: string, end: string): string {
  const s = parts(start);
  if (end === "present") return `${s.mon} ${s.y} – now`;
  const e = parts(end);
  return s.y === e.y ? `${s.mon} – ${e.mon} ${e.y}` : `${s.mon} ${s.y} – ${e.mon} ${e.y}`;
}
