import { Note, Table, TextLink } from "@/components/ui";
import { projectNo } from "@/lib/handbook";
import { Code, Figure, Node } from "../parts";

const NO = projectNo("semantic-cache");

export function Overview() {
  return (
    <>
      <p>
        semantic-cache (the binary is <code>llmcache</code>) sits in front of an OpenAI-compatible API. On a miss it
        calls the model and indexes the result.
      </p>
      <p>
        Every part is built so I can measure it. The vectors live in one contiguous block of floats, the dot product
        has NEON and AVX2 kernels, eviction knows what a response cost to generate, and snapshots are checksummed and
        written atomically.
      </p>
      <p>
        What it doesn’t have is a semantic hit rate I’d quote. In my own eval, none of the three local embedding
        models I tried reached both zero held-out false hits and at least 20% paraphrase recall, so this page gives
        the scan numbers and the method instead. The{" "}
        <TextLink href="/research/evaluating-semantic-caching/">study in Research</TextLink> has the details.
      </p>
    </>
  );
}

interface Stage {
  n: number;
  title: string;
  detail: string;
  /** Label on the line coming into this stage. */
  via?: string;
  exit?: { title: string; detail: string };
}

const stages: Stage[] = [
  {
    n: 1,
    title: "Normalize, then look up the exact key",
    detail: "A whitespace or case variant of a stored prompt hits here, with no embedding call",
    exit: { title: "Exact hit", detail: "Return the stored response" },
  },
  {
    n: 2,
    via: "miss",
    title: "Embed the prompt",
    detail: "One call to the embedding model: about 90 ms median for the two larger local models",
  },
  {
    n: 3,
    via: "embedding",
    title: "Scan every stored vector",
    detail: "FlatVectorStore with a NEON or AVX2 dot product: ~10.9 ms for 100,000 × 768",
  },
  {
    n: 4,
    via: "best score",
    title: "Compare with the threshold",
    detail: "A hit refreshes the entry’s eviction priority",
    exit: { title: "Semantic hit", detail: "Return the neighbour’s response" },
  },
  {
    n: 5,
    via: "below threshold",
    title: "Call the LLM",
    detail: "API keys rotate round-robin and switch at once on HTTP 429",
  },
  {
    n: 6,
    via: "response",
    title: "Store, account, evict",
    detail: "Index the entry, charge it to the memory budget, evict by Greedy-Dual-Size, checkpoint a snapshot",
  },
];

function Pipeline() {
  return (
    <Figure
      fig={`Fig. ${NO}a`}
      label="The request pipeline, from prompt to stored response"
      sources={[
        { value: "about 90 ms", source: "semantic-cache · README.md, “Embedding-model evidence”" },
        { value: "~10.9 ms", source: "semantic-cache · README.md, “Vector search performance”" },
      ]}
      caption={
        <>
          <span className="cap-lead">One request.</span> Two stages can answer without the model. The REPL and the
          eval harness both drive this same class, so the measured path is the shipped path.
        </>
      }
    >
      <ol className="pj-pipe">
        {stages.map((s) => (
          <li key={s.n} data-via={s.via}>
            <Node n={s.n} title={s.title}>
              {s.detail}
            </Node>
            {s.exit && (
              <div className="pj-exit">
                <span>
                  <b>{s.exit.title}</b>
                  {s.exit.detail}
                </span>
              </div>
            )}
          </li>
        ))}
      </ol>
    </Figure>
  );
}

function Layout() {
  return (
    <Figure
      fig={`Fig. ${NO}b`}
      label="How embeddings are laid out in memory"
      caption={
        <>
          <span className="cap-lead">FlatVectorStore.</span> One <span className="mono">std::vector&lt;float&gt;</span> holding{" "}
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
      <Pipeline />

      <h3 id="flat-store">The flat store, and why it is flat</h3>
      <p>
        The store first held one heap allocation per vector. I moved every embedding into a single shared block, and
        that is the whole reason the SIMD kernel pays off: the scan reads memory in order.
      </p>
      <Layout />
      <p>
        Both columns below scan the identical store with the same query and seed. Only the dot-product kernel
        differs. Measured on an Apple Silicon MacBook Air, Release build, NEON kernel, 10 repetitions per cell,
        median CPU time.
      </p>
      <Table label="SIMD against scalar, by store size">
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
        Scanning 100,000 768-d vectors takes about 11 ms. Embedding the prompt takes about 90 ms at the median on the two
        larger local models, so search is not the bottleneck at this scale. That is my argument for keeping the flat store
        and not reaching for an approximate index.
      </p>
      <p>
        The layout change itself was worth +18.9% throughput at 100,000 vectors with the same kernel and data. The old
        layout lost speed as the store grew, from 25.7 GiB/s at 1,000 vectors down to 22.1 at 100,000. The contiguous
        block holds 26.3–26.4 GiB/s at every size. The scalar path didn’t move (−1.1% mean, inside noise), which is
        the control I expected: that kernel is compute-bound, so layout shouldn’t help it.
      </p>

      <h3 id="eviction">Eviction that knows what a response cost</h3>
      <p>
        The memory cap is enforced with Greedy-Dual-Size. Each entry gets a replacement cost from how long it took to
        generate and how many tokens it used:
      </p>
      <Code>{`replacement_cost = latency_weight * generation_latency_seconds
                 + token_weight * (input_tokens + output_tokens)
priority         = inflation + replacement_cost / max(size_bytes, 1)`}</Code>
      <p>
        Hits refresh priority. On eviction the global inflation value advances to the evicted priority, so responses
        that are reused often or expensive to recompute outlive large, cheap ones. The budget is deterministic
        accounted memory, not RSS, and eviction removes an entry from the entry store, the exact-key index, the vector
        index and the priority heap as one transaction.
      </p>

      <h3 id="snapshots">Snapshots that can’t half-write</h3>
      <p>
        Warm state is saved to a versioned, fixed-width, little-endian binary format with a CRC-32 in the header. A
        save writes the whole image to a temporary file beside the target, flushes and syncs it, then renames it over
        the destination. A failure before the rename leaves the previous snapshot in place.
      </p>
      <p>
        Loading validates the header, lengths, checksum and every cross-index relationship before it touches live
        state. A corrupt or unreadable snapshot is left untouched, reported as a warning, and turns off automatic
        saves for that run so the suspect file can’t be overwritten.
      </p>

      <h3 id="eval">The eval harness</h3>
      <p>
        <code>llmcache_eval --record</code> calls the live providers once and writes fixtures; after that the replay
        is offline and deterministic. The dataset is 190 labelled prompts across 25 clusters. Each cluster has a seed,
        a whitespace and case variant that must hit exactly, three paraphrases that should hit semantically, and two
        hard negatives: prompts that share the seed’s vocabulary but need a different answer, like “sort a list in
        Python” against “sort a list in C++”.
      </p>
      <Note title="What the eval found">
        With thresholds chosen on 15 clusters and frozen before replaying the other 10, none of the three local
        embedding models reached zero held-out false hits with at least 20% paraphrase recall. That is why I don’t
        claim a hit rate, tokens saved or a spend reduction.
      </Note>
    </>
  );
}
