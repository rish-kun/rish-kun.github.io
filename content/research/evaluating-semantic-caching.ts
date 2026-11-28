import type { ResearchEntry } from "./types";

/**
 * Source: the semantic-cache README (the eval harness, embedding-model
 * evidence, vector search performance). Every number below is quoted from it.
 */
const entry: ResearchEntry = {
  slug: "evaluating-semantic-caching",
  number: 1,
  title: "Evaluating semantic caching for LLM responses",
  date: { year: 2026 },
  type: "study",
  status: "working-notes",
  abstract:
    "An offline replay eval of 190 labelled prompts across 25 clusters, 50 of them hard negatives, with thresholds calibrated on one split and tested on a held-out one. None of the three local embedding models I tested met the zero-false-hit bar.",
  tags: ["evals", "embeddings", "SIMD"],
  project: "semantic-cache",
  links: [{ label: "semantic-cache on GitHub", href: "https://github.com/rish-kun/semantic-cache" }],
  sources: [
    {
      label: "rish-kun/semantic-cache, README",
      href: "https://github.com/rish-kun/semantic-cache#readme",
      detail: "Sections “The eval harness”, “Embedding-model evidence” and “Vector search performance”.",
    },
    {
      label: "reports/resume-evidence/",
      href: "https://github.com/rish-kun/semantic-cache/tree/main/reports/resume-evidence",
      detail:
        "Raw calibration, held-out, split and fixture metadata, and vector_scan_summary.json with the coefficient of variation and host metadata for the scan benchmark.",
    },
  ],
  body: [
    { kind: "heading", id: "question", text: "The question" },
    {
      kind: "paragraph",
      text: "`llmcache` is a semantic cache that sits in front of an LLM API. It looks for an exact match first, then runs a nearest-neighbour search over prompt embeddings. On a miss it calls the LLM and indexes the result. [@1]",
    },
    {
      kind: "paragraph",
      text: "The exact step is easy to trust.[^] The semantic step is not, because it depends on a similarity threshold, and two prompts can share most of their vocabulary and still need different answers. So the question I wanted to answer was narrow: is there a threshold at which a local embedding model returns useful paraphrase hits and no wrong ones?",
      note: "After `What is a mutex in C++?` has been answered once, `what   IS a MUTEX in c++?` comes back as a hit in 0.00 ms.",
    },
    {
      kind: "paragraph",
      text: "The bar I held each model to was zero false hits on held-out prompts and at least 20% paraphrase recall.",
    },

    { kind: "heading", id: "dataset", text: "The dataset" },
    {
      kind: "paragraph",
      text: "The dataset holds 190 labelled prompts across 25 clusters. Each cluster has a seed, a whitespace and case variant that must produce an exact hit, three paraphrases that should produce semantic hits, and two hard negatives. There are 15 unrelated prompts on top.",
    },
    {
      kind: "table",
      caption: "What the 190 prompts are made of.",
      head: ["Prompt", "Per cluster", "Total", "Role"],
      rows: [
        ["Seed", "1", "25", "The prompt the others are written against"],
        ["Whitespace and case variant", "1", "25", "Must produce an exact hit"],
        ["Paraphrase", "3", "75", "Should produce a semantic hit"],
        ["Hard negative", "2", "50", "Shares the seed’s vocabulary, needs a different answer"],
        ["Unrelated", "", "15", "Outside every cluster"],
      ],
      numeric: [1, 2],
      mono: [],
    },
    {
      kind: "paragraph",
      text: "The hard negatives are the point.[^] Without them, a threshold sweep happily recommends a threshold that serves wrong answers.",
      note: "For example, `sort a list in Python` against `sort a list in C++`.",
    },

    { kind: "heading", id: "method", text: "Method" },
    {
      kind: "paragraph",
      text: "Recording captures every prompt’s embedding and LLM response up front, so the fixtures are valid at any threshold. After that the replay is offline, deterministic and takes seconds.[^]",
      note: "The REPL and the eval harness drive the same `SemanticCache` class, so the measured path is the shipped path.",
    },
    {
      kind: "paragraph",
      text: "I compared `embeddinggemma`, `qwen3-embedding:0.6b` and `nomic-embed-text`, each with its task-specific semantic-similarity or clustering prefix.[^] The clusters are split deterministically: 15 for calibration and 10 held out.",
      note: "Fixtures are stored per model, and the prefix is stored in the fixture, so a report is traceable to the exact input format that produced it.",
    },
    {
      kind: "paragraph",
      text: "For each model, the threshold is the one that maximizes paraphrase recall on the calibration clusters subject to zero calibration false hits. It is then frozen before the held-out replay.",
    },
    {
      kind: "code",
      lang: "sh",
      code: "# Record each local Ollama model once, with its task prefix.\npython3 tests/evaluate_models.py --force-record\n\n# Reproduce the reports offline from the recorded fixtures.\npython3 tests/evaluate_models.py",
      caption: "Recording once, then replaying offline.",
    },

    { kind: "heading", id: "results", text: "Held-out results" },
    {
      kind: "paragraph",
      text: "None of the three models clears the bar.",
    },
    {
      kind: "table",
      caption:
        "Held-out replay over 10 clusters, with each threshold frozen from the 15 calibration clusters. [@1]",
      head: ["Model", "Threshold", "Precision", "Recall", "False hits", "Embed median / p95"],
      rows: [
        ["embeddinggemma", "0.95", "0.800", "0.133", "1", "89.7 / 102.5 ms"],
        ["qwen3-embedding:0.6b", "0.99", "1.000", "0.000", "0", "90.7 / 100.7 ms"],
        ["nomic-embed-text", "0.99", "1.000", "0.033", "0", "27.5 / 33.9 ms"],
      ],
      numeric: [1, 2, 3, 4, 5],
    },
    {
      kind: "paragraph",
      text: "The two models that stay at zero false hits do it by almost never hitting: at a threshold of 0.99 their paraphrase recall is 0.000 and 0.033. `embeddinggemma` reaches a recall of 0.133 at 0.95, which is still under 20%, and it has one false hit on the held-out clusters.",
    },

    { kind: "heading", id: "scan", text: "The scan is not the bottleneck" },
    {
      kind: "paragraph",
      text: "The numbers above measure the pipeline. I measured the scan separately, with no provider involved. `FlatVectorStore` holds every embedding in a single contiguous row-major block, and a scan walks that block in a straight line with a NEON or AVX2 dot-product kernel.",
    },
    {
      kind: "figure",
      id: "scan-times",
      caption:
        "Median CPU time for one full nearest-neighbour scan, store size × dimensions. Both bars scan the identical store and query and differ only in the dot-product kernel. Apple Silicon MacBook Air, Apple Clang 21, Release build, NEON kernel, 10 repetitions per cell and a 0.5-second minimum run time. [@1]",
      figure: {
        type: "bars",
        unit: "µs",
        series: ["Scalar", "SIMD (NEON)"],
        groups: [
          { label: "10,000 × 768", values: [3277, 1097] },
          { label: "100,000 × 768", values: [32714, 10943] },
          { label: "10,000 × 1536", values: [7438, 2740] },
          { label: "100,000 × 1024", values: [46691, 16335] },
        ],
      },
    },
    {
      kind: "table",
      caption: "The same benchmark as speedup and SIMD throughput.",
      head: ["Store × dimensions", "Scalar", "SIMD", "Speedup", "SIMD throughput"],
      rows: [
        ["10,000 × 768", "3,277 µs", "1,097 µs", "2.99×", "26.1 GiB/s"],
        ["100,000 × 768", "32,714 µs", "10,943 µs", "2.99×", "26.1 GiB/s"],
        ["10,000 × 1536", "7,438 µs", "2,740 µs", "2.71×", "20.9 GiB/s"],
        ["100,000 × 1024", "46,691 µs", "16,335 µs", "2.86×", "23.4 GiB/s"],
      ],
      numeric: [1, 2, 3, 4],
    },
    {
      kind: "paragraph",
      text: "Scanning 100,000 768-d vectors takes about 11 ms. Against the 90–100 ms median embedding latency of the two larger local models, search is not the bottleneck at this scale. That is the argument for keeping the flat store rather than reaching for an approximate index.",
    },
    { kind: "heading", id: "layout", text: "Why the layout is contiguous", level: 3 },
    {
      kind: "paragraph",
      text: "The store originally held one heap allocation per vector. Switching to one shared block, with the same kernel and the same data, changed throughput like this:",
    },
    {
      kind: "table",
      caption: "SIMD scan throughput before and after the layout change. [@1]",
      head: ["Store × dimensions", "One allocation per vector", "Contiguous", "Change"],
      rows: [
        ["1,000 × 768", "25.7 GiB/s", "26.4 GiB/s", "+2.8%"],
        ["10,000 × 768", "22.5 GiB/s", "26.4 GiB/s", "+17.1%"],
        ["50,000 × 768", "25.8 GiB/s", "26.3 GiB/s", "+1.9%"],
        ["100,000 × 768", "22.1 GiB/s", "26.3 GiB/s", "+18.9%"],
      ],
      numeric: [1, 2, 3],
    },
    {
      kind: "paragraph",
      text: "The mean is +10.2%, but the consistency is the actual result: the contiguous block holds 26.3–26.4 GiB/s at every size, where the old layout fell from 25.7 GiB/s at 1,000 vectors to 22.1 at 100,000.[^] The mean SIMD-over-scalar speedup rose from 2.61× to 2.85× for the same reason.",
      note: "The scalar path was unchanged (−1.1% mean, inside noise). That is the expected control: the scalar kernel is compute-bound, so layout should not help it, and it did not.",
    },
    {
      kind: "paragraph",
      text: "Speed is not the only reason for the layout. It makes the vector half of the cache’s accounted memory exact rather than estimated, and it lets the binary snapshot write every vector in one pass.",
    },

    { kind: "heading", id: "limits", text: "What this does and doesn’t show" },
    {
      kind: "list",
      items: [
        "It covers three local embedding models on one dataset of 190 prompts, with 10 clusters held out.",
        "The scan benchmark was run on one machine, an Apple Silicon MacBook Air, with the NEON kernel.",
        "With these models I did not find a threshold that gives zero held-out false hits and at least 20% paraphrase recall.",
        "At 100,000 768-d vectors the scan takes about 11 ms, well under the 90–100 ms median embedding latency of the two larger models.",
      ],
    },
    {
      kind: "note",
      label: "What I don’t claim",
      text: "Because no model cleared the bar, I don’t claim a semantic hit rate, tokens saved or a spend reduction for this project anywhere. The raw calibration, held-out, split and fixture metadata are in the repository under `reports/resume-evidence/`. [@2]",
    },
  ],
};

export default entry;
