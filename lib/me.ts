export const LINKS = {
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  email: "mailto:mail.rishit.verma@gmail.com",
  emailText: "mail.rishit.verma@gmail.com",
  resume: "/resume.pdf",
  cache: "https://github.com/rish-kun/semantic-cache",
  tracker: "https://github.com/rish-kun/claude-tracker",
  trackerLive: "https://claude-tracker-inky.vercel.app",
};

export type Built = { name: string; line: string; stack: string; href?: string };

/** Everything after the two flagships, in my own words. */
export const ALSO_BUILT: Built[] = [
  {
    name: "BITS fest backends",
    line: "The Django backend behind Oasis and APOGEE: registration, payments, QR entry and food ordering for 6,000+ people and ₹2 Cr+ in revenue.",
    stack: "Django · Celery · Docker · NGINX",
  },
  {
    name: "Hostel allocation",
    line: "BITS Pilani's official hostel allocation for 5,000+ students, which I modelled as a capacity-constrained multiple-knapsack problem.",
    stack: "Express.js · MongoDB",
  },
  {
    name: "Self-evolving agent harness",
    line: "A harness that changes an agent one plugin at a time and keeps a change only if it beats measured noise on paired tasks.",
    stack: "Python · sandboxing · evals",
  },
  {
    name: "Hushnote",
    line: "A local-first meeting notebook for Apple Silicon Macs. It rejects any summary claim that can't cite the transcript.",
    stack: "Swift · CoreAudio · WhisperKit",
    href: "https://github.com/rish-kun/hushnote",
  },
  {
    name: "DealProof",
    line: "An acquisition-screening agent I built for ContextCon 05. Deterministic rules, not an LLM, make the final call.",
    stack: "FastAPI · Next.js · Postgres",
    href: "https://github.com/rish-kun/contextcon",
  },
  {
    name: "Openlane",
    line: "An eligibility-aware job and internship finder backed by live employer inventories. Solo, and private for now.",
    stack: "Solo project",
  },
];
