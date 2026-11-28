"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { rootProps, useEnv } from "@/lib/env";
import { LINKS } from "@/lib/me";
import { Artifact } from "./artifacts";
import {
  ARTIFACT_TITLE,
  CHIPS,
  GREETING,
  QAS,
  parse,
  route,
  take,
  wordCount,
  type ArtifactId,
  type Block,
  type Seg,
} from "./script";

type Turn = { q: string | null; blocks: Block[]; follow: string[] };
type Cursor = { b: number; w: number };

function Segs({ segs }: { segs: Seg[] }) {
  return (
    <>
      {segs.map((s, i) =>
        s.href ? (
          <a key={i} href={s.href} className="text-acc underline decoration-1 underline-offset-4 hover:decoration-2">
            {s.text}
          </a>
        ) : s.b ? (
          <strong key={i} className="font-semibold">
            {s.text}
          </strong>
        ) : s.code ? (
          <code key={i} className="rounded bg-chip px-1 py-0.5 font-mono text-[0.82em]">
            {s.text}
          </code>
        ) : (
          <span key={i}>{s.text}</span>
        ),
      )}
    </>
  );
}

function ToolChip({
  block,
  state,
  active,
  onOpen,
}: {
  block: Extract<Block, { t: "tool" }>;
  state: "running" | "done";
  active: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      onClick={onOpen}
      disabled={state === "running"}
      className={`ask-rise group flex max-w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left font-mono text-[12.5px] transition-colors ${
        active ? "border-acc" : "border-line hover:border-ink"
      } bg-panel`}
    >
      {state === "running" ? (
        <span className="ask-spin h-3 w-3 shrink-0 rounded-full border-[1.5px] border-line border-t-acc" />
      ) : (
        <span className="grid h-3 w-3 shrink-0 place-items-center rounded-full bg-ok">
          <svg viewBox="0 0 8 8" className="h-2 w-2">
            <path d="M1.5 4.2 3.3 6 6.5 2.3" fill="none" stroke="var(--paper)" strokeWidth="1.4" />
          </svg>
        </span>
      )}
      <span className="truncate">
        <span className="font-semibold">{block.name}</span>
        <span className="text-mute">({block.arg ? `"${block.arg}"` : ""})</span>
      </span>
      <span className="ml-auto hidden shrink-0 text-[11px] text-mute group-hover:text-ink lg:inline">
        {state === "running" ? "running" : active ? "open →" : "view →"}
      </span>
    </button>
  );
}

