"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Env } from "@/lib/env";
import { hash01 } from "./embed";

type Counts = { input: number; output: number; cache_read: number };
type Turn = { id: number; prompt: string; counts: Counts; stage: 0 | 1 | 2 | 3 };
/* stage 0: working · 1: parsed locally · 2: counts crossing · 3: on the dashboard */

const MODEL = "claude-fable-5-2";
const TEAM = [
  { name: "teammate 2", tokens: 412_300 },
  { name: "teammate 3", tokens: 268_900 },
  { name: "teammate 4", tokens: 97_400 },
];
const FIRST = "refactor the auth middleware and add tests";
const fmt = (n: number) => n.toLocaleString("en-US");

function countsFor(prompt: string): Counts {
  return {
    input: Math.max(6, Math.round(prompt.length / 4)),
    output: 180 + Math.round(hash01(prompt, "o") * 900),
    cache_read: 12_000 + Math.round(hash01(prompt, "c") * 9_000),
  };
}

export default function TrackerDemo({ env }: { env: Env | null }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [typed, setTyped] = useState("");
  const [started, setStarted] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const term = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const nextId = useRef(1);

  const send = useCallback(
    (prompt: string) => {
      const p = prompt.trim();
      if (!p) return;
      const id = nextId.current++;
      const still = !!env?.still;
      setTurns((t) => [...t, { id, prompt: p, counts: countsFor(p), stage: still ? 3 : 0 }]);
      if (still) return;
      const step = (stage: Turn["stage"], ms: number) =>
        timers.current.push(setTimeout(() => setTurns((t) => t.map((x) => (x.id === id ? { ...x, stage } : x))), ms));
      step(1, 900);
      step(2, 1700);
      step(3, 2900);
    },
    [env],
  );

  // The first turn types itself once the section scrolls into view.
  useEffect(() => {
    if (!env || started) return;
    const go = () => {
      setStarted(true);
      if (env.still) {
        setTyped("");
        send(FIRST);
        return;
      }
      let i = 0;
      const tick = () => {
        i++;
        setTyped(FIRST.slice(0, i));
        if (i < FIRST.length) timers.current.push(setTimeout(tick, 38));
        else
          timers.current.push(
            setTimeout(() => {
              setTyped("");
              send(FIRST);
            }, 450),
          );
      };
      timers.current.push(setTimeout(tick, 400));
    };
    if (env.still || !("IntersectionObserver" in window)) {
      go();
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          io.disconnect();
          go();
        }
      },
      { threshold: 0.35 },
    );
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, [env, started, send]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    term.current?.scrollTo({ top: term.current.scrollHeight });
  }, [turns, typed]);

  const landed = turns.filter((t) => t.stage === 3);
  const mine = landed.reduce((n, t) => n + t.counts.input + t.counts.output + t.counts.cache_read, 0);
  const rows = [{ name: "you", tokens: mine, me: true }, ...TEAM.map((t) => ({ ...t, me: false }))];
  const max = Math.max(...rows.map((r) => r.tokens), 1);
  const flying = turns.find((t) => t.stage === 2);

  return (
    <div ref={root} className="grid gap-0 overflow-hidden rounded-2xl border border-line lg:grid-cols-[minmax(0,1fr)_150px_minmax(0,1fr)]">
      {/* ── your machine ── */}
      <div className="flex min-w-0 flex-col" style={{ background: "var(--field)" }}>
        <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 font-mono text-[11px] text-mute">
          <span className="flex gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-line" />
            <i className="h-2.5 w-2.5 rounded-full bg-line" />
            <i className="h-2.5 w-2.5 rounded-full bg-line" />
          </span>
          <span className="ml-1">your machine · Claude Code, with the cctrack plugin</span>
        </div>
        <div ref={term} className="h-[300px] overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-[1.75]">
          <p className="text-mute">$ cctrack status</p>
          <p>
            cctrack: logged in as <span className="text-acc">you@your-team.dev</span>
          </p>
          {turns.map((t) => (
            <div key={t.id} className="try-in mt-3">
              <p>
                <span className="text-acc">&gt;</span> {t.prompt}
              </p>
              <p className="flex items-center gap-2 text-mute" title="Claude's response stays on this machine">
                <span>●</span>
                <span
                  className="h-[9px] rounded-sm"
                  style={{
                    width: `${40 + hash01(t.prompt, "w") * 45}%`,
                    background: "repeating-linear-gradient(90deg, var(--line) 0 7px, transparent 7px 10px)",
                  }}
                />
                <span className="text-[10.5px]">response, kept local</span>
              </p>
              {t.stage >= 1 && (
                <p className="try-in text-mute">
                  ↳ cctrack parsed the transcript here: in ≈{fmt(t.counts.input)} · out {fmt(t.counts.output)} · cache_read{" "}
                  {fmt(t.counts.cache_read)}
                </p>
              )}
              {t.stage >= 2 && (
                <p className="try-in" style={{ color: "var(--hit)" }}>
                  ↳ uploaded 1 entry: counts only{t.stage === 3 ? " · accepted 1" : ""}
                </p>
              )}
            </div>
          ))}
          {typed && (
            <p className="mt-3">
              <span className="text-acc">&gt;</span> {typed}
              <span className="try-blink">▍</span>
            </p>
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
            setDraft("");
          }}
          className="flex items-center gap-2 border-t border-line px-4 py-2.5"
        >
          <span className="font-mono text-[13px] text-acc">&gt;</span>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="type anything. It never leaves this box"
            aria-label="Type a prompt; it stays on this side"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent py-1.5 font-mono text-[13px] outline-none placeholder:text-mute"
          />
          <button type="submit" className="rounded-md border border-line px-2.5 py-1 font-mono text-[11.5px] hover:border-acc">
            send ↵
          </button>
        </form>
      </div>

      {/* ── the edge of the machine ── */}
      <div className="relative flex flex-row items-stretch justify-center gap-4 border-y border-dashed border-mute bg-panel px-4 py-4 font-mono text-[10.5px] lg:flex-col lg:border-x lg:border-y-0 lg:px-3">
        <div className="flex-1 lg:flex-none">
          <p className="text-mute">stopped here</p>
          <ul className="mt-1.5 grid gap-1">
            {["prompts", "responses", "file contents"].map((s) => (
              <li key={s} className="flex items-center gap-1.5">
                <span className="text-bad">✕</span>
                <span className="text-mute line-through">{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex-1 lg:flex-none">
          <p className="text-mute">crosses</p>
          <div
            className="mt-1.5 rounded-md border px-2 py-1.5 leading-[1.6] transition-all duration-500"
            style={{
              borderColor: flying ? "var(--hit)" : "var(--line)",
              transform: flying ? "translateX(6px)" : "none",
              boxShadow: flying ? "0 0 0 3px color-mix(in srgb, var(--hit) 22%, transparent)" : "none",
            }}
          >
            {(() => {
              const t = flying ?? landed[landed.length - 1];
              return t ? (
                <>
                  <span className="block truncate">model: {MODEL}</span>
                  <span className="block">input: {fmt(t.counts.input)}</span>
                  <span className="block">output: {fmt(t.counts.output)}</span>
                  <span className="block">cache_read: {fmt(t.counts.cache_read)}</span>
                  <span className="block">speed: standard</span>
                </>
              ) : (
                <span className="text-mute">nothing yet</span>
              );
            })()}
          </div>
        </div>
      </div>

      {/* ── team dashboard ── */}
      <div className="min-w-0 bg-panel">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-[11px] text-mute">
          <span>team dashboard · tokens today</span>
          <span className="rounded border border-line px-1.5">demo data</span>
        </div>
        <div className="grid gap-3 px-4 py-4">
          {rows.map((r) => (
            <div key={r.name}>
              <div className="flex justify-between font-mono text-[11.5px]">
                <span className={r.me ? "font-semibold" : "text-mute"}>{r.name}</span>
                <span>{fmt(r.tokens)}</span>
              </div>
              <div className="mt-1 h-2 rounded-sm bg-line">
                <div
                  className="h-full rounded-sm transition-[width] duration-700"
                  style={{ width: `${(r.tokens / max) * 100}%`, background: r.me ? "var(--hit)" : "var(--dot)" }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-line px-4 py-3">
          <p className="font-mono text-[10.5px] text-mute">latest entries from you</p>
          {landed.length === 0 ? (
            <p className="mt-2 font-mono text-[11.5px] text-mute">none yet</p>
          ) : (
            <table className="mt-1.5 w-full font-mono text-[11px]">
              <tbody>
                {landed
                  .slice(-3)
                  .reverse()
                  .map((t) => (
                    <tr key={t.id} className="try-in border-b border-line last:border-b-0">
                      <td className="py-1.5 pr-2">{MODEL}</td>
                      <td className="py-1.5 pr-2 text-right">in {fmt(t.counts.input)}</td>
                      <td className="py-1.5 text-right">out {fmt(t.counts.output)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
          <p className="mt-3 text-[13px] leading-snug text-mute">
            The dashboard never learns what you asked. Look for your prompt on this side: it isn&apos;t here.
          </p>
        </div>
      </div>
    </div>
  );
}
