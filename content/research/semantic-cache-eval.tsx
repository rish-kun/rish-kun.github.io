import type { ResearchMeta, ResearchSection, ResearchSource } from "./schema";
import { Noted } from "@/components/ui";
import { Callout, Cite, ClusterFigure, Code, DataTable, Figure, Mark, Pull, ScanBars, SplitFigure } from "@/components/research";

/**
 * Every figure in this entry comes from the semantic-cache README:
 *   gh api repos/rish-kun/semantic-cache/readme -H "Accept: application/vnd.github.raw"
 * No hit rate is claimed anywhere: none of the three local embedding models met the bar.
 * The date stays a bare year until a month can be sourced.
 */
export const meta: ResearchMeta = {
  slug: "semantic-cache-eval",
  title: "Evaluating semantic caching for LLM responses",
  date: "2026",
  type: "study",
  status: "working-notes",
  abstract:
    "An offline replay eval over 190 labelled prompts in 25 clusters, with 50 hard negatives, split into calibration and held-out sets. None of the three local embedding models I tested met the zero-false-hit bar, so I don’t claim a hit rate.",
  tags: ["evals", "embeddings", "SIMD"],
  links: [{ label: "Repository", href: "https://github.com/rish-kun/semantic-cache" }],
  project: "semantic-cache",
};

