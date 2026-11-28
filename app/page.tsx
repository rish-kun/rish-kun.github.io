import PosterMount from "./poster/PosterMount";

const FLAGSHIPS = [
  {
    name: "claude-tracker",
    href: "https://github.com/rish-kun/claude-tracker",
    text: "Tracks Claude Code plan usage across a team sharing subscriptions. A Rust CLI parses session transcripts locally and uploads only counts to a Go API on Postgres, with a React dashboard and a Claude Code plugin. Prompts, responses and files never leave the machine.",
    extra: ["Live dashboard", "https://claude-tracker-inky.vercel.app"],
  },
  {
    name: "semantic-cache",
    href: "https://github.com/rish-kun/semantic-cache",
    text: "A C++20 semantic cache in front of an OpenAI-compatible LLM API: exact match first, then a NEON/AVX2 flat scan of 100,000 × 768-d vectors in about 10.9 ms (2.99× scalar), Greedy-Dual-Size eviction, CRC-32 snapshots, and a 190-prompt eval with 50 hard negatives.",
  },
];

const MORE: { name: string; text: string; href?: string }[] = [
  { name: "BITS fest backend", text: "Django backend for Oasis and APOGEE: ₹2 Cr+ in fest revenue, 6,000+ participants. Private." },
  { name: "University admin systems", text: "Hostel allocation for 5,000+ students, the student welfare portal, ERP and complaints. Private." },
  { name: "Self-evolving agent harness", text: "A Python harness that improves an agent against paired, noise-gated evals in sandboxes. Private." },
  { name: "hushnote", text: "Local-first meeting notebook for Apple Silicon Macs, with cited summaries.", href: "https://github.com/rish-kun/hushnote" },
  { name: "DealProof", text: "Acquisition-target screening agent with a cited claim ledger and human-approved outreach.", href: "https://github.com/rish-kun/contextcon" },
  { name: "Openlane", text: "Eligibility-aware job and internship finder on live employer inventories. Private." },
];

export default function Page() {
  return (
    <>
      <main id="plain" className="plain">
        <a className="plain-switch" href="#poster">
          Open the poster
        </a>
        <header>
          <p className="plain-eyebrow">BITS Pilani · CS ’28 · raised in Tokyo</p>
          <h1 data-t="Rishit Verma">Rishit Verma</h1>
          <p className="plain-line">
            I build backends, the infrastructure they run on, and AI agents with guardrails and evals.
          </p>
          <p className="plain-links">
            <a href="/resume.pdf">Resume (PDF)</a>
            <a href="https://github.com/rish-kun">GitHub</a>
            <a href="https://linkedin.com/in/rish-kun">LinkedIn</a>
            <a href="mailto:mail.rishit.verma@gmail.com">mail.rishit.verma@gmail.com</a>
          </p>
          <p className="plain-now">
            Right now I’m leading APOGEE ’27 operations as a CoSTAAn, shipping campus portals at BITS Pilani, and
            exploring agentic engineering and MLOps.
          </p>
        </header>
        <section aria-label="Projects">
          <h2>Start with these two</h2>
          <ul className="plain-flag">
            {FLAGSHIPS.map((p) => (
              <li key={p.name}>
                <h3>
                  <a href={p.href}>{p.name}</a>
                </h3>
                <p>
                  {p.text}
                  {p.extra && (
                    <>
                      {" "}
                      <a href={p.extra[1]}>{p.extra[0]}</a>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
          <h2>Also</h2>
          <ul className="plain-more">
            {MORE.map((p) => (
              <li key={p.name}>
                <b>{p.href ? <a href={p.href}>{p.name}</a> : p.name}</b> {p.text}
              </li>
            ))}
          </ul>
        </section>
      </main>
      <PosterMount />
    </>
  );
}
