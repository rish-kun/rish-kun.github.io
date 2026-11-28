import type { ReactNode } from "react";
import { Diagram, Down, Node } from "./parts";

/** One rung of the lookup: a stage on the left and, if it can answer, the way out on the right. */
function Rung({
  n,
  name,
  tech,
  children,
  out,
  cost,
}: {
  n: number;
  name: string;
  tech?: string;
  children: ReactNode;
  out?: string;
  cost?: string;
}) {
  return (
    <div className="grid items-center gap-x-0 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <Node name={`${n}. ${name}`} tech={tech}>
        {children}
      </Node>
      {out ? (
        <div className="mt-2 flex items-center pl-6 sm:mt-0 sm:pl-0">
          <span className="relative hidden h-px w-10 shrink-0 bg-accent sm:block">
            <svg viewBox="0 0 6 9" width="6" height="9" fill="none" className="absolute -right-px -top-[4px] text-accent">
              <path d="M0.5 0.5 5 4.5 0.5 8.5" stroke="currentColor" />
            </svg>
          </span>
          <p className="border-l border-accent pl-3 text-[13px] leading-5 text-ink-2 sm:ml-3 sm:border-l-0 sm:pl-0">
            <span className="block font-medium text-accent">{out}</span>
            {cost}
          </p>
        </div>
      ) : null}
    </div>
  );
}

const state = ["Entry store", "Exact-key index", "Vector index", "GDS priority heap"];

/** The lookup ladder: each stage either answers from memory or passes the prompt down. */
export function SemanticCacheDiagram() {
  return (
    <Diagram
      summary="A prompt is first checked for a normalized exact match, which returns the cached response. On a miss the prompt is embedded and compared against every stored embedding in one contiguous block with a NEON or AVX2 dot product; a nearest neighbour above the threshold returns the cached response. Otherwise the LLM is called and the result is written to the entry store, the exact-key index, the vector index and the eviction heap, which are kept under a memory cap and saved to a checksummed snapshot."
      caption={
        <>
          <b className="font-medium text-ink-2">Figure 1.</b> The lookup. A prompt falls down the ladder until a stage
          can answer it; indigo marks the two ways out that skip the model. The scan time is for 100,000 768-d
          vectors on Apple Silicon with the NEON kernel.
        </>
      }
    >
      <p className="mb-0 ml-6 text-[13px] font-medium leading-5 text-ink">Prompt</p>
      <Down />
      <Rung n={1} name="Exact match" tech="normalized key" out="Hit: cached response" cost="0.00 ms in the README’s example">
        Case and whitespace variants of a stored prompt match here.
      </Rung>
      <Down>miss</Down>
      <Rung n={2} name="Embed the prompt" tech="embedding model">
        One call to the embedding model.
      </Rung>
      <Down />
      <Rung
        n={3}
        name="Nearest-neighbour scan"
        tech="NEON / AVX2"
        out="Similarity at or above the threshold: cached response"
        cost="about 10.9 ms for the scan"
      >
        A straight walk over <code className="text-[12px]">FlatVectorStore</code>, one contiguous row-major block of floats.
      </Rung>
      <Down>below the threshold</Down>
      <Rung n={4} name="Call the LLM" tech="OpenAI-compatible API">
        The only stage that costs tokens. Its latency and token count become the entry’s replacement cost.
      </Rung>
      <Down>index the result</Down>

      <div className="rounded border border-rule-2 p-4 sm:p-5">
        <p className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 text-[13px] leading-5 text-ink-2">
          <span className="font-medium text-ink">Cache state</span>
          <span>one accounted memory budget</span>
        </p>
        <ul role="list" className="grid grid-cols-2 gap-px overflow-hidden rounded border border-rule-2 bg-rule-2 sm:grid-cols-4">
          {state.map((s) => (
            <li key={s} className="bg-bg px-3 py-2 text-[13px] leading-5 text-ink">
              {s}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] leading-5 text-ink-2 [text-wrap:pretty]">
          Eviction removes an entry from all four in one transaction. A snapshot writes them to a CRC-32
          checksummed file through a temp file, a sync and an atomic rename.
        </p>
      </div>
    </Diagram>
  );
}
