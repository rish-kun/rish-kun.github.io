import { HeldOutExhibit, ScanExhibit } from "@/components/exhibits";
import { sources } from "@/content/exhibits";
import { Mark, Note, TextLink } from "@/components/ui";
import {
  BuildExhibit,
  EvictionExhibit,
  FlatStoreExhibits,
  PipelineExhibit,
  ReplExhibit,
  ReproduceExhibit,
  SnapshotExhibit,
} from "../exhibits";
import { Decision, Step, Steps } from "../parts";
import type { Part, RowBody } from "./index";

/** The exhibit beside the title is the measurement the decision rests on. */
export const HeadPane: Part = () => <ScanExhibit />;

export const Opening: Part = () => (
  <Decision
    constraint="Every semantic lookup embeds the prompt first, and the two larger local models I tested take 90–100 ms at the median to do that."
    choice="Keep an exact flat scan over one contiguous block of floats instead of reaching for an approximate index."
    evidence={
      <>
        The NEON scan covers 100,000 768-d vectors in <Mark to="sc-scan">about 10.9 ms</Mark>,{" "}
        <Mark to="sc-speedup">2.99×</Mark> the scalar kernel, so search is not the bottleneck at this size. The open
        problem is the embeddings: none of the three local models reached both zero held-out false hits and at least
        20% paraphrase recall.
      </>
    }
    links={[
      { label: "Benchmark", href: sources.cacheScan },
      { label: "Held-out results", href: "#eval" },
    ]}
  />
);

function Overview() {
  return (
    <>
      <p>
        semantic-cache (the binary is <code>llmcache</code>) sits in front of an OpenAI-compatible API. On a miss it
        calls the model and indexes the result. Every part is built so I can measure it. The vectors live in one
        contiguous block of floats, the dot product has NEON and AVX2 kernels, eviction knows what a response cost to
        generate, and snapshots are checksummed and written atomically.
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

function How() {
  return (
    <>
      <p>
        Two stages can answer without the model. The REPL and the eval harness both drive this same class, so the
        measured path is the shipped path.
      </p>
      <Steps label="One request through the cache, in order">
        <Step title="Normalize, then look up the exact key" to="sc-p1">
          A whitespace or case variant of a stored prompt hits here, with no embedding call. An exact hit returns the
          stored response.
        </Step>
        <Step title="Embed the prompt" to="sc-p2">
          One call to the embedding model: <Mark to="sc-p2">90–100 ms</Mark> median for the two larger local models.
        </Step>
        <Step title="Scan every stored vector" to="sc-p3">
          <code>FlatVectorStore</code> with a NEON or AVX2 dot product: <Mark to="sc-p3">~10.9 ms</Mark> for 100,000 ×
          768.
        </Step>
        <Step title="Compare with the threshold" to="sc-p4">
          A semantic hit returns the neighbour’s response and refreshes the entry’s eviction priority.
        </Step>
        <Step title="Call the LLM" to="sc-p5">
          API keys rotate round-robin and switch at once on HTTP 429.
        </Step>
        <Step title="Store, account, evict" to="sc-p6">
          Index the entry, charge it to the memory budget, evict by Greedy-Dual-Size, checkpoint a snapshot.
        </Step>
      </Steps>
    </>
  );
}

function FlatStore() {
  return (
    <>
      <p>
        The store first held one heap allocation per vector. I moved every embedding into a single shared block, and
        that is the whole reason the SIMD kernel pays off: the scan reads memory in order.
      </p>
      <p>
        Both columns of the table scan the identical store with the same query and seed. Only the dot-product kernel
        differs. Measured on an Apple Silicon MacBook Air, Release build, NEON kernel, 10 repetitions per cell,
        median CPU time.
      </p>
      <p>
        Scanning 100,000 768-d vectors takes <Mark to="sc-r1">about 11 ms</Mark>. Embedding the prompt takes 90–100 ms
        on the two larger local models, so search is not the bottleneck at this scale. That is my argument for keeping
        the flat store and not reaching for an approximate index.
      </p>
      <p>
        The layout change itself was worth +18.9% throughput at 100,000 vectors with the same kernel and data. The old
        layout lost speed as the store grew, from 25.7 GiB/s at 1,000 vectors down to 22.1 at 100,000. The contiguous
        block holds 26.3–26.4 GiB/s at every size. The scalar path didn’t move (−1.1% mean, inside noise), which is
        the control I expected: that kernel is compute-bound, so layout shouldn’t help it.
      </p>
    </>
  );
}

function Eviction() {
  return (
    <>
      <p>
        The memory cap is enforced with Greedy-Dual-Size. Each entry gets a replacement cost from how long it took to
        generate and how many tokens it used.
      </p>
      <p>
        Hits refresh priority. On eviction the global inflation value advances to the evicted priority, so responses
        that are reused often or expensive to recompute outlive large, cheap ones. The budget is deterministic
        accounted memory, not RSS, and eviction removes an entry from the entry store, the exact-key index, the vector
        index and the priority heap as one transaction.
      </p>
    </>
  );
}

function Snapshots() {
  return (
    <>
      <p>
        Warm state is saved to a versioned, fixed-width, little-endian binary format with a{" "}
        <Mark to="sc-crc">CRC-32</Mark> in the header. A save writes the whole image to a temporary file beside the
        target, flushes and syncs it, then <Mark to="sc-rename">renames it over the destination</Mark>. A failure
        before the rename leaves the previous snapshot in place.
      </p>
      <p>
        Loading validates the header, lengths, checksum and every cross-index relationship before it touches live
        state. A corrupt or unreadable snapshot is left untouched, reported as a warning, and turns off automatic
        saves for that run so the suspect file can’t be overwritten.
      </p>
    </>
  );
}

function Eval() {
  return (
    <>
      <p>
        <code>llmcache_eval --record</code> calls the live providers once and writes fixtures; after that the replay
        is offline and deterministic. The dataset is 190 labelled prompts across 25 clusters. Each cluster has a seed,
        a whitespace and case variant that must hit exactly, three paraphrases that should hit semantically, and two
        hard negatives: prompts that share the seed’s vocabulary but need a different answer, like “sort a list in
        Python” against “sort a list in C++”.
      </p>
      <Note title="What the eval found">
        With thresholds chosen on 15 clusters and frozen before replaying the other 10,{" "}
        <Mark to="ev-verdict">none of the three</Mark> local embedding models reached zero held-out false hits with at
        least 20% paraphrase recall. That is why I don’t claim a hit rate, tokens saved or a spend reduction.
      </Note>
    </>
  );
}

export const rows: Record<string, RowBody> = {
  overview: { Prose: Overview, Pane: ReplExhibit },
  "how-it-works": { Prose: How, Pane: PipelineExhibit },
  "flat-store": { Prose: FlatStore, Pane: FlatStoreExhibits },
  eviction: { Prose: Eviction, Pane: EvictionExhibit },
  snapshots: { Prose: Snapshots, Pane: SnapshotExhibit },
  eval: { Prose: Eval, Pane: () => <HeldOutExhibit /> },
};

/** Beside the Numbers table: the commands that reproduce them. */
export const NumbersPane: Part = () => <ReproduceExhibit />;

/** Under the project card: how to build and run it. */
export const EndPane: Part = () => <BuildExhibit />;
