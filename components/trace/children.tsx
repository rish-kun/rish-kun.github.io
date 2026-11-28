"use client";

import { useState } from "react";

/* ───────────── semantic-cache: one request, three outcomes ───────────── */
type Outcome = "exact" | "semantic" | "miss";
type Row = {
  name: string;
  /** Offset and duration in ms. null = this stage is skipped for this outcome. */
  at: number | null;
  ms: number;
  shown: string;
  note: string;
  tag?: "hit" | "miss";
  ghost?: { ms: number; label: string };
};

const OUTCOMES: Record<Outcome, { label: string; prompt: string; domain: number; total: string; log: string; rows: Row[] }> = {
  exact: {
    label: "exact hit",
    prompt: "what   IS a MUTEX in c++?",
    domain: 1,
    total: "0.00 ms",
    log: "[ HIT: 0.00ms ]",
    rows: [
      { name: "normalize", at: 0, ms: 0, shown: "< 0.01 ms", note: "case and whitespace folded" },
      { name: "exact_cache.lookup", at: 0, ms: 0, shown: "0.00 ms", note: "the normalized prompt is already indexed", tag: "hit" },
      { name: "embedder.embed", at: null, ms: 0, shown: "skipped", note: "" },
      { name: "vector_store.scan", at: null, ms: 0, shown: "skipped", note: "" },
      { name: "llm.complete", at: null, ms: 0, shown: "skipped", note: "" },
      { name: "store + index", at: null, ms: 0, shown: "skipped", note: "" },
    ],
  },
  semantic: {
    label: "semantic hit",
    prompt: "a paraphrase of something already cached",
    domain: 126,
    total: "≈ 100.6 ms",
    log: "embed 89.7 ms (embeddinggemma, median) + scan 10.9 ms (100,000 × 768, NEON). Measured separately.",
    rows: [
      { name: "normalize", at: 0, ms: 0, shown: "< 0.01 ms", note: "case and whitespace folded" },
      { name: "exact_cache.lookup", at: 0, ms: 0, shown: "0.00 ms", note: "no exact match", tag: "miss" },
      { name: "embedder.embed", at: 0, ms: 89.7, shown: "89.7 ms", note: "embeddinggemma, median; p95 102.5 ms" },
      {
        name: "vector_store.scan",
        at: 89.7,
        ms: 10.9,
        shown: "10.9 ms",
        note: "NEON over one contiguous block of 100,000 × 768 floats",
        tag: "hit",
        ghost: { ms: 32.7, label: "scalar loop: 32.7 ms" },
      },
      { name: "llm.complete", at: null, ms: 0, shown: "skipped", note: "" },
      { name: "store + index", at: null, ms: 0, shown: "skipped", note: "" },
    ],
  },
  miss: {
    label: "miss",
    prompt: "What is a mutex in C++?",
    domain: 54084.26,
    total: "54,084.26 ms",
    log: "[ MISS: 54084.26ms | embed 140.98ms, search 0.00ms, llm 37247.75ms ]",
    rows: [
      { name: "normalize", at: 0, ms: 0, shown: "< 0.01 ms", note: "case and whitespace folded" },
      { name: "exact_cache.lookup", at: 0, ms: 0, shown: "0.00 ms", note: "no exact match", tag: "miss" },
      { name: "embedder.embed", at: 0, ms: 140.98, shown: "140.98 ms", note: "first call of the run" },
      { name: "vector_store.scan", at: 140.98, ms: 0, shown: "0.00 ms", note: "the store was empty", tag: "miss" },
      { name: "llm.complete", at: 140.98, ms: 37247.75, shown: "37,247.75 ms", note: "the call a hit avoids" },
      { name: "store + index", at: 37388.73, ms: 0, shown: "", note: "entry store, exact index, vector index, eviction heap" },
    ],
  },
};

