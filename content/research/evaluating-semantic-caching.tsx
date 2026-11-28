import { Dashes, NoteRef, Noted, TextLink } from "@/components/ui";
import {
  Cite,
  Code,
  DataTable,
  DatasetGrid,
  Figure,
  Miss,
  PairedBars,
  Sources,
  longform,
} from "@/components/research";
import type { ResearchMeta } from "./types";

/**
 * Source: the semantic-cache README (“The eval harness”, “Embedding-model
 * evidence”, “Vector search performance”). No number here goes beyond it.
 */
export const meta: ResearchMeta = {
  slug: "evaluating-semantic-caching",
  title: "Evaluating semantic caching for LLM responses",
  date: "2026",
  type: "Study",
  status: "Working notes",
  summary:
    "190 labelled prompts, 50 hard negatives and three local embedding models. None met the zero-false-hit bar.",
  abstract:
    "A semantic cache answers a new prompt with a stored response when the two prompts are close enough in embedding space. I built an offline replay harness of 190 labelled prompts across 25 clusters, 50 of them hard negatives, to find out whether “close enough” can be made safe. With thresholds calibrated on one split and tested on a held-out one, none of the three local embedding models I tried met the zero-false-hit bar, so I don’t claim a hit rate.",
  tags: ["Evals", "Embeddings", "Caching", "SIMD"],
  evidence: { value: "0 of 3", caption: "models cleared the bar" },
  hasResults: true,
  project: "semantic-cache",
  links: [{ label: "Source and fixtures", href: "https://github.com/rish-kun/semantic-cache" }],
};


const REPO = "https://github.com/rish-kun/semantic-cache";

/**
 * Every figure below is copied from the README: the dataset counts (“The eval
 * harness”), the held-out table (“Embedding-model evidence”) and both scan
 * tables (“Vector search performance”). Note 3 is the only derived number.
 */
