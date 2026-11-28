"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ABOUT, EXPERIENCE, LINKS, SKILLS, type Story } from "@/lib/stories";
import { monthLabel, type Timeline } from "@/lib/timeline";

const BOOK = ["#3a4690", "#e8604a", "#8fb39a", "#f2a33a", "#2f8f8a", "#f0a7b4", "#c9573c", "#252b55"];

export default function Panel({
  story,
  index,
  count,
  timeline,
  onClose,
  onStep,
}: {
  story: Story;
  index: number;
  count: number;
  timeline: Timeline;
  onClose: () => void;
  onStep: (d: number) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <article ref={ref} className="panel" tabIndex={-1} aria-labelledby="panel-title">
      <div className="panel-bar">
        <span className="panel-count">
          {String(index + 1).padStart(2, "0")}
          <i> / {count}</i>
        </span>
        <span className="panel-obj">{story.object}</span>
        <span className="panel-nav">
          <button type="button" onClick={() => onStep(-1)} aria-label="Previous thing in the room">
            ←
          </button>
          <button type="button" onClick={() => onStep(1)} aria-label="Next thing in the room">
            →
          </button>
          <button type="button" onClick={onClose} aria-label="Put it back and return to the room" className="panel-close">
            Close
          </button>
        </span>
      </div>

      <div className="panel-body">
        <p className="panel-kicker">{story.kicker}</p>
        <h2 id="panel-title">{story.title}</h2>
        <p className="lede">{story.lede}</p>

        {story.figure === "tracker" && <TrackerFigure />}
        {story.figure === "cache" && <CacheFigure />}

        {story.facts && (
          <dl className="facts">
            {story.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.value}</dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
        )}

        {story.points.map((p) => (
          <section key={p.h} className="point">
            <h3>{p.h}</h3>
            <p>{p.p}</p>
          </section>
        ))}

        {story.figure === "timeline" && <TimelineFigure timeline={timeline} />}
        {story.figure === "now" && <NowFigure />}
        {story.figure === "about" && <AboutFigure />}

        {story.stack && <p className="stack">{story.stack.join("  ·  ")}</p>}

        {story.links && (
          <p className="actions">
            {story.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </p>
        )}
        {story.isPrivate && <p className="private">The repository is private, so there’s no link here. I’m happy to walk through it.</p>}
      </div>
    </article>
  );
}

/* ---------- claude-tracker: what leaves the machine ---------- */

function TrackerFigure() {
  return (
    <figure className="fig fig-tracker" aria-label="How claude-tracker moves data: transcripts stay on your machine, only counts go to the API.">
      <div className="machine">
        <span className="fig-label">Your machine</span>
        <div className="node">
          <b>Claude Code</b>
          <small>session transcripts</small>
        </div>
        <span className="arrow" aria-hidden="true" />
        <div className="node hi">
          <b>cctrack</b>
          <small>Rust CLI, parses locally</small>
        </div>
        <span className="stays">prompts · responses · files stay here</span>
      </div>
      <div className="wire">
        <span>counts only</span>
      </div>
      <div className="cloud">
        <div className="node">
          <b>Go API</b>
          <small>Google OAuth</small>
        </div>
        <span className="arrow" aria-hidden="true" />
        <div className="node">
          <b>Postgres</b>
          <small>Neon</small>
        </div>
        <span className="arrow" aria-hidden="true" />
        <div className="node">
          <b>Dashboard</b>
          <small>React</small>
        </div>
      </div>
    </figure>
  );
}

/* ---------- semantic-cache: the lookup path ---------- */

function CacheFigure() {
  return (
    <figure className="fig fig-cache" aria-label="The lookup path of semantic-cache, and the SIMD scan speed-up over scalar.">
      <ol className="ladder">
        <li>
          <b>Exact match</b>
          <small>normalized prompt, checked first</small>
        </li>
        <li className="hi">
          <b>SIMD flat scan</b>
          <small>NEON / AVX2 dot products over one contiguous array</small>
          <span className="cells" aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => (
              <i key={i} style={{ animationDelay: `${i * 70}ms` }} />
            ))}
          </span>
        </li>
        <li>
          <b>Miss</b>
          <small>call the LLM, store the answer with what it cost</small>
        </li>
      </ol>
      <div className="speed">
        <div>
          <span>scalar</span>
          <i style={{ width: `${100 / 2.99}%` }} />
          <em>1×</em>
        </div>
        <div className="hi">
          <span>NEON</span>
          <i style={{ width: "100%" }} />
          <em>2.99×</em>
        </div>
        <small>Scan throughput, 100,000 × 768-d vectors, Apple Silicon Release build.</small>
      </div>
    </figure>
  );
}

/* ---------- commit history ---------- */

