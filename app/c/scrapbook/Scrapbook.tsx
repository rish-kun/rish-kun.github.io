"use client";

import { useEffect, useRef, useState } from "react";
import { links } from "@/lib/site";

/* ───────── picking things up ─────────
   Anything with data-drag can be dragged with a mouse or pen. It uses the
   individual `translate` property so each piece keeps its own rotation. */
function useDesk(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let z = 20;
    let cur: { n: HTMLElement; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null = null;

    const down = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      const t = e.target as HTMLElement;
      if (t.closest("a, button, input")) return;
      const n = t.closest<HTMLElement>("[data-drag]");
      if (!n) return;
      cur = { n, sx: e.clientX, sy: e.clientY, ox: Number(n.dataset.x || 0), oy: Number(n.dataset.y || 0), moved: false };
      n.style.zIndex = String(++z);
      n.classList.add("is-held");
      n.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!cur) return;
      const x = cur.ox + e.clientX - cur.sx;
      const y = cur.oy + e.clientY - cur.sy;
      cur.n.dataset.x = String(x);
      cur.n.dataset.y = String(y);
      cur.n.style.translate = `${x}px ${y}px`;
    };
    const up = () => {
      cur?.n.classList.remove("is-held");
      cur = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    // Pieces settle onto the desk as they scroll into view.
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.12 },
    );
    el.querySelectorAll("[data-land]").forEach((n) => io.observe(n));
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      io.disconnect();
    };
  }, [root]);
}

const Tape = ({ at }: { at: string }) => <i className="sb-tape" data-at={at} aria-hidden />;

const CHIPS: [string, string][] = [
  ["h", "paper"], ["i", "teal"], [",", "kraft"], [" ", ""],
  ["I", "coral"], ["’", "paper"], ["m", "ink"], [" ", "br"],
  ["R", "sun"], ["i", "paper"], ["s", "teal"], ["h", "kraft"], ["i", "coral"], ["t", "ink"], [".", "sun"],
];

