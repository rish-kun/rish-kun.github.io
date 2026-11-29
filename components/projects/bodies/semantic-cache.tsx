import { Note, Table } from "@/components/ui";
import { CachePipeline } from "@/components/kit";
import { Code, Figure } from "../parts";

export function Overview() {
  return (
    <>
      <p>
        semantic-cache sits in front of an OpenAI-compatible chat-completions endpoint, forwarding misses to the model and indexing
        responses. Embeddings live in a single contiguous float buffer scanned with NEON and AVX2 dot-product kernels,
        eviction weights responses by generation cost, and snapshots are CRC-32 checksummed and written atomically.
      </p>
    </>
  );
}

/** The request pipeline, drawn by the kit. It leads "How it works". */
export function Diagram() {
  return (
    <CachePipeline
      className="pj-dg"
      caption={{
        text: "The REPL and the eval harness both drive this same class, so the measured path is the shipped path.",
      }}
    />
  );
}

function Layout() {
  return (
    <Figure
      label="How embeddings are laid out in memory"
      caption={
        <>
          <b>FlatVectorStore.</b> One <span className="mono">std::vector&lt;float&gt;</span> holding{" "}
          <span className="mono">size() × dimension()</span> floats, row-major, beside a parallel{" "}
          <span className="mono">ids_</span> vector and an id → row map.
        </>
      }
    >
      <div className="pj-mem">
        <div className="pj-mem-row">
          <span>ids_</span>
          <ul className="pj-cells">
            <li>id 0</li>
            <li>id 1</li>
            <li>id 2</li>
            <li className="gap">…</li>
            <li>id n−1</li>
          </ul>
        </div>
        <div className="pj-mem-row">
          <span>floats</span>
          <ul className="pj-cells" data-tall="">
            <li>row 0</li>
            <li>row 1</li>
            <li>row 2</li>
            <li className="gap">…</li>
            <li>row n−1</li>
          </ul>
        </div>
        <div className="pj-scan" aria-hidden="true" />
        <p className="pj-scan-l">one row per embedding, 768 floats each here; a scan walks them in order</p>
      </div>
    </Figure>
  );
}

export function How() {
  return (
    <>
      <h3 id="flat-store">Contiguous flat vector store</h3>
      <p>
        The store originally used one heap allocation per vector. Moving every embedding into a single contiguous block
        lets the scan stream sequentially through memory, which is why the SIMD kernel pays off.
      </p>
      <Layout />
      <p>
        Both columns scan the same store with the same query and seed, differing only in the dot-product kernel.
        Measured on an Apple Silicon MacBook Air (Release build, NEON kernel, 10 repetitions per cell, median CPU time).
      </p>
      <Table label="SIMD vs scalar, by store size">
        <thead>
          <tr>
            <th scope="col">Store × dimension</th>
            <th scope="col" className="r">
              Scalar
            </th>
            <th scope="col" className="r">
              SIMD
            </th>
            <th scope="col" className="r">
              Speedup
            </th>
            <th scope="col" className="r">
              Throughput
            </th>
          </tr>
        </thead>
        <tbody>
          {[
            ["10,000 × 768", "3,277 µs", "1,097 µs", "2.99×", "26.1 GiB/s"],
            ["100,000 × 768", "32,714 µs", "10,943 µs", "2.99×", "26.1 GiB/s"],
            ["10,000 × 1536", "7,438 µs", "2,740 µs", "2.71×", "20.9 GiB/s"],
            ["100,000 × 1024", "46,691 µs", "16,335 µs", "2.86×", "23.4 GiB/s"],
          ].map(([size, ...cells]) => (
            <tr key={size}>
              <th scope="row" className="num">
                {size}
              </th>
              {cells.map((c, i) => (
                <td key={i} className="r">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
      <p>
        Switching to the contiguous layout was worth +18.9% throughput at 100,000 vectors with the same kernel and data.
        Per-vector allocations fell from 25.7 GiB/s at 1,000 vectors to 22.1 GiB/s at 100,000, while the contiguous
        block held 26.3–26.4 GiB/s at every size. The scalar path didn’t move (−1.1% mean, within noise), which is the
        control I expected: scalar execution is compute-bound, so layout shouldn’t help it.
      </p>

      <h3 id="eviction">Cost-aware eviction (Greedy-Dual-Size)</h3>
      <p>
        The memory cap uses Greedy-Dual-Size eviction, weighting each entry by its generation latency and token count:
      </p>
      <Code>{`replacement_cost = latency_weight * generation_latency_seconds
                 + token_weight * (input_tokens + output_tokens)
priority         = inflation + replacement_cost / max(size_bytes, 1)`}</Code>
      <p>
        Cache hits refresh priority. On eviction, global inflation advances to the evicted priority so responses that
        are reused often or expensive to recompute outlive large, cheap ones. The cap tracks deterministic accounted
        memory rather than RSS, and eviction removes an entry from the entry store, exact-key index, vector index, and
        priority heap as one transaction.
      </p>

      <h3 id="snapshots">Atomic, checksummed snapshots</h3>
      <p>
        Warm state persists to a versioned, fixed-width, little-endian binary format with a CRC-32 header checksum.
        Saves write the full image to a temporary file beside the target, flush and sync it, then atomically rename it
        over the destination so a mid-write failure leaves the previous snapshot in place.
      </p>
      <p>
        Loading validates the header, lengths, checksum, and every cross-index invariant before touching live state. A
        corrupt or unreadable snapshot is left untouched with a warning, and automatic saves turn off for that run so
        the suspect file can’t be overwritten.
      </p>

      <h3 id="eval">Offline replay eval harness</h3>
      <p>
        <code>llmcache_eval --record</code> calls live providers once to write fixtures; after that, replays run offline
        and deterministically. The dataset holds 190 labelled prompts across 25 clusters. Each cluster has a seed, a
        whitespace and case variant that must exact-hit, three paraphrases that should semantic-hit, and two hard
        negatives sharing the seed’s vocabulary while needing a different answer (like “sort a list in Python” vs “sort
        a list in C++”).
      </p>
      <Note title="What the eval found">
        With thresholds calibrated on 15 clusters and frozen before replaying the remaining 10, none of the three local
        embedding models reached zero held-out false hits with at least 20% paraphrase recall. That is why I don’t quote
        a semantic hit rate, tokens saved, or spend reduction.
      </Note>
    </>
  );
}
