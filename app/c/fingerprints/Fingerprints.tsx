"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  monthLabel,
  seriesAll,
  seriesFor,
  total,
  usePrefersReducedMotion,
  useTimeline,
  type Series,
} from "@/lib/timeline";
import { buildPrint, drawPrint, monthAt } from "./print";

type Piece = {
  id: string;
  label: string | null; // timeline.json label; null = everything
  title: string;
  medium: string;
  ink: string;
  key: string;
  story: string;
  works?: string;
  href?: string;
};

const KEY = "#17161a";

const PIECES: Piece[] = [
  {
    id: "everything",
    label: null,
    title: "Everything, so far",
    medium: "Every repo I've committed to, public and private",
    ink: "#1b1a18",
    key: "#e2452d",
    story:
      "This one is me. It starts in June 2020 with Discord bots, goes almost silent through 2022 and 2023, and then BITS happens. The red band near the edge is October 2026.",
  },
  {
    id: "claude-tracker",
    label: "claude-tracker",
    title: "claude-tracker",
    medium: "Rust · Go · Postgres · React",
    ink: "#2748d6",
    key: KEY,
    story:
      "I built this to see how a team sharing Claude subscriptions is actually using its plan, without anyone's prompts leaving their laptop.",
    works:
      "A Rust CLI reads Claude Code transcripts locally and uploads only the counts to a Go API on Postgres. A Claude Code plugin won't let a session start until you're logged in.",
    href: "https://github.com/rish-kun/claude-tracker",
  },
  {
    id: "semantic-cache",
    label: "semantic-cache",
    title: "semantic-cache",
    medium: "C++20 · NEON / AVX2 · CMake",
    ink: "#0b8474",
    key: KEY,
    story:
      "A cache that sits in front of an LLM API and answers the questions it has already paid for. It's the project I know best, line by line.",
    works:
      "Exact match first, then a SIMD scan over every stored embedding: 100,000 × 768-d vectors in about 10.9 ms on my MacBook Air, 2.99× the scalar loop. Eviction weighs what an answer cost to generate; snapshots are CRC-32 checked.",
    href: "https://github.com/rish-kun/semantic-cache",
  },
  {
    id: "fests",
    label: "BITS fest backends (Oasis & Apogee)",
    title: "Oasis & Apogee backends",
    medium: "Django · Celery · Docker · NGINX",
    ink: "#de442c",
    key: KEY,
    story:
      "Registration, payments, QR entry, notifications and food ordering for BITS Pilani's fests: ₹2 Cr+ in revenue, 6,000+ participants, 50,000+ entry scans. You can read the fest calendar straight off the rings.",
    works:
      "Dockerised Django behind NGINX and Cloudflare, Celery queues for 10,000+ emails through SES, and Prometheus, Loki, Grafana and Sentry watching all of it.",
  },
  {
    id: "wsc",
    label: "WSC finance club: web & trading infra",
    title: "Wall Street Club",
    medium: "Redis Streams · web",
    ink: "#5a49c2",
    key: KEY,
    story:
      "I'm a senior analyst at the Wall Street Club, and I also build its software: the website, a recruitment platform that took 600+ applications, and an investing tracker.",
    works: "The part I like most is a Redis Streams pipeline that runs live trading strategies with 5Swans, a quant firm in Singapore.",
  },
  {
    id: "hushnote",
    label: "hushnote",
    title: "hushnote",
    medium: "Swift · CoreAudio · WhisperKit · SQLite",
    ink: "#d2308a",
    key: KEY,
    story:
      "A meeting notebook for my Mac that keeps everything on the Mac. It records system audio, transcribes it on-device and tells speakers apart.",
    works:
      "CoreAudio process taps, no virtual audio device. Two WhisperKit passes: live while recording, then a slower accurate one. Any summary line that can't cite the transcript gets rejected.",
    href: "https://github.com/rish-kun/hushnote",
  },
  {
    id: "dealproof",
    label: "DealProof (ContextCon)",
    title: "DealProof",
    medium: "Python · FastAPI · Next.js · Postgres",
    ink: "#c88600",
    key: KEY,
    story:
      "Built for ContextCon 05: an agent that checks what a company being acquired says about itself against outside records, and files every claim as supported, contradicted or can't verify.",
    works:
      "The final call is deterministic policy rules, not a model's opinion, with about 770 tests behind it. No email to a seller goes out without a named human approving it.",
    href: "https://github.com/rish-kun/contextcon",
  },
  {
    id: "openlane",
    label: "Openlane: job & internship finder",
    title: "Openlane",
    medium: "Solo · private",
    ink: "#2c7a4c",
    key: KEY,
    story:
      "A job and internship finder that knows what you're actually eligible for, matched against live employer listings. It's private, it's solo, and it's the loudest single month I've ever had.",
  },
  {
    id: "early",
    label: "Early projects (school years)",
    title: "School years",
    medium: "Python · Django · Discord bots",
    ink: "#566472",
    key: KEY,
    story:
      "Where it started. Python, Django and Discord bots from school. None of it is good, and I wouldn't be doing any of this without it.",
  },
];

