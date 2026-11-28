import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { CardHead, SampleTag, Specimen, type SpecimenRow } from "../Specimen";

const THRESHOLD = 0.95;

function Outcome({ kind }: { kind: "hit" | "miss" }) {
  return (
    <span
      className={cx(
        "rounded px-1.5 text-[11.5px] font-medium leading-[18px]",
        kind === "hit" ? "bg-accent text-bg" : "border border-rule-2 text-ink-2",
      )}
    >
      {kind === "hit" ? "HIT" : "MISS"}
    </span>
  );
}

function Lookup({
  prompt,
  kind,
  result,
  detail,
  sample,
}: {
  prompt: string;
  kind: "hit" | "miss";
  result: string;
  detail?: ReactNode;
  sample?: boolean;
}) {
  return (
    <div>
      <p className="flex items-baseline gap-2 font-mono text-[12.5px] leading-5">
        <span className="text-ink-3">&gt;</span>
        <span className="min-w-0 whitespace-pre-wrap break-words text-ink">{prompt}</span>
      </p>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 pl-[18px] text-[12.5px] leading-5 text-ink-2">
        <Outcome kind={kind} />
        <span className="num">{result}</span>
        {sample ? <SampleTag className="ml-auto">Sample</SampleTag> : null}
      </p>
      {detail ? <div className="mt-2 pl-[18px]">{detail}</div> : null}
    </div>
  );
}

/** Similarity on a 0.80–1.00 scale with the threshold marked. */
function Similarity({ value }: { value: number }) {
  const pos = (v: number) => `${((v - 0.8) / 0.2) * 100}%`;
  const hit = value >= THRESHOLD;
  return (
    <div className="max-w-[320px]">
      <div className="relative h-[5px] rounded-[1px] bg-rule">
        <span className={cx("absolute inset-y-0 left-0 rounded-[1px]", hit ? "bg-accent" : "bg-ink-3")} style={{ width: pos(value) }} />
        <span className="absolute -bottom-[3px] -top-[3px] w-px bg-ink" style={{ left: pos(THRESHOLD) }} />
      </div>
      <p className="num mt-1.5 flex justify-between text-[11.5px] leading-4 text-ink-2">
        <span>similarity {value.toFixed(2)}</span>
        <span>threshold {THRESHOLD.toFixed(2)}</span>
      </p>
    </div>
  );
}

const rows: SpecimenRow[] = [
  {
    key: "head",
    wash: true,
    content: <CardHead name="llmcache" title="Lookups in one session" />,
  },
  {
    key: "miss",
    note: "A miss calls the LLM once and indexes the result",
    content: (
      <Lookup
        prompt="What is a mutex in C++?"
        kind="miss"
        result="54,084.26 ms · embed 140.98 ms, search 0.00 ms, llm 37,247.75 ms"
      />
    ),
  },
  {
    key: "exact",
    note: "A normalized exact match is checked first",
    content: <Lookup prompt="what   IS a MUTEX in c++?" kind="hit" result="exact · 0.00 ms" />,
  },
  {
    key: "semantic",
    note: "Then a SIMD scan: 100,000 × 768-d vectors in about 10.9 ms",
    content: (
      <Lookup
        prompt="Explain what a mutex does in C++"
        kind="hit"
        result="semantic · nearest stored prompt above the threshold"
        detail={<Similarity value={0.97} />}
        sample
      />
    ),
  },
  {
    key: "negative",
    note: "Hard negatives share the words but need a different answer",
    content: (
      <Lookup
        prompt="What is a mutex in Rust?"
        kind="miss"
        result="nearest stored prompt is below the threshold"
        detail={<Similarity value={0.9} />}
        sample
      />
    ),
  },
  {
    key: "stats",
    wash: true,
    note: "A 256 MiB accounted memory cap by default, with cost-aware eviction",
    content: (
      <p className="num flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[12px] leading-5 text-ink-2">
        <span className="text-ink">stats</span>
        <span>entries 2</span>
        <span>vectors 2</span>
        <span>cap 256 MiB</span>
        <span>evictions 0</span>
        <SampleTag className="ml-auto font-sans">Sample</SampleTag>
      </p>
    ),
  },
];

export function SemanticCacheSpecimen() {
  return (
    <Specimen
      id="lookup"
      label="A lookup"
      rows={rows}
      summary="Four prompts sent to the cache in a row. The first is a miss that calls the LLM. The second differs only in case and spacing and is an exact hit in 0.00 milliseconds. The third is a paraphrase and is a semantic hit above the similarity threshold. The fourth asks about a different language and is a miss below the threshold."
      caption="The first two lookups are the example session in the README, with its timings. The similarity scores, the threshold and the stats line are sample data that show the mechanism. In my eval, none of the three local embedding models I tested separated paraphrases from hard negatives well enough to meet the bar."
    />
  );
}
