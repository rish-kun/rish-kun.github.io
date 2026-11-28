"use client";

import { useEffect, useRef, useState } from "react";

const SCENES = ["semantic-cache", "exact match", "the scan", "hard negatives", "eviction", "snapshots"];

const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * One pinned stage, six scenes. Scroll position is the only clock: each scene gets a
 * --t from 0 to 1 and the type's weight and width axes are computed from it in CSS.
 */
export default function Sequence({ reduced }: { reduced: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const scenes = useRef<(HTMLElement | null)[]>([]);
  const counter = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (reduced) {
      scenes.current.forEach((s) => s?.style.setProperty("--t", "1"));
      if (counter.current) counter.current.textContent = "100,000";
      return;
    }
    let raf = 0;
    let lastIdx = -1;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
      const pos = p * SCENES.length;
      const idx = Math.min(SCENES.length - 1, Math.floor(pos));
      scenes.current.forEach((s, i) => {
        if (!s) return;
        const t = Math.min(1, Math.max(0, pos - i));
        const last = i === SCENES.length - 1;
        const o = (i === 0 ? 1 : ss(0, 0.1, t)) * (last ? 1 : 1 - ss(0.9, 1, t));
        const on = i === idx || (o > 0.01 && t > 0 && t < 1);
        s.style.setProperty("--t", t.toFixed(4));
        s.style.opacity = on ? o.toFixed(3) : "0";
        s.style.visibility = on ? "visible" : "hidden";
        if (i === 2 && counter.current) {
          const n = Math.round(100000 * ss(0.05, 0.4, t));
          counter.current.textContent = n.toLocaleString("en-US");
        }
      });
      if (idx !== lastIdx) {
        lastIdx = idx;
        setCurrent(idx);
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const ref = (i: number) => (el: HTMLElement | null) => {
    scenes.current[i] = el;
  };

  return (
    <div
      className={`kn-seq ${reduced ? "is-static" : ""}`}
      id="work"
      ref={wrap}
      style={{ ["--n" as string]: SCENES.length }}
    >
      <div className="kn-stage">
        <ol className="kn-rail" aria-hidden>
          {SCENES.map((s, i) => (
            <li key={s} className={i === current ? "is-on" : undefined}>
              <span>{String(i).padStart(2, "0")}</span> {s}
            </li>
          ))}
        </ol>

        {/* 0 · title */}
        <section className="kn-scene sc-title" ref={ref(0)}>
          <p className="kn-eyebrow">Project 01 · C++20 · the one I know line by line</p>
          <h2 className="kn-title">semantic-cache</h2>
          <p className="kn-say">
            A cache that sits in front of an LLM API, so I never pay twice for the same question.
          </p>
        </section>

        {/* 1 · exact match */}
        <section className="kn-scene sc-exact" ref={ref(1)}>
          <p className="kn-eyebrow">01 · exact match first</p>
          <div className="kn-pair">
            <p className="kn-q q-a">What is a mutex in C++?</p>
            <p className="kn-q q-b">
              <span className="raw">what   IS a MUTEX in c++?</span>
              <span className="norm">what is a mutex in c++?</span>
            </p>
          </div>
          <p className="kn-hit">
            HIT <span>0.00 ms</span>
          </p>
          <p className="kn-say">
            Step one is boring on purpose. I normalise the text and look for the same question. If it's there, the
            answer comes back before the model is even asked.
          </p>
        </section>

        {/* 2 · scan */}
        <section className="kn-scene sc-scan" ref={ref(2)}>
          <p className="kn-eyebrow">02 · then scan everything</p>
          <p className="kn-count">
            <span ref={counter}>100,000</span> <i>×</i> 768
          </p>
          <p className="kn-sub">embeddings, in one contiguous block of floats</p>
          <div className="kn-race">
            <div className="lane l-scalar">
              <b>scalar</b>
              <span>32,714 µs</span>
            </div>
            <div className="lane l-neon">
              <b>NEON</b>
              <span>10,943 µs</span>
            </div>
            <p className="kn-x">
              2.99<i>×</i>
            </p>
          </div>
          <p className="kn-say">
            Measured on my MacBook Air, Release build. About 11 ms to check every stored answer, against the 90–100 ms
            it takes to embed the question. Search isn't the bottleneck, so I kept it simple.
          </p>
        </section>

        {/* 3 · hard negatives */}
        <section className="kn-scene sc-neg" ref={ref(3)}>
          <p className="kn-eyebrow">03 · close is not the same</p>
          <div className="kn-neg">
            <p>
              <span className="same">sort a list in </span>
              <span className="diff">Python</span>
            </p>
            <p>
              <span className="same">sort a list in </span>
              <span className="diff">C++</span>
            </p>
          </div>
          <dl className="kn-facts">
            <div>
              <dt>190</dt>
              <dd>labelled prompts</dd>
            </div>
            <div>
              <dt>25</dt>
              <dd>clusters</dd>
            </div>
            <div>
              <dt>50</dt>
              <dd>hard negatives</dd>
            </div>
          </dl>
          <p className="kn-say">
            Almost the same words, a completely different answer. My eval set is built around pairs like this, because
            without them a threshold sweep happily picks a setting that serves wrong answers.
          </p>
        </section>

        {/* 4 · eviction */}
        <section className="kn-scene sc-evict" ref={ref(4)}>
          <p className="kn-eyebrow">04 · when memory runs out</p>
          <p className="kn-formula">
            priority = inflation + <b>replacement_cost</b> / <u>size_bytes</u>
          </p>
          <p className="kn-keep">Expensive answers stay.</p>
          <p className="kn-drop">Big, cheap ones go first.</p>
          <p className="kn-say">
            Greedy-Dual-Size eviction. An answer's cost is how long it took to generate plus how many tokens it used,
            and the memory budget it's held to is counted, not guessed.
          </p>
        </section>

        {/* 5 · snapshots */}
        <section className="kn-scene sc-snap" ref={ref(5)}>
          <p className="kn-eyebrow">05 · surviving a restart</p>
          <p className="kn-crc">CRC-32</p>
          <ol className="kn-chain">
            <li>temp file</li>
            <li>flush</li>
            <li>sync</li>
            <li>atomic rename</li>
          </ol>
          <p className="kn-say">
            Every snapshot is checksummed and swapped in atomically. If one ever comes back corrupt, the cache leaves
            it alone and stops saving, so the evidence is never overwritten.
          </p>
          <p className="kn-links">
            <a href="https://github.com/rish-kun/semantic-cache">Read the source ↗</a>
          </p>
        </section>
      </div>
    </div>
  );
}
