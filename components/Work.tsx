"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { STATES, POOL, layout, stateIndex, type Spec } from "@/lib/plate";
import { STEPS } from "@/lib/content";

const pct = (n: number) => `${((n / 12) * 100).toFixed(4)}%`;

type Placed = Spec & { hidden?: boolean };

function placeStyle(s: Placed, delay: number): CSSProperties {
  const style: Record<string, string | number> = { "--dl": `${delay}ms` };
  if (s.kind === "block") {
    style.left = `calc(${pct(s.x)} + var(--gap))`;
    style.top = `calc(${pct(s.y)} + var(--gap))`;
    style.width = `max(0px, calc(${pct(s.w)} - 2 * var(--gap)))`;
    style.height = `max(0px, calc(${pct(s.h)} - 2 * var(--gap)))`;
  } else if (s.kind === "dot") {
    const inset = Math.min(0.05, Math.min(s.w, s.h) * 0.09);
    style.left = pct(s.x + inset);
    style.top = pct(s.y + inset);
    style.width = pct(Math.max(0, s.w - inset * 2));
    style.height = pct(Math.max(0, s.h - inset * 2));
  } else {
    style.left = pct(s.x);
    style.top = pct(s.y);
    style.width = `max(${s.w > 0 ? 1 : 0}px, ${pct(s.w)})`;
    style.height = `max(${s.h > 0 ? 1 : 0}px, ${pct(s.h)})`;
  }
  style.opacity = s.hidden ? 0 : 1;
  if (s.vars) Object.assign(style, s.vars);
  return style as CSSProperties;
}

function Plate({ index }: { index: number }) {
  const state = STATES[index];
  const last = useRef<(Spec | null)[]>(Array(POOL).fill(null));

  const placed = useMemo(() => {
    const now = layout(state);
    const out: Placed[] = now.map((s, i) => {
      if (s) return s;
      const prev = last.current[i];
      if (prev) {
        return { ...prev, x: prev.x + prev.w / 2, y: prev.y + prev.h / 2, w: 0, h: 0, hidden: true, anim: undefined, lbl: undefined, sub: undefined, big: undefined };
      }
      return { x: 6, y: 6, w: 0, h: 0, tone: "tint2", kind: "dot", hidden: true };
    });
    return out;
  }, [state]);

  useEffect(() => {
    last.current = placed.map((p) => (p.hidden ? null : p));
  }, [placed]);

  return (
    <div className="plate" aria-hidden="true">
      <div className="plate-lines">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      {placed.map((s, i) => {
        const wave = s.kind === "dot" ? (s.x + s.y) * 16 : (s.x + s.y) * 20;
        const cls = [
          "cell",
          `tone-${s.tone}`,
          s.kind === "dot" ? "dotc" : s.kind === "rule" ? "rulec" : "",
          !s.hidden && s.anim ? `anim-${s.anim}` : "",
        ].join(" ");
        const hasText = !s.hidden && (s.lbl || s.sub || s.big);
        return (
          <div key={i} className={cls} style={placeStyle(s, s.hidden ? 0 : Math.round(wave))}>
            {hasText ? (
              <div className="txt" key={state.id}>
                {s.big ? <span className="big">{s.big}</span> : s.lbl ? <span className="lbl">{s.lbl}</span> : null}
                {s.sub ? <span className="sub">{s.sub}</span> : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default function Work() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const els = refs.current.filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const step = STEPS[active];
  const sIdx = Math.max(0, stateIndex(step.state));
  const fig = STATES[sIdx].fig;

  return (
    <div className="grid work-grid">
      <div className="plate-col">
        <figure className="plate-frame">
          <figcaption className="plate-meta t-cap">
            <span>
              <b>Fig. {sIdx + 1}</b>&ensp;<span className="muted">{fig}</span>
            </span>
            <span className="muted" aria-hidden>
              {String(sIdx + 1).padStart(2, "0")} / {String(STATES.length).padStart(2, "0")}
            </span>
          </figcaption>
          <Plate index={sIdx} />
        </figure>
      </div>

      <div className="steps">
        {STEPS.map((s, i) => {
          const isActive = i === active;
          if (s.kind === "head") {
            return (
              <article
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-i={i}
                className={`step head ${isActive ? "is-active" : ""}`}
                aria-labelledby={`p-${s.project}`}
              >
                <div className="step-k t-sm">
                  <b className={s.accent}>{s.no}</b>
                  <span className="muted">Flagship</span>
                  <span className="bar" />
                </div>
                <h3 id={`p-${s.project}`} className="proj-title">
                  <span className="tag" style={{ background: `var(--${s.accent})` }} aria-hidden />
                  {s.project}
                </h3>
                <p className="t-lead" style={{ marginTop: 24 }}>
                  {s.summary}
                </p>
                <dl className="proj-meta t-sm">
                  {s.meta.map(([k, v]) => (
                    <div key={k} style={{ display: "contents" }}>
                      <dt>{k}</dt>
                      <dd>{k === "Binary" ? <code>{v}</code> : v}</dd>
                    </div>
                  ))}
                  <dt>Links</dt>
                  <dd style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                    {s.links.map((l) => (
                      <a key={l.href} className="link" href={l.href} target="_blank" rel="noreferrer">
                        {l.label} <span className="arrow">↗</span>
                      </a>
                    ))}
                  </dd>
                </dl>
              </article>
            );
          }
          return (
            <article
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-i={i}
              className={`step ${isActive ? "is-active" : ""}`}
            >
              <div className="step-k t-sm">
                <b>{s.no}</b>
                <span className="bar" />
              </div>
              <h4 className="t-h3">{s.title}</h4>
              <div className="t-body" style={{ marginTop: 16 }}>
                {s.body.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
              {s.facts ? (
                <dl className="facts">
                  {s.facts.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