export default function Ask() {
  const env = useEnv();
  const [turns, setTurns] = useState<Turn[]>([{ q: null, blocks: GREETING, follow: [] }]);
  const [cursor, setCursor] = useState<Cursor>({ b: 0, w: 0 });
  const [opened, setOpened] = useState<ArtifactId[]>([]);
  const [active, setActive] = useState<ArtifactId | null>(null);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const shotDone = useRef(false);

  const last = turns[turns.length - 1];
  const streaming = cursor.b < last.blocks.length;
  const parsed = useMemo(
    () => turns.map((t) => t.blocks.map((b) => (b.t === "tool" ? [] : parse(b.text)))),
    [turns],
  );

  const open = useCallback((id: ArtifactId) => {
    setOpened((o) => (o.includes(id) ? o : [...o, id]));
    setActive(id);
  }, []);

  const ask = useCallback(
    (text: string) => {
      const q = text.trim();
      if (!q || streaming) return;
      const qa = route(q);
      setTurns((t) => [...t, { q, blocks: qa.blocks, follow: qa.follow }]);
      setCursor({ b: 0, w: 0 });
      setDraft("");
    },
    [streaming],
  );

  // The scripted "stream": words arrive a few at a time, tool calls take a beat and then open their artifact.
  useEffect(() => {
    if (!env || !streaming) return;
    const block = last.blocks[cursor.b];
    const next = () => setCursor((c) => ({ b: c.b + 1, w: 0 }));
    if (env.still) {
      if (block.t === "tool") open(block.artifact);
      next();
      return;
    }
    if (block.t === "tool") {
      const id = setTimeout(() => {
        open(block.artifact);
        next();
      }, block.ms);
      return () => clearTimeout(id);
    }
    const total = wordCount(parsed[turns.length - 1][cursor.b]);
    if (cursor.w >= total) {
      const id = setTimeout(next, block.t === "h" ? 380 : 160);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setCursor((c) => ({ ...c, w: c.w + (block.t === "h" ? 1 : 2) })), block.t === "h" ? 110 : 34);
    return () => clearTimeout(id);
  }, [env, streaming, cursor, last, parsed, turns.length, open]);

  // Keep the newest words in view once the visitor has started a conversation.
  useEffect(() => {
    if (turns.length > 1 && !env?.shot) endRef.current?.scrollIntoView({ block: "end" });
  }, [cursor, turns.length, env]);

  // ?shot=project presets the semantic-cache answer for the review screenshots.
  useEffect(() => {
    if (env?.shot === "project" && !streaming && !shotDone.current) {
      shotDone.current = true;
      ask("Show me semantic-cache");
    }
  }, [env, streaming, ask]);

  const lastFollow = !streaming ? (turns.length === 1 ? CHIPS : last.follow) : [];

  return (
    <div className="theme-root c-ask" {...rootProps(env)}>
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-3 px-4 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/avatar.jpeg" alt="Rishit Verma" className="h-8 w-8 rounded-full object-cover" />
          <div className="leading-tight">
            <p className="text-[14.5px] font-semibold">Rishit Verma</p>
            <p className="font-mono text-[10.5px] text-mute">written by me<span className="hidden sm:inline"> · no model running</span></p>
          </div>
          <nav className="ml-auto flex items-center gap-1 text-[13.5px] font-medium">
            <button
              onClick={() => ask("Just show me the projects")}
              className="whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-paper transition-transform hover:-translate-y-px"
            >
              <span className="sm:hidden">Show me projects</span>
              <span className="hidden sm:inline">Just show me the projects</span>
            </button>
            <a href={LINKS.resume} className="hidden rounded-full px-3 py-1.5 hover:bg-chip sm:block">
              Resume
            </a>
            <a href={LINKS.github} className="hidden rounded-full px-3 py-1.5 hover:bg-chip sm:block">
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1240px] gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
        {/* ── conversation ── */}
        <main className="flex min-h-[calc(100dvh-56px)] min-w-0 flex-col pt-8 lg:pt-12">
          <div className="flex-1">
            {turns.map((turn, ti) => {
              const isLast = ti === turns.length - 1;
              return (
                <section key={ti} className="mb-8">
                  {turn.q && (
                    <div className="mb-5 flex justify-end">
                      <p className="ask-rise max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[15.5px] text-paper">
                        {turn.q}
                      </p>
                    </div>
                  )}
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
                    {turn.blocks.map((block, bi) => {
                      const state = !isLast || bi < cursor.b ? "done" : bi === cursor.b ? "live" : "wait";
                      if (state === "wait") return null;
                      if (block.t === "tool") {
                        const done = state === "done";
                        return (
                          <div key={bi}>
                            <ToolChip
                              block={block}
                              state={done ? "done" : "running"}
                              active={active === block.artifact}
                              onOpen={() => open(block.artifact)}
                            />
                            {done && (
                              <div className="ask-rise mt-3 overflow-hidden rounded-2xl border border-line bg-panel lg:hidden">
                                <Artifact id={block.artifact} onAsk={ask} />
                              </div>
                            )}
                          </div>
                        );
                      }
                      const all = parsed[ti][bi];
                      const segs = state === "live" ? take(all, cursor.w) : all;
                      const caret = state === "live" && <span className="ask-caret" aria-hidden />;
                      return block.t === "h" ? (
                        <h1
                          key={bi}
                          className="text-[clamp(44px,7.2vw,84px)] font-semibold leading-[0.98] tracking-[-0.035em]"
                        >
                          <Segs segs={segs} />
                          {caret}
                        </h1>
                      ) : (
                        <p key={bi} className="max-w-[60ch] text-[18px] leading-[1.55] sm:text-[19px]">
                          <Segs segs={segs} />
                          {caret}
                        </p>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {lastFollow.length > 0 && (
              <div className="ask-rise -mt-2 mb-8 flex flex-wrap gap-2">
                {lastFollow.map((c) => (
                  <button
                    key={c}
                    onClick={() => ask(c)}
                    className="rounded-full border border-line bg-panel px-3.5 py-2 text-[14.5px] font-medium transition-all hover:-translate-y-px hover:border-ink"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} className="h-24" />
          </div>

          {/* ── composer ── */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
            className="sticky bottom-0 -mx-4 bg-gradient-to-t from-paper from-70% to-transparent px-4 pb-4 pt-6 sm:-mx-6 sm:px-6"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-panel p-1.5 pl-4 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.25)] focus-within:border-ink">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask me about my work, Tokyo, the fests…"
                aria-label="Ask me a question"
                className="min-w-0 flex-1 bg-transparent py-2 text-[16px] outline-none placeholder:text-mute"
              />
              <button
                type="submit"
                disabled={streaming || !draft.trim()}
                aria-label="Send"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-acc text-acc-ink transition-opacity disabled:opacity-30"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4">
                  <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              </button>
            </div>
            <p className="mt-2 text-center font-mono text-[10.5px] text-mute">
              {QAS.length} answers, all scripted. Anything else gets an honest &ldquo;I didn&apos;t write that one&rdquo;.
            </p>
          </form>
        </main>

        {/* ── artifact pane (desktop) ── */}
        <aside className="hidden lg:block">
          <div className="sticky top-[72px] flex h-[calc(100dvh-88px)] flex-col overflow-hidden rounded-2xl border border-line bg-panel">
            <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-line px-2 py-1.5">
              {opened.length === 0 && <span className="px-2 py-1 font-mono text-[11.5px] text-mute">no artifacts yet</span>}
              {opened.map((id) => (
                <button
                  key={id}
                  onClick={() => setActive(id)}
                  className={`shrink-0 rounded-md px-2.5 py-1 font-mono text-[11.5px] transition-colors ${
                    active === id ? "bg-ink text-paper" : "text-mute hover:text-ink"
                  }`}
                >
                  {ARTIFACT_TITLE[id]}
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {active ? (
                <div key={active} className="ask-rise">
                  <Artifact id={active} onAsk={ask} />
                </div>
              ) : (
                <div className="grid h-full place-items-center p-8 text-center font-mono text-[12px] text-mute">
                  Diagrams, code and benchmarks open here.
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
