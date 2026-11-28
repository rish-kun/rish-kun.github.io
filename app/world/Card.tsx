"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ENTRIES, entry, ME } from "./content";
import { STATIONS } from "./types";
import { monthLabel, useTimeline, type TimelineMonth } from "@/lib/timeline";

/** My face, twelve pixels wide. */
export function Portrait({ size = 56 }: { size?: number }) {
  const rows = [
    "..hhhhhhh...",
    ".hhhhhhhhh..",
    ".hhhhhhhhhh.",
    ".hhsssssshh.",
    ".hssssssssh.",
    ".hsesssessh.",
    "..ssssssss..",
    "..sssmmsss..",
    "...ssssss...",
    ".pjjjnnjjjp.",
    "ppjjjjjjjjpp",
    "ppjjjjjjjjpp",
  ];
  const col: Record<string, string> = {
    h: "#1a1428", s: "#e8b088", e: "#1a1428", m: "#b86a58", j: "#22b0a4", n: "#e8b088", p: "#f7c21e",
  };
  return (
    <svg
      className="px-portrait"
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect width="12" height="12" fill="var(--plate)" />
      {rows.flatMap((r, y) =>
        [...r].map((ch, x) => (ch === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={col[ch]} />)),
      )}
    </svg>
  );
}

function useReduced() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setR(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return r;
}

/** Dialogue that types itself out. The full text is always in the DOM. */
function Typed({ text, go }: { text: string; go: boolean }) {
  const [n, setN] = useState(go ? 0 : text.length);
  useEffect(() => {
    if (!go) {
      setN(text.length);
      return;
    }
    setN(0);
    const id = window.setInterval(() => {
      setN((v) => {
        if (v >= text.length) {
          window.clearInterval(id);
          return v;
        }
        return v + 3;
      });
    }, 16);
    return () => window.clearInterval(id);
  }, [text, go]);
  return (
    <p className="px-line" onClick={() => setN(text.length)}>
      <span>{text.slice(0, n)}</span>
      <span className="px-ghost">{text.slice(n)}</span>
    </p>
  );
}

// ---------------------------------------------------------------------------
// semantic-cache: order twice, the second can is free
// ---------------------------------------------------------------------------
const ORDERS = [
  { raw: "sort a list in Python", show: "sort a list in Python", can: "#4de8e0" },
  { raw: "  Sort a list in PYTHON ", show: "␣␣Sort a list in PYTHON␣", can: "#4de8e0" },
  { raw: "sort a list in C++", show: "sort a list in C++", can: "#ff4f9a" },
];
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

