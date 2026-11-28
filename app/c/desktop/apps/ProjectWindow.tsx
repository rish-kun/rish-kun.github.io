"use client";

import { useState } from "react";
import { bySlug, type Project } from "@/lib/site";

export default function ProjectWindow({ slug }: { slug: string }) {
  const p = bySlug(slug);
  if (!p) return <p className="dk-pw">No such project.</p>;
  return (
    <article className="dk-pw">
      <header>
        <p className="dk-pw-kicker">
          {p.year} · {p.flagship ? "flagship" : p.privateRepo ? "private repo, no link" : "project"}
          {p.alias ? ` · ${p.alias}` : ""}
        </p>
        <h2>{p.name}</h2>
        <p className="dk-pw-line">{p.line}</p>
        <div className="dk-pw-links">
          {p.github && (
            <a href={p.github} target="_blank" rel="noopener">
              Read the code ↗
            </a>
          )}
          {p.live && (
            <a href={p.live} target="_blank" rel="noopener">
              Live {p.slug === "claude-tracker" ? "dashboard" : "app"} ↗
            </a>
          )}
        </div>
      </header>

      {p.slug === "claude-tracker" && <TrackerAnatomy />}
      {p.slug === "semantic-cache" && <CacheNumbers />}

      <section>
        <h3>How it works</h3>
        <ul className="dk-pw-list">
          {p.details.map((d, i) => (
            <li key={i}>{d}</li>
          ))}
        </ul>
      </section>

      {p.slug === "claude-tracker" && (
        <section>
          <h3>What runs on every push</h3>
          <ul className="dk-ci">
            {[
              ["apps/server", "Go tests against Postgres 17"],
              ["apps/cli", "cargo test --locked"],
              ["apps/web", "TypeScript · Vitest · Vite build"],
              ["plugin/cctrack", "plugin hook tests"],
            ].map(([a, b]) => (
              <li key={a}>
                <i aria-hidden />
                <code>{a}</code>
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <p className="dk-pw-note">
            Releases ship four macOS and Linux musl binaries with SHA-256 checksums. An out-of-date CLI gets{" "}
            <code>426 Upgrade Required</code> and holds its usage locally until it updates.
          </p>
        </section>
      )}

      <Stack p={p} />
    </article>
  );
}

function Stack({ p }: { p: Project }) {
  return (
    <ul className="dk-stack" aria-label="Stack">
      {p.stack.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}

const FIELDS: { k: string; v: string; why: string }[] = [
  { k: "session_id", v: '"4c1d9a2e-7b30-…"', why: "Which Claude Code session this turn belongs to." },
  { k: "message_id", v: '"msg_01Hq…"', why: "Makes uploads idempotent. Re-sending shows up as “already recorded”." },
  { k: "model", v: '"claude-fable-5-2"', why: "Which model answered, so the dashboard can split usage by model." },
  { k: "ts", v: '"2026-11-28T09:14:07Z"', why: "When the response landed." },
  { k: "input", v: "1820", why: "Input tokens. A number, not the prompt." },
  { k: "output", v: "640", why: "Output tokens. A number, not the response." },
  { k: "cache_read", v: "48211", why: "Tokens served from the prompt cache." },
  { k: "speed", v: '"standard"', why: "Service speed tier for that response." },
  { k: "is_subagent", v: "false", why: "Whether a subagent produced it." },
];

function TrackerAnatomy() {
  const [field, setField] = useState(4);
  return (
    <section className="dk-ct">
      <h3>Where the line is drawn</h3>
      <div className="dk-flow">
        <div className="dk-zone" data-zone="local">
          <span className="dk-zone-tag">on a teammate&apos;s laptop</span>
          <div className="dk-nodes">
            <div className="dk-node">
              <b>Claude Code</b>
              <span>plugin hook gates the session on login</span>
            </div>
            <i className="dk-link" aria-hidden>
              <u />
              <u />
            </i>
            <div className="dk-node">
              <b>transcripts</b>
              <span>.jsonl with prompts, replies, files</span>
            </div>
            <i className="dk-link" aria-hidden>
              <u />
              <u />
            </i>
            <div className="dk-node" data-accent>
              <b>cctrack</b>
              <span>Rust CLI parses them right here</span>
            </div>
          </div>
        </div>

        <div className="dk-wallrow">
          <span className="dk-bounce" aria-hidden>
            <u>prompt</u>
            <u>reply</u>
            <u>file</u>
          </span>
          <span className="dk-wall-label">prompts, replies and file contents stop here</span>
          <span className="dk-pipe" aria-hidden>
            <u />
            <u />
            <u />
          </span>
          <span className="dk-pipe-label">only counts cross</span>
        </div>

        <div className="dk-zone" data-zone="remote">
          <span className="dk-zone-tag">on the server</span>
          <div className="dk-nodes">
            <div className="dk-node">
              <b>React dashboard</b>
              <span>who used what, per model, per day</span>
            </div>
            <i className="dk-link" data-rev aria-hidden>
              <u />
              <u />
            </i>
            <div className="dk-node">
              <b>Neon Postgres</b>
              <span>entries, sessions, devices</span>
            </div>
            <i className="dk-link" data-rev aria-hidden>
              <u />
              <u />
            </i>
            <div className="dk-node" data-accent>
              <b>Go API</b>
              <span>Google OAuth, allow-listed domains</span>
            </div>
          </div>
        </div>
      </div>

      <div className="dk-payload">
        <div className="dk-pane" data-side="stays">
          <p className="dk-pane-h">
            <i aria-hidden /> stays on the laptop
          </p>
          <pre aria-label="A transcript line, redacted">
            {`{ "type": "assistant",\n  "message": {\n    "content": "`}
            <span className="dk-redact">Sure, here is the refactor of your billing module and</span>
            {`",\n    "usage": { "input_tokens": 1820,\n               "output_tokens": 640 } } }`}
          </pre>
        </div>
        <div className="dk-pane" data-side="leaves">
          <p className="dk-pane-h">
            <i aria-hidden /> leaves, as one IngestEntry
          </p>
          <pre>
            {"{\n"}
            {FIELDS.map((f, i) => (
              <button key={f.k} data-on={i === field} onMouseEnter={() => setField(i)} onFocus={() => setField(i)} onClick={() => setField(i)}>
                {"  "}
                <span>&quot;{f.k}&quot;</span>: {f.v}
                {i < FIELDS.length - 1 ? "," : ""}
              </button>
            ))}
            {"}"}
          </pre>
          <p className="dk-pane-why" aria-live="polite">
            <code>{FIELDS[field].k}</code> {FIELDS[field].why}
          </p>
        </div>
      </div>
      <p className="dk-pw-note">
        Field names are the real wire format from <code>apps/cli/src/wire.rs</code>. The values are examples.
      </p>
    </section>
  );
}

const BENCH: [string, number, number][] = [
  ["10,000 × 768", 3277, 1097],
  ["100,000 × 768", 32714, 10943],
  ["10,000 × 1536", 7438, 2740],
  ["100,000 × 1024", 46691, 16335],
];

function CacheNumbers() {
  return (
    <section>
      <h3>The scan, measured</h3>
      <table className="dk-bench">
        <thead>
          <tr>
            <th>store × dim</th>
            <th>scalar</th>
            <th>SIMD (NEON)</th>
            <th>speedup</th>
          </tr>
        </thead>
        <tbody>
          {BENCH.map(([n, s, v]) => (
            <tr key={n}>
              <td>{n}</td>
              <td>{s.toLocaleString("en-US")} µs</td>
              <td>{v.toLocaleString("en-US")} µs</td>
              <td>
                <b>{(s / v).toFixed(2)}×</b>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="dk-pw-note">
        Apple Silicon MacBook Air, Apple Clang 21, Release build, median of 10 repetitions. Scanning 100,000 vectors
        takes about 11 ms; embedding the prompt takes 90 to 100 ms, so search isn&apos;t the bottleneck. That&apos;s why
        I kept the flat store.
      </p>
    </section>
  );
}
