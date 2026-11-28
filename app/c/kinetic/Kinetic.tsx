"use client";

import { useMemo } from "react";
import { seriesFor, total, usePrefersReducedMotion, useTimeline } from "@/lib/timeline";
import Hero, { weightFor } from "./Hero";
import Sequence from "./Sequence";

const NEXT = [
  {
    label: "claude-tracker",
    name: "claude-tracker",
    fact: "Tracks a team's Claude Code usage. Only counts leave the laptop; prompts never do.",
    meta: "Rust · Go · Postgres",
  },
  {
    label: "BITS fest backends (Oasis & Apogee)",
    name: "Oasis & Apogee",
    fact: "Registration, payments and QR entry for BITS Pilani's fests: ₹2 Cr+ and 50,000+ entry scans.",
    meta: "Django · Celery · Docker",
  },
  {
    label: "hushnote",
    name: "hushnote",
    fact: "A meeting notebook that never leaves my Mac. Every summary line has to cite the transcript.",
    meta: "Swift · WhisperKit",
  },
  {
    label: "DealProof (ContextCon)",
    name: "DealProof",
    fact: "An agent that checks an acquisition target's claims. Rules decide, not the model; about 770 tests.",
    meta: "Python · FastAPI · Next.js",
  },
  {
    label: "Openlane: job & internship finder",
    name: "Openlane",
    fact: "A job finder that knows what you're eligible for. Solo, private, 579 commits in one October.",
    meta: "Solo · private",
  },
];

export default function Kinetic() {
  const timeline = useTimeline();
  const reduced = usePrefersReducedMotion();

  const rows = useMemo(() => {
    const withTotals = NEXT.map((n) => ({ ...n, commits: total(seriesFor(timeline, n.label)) }));
    const max = Math.max(1, ...withTotals.map((r) => r.commits));
    return withTotals.map((r) => ({ ...r, weight: weightFor(r.commits, max) }));
  }, [timeline]);

  return (
    <main className="kn-root">
      <Hero timeline={timeline} reduced={reduced} />
      <Sequence reduced={reduced} />

      <section className="kn-next">
        <p className="kn-eyebrow">Next, each told the same way · names set at the weight of their commit counts</p>
        <ul>
          {rows.map((r, i) => (
            <li key={r.name} style={{ ["--w" as string]: r.weight }}>
              <span className="kn-idx">{String(i + 2).padStart(2, "0")}</span>
              <span className="kn-nm">{r.name}</span>
              <span className="kn-ft">{r.fact}</span>
              <span className="kn-mt">
                {r.commits.toLocaleString("en-US")} commits · {r.meta}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <footer className="kn-foot">
        <p className="kn-eyebrow">Right now I'm exploring agentic engineering and MLOps, and leading APOGEE '27 as a CoSTAAn.</p>
        <a className="kn-mail" href="mailto:mail.rishit.verma@gmail.com">
          Say hello.
        </a>
        <p className="kn-contact">
          <a href="mailto:mail.rishit.verma@gmail.com">mail.rishit.verma@gmail.com</a>
          <a href="https://github.com/rish-kun">GitHub</a>
          <a href="https://linkedin.com/in/rish-kun">LinkedIn</a>
          <a href="/resume.pdf">Resume</a>
        </p>
        <p className="kn-fine">
          Outside all this: running, the gym, cooking, planning trips, finding new music, and hunting down deals on
          gadgets and clothes. Set in Roboto Flex; data from my public timeline.json, refreshed{" "}
          {timeline.generatedAt.slice(0, 10)}.
        </p>
      </footer>
    </main>
  );
}