export const Body = longform([
  {
    id: "question",
    title: "The question",
    body: (
      <>
        <p>
          <code>llmcache</code> sits in front of an LLM API. It looks for an exact match first, then runs a
          nearest-neighbour search over prompt embeddings. On a miss it calls the model and indexes the result.
          <Cite id="a" />
        </p>
        <Noted
          n={1}
          note={
            <>
              The pair I keep in mind: <code>sort a list in Python</code> and <code>sort a list in C++</code>. Same
              vocabulary, different answer.
            </>
          }
        >
          The second step is the risky one. A stored response is served whenever a new prompt is similar enough to an
          old one, and “similar enough” is one threshold. Set it too loose and the cache confidently answers a
          different question.
          <NoteRef n={1} />
        </Noted>
        <p>
          So before quoting a hit rate, I wanted to know whether any threshold gives useful recall without serving a
          wrong answer. This entry covers how I tested that and what came back. It ends with a separate measurement:
          the speed of the vector scan itself.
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
          <code>tests/data/dataset.jsonl</code> holds 190 labelled prompts across 25 topic clusters. Each cluster has:
        </p>
        <Dashes
          items={[
            "a seed prompt;",
            "a whitespace and case variant that must produce an exact hit;",
            "three paraphrases that should produce semantic hits;",
            "two hard negatives, which share the seed’s vocabulary but need a different answer.",
          ]}
        />
        <p>Fifteen unrelated prompts make up the rest.</p>
        <Figure
          n={1}
          caption="The 190 prompts, one cell each. Columns are clusters, drawn in split order: 15 go to calibration and 10 are held out."
        >
          <DatasetGrid
            clusters={25}
            roles={[
              { label: "Seed", perCluster: 1, tone: "ink" },
              { label: "Exact variant", perCluster: 1, tone: "mid" },
              { label: "Paraphrases", perCluster: 3, tone: "bar" },
              { label: "Hard negatives", perCluster: 2, tone: "mark" },
            ]}
            split={[
              { label: "calibration", count: 15 },
              { label: "held out", count: 10 },
            ]}
            extra={{ label: "Unrelated", count: 15 }}
          />
        </Figure>
        <p>
          The 50 hard negatives are the point. Without them, a threshold sweep happily recommends a threshold that
          serves wrong answers.
        </p>
      </>
    ),
  },
  {
    id: "method",
    title: "Method",
    body: (
      <>
        <p>
          The harness has two modes. Recording calls the live providers once and stores every prompt’s embedding and
          LLM response as fixtures. Replay runs from those fixtures: offline, deterministic, and done in seconds.
          Because the fixtures hold the embeddings themselves, they are valid at any threshold.
        </p>
        <Code label="shell">{`
# call live providers once, write fixtures
./build/llmcache_eval --record

# replay offline
./build/llmcache_eval
`}</Code>
        <Noted
          n={2}
          note={
            <>
              Embedding fixtures are per model. LLM responses are recorded once and shared, since they don’t depend
              on the embedder.
            </>
          }
        >
          The REPL and the harness drive the same <code>SemanticCache</code> class, so the measured path is the
          shipped path.
          <NoteRef n={2} />
        </Noted>
        <p>
          To compare models, <code>tests/evaluate_models.py</code> deterministically assigns 15 clusters to
          calibration and 10 to held-out evaluation. For each model, the threshold is the one that maximises
          paraphrase recall on the calibration clusters, subject to zero calibration false hits. It is then frozen
          before the held-out replay.
          <Cite id="c" />
        </p>
        <p>
          I ran three local models through Ollama, each with its task-specific prefix: <code>embeddinggemma</code>,{" "}
          <code>qwen3-embedding:0.6b</code> and <code>nomic-embed-text</code>.
        </p>
        <p>
          <strong>The bar:</strong> zero held-out false hits and at least 20% paraphrase recall. A model that misses
          either half doesn’t earn a hit-rate claim.
        </p>
      </>
    ),
  },
  {
    id: "results",
    title: "Held-out results",
    body: (
      <>
        <p>None of the three cleared it.</p>
        <DataTable
          n={1}
          wide
          caption="Held-out replay on 10 clusters, thresholds frozen from calibration. Values in blue miss the bar."
          head={["Model", "Recall", "False hits", "Threshold", "Precision", "Embed median / p95"]}
          rows={[
            ["embeddinggemma", <Miss key="r">0.133</Miss>, <Miss key="f">1</Miss>, "0.95", "0.800", "89.7 / 102.5 ms"],
            ["qwen3-embedding:0.6b", <Miss key="r">0.000</Miss>, "0", "0.99", "1.000", "90.7 / 100.7 ms"],
            ["nomic-embed-text", <Miss key="r">0.033</Miss>, "0", "0.99", "1.000", "27.5 / 33.9 ms"],
          ]}
        />
        <Noted
          n={3}
          note={
            <>
              My arithmetic, not the README’s: 10 held-out clusters with three paraphrases each is 30, so 0.133 is 4
              hits and 0.033 is 1.
            </>
          }
        >
          <code>embeddinggemma</code> found some paraphrases and served one wrong answer. The other two served no
          wrong answers, but only by refusing almost everything: at a threshold of 0.99,{" "}
          <code>qwen3-embedding:0.6b</code> matched no held-out paraphrase and <code>nomic-embed-text</code> matched
          0.033 of them.
          <NoteRef n={3} />
        </Noted>
        <p>
          For these two models on this dataset, the threshold that is safe leaves almost nothing to serve. That is why
          I don’t quote a semantic hit rate for the cache.
        </p>
      </>
    ),
  },
  {
    id: "scan",
    title: "The scan itself",
    body: (
      <>
        <Noted
          n={4}
          note={
            <>
              Apple Silicon MacBook Air, Apple Clang 21, Release build, NEON kernel. 10 repetitions per cell, 0.5 s
              minimum run time, median CPU time.
            </>
          }
        >
          The numbers above measure the pipeline. Separately, I measured the nearest-neighbour scan with no provider
          involved. <code>FlatVectorStore</code> holds every embedding in one contiguous row-major block, and a scan
          walks that block in a straight line with a SIMD dot-product kernel.
          <NoteRef n={4} />
        </Noted>
        <Figure
          n={2}
          caption="Full scan time by store size × dimension. Both bars scan the identical store and query with the same seed; only the dot-product kernel differs."
        >
          <PairedBars
            unit="µs"
            baseLabel="Scalar"
            valueLabel="SIMD"
            rows={[
              { label: "10,000 × 768", base: 3277, value: 1097, note: "2.99×" },
              { label: "100,000 × 768", base: 32714, value: 10943, note: "2.99×" },
              { label: "10,000 × 1536", base: 7438, value: 2740, note: "2.71×" },
              { label: "100,000 × 1024", base: 46691, value: 16335, note: "2.86×" },
            ]}
          />
        </Figure>
        <p>
          Scanning 100,000 768-d vectors takes about 10.9 ms: 2.99× faster than the scalar kernel, at 26.1 GiB/s. The
          two larger models take 90–100 ms at the median just to embed the prompt, so search is not the bottleneck at
          this scale. That is my argument for keeping the flat store rather than reaching for an approximate index.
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
          The store originally gave each vector its own heap allocation. I switched it to one shared block and
          measured again with the same kernel and the same data.
        </p>
        <DataTable
          n={2}
          caption="SIMD scan throughput before and after the layout change. A separate measurement from Figure 2, which is why 100,000 × 768 reads 26.3 GiB/s here and 26.1 there."
          head={["Store × dim", "One alloc per vector", "Contiguous", "Change"]}
          rows={[
            ["1,000 × 768", "25.7 GiB/s", "26.4 GiB/s", "+2.8%"],
            ["10,000 × 768", "22.5 GiB/s", "26.4 GiB/s", "+17.1%"],
            ["50,000 × 768", "25.8 GiB/s", "26.3 GiB/s", "+1.9%"],
            ["100,000 × 768", "22.1 GiB/s", "26.3 GiB/s", "+18.9%"],
          ]}
        />
        <p>
          The mean gain is +10.2%, but the consistency is the actual result. The old layout lost throughput as the
          store grew, from 25.7 GiB/s at 1,000 vectors to 22.1 at 100,000. The contiguous block holds 26.3–26.4 GiB/s
          at every size, and the mean SIMD-over-scalar speedup rose from 2.61× to 2.85×.
        </p>
        <p>
          The scalar path didn’t change (−1.1% on average, inside noise). That is the control I expected: the scalar
          kernel is compute-bound, so layout shouldn’t help it, and it didn’t.
        </p>
        <p>
          Speed isn’t the only reason for the layout. It makes the vector half of the cache’s memory accounting exact
          rather than estimated, and it lets the binary snapshot write every vector in one pass.
        </p>
      </>
    ),
  },
  {
    id: "limits",
    title: "What I don’t claim",
    body: (
      <>
        <p>
          I don’t claim a semantic hit rate, tokens saved or a spend reduction. No model cleared the bar, so there is
          no number I can stand behind.
        </p>
        <p>
          The scope is also narrow: three local embedding models, one dataset of 190 prompts with 10 held-out
          clusters, and scan timings from one machine.
        </p>
        <p>
          The raw calibration, held-out, split and fixture metadata are in the repository, with the commands to
          reproduce them.
          <Cite id="b" />
        </p>
      </>
    ),
  },
  {
    id: "sources",
    title: "Sources",
    body: (
      <>
        <Sources
          items={[
            {
              id: "a",
              title: "semantic-cache README",
              detail: "“The eval harness”, “Embedding-model evidence”, “Vector search performance”",
              href: `${REPO}#readme`,
            },
            {
              id: "b",
              title: <code>reports/resume-evidence/</code>,
              detail: "raw reports, split, and how to reproduce them",
              href: `${REPO}/tree/main/reports/resume-evidence`,
            },
            {
              id: "c",
              title: <code>tests/evaluate_models.py</code>,
              detail: "the calibration and held-out comparison",
              href: `${REPO}/blob/main/tests/evaluate_models.py`,
            },
          ]}
        />
        <p className="text-small text-ink-3">
          The cache itself is on the <TextLink href="/projects/semantic-cache/">semantic-cache project page</TextLink>.
        </p>
      </>
    ),
  },
]);