function VendingDemo() {
  const reduced = useReduced();
  const [stored, setStored] = useState<string[]>([]);
  const [log, setLog] = useState<{ t: string; k?: "hit" | "miss" | "dim" }[]>([
    { t: "insert a prompt. try the same one twice.", k: "dim" },
  ]);
  const [busy, setBusy] = useState(false);
  const [brew, setBrew] = useState(false);
  const [can, setCan] = useState<{ col: string; n: number } | null>(null);
  const [calls, setCalls] = useState(0);
  const [hits, setHits] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const order = (o: (typeof ORDERS)[number]) => {
    if (busy) return;
    setBusy(true);
    const k = norm(o.raw);
    const speed = reduced ? 0 : 1;
    const steps: [number, () => void][] = [];
    const say = (t: string, kind?: "hit" | "miss" | "dim") => setLog((l) => [...l.slice(-7), { t, k: kind }]);
    setLog([{ t: `> "${o.show}"` }]);
    steps.push([300, () => say(`normalize → "${k}"`, "dim")]);
    if (stored.includes(k)) {
      steps.push([350, () => say("exact index: found")]);
      steps.push([
        250,
        () => {
          say("HIT. the can drops. the LLM is never called.", "hit");
          setHits((h) => h + 1);
          setCan((c) => ({ col: o.can, n: (c?.n ?? 0) + 1 }));
          setBusy(false);
        },
      ]);
    } else {
      steps.push([350, () => say("exact index: nothing")]);
      steps.push([400, () => say(`flat SIMD scan over ${stored.length} stored vector${stored.length === 1 ? "" : "s"}`)]);
      if (stored.length) {
        steps.push([450, () => say(`nearest: "${stored[0]}"`, "dim")]);
        steps.push([550, () => say("close, but a different question. serving it would be a false hit.", "miss")]);
      }
      steps.push([
        400,
        () => {
          say("MISS → asking the LLM…", "miss");
          setBrew(true);
          setCalls((c) => c + 1);
        },
      ]);
      steps.push([
        1900,
        () => {
          setBrew(false);
          say("answer stored. next time it's instant.", "dim");
          setStored((s) => [...s, k]);
          setCan((c) => ({ col: o.can, n: (c?.n ?? 0) + 1 }));
          setBusy(false);
        },
      ]);
    }
    let at = 0;
    for (const [d, fn] of steps) {
      at += d * speed;
      timers.current.push(window.setTimeout(fn, at));
    }
  };

  return (
    <section className="px-demo" aria-label="Try the cache">
      <h3 className="px-h3">Try it: order the same thing twice</h3>
      <div className="px-vend">
        <div className="px-vend-machine">
          <div className="px-vend-buttons">
            {ORDERS.map((o) => (
              <button key={o.raw} type="button" className="px-slot" disabled={busy} onClick={() => order(o)}>
                <span className="px-can" style={{ background: o.can }} aria-hidden="true" />
                <span className="px-slot-label">{o.show}</span>
              </button>
            ))}
          </div>
          <div className="px-tray" aria-hidden="true">
            {brew && <span className="px-brew" />}
            {can && <span key={can.n} className="px-drop" style={{ background: can.col }} />}
          </div>
        </div>
        <div className="px-led" role="log" aria-live="polite">
          {log.map((l, i) => (
            <div key={i} className={l.k ? `is-${l.k}` : undefined}>
              {l.t}
            </div>
          ))}
        </div>
      </div>
      <p className="px-fine">
        LLM calls: <b>{calls}</b> · served from cache: <b>{hits}</b> · stored: <b>{stored.length}</b>. A toy replay of
        the lookup order, running in your browser; the measured numbers are below. The Python-vs-C++ pair is one of
        the 50 hard negatives I calibrate the threshold on.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------
// claude-tracker: letters stay, numbers leave
// ---------------------------------------------------------------------------
const STAYS = [
  ["prompt", 22],
  ["response", 30],
  ["file contents", 26],
  ["prompt", 14],
  ["response", 28],
] as const;
const LEAVES: [string, number | string][] = [
  ["input tokens", 18204],
  ["output tokens", 2317],
  ["turns", 14],
  ["model", "name only"],
  ["speed", "standard"],
  ["session", "id + timestamps"],
];

function PostDemo() {
  const reduced = useReduced();
  const [p, setP] = useState(0); // 0..1
  const [ran, setRan] = useState(false);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const run = () => {
    setRan(true);
    if (reduced) {
      setP(1);
      return;
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const v = Math.min(1, (now - t0) / 2200);
      setP(v);
      if (v < 1) raf.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
  };
  const shown = Math.ceil(p * STAYS.length);
  return (
    <section className="px-demo" aria-label="What leaves the machine">
      <h3 className="px-h3">Try it: hand a session over the counter</h3>
      <div className="px-post">
        <div className="px-traybox is-stay">
          <div className="px-traytitle">Stays on my machine</div>
          {STAYS.map(([k, w], i) => (
            <div key={i} className="px-letter" style={{ opacity: !ran || i < shown ? 1 : 0.25 }}>
              <span>{k}</span>
              <i style={{ width: `${w * 3}px` }} aria-label="redacted" />
            </div>
          ))}
          <div className="px-stamp" aria-hidden="true">
            NOT SENT
          </div>
        </div>
        <div className="px-arrow" aria-hidden="true">
          <span>cctrack</span>
          <b>›››</b>
          <span>counts only</span>
        </div>
        <div className="px-traybox is-go">
          <div className="px-traytitle">Goes to the API</div>
          {LEAVES.map(([k, v]) => (
            <div key={k} className="px-count">
              <span>{k}</span>
              <b>{typeof v === "number" ? Math.round(v * (ran ? p : 0)).toLocaleString("en-US") : ran && p > 0.6 ? v : "·"}</b>
            </div>
          ))}
        </div>
      </div>
      <div className="px-row">
        <button type="button" className="px-btn" onClick={run}>
          {ran ? "Hand over another" : "Hand over a session"}
        </button>
        <span className="px-fine">Sample numbers. The shape is the real one: counts and metadata, never text.</span>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// commit timeline
// ---------------------------------------------------------------------------
function TimelineChart() {
  const tl = useTimeline();
  const [full, setFull] = useState(false);
  const first = tl.months.findIndex((m) => m.total > 0);
  const months = useMemo(() => (full ? tl.months.slice(Math.max(0, first)) : tl.months.slice(-8)), [tl, full, first]);
  const [sel, setSel] = useState<string | null>(null);
  const picked: TimelineMonth = months.find((m) => m.month === sel) ?? months[months.length - 1];
  const max = Math.max(1, ...months.map((m) => m.total));
  const top2 = [...tl.months].sort((a, b) => b.total - a.total).slice(0, 2).sort((a, b) => a.month.localeCompare(b.month));
  const total = months.reduce((a, m) => a + m.total, 0);
  return (
    <section className="px-demo">
      <p className="px-fine" style={{ marginTop: 0 }}>
        The two tallest towers are {top2.map((m) => monthLabel(m.month, true)).join(" and ")}. Monthly commits across my
        public, private and organization repositories, refreshed weekly from GitHub&apos;s contributor stats. Private
        and org repositories are grouped by project theme instead of named. Select any month for the breakdown.
      </p>
      <div className="px-row" style={{ justifyContent: "space-between" }}>
        <h3 className="px-h3" style={{ margin: 0 }}>
          {full ? "Full history" : "Last 8 months"} · {total.toLocaleString("en-US")} commits
        </h3>
        <button type="button" className="px-btn is-small" onClick={() => { setFull((f) => !f); setSel(null); }} aria-pressed={full}>
          {full ? "Show last 8 months" : "Show full history"}
        </button>
      </div>
      <div className={`px-bars${full ? " is-full" : ""}`} role="group" aria-label="Commits per month">
        {months.map((m) => (
          <button
            key={m.month}
            type="button"
            className={`px-bar${m.month === picked.month ? " is-on" : ""}`}
            onClick={() => setSel(m.month)}
            onMouseEnter={() => setSel(m.month)}
            onFocus={() => setSel(m.month)}
            aria-label={`${monthLabel(m.month, true)}: ${m.total} commits`}
            aria-pressed={m.month === picked.month}
          >
            <span className="px-bar-n">{full ? "" : m.total}</span>
            <span className="px-bar-fill" style={{ height: `${Math.max(2, (Math.sqrt(m.total / max)) * 100)}%` }}>
              <span className="px-bar-win" />
            </span>
            <span className="px-bar-l">{full ? (m.month.endsWith("-01") ? "’" + m.month.slice(2, 4) : "") : monthLabel(m.month).split(" ")[0]}</span>
          </button>
        ))}
      </div>
      <p className="px-fine">Tower heights use a square-root scale so quiet months stay visible; the numbers are exact.</p>
      <div className="px-break" aria-live="polite">
        <div className="px-break-h">
          <b>{monthLabel(picked.month, true)}</b>
          <span>{picked.total.toLocaleString("en-US")} commits</span>
        </div>
        {picked.groups.length === 0 && <div className="px-fine">A quiet month.</div>}
        <ul>
          {[...picked.groups]
            .sort((a, b) => b.commits - a.commits)
            .slice(0, 8)
            .map((g) => (
              <li key={g.label}>
                <i style={{ width: `${Math.max(3, (g.commits / Math.max(1, picked.groups[0] ? Math.max(...picked.groups.map((x) => x.commits)) : 1)) * 100)}%` }} />
                <span>
                  {g.url ? (
                    <a href={g.url} target="_blank" rel="noreferrer">
                      {g.label}
                    </a>
                  ) : (
                    g.label
                  )}
                  {!g.public && <em> · private</em>}
                </span>
                <b>{g.commits}</b>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
export function Card({
  id,
  onClose,
  onGo,
  reduced,
}: {
  id: string;
  onClose: () => void;
  onGo: (id: string) => void;
  reduced: boolean;
}) {
  const e = entry(id);
  const st = STATIONS.find((s) => s.id === id)!;
  const idx = ENTRIES.findIndex((x) => x.id === id);
  const prev = ENTRIES[idx - 1], next = ENTRIES[idx + 1];
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    ref.current?.scrollTo(0, 0);
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.preventDefault();
        onClose();
      } else if (ev.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])");
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (ev.shiftKey && document.activeElement === a) {
          ev.preventDefault();
          z.focus();
        } else if (!ev.shiftKey && document.activeElement === z) {
          ev.preventDefault();
          a.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id, onClose]);

  return (
    <div className="px-scrim" onPointerDown={(ev) => ev.target === ev.currentTarget && onClose()}>
      <div
        className={`px-card zone-${st.zone} kind-${e.kind}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="px-card-title"
        key={id}
      >
        <div className="px-plate">{e.place}</div>
        <button ref={closeRef} type="button" className="px-x" onClick={onClose} aria-label="Close and keep walking">
          <span aria-hidden="true">×</span>
        </button>
        <div className="px-scroll" ref={ref}>
          <header className="px-head">
            <Portrait />
            <div>
              <h2 id="px-card-title">{e.title}</h2>
              <div className="px-meta">{e.meta}</div>
            </div>
          </header>

          <div className="px-say">
            {e.say.map((t, i) => (i === 0 ? <Typed key={i} text={t} go={!reduced} /> : <p key={i} className="px-line">{t}</p>))}
          </div>

          {id === "cache" && <VendingDemo />}
          {id === "tracker" && <PostDemo />}
          {id === "board" && <TimelineChart />}

          {e.stats && (
            <dl className="px-stats">
              {e.stats.map((s) => (
                <div key={s.l}>
                  <dt>{s.v}</dt>
                  <dd>{s.l}</dd>
                </div>
              ))}
            </dl>
          )}

          {e.how && (
            <>
              <h3 className="px-h3">{e.howTitle}</h3>
              <ol className="px-how">
                {e.how.map((h, i) => (
                  <li key={h.h}>
                    <span className="px-num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>
                      <b>{h.h}</b>
                      <p>{h.t}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}

          {e.stack && (
            <ul className="px-chips" aria-label="Stack">
              {e.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}

          {e.note && <p className="px-note">{e.note}</p>}

          {e.links && (
            <div className="px-links">
              {e.links.map((l) => (
                <a
                  key={l.href}
                  className="px-btn"
                  href={l.href}
                  {...(l.href.startsWith("http") || l.href.endsWith(".pdf") ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  {l.label} <span aria-hidden="true">↗</span>
                </a>
              ))}
              {id === "contact" && (
                <a className="px-btn is-ghost" href="/plain/">
                  Plain view
                </a>
              )}
            </div>
          )}
        </div>
        <footer className="px-foot">
          {prev ? (
            <button type="button" className="px-nav" onClick={() => onGo(prev.id)}>
              <span aria-hidden="true">◀</span> <span className="px-nav-t">{prev.title}</span>
            </button>
          ) : (
            <span />
          )}
          <button type="button" className="px-nav is-mid" onClick={onClose}>
            Keep walking <kbd>Esc</kbd>
          </button>
          {next ? (
            <button type="button" className="px-nav is-next" onClick={() => onGo(next.id)}>
              <span className="px-nav-t">Next: {next.title}</span> <span aria-hidden="true">▶</span>
            </button>
          ) : (
            <a className="px-nav is-next" href={`mailto:${ME.email}`}>
              Email me <span aria-hidden="true">▶</span>
            </a>
          )}
        </footer>
      </div>
    </div>
  );
}