function reading(s: Series): string {
  if (!s.length) return "";
  const t = total(s);
  const peak = s.reduce((a, m) => (m.commits > a.commits ? m : a), s[0]);
  const quiet = s.filter((m) => m.commits === 0).length;
  const span =
    s.length === 1 ? monthLabel(s[0].month, true) : `${monthLabel(s[0].month, true)} – ${monthLabel(s[s.length - 1].month, true)}`;
  const parts = [`${t.toLocaleString("en-US")} commits`, span];
  if (s.length > 1) parts.push(`busiest ${monthLabel(peak.month)} (${peak.commits.toLocaleString("en-US")})`);
  if (quiet > 0) parts.push(`${quiet} quiet ${quiet === 1 ? "month" : "months"}`);
  return parts.join(" · ");
}

/* ------------------------------------------------------------------ */

function PrintCanvas({
  series,
  seed,
  ink,
  inkKey,
  replay = 0,
  breathing = false,
  highlight = null,
  onMonth,
  reduced,
}: {
  series: Series;
  seed: string;
  ink: string;
  inkKey: string;
  replay?: number;
  breathing?: boolean;
  highlight?: number | null;
  onMonth?: (i: number | null) => void;
  reduced: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const print = useMemo(() => buildPrint(series, seed), [series, seed]);
  const state = useRef({ progress: reduced ? 1 : 0, size: 0, seen: false, raf: 0, breathe: 0 });
  const live = useRef({ highlight, breathing, print, ink, inkKey });
  live.current = { highlight, breathing, print, ink, inkKey };

  const paint = useCallback(() => {
    const c = ref.current;
    if (!c || !state.current.size) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const l = live.current;
    drawPrint(ctx, state.current.size, l.print, {
      ink: l.ink,
      key: l.inkKey,
      progress: state.current.progress,
      highlight: l.highlight,
      breathe: state.current.breathe,
    });
  }, []);

  const run = useCallback(
    (from: number) => {
      const st = state.current;
      cancelAnimationFrame(st.raf);
      if (reduced) {
        st.progress = 1;
        paint();
        return;
      }
      st.progress = from;
      const t0 = performance.now();
      const dur = 1500;
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / dur);
        st.progress = from + (1 - from) * (1 - Math.pow(1 - t, 3));
        if (live.current.breathing) st.breathe = now / 900;
        paint();
        if (t < 1 || live.current.breathing) st.raf = requestAnimationFrame(tick);
      };
      st.raf = requestAnimationFrame(tick);
    },
    [paint, reduced],
  );

  // size + first reveal
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const st = state.current;
    const ro = new ResizeObserver(() => {
      const size = c.clientWidth;
      if (!size || size === st.size) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      st.size = size;
      c.width = Math.round(size * dpr);
      c.height = Math.round(size * dpr);
      paint();
    });
    ro.observe(c);
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting) && !st.seen) {
          st.seen = true;
          run(0);
        }
      },
      { threshold: 0.2 },
    );
    io.observe(c);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(st.raf);
    };
  }, [paint, run]);

  useEffect(() => {
    if (replay > 0) run(0);
  }, [replay, run]);

  useEffect(() => {
    if (breathing && !reduced && state.current.seen) run(state.current.progress);
    else paint();
  }, [breathing, highlight, print, ink, inkKey, paint, run, reduced]);

  const move = onMonth
    ? (e: React.PointerEvent<HTMLCanvasElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        onMonth(monthAt(print, r.width, e.clientX - r.left, e.clientY - r.top));
      }
    : undefined;

  return (
    <canvas
      ref={ref}
      className="fp-canvas"
      onPointerMove={move}
      onPointerDown={move}
      onPointerLeave={onMonth ? () => onMonth(null) : undefined}
      aria-hidden
    />
  );
}

/* ------------------------------------------------------------------ */

