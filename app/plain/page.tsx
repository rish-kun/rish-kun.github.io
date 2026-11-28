import type { Metadata } from "next";
import { EXPERIENCE, LINEUP, LINKS, SKILLS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Rishit Verma — plain text",
  description: "The whole portfolio as one plain page: no WebGL, no motion.",
};

export default function Plain() {
  return (
    <main className="plain">
      <p>
        <a href="/">← Back to the full site</a>
      </p>
      <h1>Rishit Verma</h1>
      <p>
        I&rsquo;m a computer science student at BITS Pilani (2024–2028), and I grew up in Tokyo. I build backends, the
        infrastructure they run on, and AI agents with guardrails and evals. Right now I&rsquo;m exploring agentic
        engineering and MLOps.
      </p>
      <p>
        <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a> · <a href={LINKS.github}>GitHub</a> ·{" "}
        <a href={LINKS.linkedin}>LinkedIn</a> · <a href={LINKS.resume}>Resume (PDF)</a>
      </p>

      <h2>semantic-cache</h2>
      <p>An in-memory semantic cache in C++20 that sits in front of any OpenAI-compatible LLM API.</p>
      <ul>
        <li>Normalized exact match first, then a flat nearest-neighbour scan with NEON and AVX2 kernels.</li>
        <li>100,000 × 768-d vectors in ~10.9 ms on Apple Silicon (2.99× scalar, ~26.3 GiB/s).</li>
        <li>One contiguous row-major store; Greedy-Dual-Size eviction under a deterministic memory budget.</li>
        <li>Versioned CRC-32 snapshots: temp file, sync, atomic rename. Corrupt snapshots are left untouched.</li>
        <li>Offline eval: 190 labelled prompts, 25 clusters, 50 hard negatives, 15/10 calibration/held-out split.</li>
      </ul>
      <p>
        <a href="https://github.com/rish-kun/semantic-cache">github.com/rish-kun/semantic-cache</a>
      </p>

      <h2>claude-tracker</h2>
      <p>Claude Code plan usage for a team sharing subscriptions: Rust CLI, Go API, Postgres, React dashboard, plugin.</p>
      <ul>
        <li>The Rust CLI parses transcripts locally. Only counts, model usage, speed and session metadata leave.</li>
        <li>Google OAuth limited to allowed domains; a Claude Code plugin gates sessions on login.</li>
        <li>Shared CLIProxyAPI pools locally or over Tailscale, with per-device keys you can revoke.</li>
        <li>CI tests all four components; four macOS/Linux musl binaries with SHA-256 checksums.</li>
      </ul>
      <p>
        <a href="https://github.com/rish-kun/claude-tracker">github.com/rish-kun/claude-tracker</a> ·{" "}
        <a href="https://claude-tracker-inky.vercel.app">Live dashboard</a>
      </p>

      <h2>Also built</h2>
      {LINEUP.map((p) => (
        <section key={p.name}>
          <h3>
            {p.name} <small>({p.year})</small>
          </h3>
          <p>{p.line}</p>
          <p>{p.detail}</p>
          <p>
            <small>
              {p.stack.join(" · ")}
              {p.href ? (
                <>
                  {" "}
                  · <a href={p.href}>{p.hrefLabel}</a>
                </>
              ) : (
                ` · ${p.privateNote}`
              )}
            </small>
          </p>
        </section>
      ))}

      <h2>Experience</h2>
      {EXPERIENCE.map((r) => (
        <section key={r.title}>
          <h3>
            {r.title}, {r.org} <small>({r.dates})</small>
          </h3>
          <ul>
            {r.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </section>
      ))}

      <h2>Skills</h2>
      <ul>
        {SKILLS.map((s) => (
          <li key={s.area}>
            {s.area}: {s.items}
          </li>
        ))}
      </ul>
    </main>
  );
}