export function CacheTrace() {
  const [o, setO] = useState<Outcome>("semantic");
  const d = OUTCOMES[o];
  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="mr-2 font-mono text-[12px] font-semibold">child spans · one request through llmcache</h3>
        {(Object.keys(OUTCOMES) as Outcome[]).map((k) => (
          <button
            key={k}
            onClick={() => setO(k)}
            aria-pressed={o === k}
            className={`rounded px-2.5 py-1 font-mono text-[11.5px] transition-colors ${
              o === k ? "bg-ink text-paper" : "border border-line text-mute hover:border-ink hover:text-ink"
            }`}
          >
            {OUTCOMES[k].label}
          </button>
        ))}
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border border-line bg-panel">
        <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-2 font-mono text-[11px]">
          <span className="truncate text-mute">
            &gt; <span className="text-ink">{d.prompt}</span>
          </span>
          <span className="shrink-0">
            total <span className="font-semibold text-ok">{d.total}</span>
          </span>
        </div>
        <div key={o}>
          {d.rows.map((r, i) => {
            const skipped = r.at === null;
            const left = skipped ? 0 : (r.at! / d.domain) * 100;
            const width = (r.ms / d.domain) * 100;
            return (
              <div
                key={r.name}
                className={`border-b border-line px-3 py-1.5 last:border-b-0 md:grid md:grid-cols-[190px_1fr_120px] md:items-center md:gap-x-3 ${
                  skipped ? "opacity-35" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11.5px]">
                  <span>{r.name}</span>
                  <span className="md:hidden">{r.shown}</span>
                </div>
                <div className={`relative my-1 h-[22px] md:my-0 ${skipped ? "hidden md:block" : ""}`}>
                  {!skipped && (
                    <>
                      {r.ghost && (
                        <span
                          className="tr-fade absolute top-[13px] h-[7px] rounded-sm border border-dashed border-mute"
                          style={{ left: `${left}%`, width: `${(r.ghost.ms / d.domain) * 100}%`, animationDelay: "500ms" }}
                          title={r.ghost.label}
                        />
                      )}
                      <span
                        className="tr-bar absolute top-[2px] h-[10px] rounded-sm"
                        style={{
                          left: `${Math.min(left, 99.4)}%`,
                          width: `max(4px, ${width}%)`,
                          background: "var(--s-proj)",
                          animationDelay: `${i * 90}ms`,
                        }}
                      />
                      {r.tag && (
                        <span
                          className={`tr-fade absolute top-0 rounded px-1 font-mono text-[9.5px] font-semibold leading-[14px] ${
                            r.tag === "hit" ? "bg-ok text-paper" : "border border-line text-mute"
                          }`}
                          style={{
                            left: `calc(${Math.min(left + width, 88)}% + 9px)`,
                            animationDelay: `${i * 90 + 300}ms`,
                          }}
                        >
                          {r.tag === "hit" ? "HIT" : "MISS"}
                        </span>
                      )}
                    </>
                  )}
                </div>
                <div className="hidden text-right font-mono text-[11.5px] md:block">{r.shown}</div>
                {(r.note || r.ghost) && !skipped && (
                  <p className="font-mono text-[10.5px] leading-snug text-mute md:col-span-2 md:col-start-2 md:pb-1">
                    {r.note}
                    {r.ghost ? ` · dashed: ${r.ghost.label}` : ""}
                  </p>
                )}
              </div>
            );
          })}
        </div>
        <p className="border-t border-line px-3 py-2 font-mono text-[10.5px] leading-snug text-mute">{d.log}</p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          ["2.99×", "NEON over the scalar loop, same store and query. 26.1 GiB/s."],
          ["+18.9%", "throughput at 100,000 vectors after I moved from one allocation per vector to a single contiguous block."],
          ["0 claimed", "hit rate. Three embedding models, 190 labelled prompts, 50 hard negatives; none passed my bar, so I don't quote one."],
        ].map(([n, t]) => (
          <div key={n} className="rounded-lg border border-line bg-panel p-3.5">
            <p className="font-mono text-[22px] font-semibold tracking-tight" style={{ color: "var(--s-proj)" }}>
              {n}
            </p>
            <p className="mt-1 text-[13.5px] leading-snug text-mute">{t}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────────── claude-tracker: one turn, in order ───────────── */
const TURN: { name: string; note: string; zone: "machine" | "server" }[] = [
  { name: "session start: login gate", note: "token checked online, with a 2-second limit", zone: "machine" },
  { name: "you work a turn", note: "prompts, responses and file contents stay here", zone: "machine" },
  { name: "cctrack sync", note: "the Rust CLI parses the session transcript locally", zone: "machine" },
  { name: "upload counts", note: "model, tokens in and out, cache reads, speed", zone: "machine" },
  { name: "Go API", note: "token and CLI version checked; old CLIs get 426 Upgrade Required", zone: "server" },
  { name: "Postgres", note: "entries stored, duplicates ignored", zone: "server" },
  { name: "React dashboard", note: "usage per person, per model", zone: "server" },
];

export function TrackerTrace() {
  return (
    <div className="mt-7">
      <h3 className="font-mono text-[12px] font-semibold">child spans · one Claude Code turn, tracked</h3>
      <div className="mt-3 overflow-hidden rounded-lg border border-line bg-panel">
        <div className="hidden grid-cols-[190px_1fr] gap-x-3 border-b border-line px-3 py-1.5 font-mono text-[10.5px] text-mute md:grid">
          <span />
          <span className="relative flex">
            <span className="w-[57.14%]">your machine</span>
            <span>server</span>
          </span>
        </div>
        {TURN.map((r, i) => (
          <div
            key={r.name}
            className="border-b border-line px-3 py-1.5 last:border-b-0 md:grid md:grid-cols-[190px_1fr] md:items-center md:gap-x-3"
          >
            <div className="font-mono text-[11.5px]">{r.name}</div>
            <div className="relative my-1 h-[12px] md:my-0">
              <span className="absolute inset-y-[-8px] left-[57.14%] w-px border-l border-dashed border-mute" />
              <span
                className="tr-bar absolute top-[1px] h-[10px] rounded-sm"
                style={{
                  left: `${(i / TURN.length) * 100}%`,
                  width: `calc(${100 / TURN.length}% - 3px)`,
                  background: r.zone === "machine" ? "var(--s-campus)" : "var(--s-proj)",
                  animationDelay: `${i * 110}ms`,
                }}
              />
            </div>
            <p className="font-mono text-[10.5px] leading-snug text-mute md:col-start-2 md:pb-1">{r.note}</p>
          </div>
        ))}
        <p className="border-t border-line px-3 py-2 font-mono text-[10.5px] leading-snug text-mute">
          Order only. I haven&apos;t published timings for this path, so the bars are all the same width. The dashed
          line is the edge of your machine: only counts cross it.
        </p>
      </div>
    </div>
  );
}
