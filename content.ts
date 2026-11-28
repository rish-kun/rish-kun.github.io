export const site = {
  name: "Rishit Verma",
  title: "Rishit Verma — Backend, Infrastructure & AI Agents",
  description:
    "Computer science student at BITS Pilani (2024–2028). I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  ogDescription: "Backend, infrastructure, and AI agents with guardrails and evals.",
  email: "mail.rishit.verma@gmail.com",
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  resume: "/resume.pdf",
  timelineUrl: "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json",
  eventsUrl: "https://api.github.com/users/rish-kun/events/public",
};

/** OpsPilot stays out of the page until its repository is public. */
export const SHOW_OPSPILOT = false;

export type Project = {
  name: string;
  year: string;
  summary: string;
  stack: string;
  href?: string;
  live?: string;
};

const opspilot: Project = {
  name: "OpsPilot",
  year: "2026",
  summary:
    "Operations agent with a planner, tool layer, deterministic safety guardrails, and an eval pipeline, built with team SENTINALS at the Vayu AI hackathon.",
  stack: "Python · AI Agents · Safety Evals",
  href: "https://github.com/rish-kun/opspilot",
};

export const moreWork: Project[] = [
  {
    name: "BITS fest backend",
    year: "2025–26",
    summary:
      "Production Django backend for Oasis and Apogee: registration, payments, QR entry, notifications, and food ordering. ₹2 Cr+ in fest revenue, 6,000+ participants, 50,000+ orders.",
    stack: "Django · Celery · Docker · NGINX · Firestore · Prometheus · Grafana · Loki",
  },
  {
    name: "University admin systems",
    year: "2025–26",
    summary:
      "Hostel allocation for 5,000+ students modeled as a capacity-constrained multiple-knapsack problem, plus the Student Welfare Division portal redesign.",
    stack: "Go · Express.js · MongoDB · React · TypeScript",
  },
  {
    name: "Self-evolving agent harness",
    year: "2026",
    summary:
      "A Python harness that iterates on an agent's plugins and loop, keeping a change only if it beats measured noise on paired evals inside isolated sandboxes.",
    stack: "Python · Sandboxing · AI Agents · Evals",
  },
  ...(SHOW_OPSPILOT ? [opspilot] : []),
  {
    name: "Hushnote",
    year: "2026",
    summary:
      "Local-first meeting notebook for Apple Silicon Macs. Records system audio, transcribes and diarizes on-device, and rejects any summary claim that cannot cite a transcript segment.",
    stack: "Swift · CoreAudio · WhisperKit · SQLite (GRDB / FTS5)",
    href: "https://github.com/rish-kun/hushnote",
  },
  {
    name: "DealProof",
    year: "2026",
    summary:
      "Acquisition-target screening agent for ContextCon 05. Verifies seller claims against external records into a cited claim ledger, with deterministic policy rules and human-approved outreach.",
    stack: "Python · FastAPI · Next.js · PostgreSQL · Cloud Run",
    href: "https://github.com/rish-kun/contextcon",
    live: "https://dealproof-web-527967664479.asia-south1.run.app",
  },
  {
    name: "Openlane",
    year: "2026",
    summary:
      "Eligibility-aware job and internship finder backed by live employer inventories. Solo project, and the largest single workstream on the timeline below.",
    stack: "Solo project · Private repository",
  },
];

export const experience = [
  {
    role: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    dates: "May – Jul 2026",
    line: "Backend in a NestJS TypeScript monorepo on a FHIR-compliant schema, integrated as a Unified Health Interface node on India's ABDM network.",
  },
  {
    role: "CoSTAAn, Dept. of Visual Media",
    org: "BITS Pilani",
    dates: "May 2026 – now",
    line: "Elected 1 of 9 to run APOGEE '27. Leading a 50-member product and design team that ships the fests' websites and portals.",
  },
  {
    role: "Senior Analyst",
    org: "The Wall Street Club",
    dates: "Sep 2024 – now",
    line: "Integrated a Singapore-based quant firm over a Redis Streams pipeline for live trading strategies; built the club's website and recruitment platform.",
  },
];
