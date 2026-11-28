import { Chips, Head, Plate, R, Spread, at } from "../kit";

const { w: W, h: H } = R.works;

type Work = {
  name: string;
  meta: string;
  stat?: string;
  body: string;
  fine?: string;
  stack: string[];
  links?: [string, string][];
  y: string; // yellow band fill
  p: string; // pink band fill
  t: string; // teal band fill
};

const N = "none";
const WORKS: Work[] = [
  {
    name: "BITS fest backend",
    meta: "Oasis & APOGEE · 2025–26 · private",
    stat: "₹2 Cr+ · 6,000+ people",
    body: "I run the Django backend behind BITS Pilani’s cultural and technical fests: registration, payments, QR entry, notifications and food ordering.",
    fine: "TOTP QR entry took 50,000+ requests across 100+ events. Firestore food ordering handled 50,000+ orders. 10,000+ emails went out through Amazon SES and Celery. Docker behind NGINX and Cloudflare, watched with Prometheus, Loki, Grafana and Sentry.",
    stack: ["Django", "Celery", "Docker", "NGINX", "Firestore"],
    y: "currentColor",
    p: "url(#jaali-p)",
    t: N,
  },
  {
    name: "University admin systems",
    meta: "BITS Pilani · 2025–26 · private",
    stat: "5,000+ students housed",
    body: "I modelled the official hostel allocation as a capacity-constrained multiple-knapsack problem, with wing preferences and batch occupancy rules enforced in Express.js and MongoDB.",
    fine: "Now I’m building the Student Welfare Division portal redesign in React and Go, alongside the student services ERP and a complaints workflow.",
    stack: ["Go", "Express.js", "MongoDB", "React"],
    y: N,
    p: "url(#ht-p-25)",
    t: "url(#jaali-t)",
  },
  {
    name: "Self-evolving agent harness",
    meta: "2026 · private",
    body: "A Python harness that improves an agent’s plugins and loop against paired evals in isolated sandboxes. A proposer suggests one change at a time; a gate keeps it only if it beats measured noise on the same task and seed.",
    fine: "Three trust boundaries: a host CLI, a sandboxed core, one sandboxed worker per task. The proposer never sees validation or test data, and every look at test is logged.",
    stack: ["Python", "Sandboxing", "AI agents", "Evals"],
    y: "url(#ht-y-60)",
    p: N,
    t: "url(#sei-t)",
  },
  {
    name: "hushnote",
    meta: "2026 · macOS, Apple Silicon",
    body: "A local-first meeting notebook. It records system audio through CoreAudio process taps, transcribes on-device in two WhisperKit passes, and labels speakers with FluidAudio.",
    fine: "Any summary or answer that can’t cite a transcript segment is rejected. Audio is written incrementally, so a crash never leaves a zero-byte recording.",
    stack: ["Swift", "CoreAudio", "WhisperKit", "SQLite FTS5"],
    links: [["GitHub", "https://github.com/rish-kun/hushnote"]],
    y: N,
    p: "url(#leher-p)",
    t: N,
  },
  {
    name: "DealProof",
    meta: "ContextCon 05 · 2026",
    stat: "~770 pytest tests",
    body: "An acquisition-target screening agent. It checks a seller’s claims against Crustdata and web sources into a cited claim ledger, and the final call comes from deterministic policy rules, not an LLM’s judgment.",
    fine: "Resumable Postgres step workers, a per-case credit budget, and no seller email without a named human approval.",
    stack: ["Python", "FastAPI", "Next.js", "PostgreSQL", "Cloud Run"],
    links: [
      ["GitHub", "https://github.com/rish-kun/contextcon"],
      ["Live app", "https://dealproof-web-527967664479.asia-south1.run.app"],
    ],
    y: "url(#leher-y)",
    p: N,
    t: "url(#ht-t-25)",
  },
  {
    name: "Openlane",
    meta: "2026 · solo · private",
    stat: "579 commits in Oct 2026",
    body: "An eligibility-aware job and internship finder backed by live employer inventories. It matches candidates against listings and filters on whether they’re actually eligible for the role.",
    fine: "The tallest crest on the tide table below is this project.",
    stack: ["Solo project", "Private repository"],
    y: "currentColor",
    p: "url(#ht-p-40)",
    t: "url(#hatch-t)",
  },
];

const CW = 480;
const CH = 394;
const pos = (i: number) => ({ x: 60 + (i % 2) * 500, y: 150 + Math.floor(i / 2) * 412 });

export default function Works() {
  return (
    <Spread id="works" label="Other work">
      <Plate ink="y" w={W} h={H}>
        {WORKS.map((k, i) => (
          <rect key={i} x={pos(i).x} y={pos(i).y} width={CW} height="74" fill={k.y} />
        ))}
      </Plate>
      <Plate ink="p" w={W} h={H}>
        {WORKS.map((k, i) => (
          <rect key={i} x={pos(i).x} y={pos(i).y} width={CW} height="74" fill={k.p} />
        ))}
      </Plate>
      <Plate ink="t" w={W} h={H}>
        {WORKS.map((k, i) => {
          const { x, y } = pos(i);
          return (
            <g key={i}>
              <rect x={x} y={y} width={CW} height="74" fill={k.t} />
              <rect className="ln" x={x} y={y} width={CW} height={CH} strokeWidth="5" />
              <path className="ln" strokeWidth="5" d={`M${x} ${y + 74}h${CW}`} />
              <circle className="st" cx={x + CW - 44} cy={y + 37} r="25" strokeWidth="6" />
            </g>
          );
        })}
      </Plate>

      <div className="tx">
        <Head no="05" title="Also in print" jp="作品" hi="काम" w={W - 120} />
        {WORKS.map((k, i) => {
          const { x, y } = pos(i);
          return (
            <article key={k.name} className="tk" style={at(x, y, CW, CH)}>
              <span className="tk-no">{String.fromCharCode(65 + i)}</span>
              <h3>{k.name}</h3>
              <p className="kicker">{k.meta}</p>
              {k.stat && <p className="tk-stat">{k.stat}</p>}
              <p>{k.body}</p>
              {k.fine && <p className="fine">{k.fine}</p>}
              <Chips items={k.stack} />
              {k.links && (
                <p className="links links-s">
                  {k.links.map(([t, h]) => (
                    <a key={h} href={h}>
                      {t}
                    </a>
                  ))}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </Spread>
  );
}