function TimelineFigure({ timeline }: { timeline: Timeline }) {
  const [all, setAll] = useState(false);
  const first = useMemo(() => Math.max(0, timeline.months.findIndex((m) => m.total > 0)), [timeline]);
  const months = all ? timeline.months.slice(first) : timeline.months.slice(-8);
  const [sel, setSel] = useState<string>(timeline.months[timeline.months.length - 1].month);
  const max = Math.max(1, ...months.map((m) => m.total));
  const picked = months.find((m) => m.month === sel) ?? months[months.length - 1];
  const shown = picked.groups.reduce((a, g) => a + g.commits, 0);
  const offset = timeline.months.length - months.length;

  return (
    <div className="tl">
      <div className="tl-head">
        <span>{all ? `Every month since ${monthLabel(months[0].month, true)}` : "The last eight months"}</span>
        <button type="button" onClick={() => setAll((v) => !v)} aria-pressed={all}>
          {all ? "Last 8 months" : "Full history"}
        </button>
      </div>
      <div className="tl-bars" data-all={all ? "" : undefined} role="group" aria-label="Commits per month. Select a month to see what I worked on.">
        {months.map((m, i) => (
          <button
            key={m.month}
            type="button"
            className="tl-bar"
            data-on={m.month === picked.month ? "" : undefined}
            onClick={() => setSel(m.month)}
            onMouseEnter={() => setSel(m.month)}
            onFocus={() => setSel(m.month)}
            aria-label={`${monthLabel(m.month, true)}: ${m.total} commits`}
            aria-pressed={m.month === picked.month}
          >
            {!all && <em>{m.total.toLocaleString("en-US")}</em>}
            <i style={{ height: `${Math.max(m.total > 0 ? 2.5 : 0.6, (m.total / max) * 100)}%`, background: BOOK[(((i + offset - (timeline.months.length - 8)) % 8) + 8) % 8] }} />
            {!all && <span>{monthLabel(m.month).split(" ")[0]}</span>}
          </button>
        ))}
      </div>
      <div className="tl-detail" aria-live="polite">
        <h3>
          {monthLabel(picked.month, true)}
          <span>{picked.total.toLocaleString("en-US")} commits</span>
        </h3>
        <ul>
          {picked.groups.slice(0, 7).map((g) => (
            <li key={g.label}>
              <span>{g.public && g.url ? <a href={g.url} target="_blank" rel="noreferrer">{g.label}</a> : g.label}</span>
              <b>{g.commits}</b>
            </li>
          ))}
          {picked.groups.length > 7 && (
            <li>
              <span>{picked.groups.length - 7} smaller projects</span>
              <b>{picked.groups.slice(7).reduce((a, g) => a + g.commits, 0)}</b>
            </li>
          )}
          {picked.total - shown > 0 && (
            <li>
              <span>Other work</span>
              <b>{picked.total - shown}</b>
            </li>
          )}
          {picked.total === 0 && <li><span>A quiet month.</span></li>}
        </ul>
      </div>
      <p className="tl-note">
        Monthly commits across my public, private and organization repositories, refreshed weekly from GitHub’s contributor stats. Private and org repositories are grouped by theme, not named. Counts are default-branch commits I authored; GitHub’s stats API leaves out repositories with more than 10,000 commits.
      </p>
    </div>
  );
}

/* ---------- now / about ---------- */

function NowFigure() {
  return (
    <div className="xp">
      {EXPERIENCE.map((e) => (
        <section key={e.role} className="point">
          <p className="xp-dates">{e.dates}</p>
          <h3>
            {e.role}
            <span> · {e.org}</span>
          </h3>
          <p>{e.text}</p>
        </section>
      ))}
    </div>
  );
}

function AboutFigure() {
  return (
    <div>
      <section className="point">
        <h3>What I work on</h3>
        <p>{ABOUT}</p>
        <p>
          At university I run backend infrastructure for our cultural and tech fests through the Department of Visual Media, and I work on BITS Pilani’s administrative systems. Right now I’m exploring agentic engineering and MLOps.
        </p>
      </section>
      <dl className="skills">
        {SKILLS.map((s) => (
          <div key={s.group}>
            <dt>{s.group}</dt>
            <dd>{s.items}</dd>
          </div>
        ))}
      </dl>
      <section className="point">
        <h3>Write to me</h3>
        <p>Email is best, for engineering roles or a technical conversation.</p>
      </section>
      <p className="actions">
        <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
        <a href={LINKS.resume}>Resume (PDF)</a>
        <a href={LINKS.github} target="_blank" rel="noreferrer">
          GitHub <span aria-hidden="true">↗</span>
        </a>
        <a href={LINKS.linkedin} target="_blank" rel="noreferrer">
          LinkedIn <span aria-hidden="true">↗</span>
        </a>
      </p>
    </div>
  );
}
