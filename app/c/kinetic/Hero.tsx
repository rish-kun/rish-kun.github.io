"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { monthLabel, total, type Timeline } from "@/lib/timeline";

const WIDE = ["I build backends, the", "infrastructure they run", "on, and AI agents with", "guardrails and evals."];
const NARROW = ["I build", "backends, the", "infrastructure", "they run on,", "and AI agents", "with guardrails", "and evals."];

const SWELL = 51; // how far the width axis opens under the cursor
const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Glyph = { el: HTMLSpanElement; mi: number; w: number; cx: number; cy: number; f: number; last: string };

export function weightFor(commits: number, max: number): number {
  if (commits <= 0) return 100;
  return Math.round(100 + 900 * Math.pow(Math.log1p(commits) / Math.log1p(max), 1.15));
}

export default function Hero({ timeline, reduced }: { timeline: Timeline; reduced: boolean }) {
  // months from the first commit onward
  const months = useMemo(() => {
    const first = timeline.months.findIndex((m) => m.total > 0);
    return timeline.months.slice(Math.max(0, first));
  }, [timeline]);
  const max = useMemo(() => Math.max(1, ...months.map((m) => m.total)), [months]);

  const [narrow, setNarrow] = useState(false);
  const [active, setActive] = useState<number>(months.length - 1);
  const lines = narrow ? NARROW : WIDE;
  const count = useMemo(() => lines.join("").replace(/ /g, "").length, [lines]);

  const rootRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const glyphs = useRef<Glyph[]>([]);
  const live = useRef({ px: -1e4, py: -1e4, inside: false, head: 0, size: 80, born: 0, visible: true });

  // letter index -> month index, spread evenly over the whole history
  const monthOf = (i: number) => Math.round((i * (months.length - 1)) / Math.max(1, count - 1));

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // collect glyphs, fit the type to the column, cache where each letter sits
  useIsoLayout(() => {
    const head = headRef.current;
    if (!head) return;
    const base = narrow ? 74 : 100;
    const els = Array.from(head.querySelectorAll<HTMLSpanElement>("[data-g]"));
    glyphs.current = els.map((el, i) => {
      const mi = monthOf(i);
      return { el, mi, w: weightFor(months[mi]?.total ?? 0, max), cx: 0, cy: 0, f: 0, last: "" };
    });
    const fit = () => {
      // measure at final weights
      glyphs.current.forEach((g) => (g.el.style.fontVariationSettings = `"wght" ${g.w}, "wdth" ${base}, "GRAD" 0`));
      head.style.fontSize = "100px";
      let widest = 1;
      head.querySelectorAll<HTMLElement>(".kn-line").forEach((l) => (widest = Math.max(widest, l.offsetWidth)));
      const room = head.parentElement!.clientWidth;
      const byWidth = (100 * room * (narrow ? 0.97 : 0.9)) / widest;
      const byHeight = (window.innerHeight * (narrow ? 0.5 : 0.52)) / (lines.length * 0.93);
      const size = Math.min(byWidth, byHeight);
      head.style.fontSize = `${size.toFixed(1)}px`;
      live.current.size = size;
      const sy = window.scrollY;
      glyphs.current.forEach((g) => {
        const r = g.el.getBoundingClientRect();
        g.cx = r.left + r.width / 2;
        g.cy = r.top + sy + r.height / 2;
        g.last = "";
      });
    };
    fit();
    document.fonts?.ready.then(fit).catch(() => {});
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [narrow, months, max]);

  // the loop: intro, cursor lens, playhead, scroll
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const st = live.current;
    const base = narrow ? 74 : 100;
    st.born = performance.now();
    st.head = 0;

    if (reduced) {
      glyphs.current.forEach((g) => (g.el.style.fontVariationSettings = `"wght" ${g.w}, "wdth" ${base}, "GRAD" 0`));
      return;
    }

    let raf = 0;
    let lastStep = 0;
    let lastActive = -1;
    const io = new IntersectionObserver((es) => (st.visible = es[0].isIntersecting), { threshold: 0 });
    io.observe(root);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!st.visible) return;
      const gs = glyphs.current;
      const sy = window.scrollY;
      const s = Math.min(1, Math.max(0, sy / (window.innerHeight * 0.75)));
      const R = st.size * 1.5;
      const age = now - st.born;

      // playhead walks through the months when nobody is pointing at the type
      if (!st.inside && age > 1700 && now - lastStep > 150) {
        lastStep = now;
        st.head = (st.head + 1) % months.length;
      }

      let near = -1;
      let nearD = st.size * 0.8;
      for (let i = 0; i < gs.length; i++) {
        const g = gs[i];
        let target = 0;
        if (st.inside) {
          const d = Math.hypot(g.cx - st.px, g.cy - sy - st.py);
          target = Math.exp(-(d * d) / (R * R));
          if (d < nearD) {
            nearD = d;
            near = g.mi;
          }
        } else if (age > 1700) {
          const dm = g.mi - st.head;
          target = Math.exp(-(dm * dm) / 3) * 0.5;
        }
        g.f += (target - g.f) * 0.16;
        // history plays in, left to right
        const t = Math.min(1, Math.max(0, (age - 150 - i * 16) / 620));
        const e = 1 - Math.pow(1 - t, 3);
        const w = 100 + (g.w - 100) * e;
        const wd = base + SWELL * g.f - (base - 28) * s;
        const v = `"wght" ${w.toFixed(0)}, "wdth" ${wd.toFixed(1)}, "GRAD" ${(g.f * 110).toFixed(0)}`;
        if (v !== g.last) {
          g.el.style.fontVariationSettings = v;
          g.last = v;
        }
      }
      const a = st.inside ? near : age > 1700 ? st.head : -1;
      if (a >= 0 && a !== lastActive) {
        lastActive = a;
        setActive(a);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [narrow, months, max, reduced]);

  const point = (e: React.PointerEvent) => {
    live.current.px = e.clientX;
    live.current.py = e.clientY;
    live.current.inside = true;
  };
  const leave = () => {
    live.current.inside = false;
    live.current.head = active;
  };

  const m = months[Math.min(active, months.length - 1)];
  const top = m ? [...m.groups].sort((a, b) => b.commits - a.commits).slice(0, 3) : [];
  let gi = -1;

  return (
    <section className="kn-hero" ref={rootRef}>
      <header className="kn-top">
        <span className="kn-name">Rishit Verma</span>
        <nav>
          <a href="#work">Work</a>
          <a href="https://github.com/rish-kun">GitHub</a>
          <a href="/resume.pdf">Resume</a>
          <a href="mailto:mail.rishit.verma@gmail.com">Email</a>
        </nav>
      </header>

      <div className="kn-stagehead">
        <p className="kn-intro">
          I'm Rishit. I grew up in Tokyo, and I study computer science at BITS Pilani.
        </p>
        <div
          className="kn-headwrap"
          onPointerMove={point}
          onPointerDown={point}
          onPointerLeave={leave}
          onPointerCancel={leave}
        >
          <h1 ref={headRef} className="kn-head" aria-label={WIDE.join(" ")}>
            {lines.map((line, li) => (
              <span className="kn-line" key={`${narrow}-${li}`} aria-hidden>
                {line.split("").map((ch, ci) => {
                  if (ch === " ") return <span key={ci}> </span>;
                  gi++;
                  const mi = monthOf(gi);
                  return (
                    <span key={ci} data-g className={mi === active ? "is-on" : undefined}>
                      {ch}
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>
        </div>
      </div>

      <div className="kn-meter">
        <p className="kn-readout" aria-live="off">
          <b>{m ? monthLabel(m.month, true) : ""}</b>
          <span className="kn-num">
            {m ? (m.total === 0 ? "nothing" : `${m.total.toLocaleString("en-US")} ${m.total === 1 ? "commit" : "commits"}`) : ""}
          </span>
          <span className="kn-groups">
            {top.map((g) => (
              <i key={g.label}>
                {g.label} {g.commits}
              </i>
            ))}
          </span>
        </p>
        <div
          className="kn-strip"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const i = Math.min(months.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * months.length)));
            live.current.inside = false;
            live.current.head = i;
            live.current.born = Math.min(live.current.born, performance.now() - 5000);
            setActive(i);
          }}
        >
          {months.map((mo, i) => (
            <i
              key={mo.month}
              className={i === active ? "is-on" : undefined}
              style={{ height: `${Math.max(3, Math.sqrt(mo.total / max) * 100)}%` }}
            >
              {mo.month.endsWith("-01") && <em>{mo.month.slice(0, 4)}</em>}
            </i>
          ))}
        </div>
        <p className="kn-legend">
          That sentence is set in my commit history: {count} letters across {months.length} months, so roughly a letter a
          month since {months[0] ? monthLabel(months[0].month, true) : ""}. The heavier a letter, the more I shipped;{" "}
          {total(months.map((x) => ({ month: x.month, commits: x.total }))).toLocaleString("en-US")} commits in all.
        </p>
      </div>
    </section>
  );
}
