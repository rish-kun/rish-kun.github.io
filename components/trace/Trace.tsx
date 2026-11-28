"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { rootProps, useEnv } from "@/lib/env";
import { LINKS } from "@/lib/me";
import { CacheTrace, TrackerTrace } from "./children";
import { SPANS, SVC_LABEL, ym, type Span, type Svc } from "./spans";

/* ── time axis: 2020 → mid-2024 is squeezed into the first 22% so recent work has room ── */
const BREAK = ym(2024, 7);
const BREAK_AT = 0.22;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function makeScale(end: number) {
  const pos = (m: number) =>
    m <= BREAK ? (BREAK_AT * Math.max(m, 0)) / BREAK : BREAK_AT + ((1 - BREAK_AT) * (m - BREAK)) / (end - BREAK);
  const inv = (p: number) => (p <= BREAK_AT ? (p / BREAK_AT) * BREAK : BREAK + ((p - BREAK_AT) / (1 - BREAK_AT)) * (end - BREAK));
  return { pos, inv };
}

const svcVar = (s: Svc) => `var(--s-${s})`;

function fmtDur(months: number) {
  const m = Math.round(months);
  if (m < 12) return `${m} mo`;
  const y = Math.floor(m / 12);
  const r = m % 12;
  return r ? `${y}y ${r}mo` : `${y}y`;
}

type Month = { month: string; total: number; groups: { label: string; commits: number }[] };

function ago(iso: string) {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  if (mins < 60 * 48) return `${Math.round(mins / 60)} h ago`;
  return `${Math.round(mins / 1440)} days ago`;
}