export const sections: ResearchSection[] = [
  {
    id: "question",
    title: "The question",
    body: (
      <>
        <p>
          semantic-cache sits in front of an LLM API. It looks for an exact match first, then runs a nearest-neighbour
          search over prompt embeddings. On a miss it calls the LLM and indexes the result.<Cite n={1} />
        </p>
        <p>
          The second step depends on one number: how similar two prompts must be before the cache answers one with the
          response stored for the other. Set it too low and the cache serves an answer to a different question. Set it
          too high and only exact matches get through. This entry is about how I measure that trade-off, and what the
          measurement says for three local embedding models.
        </p>
      </>
    ),
  },
  {
    id: "dataset",
    title: "The dataset",
    body: (
      <>
        <p>
          The eval set is <strong>190 labelled prompts across 25 clusters</strong>. Each cluster has a seed, a
          whitespace and case variant that must produce an exact hit, three paraphrases that should produce semantic
          hits, and two hard negatives. Fifteen more prompts are unrelated to every cluster.
        </p>
        <Figure
          n={1}
          caption="One cluster, and how the totals add up."
          label="One cluster holds seven prompts: one seed, one variant that must be an exact hit, three paraphrases that should be semantic hits, and two hard negatives that must miss. 25 clusters of 7 make 175 prompts, plus 15 unrelated prompts makes 190. 50 of them are hard negatives."
        >
          <ClusterFigure />
        </Figure>
        <Noted
          note={
            <>
              The README’s example pair is <code>sort a list in Python</code> against <code>sort a list in C++</code>:
              nearly the same words, and a different answer.
            </>
          }
        >
          <p>
            A hard negative shares the seed’s vocabulary but needs a different answer. That makes 50 prompts whose only
            job is to catch a threshold that is too generous.
          </p>
        </Noted>
        <Pull>
          The hard negatives are the point. Without them, a threshold sweep recommends a threshold that serves wrong
          answers.
        </Pull>
      </>
    ),
  },
  {
    id: "replay",
    title: "Record once, replay offline",
    body: (
      <>
        <Noted
          tone="cool"
          note={
            <>
              The interactive cache and the eval harness drive the same <code>SemanticCache</code> class, so the
              measured path is the shipped path.
            </>
          }
        >
          <p>
            Recording calls the live providers once and captures every prompt’s embedding and LLM response up front.
            Because nothing is decided at recording time, the fixtures are valid at any threshold. Replay then runs
            offline, deterministically, in seconds.
          </p>
        </Noted>
        <Code title="Record fixtures, then replay them" lang="shell">{`
# call live providers once, write fixtures
./build/llmcache_eval --record

# replay offline, deterministic, seconds
./build/llmcache_eval
`}</Code>
        <p>
          Fixtures are per embedding model. LLM responses are stored once and shared across every model, because they
          do not depend on the embedder. Recording is resumable, so a run that stalls on a rate limit picks up where it
          stopped.
        </p>
        <p>
          Hit and miss classification depends only on embeddings. A <code>--stub-llm</code> flag fakes the LLM
          entirely: accuracy and the threshold sweep stay valid, while token savings and LLM latency report zero.
        </p>
      </>
    ),
  },
  {
    id: "method",
    title: "Calibrate, freeze, then test",
    body: (
      <>
        <p>
          I compared three local embedding models, each with its task-specific semantic-similarity or clustering
          prefix: <code>embeddinggemma</code>, <code>qwen3-embedding:0.6b</code> and <code>nomic-embed-text</code>.
        </p>
        <p>
          The 25 clusters are assigned deterministically: 15 to calibration and 10 to held-out evaluation. For each
          model, the threshold is the one that maximises paraphrase recall on the calibration clusters, subject to zero
          calibration false hits. It is then frozen before the held-out replay.
        </p>
        <Figure
          n={2}
          caption="The split. The dots show counts, not which cluster went where."
          label="15 clusters are used for calibration, where the threshold with the most paraphrase recall and zero false hits is picked. The threshold is then frozen. The other 10 clusters are held out and replayed once with that threshold."
        >
          <SplitFigure />
        </Figure>
        <Code title="Reproduce the model comparison" lang="shell">{`
# Record each local Ollama model once, including its documented task prefix.
python3 tests/evaluate_models.py --force-record

# Reproduce the reports offline from the recorded fixtures.
python3 tests/evaluate_models.py
`}</Code>
      </>
    ),
  },
  {
    id: "results",
    title: "Results",
    body: (
      <>
        <p>
          The bar is zero held-out false hits and at least 20% paraphrase recall. None of the three models clears it.
        </p>
        <DataTable
          n={1}
          wide
          caption="Held-out results on 10 clusters, with thresholds frozen from calibration. Marked cells are where each model misses the bar."
          columns={[
            { label: "Model" },
            { label: "Threshold", numeric: true },
            { label: "Precision", numeric: true },
            { label: "Recall", numeric: true },
            { label: "False hits", numeric: true },
            { label: "Embed median / p95", numeric: true },
          ]}
          rows={[
            ["embeddinggemma", "0.95", "0.800", <Mark key="r">0.133</Mark>, <Mark key="f">1</Mark>, "89.7 / 102.5 ms"],
            ["qwen3-embedding:0.6b", "0.99", "1.000", <Mark key="r">0.000</Mark>, "0", "90.7 / 100.7 ms"],
            ["nomic-embed-text", "0.99", "1.000", <Mark key="r">0.033</Mark>, "0", "27.5 / 33.9 ms"],
          ]}
        />
        <p>
          <code>embeddinggemma</code> has the highest recall at 0.133, which is short of the bar, and it still lets one
          false hit through. The other two hold zero false hits at a threshold of 0.99, where they recall 0.000 and
          0.033 of the paraphrases.
        </p>
        <Callout label="Not claimed">
          <p>
            Because no model clears the bar, I don’t claim a semantic hit rate, tokens saved, or a spend reduction for
            this cache. What I can stand behind is the method above and the measurements of the scan below.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: "scan",
    title: "The scan is not the bottleneck",
    body: (
      <>
        <p>
          The eval measures the pipeline. A separate benchmark measures the nearest-neighbour scan on its own, with no
          provider involved.
        </p>
        <Noted
          tone="cool"
          note={
            <>
              <b>Setup.</b> Apple Silicon MacBook Air, Apple Clang 21, Release build, NEON kernel. 10 repetitions per
              cell with a 0.5-second minimum run time. Figures are median CPU time.
            </>
          }
        >
          <p>
            <code>FlatVectorStore</code> holds every embedding in one contiguous row-major block. A scan walks that
            block in a straight line. Both kernels below scan the identical store and query, and differ only in the
            dot product they call.
          </p>
        </Noted>
        <Figure
          n={3}
          caption="Median CPU time for one full scan, store size × dimension. Shorter is better."
          label="Scan times, scalar against SIMD. 10,000 by 768: 3,277 against 1,097 microseconds, 2.99 times faster. 100,000 by 768: 32,714 against 10,943 microseconds, 2.99 times. 10,000 by 1536: 7,438 against 2,740 microseconds, 2.71 times. 100,000 by 1024: 46,691 against 16,335 microseconds, 2.86 times."
        >
          <ScanBars
            unit="µs"
            rows={[
              { label: "10,000 × 768", scalar: 3277, simd: 1097, speedup: "2.99×" },
              { label: "100,000 × 768", scalar: 32714, simd: 10943, speedup: "2.99×" },
              { label: "10,000 × 1536", scalar: 7438, simd: 2740, speedup: "2.71×" },
              { label: "100,000 × 1024", scalar: 46691, simd: 16335, speedup: "2.86×" },
            ]}
          />
        </Figure>
        <p>
          Scanning 100,000 768-dimensional vectors takes about 10.9 ms with the NEON kernel: 2.99× faster than the
          scalar kernel, at 26.1 GiB/s.
        </p>
        <p>
          The two larger local models take 90 to 100 ms at the median to embed one prompt. Against that, search is not
          the bottleneck at this scale. That is my argument for keeping the flat store rather than reaching for an
          approximate index.
        </p>
      </>
    ),
  },
  {
    id: "layout",
    title: "Why the layout is contiguous",
    body: (
      <>
        <p>
          The store originally gave every entry its own heap-allocated vector. I switched to one shared block and
          measured again with the same kernel and the same data.
        </p>
        <DataTable
          n={2}
          caption="SIMD scan throughput before and after the layout change."
          columns={[
            { label: "Store × dim" },
            { label: "One alloc per vector", numeric: true },
            { label: "Contiguous", numeric: true },
            { label: "Change", numeric: true },
          ]}
          rows={[
            ["1,000 × 768", "25.7 GiB/s", "26.4 GiB/s", "+2.8%"],
            ["10,000 × 768", "22.5 GiB/s", "26.4 GiB/s", "+17.1%"],
            ["50,000 × 768", "25.8 GiB/s", "26.3 GiB/s", "+1.9%"],
            ["100,000 × 768", "22.1 GiB/s", "26.3 GiB/s", "+18.9%"],
          ]}
        />
        <p>
          The mean is +10.2%, and it undersells the change. The consistency is the result: the contiguous block holds
          26.3 to 26.4 GiB/s at every size, where the old layout ran at 25.7 GiB/s with 1,000 vectors and 22.1 with
          100,000. The mean SIMD-over-scalar speedup rose from 2.61× to 2.85× for the same reason.
        </p>
        <Noted
          note={
            <>
              <b>The control.</b> The scalar kernel is compute-bound, so layout should not help it. It did not.
            </>
          }
        >
          <p>The scalar path was unchanged: −1.1% on average, which is inside noise.</p>
        </Noted>
        <p>
          Speed is not the only reason for the layout. It makes the vector half of the cache’s accounted memory exact
          rather than estimated, and it lets the binary snapshot write every vector in one pass.
        </p>
      </>
    ),
  },
  {
    id: "limits",
    title: "What this doesn’t show",
    body: (
      <>
        <ul>
          <li>The comparison covers three local embedding models. It says nothing about models I haven’t recorded.</li>
          <li>There is one dataset of 190 prompts, and the held-out numbers come from 10 of its 25 clusters.</li>
          <li>The scan benchmark ran on one machine, with the NEON kernel.</li>
          <li>None of this measures what a semantic cache would save in production. No model reached the bar.</li>
        </ul>
        <p>
          The raw calibration, held-out, split and fixture metadata are in the repository, so the tables above can be
          reproduced offline.<Cite n={2} />
        </p>
      </>
    ),
  },
];

export const sources: ResearchSource[] = [
  {
    label: "rish-kun/semantic-cache, README",
    href: "https://github.com/rish-kun/semantic-cache#readme",
    note: "Sections “The eval harness”, “Embedding-model evidence” and “Vector search performance”. Every figure on this page is from there.",
  },
  {
    label: "reports/resume-evidence/",
    href: "https://github.com/rish-kun/semantic-cache/tree/main/reports/resume-evidence",
    note: "In the same repository: raw calibration, held-out, split and fixture metadata, and the vector scan summary with host details.",
  },
];
