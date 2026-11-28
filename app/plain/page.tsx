import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rishit Verma — plain version",
  description: "The same portfolio as plain text: projects, experience, contact.",
};

export default function Plain() {
  return (
    <main className="plain">
      <p><a href="/">← Full version</a></p>
      <h1>Rishit Verma</h1>
      <p>
        I build backends, the infrastructure they run on, and AI agents with
        guardrails and evals. Computer science at BITS Pilani (2024–2028). I grew
        up in Tokyo and now live in Rajasthan. Right now I&rsquo;m exploring
        agentic engineering and MLOps.
      </p>
      <p>
        <a href="mailto:mail.rishit.verma@gmail.com">mail.rishit.verma@gmail.com</a> ·{" "}
        <a href="https://github.com/rish-kun">GitHub</a> ·{" "}
        <a href="https://linkedin.com/in/rish-kun">LinkedIn</a> ·{" "}
        <a href="/resume.pdf">Resume (PDF)</a>
      </p>

      <h2>Works</h2>
      <h3>claude-tracker (2026)</h3>
      <p>
        Tracks Claude Code usage for a team sharing Claude subscriptions. A Rust
        CLI parses transcripts on each machine and uploads only counts (tokens,
        model, speed, session metadata) to a Go API on Neon Postgres, with a
        React dashboard and a Claude Code plugin that gates work on login and
        uploads after every turn. Four components tested in CI; four checksummed
        release binaries; older CLIs get 426 Upgrade Required and hold usage
        locally. <a href="https://github.com/rish-kun/claude-tracker">Source</a> ·{" "}
        <a href="https://claude-tracker-inky.vercel.app">Live dashboard</a>
      </p>
      <h3>semantic-cache (2026)</h3>
      <p>
        An in-memory semantic cache in C++20 in front of an OpenAI-compatible
        API. Exact match first, then a NEON/AVX2 flat scan over one contiguous
        buffer: 100,000 × 768-d in ~10.9 ms on Apple Silicon, 2.99× scalar,
        ~26.3 GiB/s. Greedy-Dual-Size eviction under a deterministic memory
        budget; versioned CRC-32 snapshots written atomically. Offline eval of
        190 labelled prompts in 25 clusters with 50 hard negatives.{" "}
        <a href="https://github.com/rish-kun/semantic-cache">Source</a>
      </p>

      <h2>Also built</h2>
      <ul>
        <li>BITS fest backend (2025–26, private): Django for registration, payments, QR entry and food ordering; ₹2 Cr+ revenue, 6,000+ participants.</li>
        <li>University admin systems (2025–26, private): hostel allocation for 5,000+ students as multiple-knapsack; Student Welfare Division portal; ERP and complaints workflows.</li>
        <li>Self-evolving agent harness (2026, private): plugin changes kept only when they beat measured noise on paired tasks, in sandboxes.</li>
        <li>hushnote (2026): local-first meeting notebook for Apple Silicon with cited summaries. <a href="https://github.com/rish-kun/hushnote">Source</a></li>
        <li>DealProof (2026): acquisition-screening agent with a cited claim ledger and human-approved outreach. <a href="https://github.com/rish-kun/contextcon">Source</a></li>
        <li>Openlane (2026, private): eligibility-aware job and internship finder.</li>
      </ul>

      <h2>Experience</h2>
      <ul>
        <li>Software Engineering Intern, Vitalize Healthcare — May–Jul 2026</li>
        <li>CoSTAAn (Head of Fest &amp; Department), Dept. of Visual Media, BITS Pilani — May 2026–now</li>
        <li>Senior Analyst, The Wall Street Club, BITS Pilani — Sep 2024–now</li>
      </ul>
    </main>
  );
}