export default function Trace() {
  const env = useEnv();
  const [now, setNow] = useState(ym(2026, 11) + 0.93);
  const [months, setMonths] = useState<Month[] | null>(null);
  const [push, setPush] = useState<{ repo: string; at: string } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);

  // Real data: my commit timeline, and my latest public push. Both fail silently.
  useEffect(() => {
    const d = new Date();
    setNow(ym(d.getFullYear(), d.getMonth() + 1) + d.getDate() / 31);
    fetch("https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json")
      .then((r) => r.json())
      .then((j) => setMonths(j.months))
      .catch(() => {});
    fetch("https://api.github.com/users/rish-kun/events/public")
      .then((r) => (r.ok ? r.json() : []))
      .then((ev: { type: string; repo: { name: string }; created_at: string }[]) => {
        const p = ev.find((e) => e.type === "PushEvent");
        if (p) setPush({ repo: p.repo.name.replace("rish-kun/", ""), at: p.created_at });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (env?.shot === "project") setOpenId("cache");
  }, [env]);

  const end = Math.max(ym(2027, 1), Math.ceil(now) + 1);
  const { pos, inv } = useMemo(() => makeScale(end), [end]);

  const commitsFor = (s: Span) => {
    if (!s.groups) return null;
    if (!months) return s.commits ?? null;
    let n = 0;
    for (const m of months) for (const g of m.groups) if (s.groups.includes(g.label)) n += g.commits;
    return n || (s.commits ?? null);
  };
  const totalCommits = months ? months.reduce((n, m) => n + m.total, 0) : 6658;
  const maxMonth = months ? Math.max(...months.map((m) => m.total)) : 1;

  const years = [];
  for (let y = 2020; ym(y, 1) < end; y++) years.push(y);

  const hoverLabel =
    hover === null
      ? null
      : (() => {
          const m = Math.floor(inv(hover));
          return `${MONTHS[((m % 12) + 12) % 12]} ${2020 + Math.floor(m / 12)}`;
        })();

  const toggle = (id: string) => {
    setOpenId((cur) => (cur === id ? null : id));
  };

  useEffect(() => {
    if (openId && env && !env.shot) detail.current?.scrollIntoView({ block: "nearest", behavior: env.still ? "auto" : "smooth" });
  }, [openId, env]);

  return (
    <div className="theme-root c-trace" {...rootProps(env)}>
      {/* ── tool chrome ── */}
      <header className="border-b border-line">
        <div className="mx-auto flex h-12 max-w-[1280px] items-center gap-2 px-4 font-mono text-[12px] sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/avatar.jpeg" alt="Rishit Verma" className="h-6 w-6 rounded-full object-cover" />
          <span className="font-semibold">rishit</span>
          <span className="text-mute">/</span>
          <span className="text-mute">traces</span>
          <span className="hidden text-mute sm:inline">/</span>
          <span className="hidden sm:inline">7f3a…life</span>
          <nav className="ml-auto flex items-center gap-4">
            <a href={LINKS.github} className="text-mute hover:text-ink">GitHub</a>
            <a href={LINKS.linkedin} className="hidden text-mute hover:text-ink sm:inline">LinkedIn</a>
            <a href={LINKS.resume} className="text-mute hover:text-ink">Resume</a>
            <a href={LINKS.email} className="rounded bg-acc px-2.5 py-1 font-semibold text-acc-ink">Email me</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 pb-24 sm:px-6">
        {/* ── summary ── */}
        <section className="grid gap-6 pb-6 pt-7 lg:grid-cols-[1fr_auto] lg:items-end lg:pt-8">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-mono text-[clamp(30px,5.2vw,54px)] font-semibold leading-none tracking-[-0.03em]">
                <span className="text-ok">GET</span> /rishit
              </h1>
              <span className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[11.5px]">
                <span className="tr-pulse h-1.5 w-1.5 rounded-full bg-ok" />
                200 · still responding
              </span>
            </div>
            <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.5] sm:text-[18px]">
              I&apos;m Rishit Verma. I build backends, the infrastructure they run on, and AI agents with guardrails and
              evals. This is my life so far as one long request, traced. <span className="text-mute">Click any span.</span>
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-x-6 gap-y-1 font-mono text-[11px] text-mute lg:text-right">
            <div>
              <dt>spans</dt>
              <dd className="text-[20px] font-semibold text-ink">{SPANS.length}</dd>
            </div>
            <div>
              <dt>commits</dt>
              <dd className="text-[20px] font-semibold text-ink">{totalCommits.toLocaleString("en-US")}</dd>
            </div>
            <div>
              <dt>last push</dt>
              <dd className="whitespace-nowrap text-[16px] font-semibold leading-[30px] text-ink sm:text-[20px]">{push ? ago(push.at) : "—"}</dd>
            </div>
            <p className="col-span-3 mt-1 text-[10.5px]">
              {push ? `to ${push.repo} · ` : ""}commit counts {months ? "live" : "cached"} from my public timeline.json
            </p>
          </dl>
        </section>

        {/* ── waterfall ── */}
        <section
          className="relative rounded-xl border border-line bg-panel [--lx:12px] [--rx:12px] md:[--lx:304px] md:[--rx:124px]"
          aria-label="Trace waterfall"
        >
          {/* grid + crosshair, aligned to the track column */}
          <div
            ref={overlay}
            className="pointer-events-none absolute inset-y-0 left-[var(--lx)] right-[var(--rx)]"
            aria-hidden
          >
            {years.map((y) => (
              <div key={y} className="absolute inset-y-0 w-px" style={{ left: `${pos(ym(y, 1)) * 100}%`, background: "var(--grid)" }} />
            ))}
            <div className="absolute inset-y-0 w-px bg-ok opacity-60" style={{ left: `${pos(now) * 100}%` }} />
            {hover !== null && (
              <div className="absolute inset-y-0 w-px bg-ink opacity-40" style={{ left: `${hover * 100}%` }}>
                <span className="absolute top-1 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 font-mono text-[10px] text-paper opacity-100">
                  {hoverLabel}
                </span>
              </div>
            )}
          </div>

          {/* axis: legend, commit histogram, years */}
          <div className="relative z-[1] border-b border-line md:grid md:grid-cols-[280px_1fr_100px] md:gap-x-3 md:px-3">
            <div className="flex flex-wrap items-end gap-x-3 gap-y-1 px-3 pb-2 pt-3 font-mono text-[10.5px] text-mute md:px-0">
              {(Object.keys(SVC_LABEL) as Svc[]).map((s) => (
                <span key={s} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm" style={{ background: svcVar(s) }} />
                  {SVC_LABEL[s]}
                </span>
              ))}
            </div>
            <div className="relative mx-3 h-[58px] md:mx-0">
              {months?.map((m) => {
                const [y, mo] = m.month.split("-").map(Number);
                const a = pos(ym(y, mo));
                const b = pos(ym(y, mo) + 1);
                return (
                  <div
                    key={m.month}
                    className="tr-fade absolute bottom-[22px] bg-mute"
                    title={`${m.month}: ${m.total} commits`}
                    style={{
                      left: `${a * 100}%`,
                      width: `max(1px, calc(${(b - a) * 100}% - 1px))`,
                      height: `${Math.max(m.total ? 1 : 0, Math.sqrt(m.total / maxMonth) * 34)}px`,
                      opacity: 0.55,
                    }}
                  />
                );
              })}
              {years.map((y) => (
                <span
                  key={y}
                  className={`absolute bottom-1 font-mono text-[10.5px] text-mute ${y > 2020 && y < 2024 ? "hidden md:inline" : ""}`}
                  style={{ left: `calc(${pos(ym(y, 1)) * 100}% + 4px)` }}
                >
                  {y < 2024 ? `’${String(y).slice(2)}` : y}
                </span>
              ))}
              <span className="absolute left-1 top-1.5 font-mono text-[10px] text-mute">commits / month</span>
            </div>
            <div className="hidden items-end justify-end pb-1 font-mono text-[10.5px] text-mute md:flex">duration</div>
          </div>

          {/* rows */}
          <div
            className="relative z-[1]"
            onMouseMove={(e) => {
              const r = overlay.current?.getBoundingClientRect();
              if (!r) return;
              const p = (e.clientX - r.left) / r.width;
              setHover(p >= 0 && p <= 1 ? p : null);
            }}
            onMouseLeave={() => setHover(null)}
          >
            {SPANS.map((s, i) => {
              const a = s.start === null ? 0 : pos(s.start);
              const b = s.end === null ? pos(now) : pos(s.end);
              const open = openId === s.id;
              const commits = commitsFor(s);
              const dur =
                s.end === null ? "in flight" : s.start === null ? "→ 2024" : fmtDur(s.end - s.start);
              return (
                <div key={s.id} className={open ? "bg-chip" : ""}>
                  <button
                    onClick={() => toggle(s.id)}
                    aria-expanded={open}
                    className="group block w-full px-3 py-1.5 text-left transition-colors hover:bg-chip md:grid md:grid-cols-[280px_1fr_100px] md:items-center md:gap-x-3 md:py-0"
                  >
                    <span className="flex items-center gap-1.5 font-mono text-[12px] md:h-[30px]">
                      <span className="hidden shrink-0 md:block" style={{ width: s.depth * 14 }} />
                      <span
                        className={`shrink-0 text-[9px] text-mute transition-transform ${open ? "rotate-90" : ""}`}
                        aria-hidden
                      >
                        ▶
                      </span>
                      <span className="h-2 w-2 shrink-0 rounded-sm" style={{ background: svcVar(s.svc) }} />
                      <span className={`truncate ${s.depth === 0 ? "font-semibold" : ""}`}>{s.name}</span>
                      {s.child && (
                        <span className="shrink-0 rounded border border-line px-1 text-[9.5px] text-mute group-hover:border-ink group-hover:text-ink">
                          {s.child === "cache" ? "6" : "7"} child spans
                        </span>
                      )}
                      <span className="ml-auto shrink-0 text-[10.5px] text-mute md:hidden">
                        {dur}
                        {commits ? ` · ${commits.toLocaleString("en-US")}` : ""}
                      </span>
                    </span>
                    <span className="relative mt-1 block h-[14px] md:mt-0 md:h-[30px]">
                      <span
                        className="tr-bar absolute top-1/2 h-[12px] -translate-y-1/2 overflow-hidden rounded-[3px] md:h-[14px]"
                        style={{
                          left: `${a * 100}%`,
                          width: `max(4px, ${(b - a) * 100}%)`,
                          background:
                            s.start === null
                              ? `linear-gradient(90deg, transparent, ${svcVar(s.svc)} 28%)`
                              : svcVar(s.svc),
                          opacity: s.depth === 0 ? 0.5 : 1,
                          animationDelay: `${i * 55}ms`,
                        }}
                      >
                        {s.end === null && <span className="tr-inflight absolute inset-y-0 right-0 w-1/2 max-w-[90px]" />}
                      </span>
                      {s.end === null && (
                        <span
                          className="tr-pulse absolute top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full"
                          style={{ left: `calc(${b * 100}% + 3px)`, background: svcVar(s.svc) }}
                        />
                      )}
                    </span>
                    <span className="hidden text-right font-mono text-[10.5px] leading-tight md:block">
                      <span className={s.end === null ? "text-ok" : ""}>{dur}</span>
                      {commits ? <span className="block text-mute">{commits.toLocaleString("en-US")} commits</span> : null}
                    </span>
                  </button>

                  {open && (
                    <div ref={detail} className="tr-open relative z-10 border-y border-line bg-paper px-3 py-5 sm:px-5 sm:py-6">
                      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                        <div>
                          <h2 className="text-[24px] font-semibold leading-tight tracking-tight sm:text-[28px]">{s.title}</h2>
                          <p className="mt-2 max-w-[64ch] text-[15.5px] leading-[1.55] sm:text-[16.5px]">{s.body}</p>
                          {s.links && (
                            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px]">
                              {s.links.map(([l, h]) => (
                                <a key={l} href={h} className="text-acc hover:underline">
                                  {l} ↗
                                </a>
                              ))}
                            </p>
                          )}
                        </div>
                        <dl className="self-start rounded-lg border border-line font-mono text-[11.5px]">
                          <div className="border-b border-line px-3 py-1.5 text-[10.5px] text-mute">span attributes</div>
                          {s.attrs.map(([k, v]) => (
                            <div key={k} className="flex gap-3 border-b border-line px-3 py-1.5 last:border-b-0">
                              <dt className="w-[108px] shrink-0 text-mute">{k}</dt>
                              <dd className="min-w-0">{v}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                      {s.child === "cache" && <CacheTrace />}
                      {s.child === "tracker" && <TrackerTrace />}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="border-t border-line px-3 py-2 font-mono text-[10.5px] text-mute">
            The axis is squeezed before mid-2024 so recent work has room. Spans that fade in from the left started
            before my first commit.
          </p>
        </section>

        {/* ── how the rest of the site would continue ── */}
        <section className="mt-10 grid gap-3 sm:grid-cols-3">
          {[
            ["GET /rishit/projects", "Every project as its own trace, with child spans like semantic-cache above.", "next"],
            ["GET /rishit/experience", "Vitalize, CoSTAA and the Wall Street Club as full spans with logs.", "next"],
            ["POST /rishit/contact", LINKS.emailText, LINKS.email],
          ].map(([route, text, href]) => (
            <a
              key={route}
              href={href === "next" ? undefined : href}
              className="rounded-xl border border-line bg-panel p-4 transition-colors hover:border-ink"
            >
              <p className="font-mono text-[12px] font-semibold">{route}</p>
              <p className="mt-1.5 text-[14px] leading-snug text-mute">{text}</p>
              {href === "next" && <p className="mt-2 font-mono text-[10px] text-mute">not built in this prototype</p>}
            </a>
          ))}
        </section>
      </main>
    </div>
  );
}
