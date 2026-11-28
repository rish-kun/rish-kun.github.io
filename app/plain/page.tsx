import type { Metadata } from "next";
import "./plain.css";

export const metadata: Metadata = {
  title: "Rishit Verma — plain view",
  description: "Projects, resume and contact, without the map.",
};

export default function Plain() {
  return (
    <main className="plain">
      <header>
        <p className="pl-k">BITS Pilani · CS &rsquo;28</p>
        <h1>Rishit Verma</h1>
        <p className="pl-lede">I build backends, the infrastructure they run on, and AI agents with guardrails and evals.</p>
        <p>
          I&rsquo;m a computer science student at BITS Pilani (2024&ndash;2028), previously based in Tokyo. Right now I&rsquo;m exploring agentic engineering and MLOps, leading APOGEE &rsquo;27 operations as a CoSTAAn, and shipping internal campus portals.
        </p>
        <nav aria-label="Contact">
          <a href="/resume.pdf">Resume (PDF)</a>
          <a href="mailto:mail.rishit.verma@gmail.com">mail.rishit.verma@gmail.com</a>
          <a href="https://github.com/rish-kun">GitHub</a>
          <a href="https://linkedin.com/in/rish-kun">LinkedIn</a>
          <a href="/">Back to the map</a>
        </nav>
      </header>

      <section aria-labelledby="pl-projects">
        <h2 id="pl-projects">Projects</h2>
        <div className="pl-grid">
          <article>
            <h3>
              <a href="https://github.com/rish-kun/claude-tracker">claude-tracker</a> <span>2026 · Rust, Go, PostgreSQL, React</span>
            </h3>
            <p>
              Tracks Claude Code plan usage across a team. A Rust CLI parses transcripts locally and uploads only counts to a Go API on Postgres; prompts, responses and files never leave the machine. A Claude Code plugin gates sessions on login. CI tests all four components; releases ship four macOS and Linux musl binaries with SHA-256 checksums. <a href="https://claude-tracker-inky.vercel.app">Live dashboard</a>
            </p>
          </article>
          <article>
            <h3>
              <a href="https://github.com/rish-kun/semantic-cache">semantic-cache</a> <span>2026 · C++20, SIMD (NEON / AVX2)</span>
            </h3>
            <p>
              An in-memory semantic cache in front of an OpenAI-compatible LLM API. Exact match first, then a contiguous SIMD scan: 100,000 × 768-d vectors in ~10.9 ms, 2.99× over scalar. Greedy-Dual-Size eviction, CRC-32 checksummed snapshots, and an offline eval of 190 labelled prompts with 50 hard negatives.
            </p>
          </article>
          <article>
            <h3>
              BITS fest backend <span>2025&ndash;2026 · Django, Docker, Celery · private</span>
            </h3>
            <p>Registration, payments, QR entry, notifications and food ordering for Oasis and Apogee: ₹2 Cr+ in revenue, 6,000+ participants, 50,000+ QR requests, 50,000+ food orders.</p>
          </article>
          <article>
            <h3>
              University admin systems <span>2025&ndash;2026 · Go, Express.js, MongoDB, React · private</span>
            </h3>
            <p>Hostel allocation for 5,000+ students modelled as a capacity-constrained multiple-knapsack problem; the Student Welfare Division portal, a student-services ERP and a complaints workflow.</p>
          </article>
          <article>
            <h3>
              Self-evolving agent harness <span>2026 · Python · private</span>
            </h3>
            <p>Iterates on an agent&rsquo;s plugins and loop against paired, noise-gated evals inside isolated sandboxes, with a domain-agnostic core and three trust boundaries.</p>
          </article>
          <article>
            <h3>
              <a href="https://github.com/rish-kun/hushnote">hushnote</a> <span>2026 · Swift, CoreAudio, WhisperKit</span>
            </h3>
            <p>A local-first meeting notebook for Apple Silicon Macs: records system audio, transcribes and diarizes on-device, and rejects any summary claim that can&rsquo;t cite the transcript.</p>
          </article>
          <article>
            <h3>
              <a href="https://github.com/rish-kun/contextcon">DealProof</a> <span>2026 · Python, FastAPI, Next.js, PostgreSQL</span>
            </h3>
            <p>
              An acquisition-target screening agent that verifies seller claims into a cited ledger, decides by deterministic policy (~770 pytest tests), and gates outreach on human approval. <a href="https://dealproof-web-527967664479.asia-south1.run.app">Live app</a>
            </p>
          </article>
          <article>
            <h3>
              Openlane <span>2026 · solo · private</span>
            </h3>
            <p>An eligibility-aware job and internship finder backed by live employer inventories: 579 commits in October 2026.</p>
          </article>
        </div>
      </section>

      <section aria-labelledby="pl-exp">
        <h2 id="pl-exp">Experience</h2>
        <ul>
          <li>
            <b>Software Engineering Intern, Vitalize Healthcare</b> (May&ndash;Jul 2026): NestJS backend on a FHIR schema, a UHI node on India&rsquo;s ABDM network, Docker on AWS EC2.
          </li>
          <li>
            <b>CoSTAAn, Dept. of Visual Media, BITS Pilani</b> (May 2026&ndash;present): 1 of 9 elected to run APOGEE &rsquo;27; a ₹1.6 Cr+ budget and a 50-member product and design team.
          </li>
          <li>
            <b>Senior Analyst, The Wall Street Club</b> (Sep 2024&ndash;present): a Redis Streams pipeline for live trading strategies, the club&rsquo;s website and recruitment platform.
          </li>
        </ul>
      </section>
    </main>
  );
}