export default function Scrapbook() {
  const root = useRef<HTMLDivElement>(null);
  useDesk(root);

  return (
    <div className="sb-desk" ref={root}>
      <nav className="sb-nav" aria-label="Main">
        <a className="sb-dymo" href="#semantic-cache">
          PROJECTS
        </a>
        <a className="sb-dymo" href={links.resume} target="_blank" rel="noopener">
          RESUME.PDF
        </a>
        <a className="sb-dymo" href="#write">
          SAY HI
        </a>
      </nav>

      {/* ───────── first screen ───────── */}
      <header className="sb-hero">
        <h1 className="sb-chips" aria-label="hi, I’m Rishit.">
          {CHIPS.map(([ch, c], i) =>
            ch === " " ? (
              <span key={i} className={c === "br" ? "sb-chip-br" : "sb-chip-sp"} aria-hidden />
            ) : (
              <span key={i} className="sb-chip" data-c={c} style={{ ["--i" as string]: i }} aria-hidden>
                {ch}
              </span>
            ),
          )}
        </h1>

        <div className="sb-say sb-paper" data-drag data-tear>
          <Tape at="tl" />
          <p>
            I build backends, the infrastructure they run on, and AI agents with guardrails and evals.
          </p>
          <small>Computer science at BITS Pilani, 2024–2028</small>
        </div>

        <figure className="sb-polaroid" data-drag>
          <Tape at="top" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/avatar.jpeg" alt="Rishit Verma" width={220} height={220} draggable={false} />
          <figcaption>that&apos;s me</figcaption>
        </figure>

        <div className="sb-tag" data-drag>
          <i className="sb-tag-hole" aria-hidden />
          <p className="sb-tag-route">
            <b>TOKYO</b>
            <svg viewBox="0 0 60 14" aria-hidden>
              <path d="M2 7h52M48 2l7 5-7 5" />
            </svg>
            <b>PILANI</b>
          </p>
          <p className="sb-tag-note">
            grew up in Tokyo (my family&apos;s still there). now on campus in Rajasthan.
          </p>
        </div>

        <div className="sb-sticky" data-drag data-c="yellow">
          <b>right now</b>
          exploring agentic engineering + MLOps
        </div>

        <span className="sb-sticker" data-drag aria-label="1 of 9 CoSTAAns, APOGEE '27">
          <svg viewBox="0 0 120 120" aria-hidden>
            <path d="M60 4l11 9 14-3 6 13 13 6-3 14 9 11-9 11 3 14-13 6-6 13-14-3-11 9-11-9-14 3-6-13-13-6 3-14-9-11 9-11-3-14 13-6 6-13 14 3z" />
          </svg>
          <b>1 of 9</b>
          <small>CoSTAAns</small>
          <small>APOGEE ’27</small>
        </span>

        <FestTicket />

        <p className="sb-hint" aria-hidden>
          psst: everything on this desk can be picked up
          <svg viewBox="0 0 70 40">
            <path d="M4 6c18 2 40 8 56 26M50 30l11 3 1-12" />
          </svg>
        </p>
      </header>

      {/* ───────── flagship: semantic-cache ───────── */}
      <section className="sb-lab" id="semantic-cache">
        <div className="sb-lab-head">
          <span className="sb-masking">semantic-cache</span>
          <p className="sb-hand sb-lab-intro">
            A cache I wrote in C++20 that sits in front of an LLM API. It tries an exact match first, then a
            nearest-neighbour scan over prompt embeddings. On a miss it calls the model and remembers the answer.
          </p>
        </div>

        <Printout />

        <div className="sb-lab-side">
          <div className="sb-sketch sb-kraft" data-drag data-land>
            <Tape at="tr" />
            <svg viewBox="0 0 360 236" role="img" aria-label="Sketch of the request path: exact match, then SIMD scan, then the LLM">
              <g className="sk-line">
                <path d="M14 36c18-3 36-2 52 0M60 30l8 6-8 6" />
                <rect x="74" y="16" width="150" height="40" rx="4" />
                <path d="M226 36c18-2 36-1 52 1M272 31l8 6-8 5" />
                <path d="M148 58c1 12-1 20 0 32M142 84l6 8 6-8" />
                <rect x="74" y="94" width="150" height="50" rx="4" />
                <path d="M226 118c18-2 36-1 52 1M272 113l8 6-8 5" />
                <path d="M148 146c1 12-1 18 0 30M142 170l6 8 6-8" />
                <rect x="40" y="180" width="218" height="42" rx="4" />
              </g>
              <text x="8" y="24">prompt</text>
              <text x="92" y="42" className="sk-b">exact match?</text>
              <text x="230" y="22" className="sk-s">hit: 0.00 ms</text>
              <text x="288" y="42" className="sk-b">answer</text>
              <text x="158" y="80" className="sk-s">miss</text>
              <text x="92" y="116" className="sk-b">embed, then a</text>
              <text x="92" y="135" className="sk-b">SIMD scan</text>
              <text x="230" y="104" className="sk-s">close enough</text>
              <text x="288" y="124" className="sk-b">answer</text>
              <text x="158" y="168" className="sk-s">miss</text>
              <text x="56" y="207" className="sk-b">call the LLM, index it</text>
            </svg>
          </div>

          <div className="sb-negs" data-drag data-land>
            <div className="sb-card">sort a list in Python</div>
            <div className="sb-card">sort a list in C++</div>
            <i className="sb-clip" aria-hidden />
            <span className="sb-stamp">HARD NEGATIVE</span>
            <p className="sb-hand">
              same words, different answer. 50 of these hide in my 190-prompt eval set, so a threshold sweep
              can&apos;t quietly pick a setting that serves wrong answers.
            </p>
          </div>

          <div className="sb-hangtag" data-drag data-land>
            <i className="sb-tag-hole" aria-hidden />
            <b>EVICTION · Greedy-Dual-Size</b>
            <code>
              priority = inflation
              <br />
              &nbsp;&nbsp;+ replacement_cost / size_bytes
            </code>
            <p className="sb-hand">answers that were slow or expensive to generate outlive big, cheap ones.</p>
          </div>

          <div className="sb-crc" data-drag data-land>
            <svg viewBox="0 0 140 140" aria-hidden>
              <defs>
                <path id="sb-ring" d="M70 70m-52 0a52 52 0 1 1 104 0a52 52 0 1 1-104 0" />
              </defs>
              <circle cx="70" cy="70" r="64" />
              <circle cx="70" cy="70" r="40" />
              <text>
                <textPath href="#sb-ring">SNAPSHOT v1 · LITTLE-ENDIAN · ATOMIC RENAME · </textPath>
              </text>
            </svg>
            <b>CRC-32</b>
            <small>checked</small>
          </div>
          <p className="sb-hand sb-crc-note" data-land>
            snapshots go temp file → fsync → atomic rename. a corrupt one is left alone, never overwritten.
          </p>

          <div className="sb-sticky" data-drag data-land data-c="pink">
            <b>what I don&apos;t claim</b>
            a semantic hit rate. none of the three local embedding models I tested cleared my own bar (zero false
            hits, 20% recall on held-out prompts), so that number isn&apos;t on my resume.
          </div>

          <a className="sb-dymo sb-dymo-lg" href="https://github.com/rish-kun/semantic-cache" target="_blank" rel="noopener">
            READ THE CODE ↗
          </a>
        </div>
      </section>

      {/* ───────── the rest of the drawer ───────── */}
      <section className="sb-drawer" id="more">
        <div className="sb-lab-head">
          <span className="sb-masking">also in the drawer</span>
          <p className="sb-hand sb-lab-intro">The rest would get the same treatment. A few that are already cut out:</p>
        </div>

        <div className="sb-drawer-grid">
          <Receipt />

          <div className="sb-timecard" data-drag data-land>
            <header>
              <b>TIME CARD</b>
              <span>claude-tracker · cctrack</span>
            </header>
            <table>
              <tbody>
                <tr>
                  <th>IN</th>
                  <td>Rust CLI reads Claude Code transcripts on the laptop</td>
                </tr>
                <tr>
                  <th>OUT</th>
                  <td>token counts, model, speed. nothing else.</td>
                </tr>
                <tr>
                  <th>TO</th>
                  <td>Go API · Postgres · React dashboard</td>
                </tr>
                <tr>
                  <th>GATE</th>
                  <td>Claude Code plugin: no login, no session</td>
                </tr>
              </tbody>
            </table>
            <span className="sb-stamp sb-stamp-blue">PROMPTS NOT COLLECTED</span>
            <p className="sb-hand">my team shares Claude plans. this is how we see where they go.</p>
            <a href="https://github.com/rish-kun/claude-tracker" target="_blank" rel="noopener">
              github.com/rish-kun/claude-tracker ↗
            </a>
          </div>

          <div className="sb-cassette" data-drag data-land>
            <div className="sb-cassette-label">
              <b>Hushnote</b>
              <span>side A · recorded on-device</span>
            </div>
            <div className="sb-reels" aria-hidden>
              <i />
              <u />
              <i />
            </div>
            <p>
              a meeting notebook for Apple Silicon Macs. transcribes and labels speakers locally, and throws out
              any summary line it can&apos;t cite.
            </p>
          </div>

          <div className="sb-keytag" data-drag data-land>
            <i className="sb-tag-hole" aria-hidden />
            <b>5,000+</b>
            <span>students, one hostel allocation</span>
            <p className="sb-hand">I modelled it as a multiple-knapsack problem.</p>
          </div>

          <div className="sb-clipping" data-drag data-land>
            <small>CLASSIFIEDS · OCT 2026</small>
            <b>Openlane</b>
            <p>
              An eligibility-aware job and internship finder on live employer inventories. Solo. 579 commits in
              one month, the biggest single bar on my commit timeline. Private for now.
            </p>
          </div>
        </div>
      </section>

      {/* ───────── contact ───────── */}
      <section className="sb-write" id="write">
        <div className="sb-postcard" data-drag data-land>
          <div className="sb-postcard-msg">
            <p className="sb-hand">
              If you&apos;re hiring for backend, infrastructure or agent work, or you just want to argue about
              eval sets, write to me.
            </p>
            <p className="sb-hand sb-sign">Rishit</p>
          </div>
          <div className="sb-postcard-addr">
            <span className="sb-poststamp" aria-hidden>
              <svg viewBox="0 0 40 40">
                <circle cx="20" cy="15" r="7" />
                <path d="M2 34c8-10 14-10 20-4s10 4 16-4v14H2z" />
              </svg>
            </span>
            <a href={links.mailto}>{links.email}</a>
            <a href={links.github} target="_blank" rel="noopener">
              github.com/rish-kun
            </a>
            <a href={links.linkedin} target="_blank" rel="noopener">
              linkedin.com/in/rish-kun
            </a>
            <a href={links.resume} target="_blank" rel="noopener">
              resume.pdf
            </a>
          </div>
        </div>
        <p className="sb-foot">
          The only real photo here is the polaroid. Everything else is drawn in CSS and SVG.
        </p>
      </section>
    </div>
  );
}