export default function Fingerprints() {
  const timeline = useTimeline();
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [replays, setReplays] = useState<Record<string, number>>({});
  const [plateMonth, setPlateMonth] = useState<number | null>(null);

  const data = useMemo(
    () =>
      PIECES.map((p) => ({
        ...p,
        series: p.label ? seriesFor(timeline, p.label) : seriesAll(timeline),
      })),
    [timeline],
  );

  const shownId = active ?? pinned;
  const shown = data.find((d) => d.id === shownId) ?? null;
  const flagship = data.find((d) => d.id === "claude-tracker")!;
  const everything = data[0];

  const bump = (id: string) => setReplays((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPinned(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const plateSeries = flagship.series;
  const plateReadout =
    plateMonth != null && plateSeries[plateMonth]
      ? `${monthLabel(plateSeries[plateMonth].month, true)} — ${
          plateSeries[plateMonth].commits === 0
            ? "quiet"
            : `${plateSeries[plateMonth].commits} ${plateSeries[plateMonth].commits === 1 ? "commit" : "commits"}`
        }`
      : "Move across the print to read it month by month";

  return (
    <div className="fp-root">
      <header className="fp-top">
        <span className="fp-name">Rishit Verma</span>
        <nav>
          <a href="#plate">Plates</a>
          <a href="https://github.com/rish-kun">GitHub</a>
          <a href="/resume.pdf">Resume</a>
          <a href="mailto:mail.rishit.verma@gmail.com">Email</a>
        </nav>
      </header>

      <main className="fp-hall">
        <section className="fp-intro">
          <div className="fp-intro-inner">
            <h1>
              I'm Rishit. I build backends, the infrastructure they run on, and AI agents with guardrails and evals.
            </h1>
            <p className="fp-lede">
              I grew up in Tokyo and now study computer science at BITS Pilani, out in Rajasthan. Every print on this
              wall is something I built, drawn from its real commit history.
            </p>

            <div className="fp-label" aria-live="polite">
              {shown && <WallLabel piece={shown} index={data.indexOf(shown)} />}
              <div className="fp-keycard">
                <p className="fp-kicker">How to read a print</p>
                <ul>
                  <li>
                    <i className="k k-core" /> The core is the first commit. Outward is forward in time.
                  </li>
                  <li>
                    <i className="k k-ridge" /> Each month adds ridges: more and heavier when I committed more.
                  </li>
                  <li>
                    <i className="k k-quiet" /> A dotted ring is a month I didn't touch it.
                  </li>
                  <li>
                    <i className="k k-peak" /> The second ink marks the busiest month.
                  </li>
                </ul>
                <p className="fp-hint">
                  <span className="fp-narrow">One band of rings per month; the core is the first commit. </span>
                  Hover or tap a print for its story.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="fp-wall" aria-label="Prints">
          {data.map((d, i) => (
            <button
              key={d.id}
              type="button"
              className={`fp-print ${i === 0 ? "is-large" : ""} ${shownId === d.id ? "is-active" : ""}`}
              style={{ ["--tilt" as string]: `${((i * 37) % 7) / 10 - 0.3}deg` }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") {
                  setActive(d.id);
                  bump(d.id);
                }
              }}
              onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
              onFocus={() => setActive(d.id)}
              onBlur={() => setActive(null)}
              onClick={() => {
                setPinned((p) => (p === d.id ? null : d.id));
                bump(d.id);
              }}
              aria-label={`${d.title}. ${reading(d.series)}. ${d.story}`}
            >
              <PrintCanvas
                series={d.series}
                seed={d.id}
                ink={d.ink}
                inkKey={d.key}
                replay={replays[d.id] ?? 0}
                reduced={reduced}
              />
              <span className="fp-caption">
                <span>
                  <b>{String(i + 1).padStart(2, "0")}</b> {d.title}
                </span>
                <span>{total(d.series).toLocaleString("en-US")}</span>
              </span>
            </button>
          ))}
        </section>
      </main>

      {/* phone: the wall label rises as a sheet */}
      <div className={`fp-sheet ${pinned ? "is-open" : ""}`} role="dialog" aria-hidden={!pinned}>
        {pinned && shown && (
          <>
            <button type="button" className="fp-sheet-close" onClick={() => setPinned(null)} aria-label="Close">
              ×
            </button>
            <WallLabel piece={shown} index={data.indexOf(shown)} />
          </>
        )}
      </div>

      {/* ------------------------- flagship plate ------------------------- */}
      <section className="fp-plate" id="plate">
        <div className="fp-plate-print">
          <div className="fp-sheetpaper">
            <PrintCanvas
              series={plateSeries}
              seed={flagship.id}
              ink={flagship.ink}
              inkKey={flagship.key}
              highlight={plateMonth}
              onMonth={setPlateMonth}
              breathing={plateMonth != null}
              reduced={reduced}
            />
            <div className="fp-edition">
              <span>claude-tracker</span>
              <span>{reading(plateSeries).split(" · ").slice(0, 2).join(" · ")}</span>
              <span>R. Verma</span>
            </div>
          </div>
          <p className="fp-readout">{plateReadout}</p>
        </div>

        <div className="fp-plate-text">
          <p className="fp-kicker">Plate 02 · 2026 · Rust, Go, Postgres, React</p>
          <h2>claude-tracker</h2>
          <p className="fp-big">
            I built this to track Claude Code plan usage across a team that shares Claude subscriptions, without
            anyone's prompts leaving their laptop.
          </p>
          <p className="fp-body">
            The print is honest about how it got made: nearly all of it is one dense band,{" "}
            {plateSeries[0]?.commits ?? 95} commits in {plateSeries[0] ? monthLabel(plateSeries[0].month, true) : "Oct 2026"}
            , and then a single thin ring after it.
          </p>

          <ol className="fp-steps">
            <li>
              <span className="fp-tag">cctrack · Rust CLI</span>
              <p>
                Parses Claude Code session transcripts on your own machine and uploads only what I need to count:
                tokens, model, speed and session metadata.
              </p>
            </li>
            <li>
              <span className="fp-tag">Claude Code plugin</span>
              <p>Hooks and a skill. No login, no session; after every turn it uploads usage on its own.</p>
            </li>
            <li>
              <span className="fp-tag">Go API · Neon Postgres</span>
              <p>
                Google sign-in, limited to the Workspace domains and emails I allow. Each device gets its own key that
                I can approve or revoke from the admin dashboard, and revoking is instant.
              </p>
            </li>
            <li>
              <span className="fp-tag">React dashboard</span>
              <p>
                Where the team sees its usage. It also manages shared CLIProxyAPI account pools, locally or over
                Tailscale.
              </p>
            </li>
          </ol>

          <div className="fp-split">
            <div>
              <p className="fp-kicker">Leaves your machine</p>
              <p>Token counts, model usage, speed, session metadata.</p>
            </div>
            <div>
              <p className="fp-kicker">Never does</p>
              <p>Prompts, responses, file contents.</p>
            </div>
          </div>

          <dl className="fp-facts">
            <div>
              <dt>4</dt>
              <dd>components tested in CI on every push: Go against Postgres 17, cargo test --locked, Vitest, plugin tests</dd>
            </div>
            <div>
              <dt>4</dt>
              <dd>release binaries for macOS and Linux musl, each with a SHA-256 checksum</dd>
            </div>
            <div>
              <dt>426</dt>
              <dd>Upgrade Required: an old CLI holds its usage locally until you update it</dd>
            </div>
          </dl>

          <p className="fp-links">
            <a href="https://github.com/rish-kun/claude-tracker">Source on GitHub ↗</a>
            <a href="https://claude-tracker-inky.vercel.app">Live dashboard ↗</a>
          </p>
        </div>
      </section>

      {/* ------------------------- what comes next ------------------------- */}
      <section className="fp-next">
        <p className="fp-kicker">The rest of the catalogue</p>
        <ul>
          {data.slice(2).map((d, i) => (
            <li key={d.id}>
              <span className="fp-swatch" style={{ background: d.ink }} />
              <span className="fp-next-title">
                Plate {String(i + 3).padStart(2, "0")} · {d.title}
              </span>
              <span className="fp-next-read">{reading(d.series).split(" · ").slice(0, 2).join(" · ")}</span>
            </li>
          ))}
        </ul>
        <footer className="fp-foot">
          <div className="fp-foot-print">
            <PrintCanvas series={everything.series} seed="everything" ink="currentColor" inkKey="#e2452d" reduced />
          </div>
          <div>
            <h3>Want one of these with your team's name on it?</h3>
            <p>
              Write to me about engineering roles, or just to talk shop. Right now I'm exploring agentic engineering and MLOps, and leading
              APOGEE '27 as a CoSTAAn.
            </p>
            <p className="fp-links">
              <a href="mailto:mail.rishit.verma@gmail.com">mail.rishit.verma@gmail.com</a>
              <a href="https://github.com/rish-kun">GitHub</a>
              <a href="https://linkedin.com/in/rish-kun">LinkedIn</a>
              <a href="/resume.pdf">Resume</a>
            </p>
            <p className="fp-colophon">
              Drawn in your browser from{" "}
              <a href="https://github.com/rish-kun/rish-kun/blob/main/timeline.json">timeline.json</a>, refreshed{" "}
              {timeline.generatedAt.slice(0, 10)}. Private work appears by theme, not by repo name.
            </p>
          </div>
        </footer>
      </section>
    </div>
  );
}

function WallLabel({ piece, index }: { piece: Piece & { series: Series }; index: number }) {
  return (
    <div className="fp-walllabel" key={piece.id}>
      <p className="fp-kicker">
        <i className="fp-swatch" style={{ background: piece.ink }} />
        No. {String(index + 1).padStart(2, "0")} · {piece.medium}
      </p>
      <h2>{piece.title}</h2>
      <p className="fp-story">{piece.story}</p>
      {piece.works && <p className="fp-works">{piece.works}</p>}
      <p className="fp-reading">{reading(piece.series)}</p>
      {piece.href && (
        <a className="fp-more" href={piece.id === "claude-tracker" ? "#plate" : piece.href}>
          {piece.id === "claude-tracker" ? "Open the plate ↓" : "Source on GitHub ↗"}
        </a>
      )}
    </div>
  );
}