/* ───────── fest ticket with a live entry code ───────── */
function FestTicket() {
  const [code, setCode] = useState<{ digits: string; left: number } | null>(null);
  useEffect(() => {
    const tick = () => {
      const t = Date.now() / 1000;
      const step = Math.floor(t / 30);
      // Not a real TOTP secret. A hash of the 30-second window, so it rolls like one.
      let h = (step * 2654435761) >>> 0;
      h = (h ^ (h >>> 15)) >>> 0;
      h = Math.imul(h, 2246822519) >>> 0;
      h = (h ^ (h >>> 13)) >>> 0;
      setCode({ digits: String(h % 1000000).padStart(6, "0"), left: 30 - (t % 30) });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="sb-ticket" data-drag>
      <div className="sb-ticket-main">
        <small>BITS PILANI · FEST BACKEND · 2025–2026</small>
        <b>OASIS × APOGEE</b>
        <p className="sb-ticket-big">
          <span>₹2 Cr+ handled</span>
          <span>6,000+ people</span>
        </p>
        <ul>
          <li>100+ events</li>
          <li>50,000+ QR entry requests</li>
          <li>50,000+ food orders</li>
          <li>10,000+ emails</li>
        </ul>
        <p className="sb-hand sb-ticket-note">I ran the backend for our fests: registration, payments, and the gate.</p>
      </div>
      <div className="sb-ticket-stub">
        <small>ENTRY CODE · TOTP</small>
        <b>{code ? `${code.digits.slice(0, 3)} ${code.digits.slice(3)}` : "··· ···"}</b>
        <i aria-hidden>
          <u style={{ transform: `scaleX(${code ? code.left / 30 : 1})` }} />
        </i>
        <small>{code ? `rolls in ${Math.ceil(code.left)}s` : " "}</small>
        <span className="sb-barcode" aria-hidden />
      </div>
    </div>
  );
}

/* ───────── the benchmark printout ───────── */
const BENCH: [string, number, number, string, string][] = [
  ["10,000 × 768", 3277, 1097, "2.99×", "26.1 GiB/s"],
  ["100,000 × 768", 32714, 10943, "2.99×", "26.1 GiB/s"],
  ["10,000 × 1536", 7438, 2740, "2.71×", "20.9 GiB/s"],
  ["100,000 × 1024", 46691, 16335, "2.86×", "23.4 GiB/s"],
];
const us = (n: number) => n.toLocaleString("en-US");

function Printout() {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "running" | "done">("idle");
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-printing");
          io.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const run = () => {
    setState("running");
    // Give the "scanning" line a frame to paint before the main thread gets busy.
    setTimeout(() => {
      const N = 10000;
      const D = 768;
      const store = new Float32Array(N * D);
      const q = new Float32Array(D);
      let s = 0x9e3779b9;
      const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296) * 2 - 1;
      for (let i = 0; i < store.length; i++) store[i] = rnd();
      for (let i = 0; i < D; i++) q[i] = rnd();
      let best = Infinity;
      let sink = 0;
      for (let rep = 0; rep < 5; rep++) {
        const t0 = performance.now();
        let top = -Infinity;
        for (let r = 0; r < N; r++) {
          let dot = 0;
          const off = r * D;
          for (let j = 0; j < D; j++) dot += store[off + j] * q[j];
          if (dot > top) top = dot;
        }
        sink += top;
        best = Math.min(best, performance.now() - t0);
      }
      void sink;
      setMs(best);
      setState("done");
    }, 380);
  };

  return (
    <div className="sb-printout" ref={ref} data-drag>
      <div className="sb-holes" aria-hidden />
      <div className="sb-print-body">
        <p className="pr-row pr-head" style={{ ["--r" as string]: 0 }}>
          <b>LLMCACHE</b> bench_vector_scan <span>PAGE 1</span>
        </p>
        <p className="pr-row pr-dim" style={{ ["--r" as string]: 1 }}>
          Apple Silicon MacBook Air · Apple Clang 21 · Release · NEON kernel
          <br />
          10 repetitions per cell · median CPU time · same store, same query, same seed
        </p>
        <table className="pr-row" style={{ ["--r" as string]: 2 }}>
          <thead>
            <tr>
              <th>store × dim</th>
              <th>scalar</th>
              <th>SIMD</th>
              <th>speedup</th>
              <th className="pr-wide">throughput</th>
            </tr>
          </thead>
          <tbody>
            {BENCH.map(([n, a, b, x, g], i) => (
              <tr key={n}>
                <td>{n}</td>
                <td>{us(a)} µs</td>
                <td>{us(b)} µs</td>
                <td>{i === 1 ? <span className="pr-circled">{x}</span> : x}</td>
                <td className="pr-wide">{g}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sb-hand pr-pen pr-pen-red">
          <svg viewBox="0 0 50 30" aria-hidden>
            <path d="M46 26C34 26 16 20 6 6M4 16L5 5l11 3" />
          </svg>
          only the dot-product kernel changed.
        </p>

        <div className="pr-row pr-bars" style={{ ["--r" as string]: 3 }} aria-label="100,000 by 768: scalar 32.7 ms, SIMD 10.9 ms">
          <span>scalar</span>
          <i style={{ ["--w" as string]: 1 }} />
          <em>32.7 ms</em>
          <span>SIMD</span>
          <i style={{ ["--w" as string]: 10943 / 32714 }} data-simd />
          <em>10.9 ms</em>
        </div>
        <p className="sb-hand pr-pen pr-pen-blue">
          100,000 vectors in ~11 ms. embedding the prompt takes 90–100 ms, so search isn&apos;t the bottleneck.
          that&apos;s why I kept the flat store and didn&apos;t reach for an approximate index.
        </p>

        <p className="pr-row pr-dim" style={{ ["--r" as string]: 4 }}>
          FlatVectorStore: one contiguous row-major block of floats. Holds 26.3 to 26.4 GiB/s from 1,000 to 100,000
          vectors.
        </p>

        <div className="pr-row pr-run" style={{ ["--r" as string]: 5 }}>
          <button onClick={run} disabled={state === "running"}>
            {state === "idle" ? "▶ RUN A SCAN ON THIS MACHINE" : state === "running" ? "SCANNING…" : "↻ RUN IT AGAIN"}
          </button>
          <p aria-live="polite">
            {state === "idle" && <>10,000 × 768 floats, plain scalar JavaScript, right here in your browser.</>}
            {state === "running" && <>filling 7,680,000 floats, then best of 5 passes…</>}
            {state === "done" && ms !== null && (
              <>
                your browser · scalar JS · 10,000 × 768 · best of 5: <b>{ms.toFixed(2)} ms</b>
                <br />
                my NEON kernel, same shape, on my laptop: <b>1.10 ms</b> ({(ms / 1.097).toFixed(1)}× quicker)
              </>
            )}
          </p>
        </div>
        {state === "done" && (
          <p className="sb-hand pr-pen pr-pen-red pr-pen-inline">
            different machines, so this is a vibe and not a benchmark. the table above is the real one.
          </p>
        )}
      </div>
      <div className="sb-holes" aria-hidden />
    </div>
  );
}

/* ───────── DealProof receipt ───────── */
function Receipt() {
  const [sent, setSent] = useState(0);
  return (
    <div className="sb-receipt" data-drag data-land data-sent={sent > 0}>
      <p className="rc-c">
        <b>DEALPROOF</b>
        <br />
        claim ledger
        <br />
        ContextCon 05
      </p>
      <p className="rc-rule" />
      <dl>
        <div>
          <dt>entity identity</dt>
          <dd>confirmed first</dd>
        </div>
        <div>
          <dt>seller claims vs</dt>
          <dd>Crustdata + web</dd>
        </div>
        <div>
          <dt>every claim gets</dt>
          <dd>a cited status</dd>
        </div>
      </dl>
      <ul className="rc-status">
        <li>
          <i data-s="ok" /> supported
        </li>
        <li>
          <i data-s="no" /> contradicted
        </li>
        <li>
          <i data-s="q" /> cannot_verify
        </li>
        <li>
          <i data-s="na" /> not_checked
        </li>
      </ul>
      <p className="rc-rule" />
      <dl>
        <div>
          <dt>final verdict by</dt>
          <dd>policy rules</dd>
        </div>
        <div>
          <dt>(not LLM judgment)</dt>
          <dd />
        </div>
        <div>
          <dt>pytest tests</dt>
          <dd>~770</dd>
        </div>
        <div>
          <dt>worker leases</dt>
          <dd>60 s</dd>
        </div>
        <div>
          <dt>credit budget</dt>
          <dd>per case</dd>
        </div>
      </dl>
      <p className="rc-rule" />
      <dl className="rc-total">
        <div>
          <dt>SELLER EMAIL</dt>
          <dd>{sent ? "SENT ×1" : "ON HOLD"}</dd>
        </div>
      </dl>
      <p className="rc-c rc-small">
        {sent === 0 && "needs a named human to approve"}
        {sent === 1 && "approved by: you. sent once."}
        {sent > 1 && `still sent once. it's idempotent. (you pressed ${sent} times)`}
      </p>
      <button onClick={() => setSent((n) => n + 1)}>{sent ? "approve again?" : "approve outreach"}</button>
      {sent > 0 && <span className="sb-stamp rc-stamp">APPROVED</span>}
      <p className="rc-c rc-small">
        <a href="https://github.com/rish-kun/contextcon" target="_blank" rel="noopener">
          github.com/rish-kun/contextcon
        </a>
      </p>
      <span className="sb-barcode" aria-hidden />
    </div>
  );
}
