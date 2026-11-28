import { Section, SectionHeader, TextLink } from "@/components/ui";
import { CacheCard } from "@/components/stage";
import { Flow, type FlowStep } from "../Flow";
import { Block, DataTable, InterfaceStage } from "../Parts";

/* Every figure below is from the semantic-cache README. */

const path: FlowStep[] = [
  { title: "Prompt", sub: "from the caller" },
  {
    title: "Exact match",
    sub: "normalized key",
    exit: { when: "Hit", then: "Return the stored response." },
  },
  { title: "Embed", sub: "one embedding call" },
  {
    title: "Flat scan",
    sub: "NEON or AVX2, one block",
    lit: true,
    exit: { when: "Above the threshold", then: "A semantic hit. Return it and refresh its priority." },
  },
  { title: "Call the LLM", sub: "OpenAI-compatible API" },
  {
    title: "Index the result",
    sub: "entry, exact key, vector",
    exit: { when: "Over the memory cap", then: "Greedy-Dual-Size evicts the lowest-priority entries." },
  },
];

const simd = [
  ["10,000 × 768", "3,277 us", "1,097 us", "2.99×", "26.1 GiB/s"],
  ["100,000 × 768", "32,714 us", "10,943 us", "2.99×", "26.1 GiB/s"],
  ["10,000 × 1536", "7,438 us", "2,740 us", "2.71×", "20.9 GiB/s"],
  ["100,000 × 1024", "46,691 us", "16,335 us", "2.86×", "23.4 GiB/s"],
];

const layout = [
  ["1,000 × 768", "25.7 GiB/s", "26.4 GiB/s", "+2.8%"],
  ["10,000 × 768", "22.5 GiB/s", "26.4 GiB/s", "+17.1%"],
  ["50,000 × 768", "25.8 GiB/s", "26.3 GiB/s", "+1.9%"],
  ["100,000 × 768", "22.1 GiB/s", "26.3 GiB/s", "+18.9%"],
];

const heldOut = [
  ["embeddinggemma", "0.95", "0.800", "0.133", "1"],
  ["qwen3-embedding:0.6b", "0.99", "1.000", "0.000", "0"],
  ["nomic-embed-text", "0.99", "1.000", "0.033", "0"],
];

export function SemanticCacheExtras() {
  return (
    <>
      <Section labelledBy="path-h" flush>
        <SectionHeader
          id="path-h"
          label="The request path"
          lead="One prompt through the cache,"
          rest="and the three places it can stop."
          copy="The REPL and the eval harness drive the same class, so the measured path is the shipped path."
        />
        <Flow tone="cool" label="llmcache · one request" note="an exit ends the request" steps={path} className="reveal" />

        <Block label="Two requests" className="pj-gap">
          <pre className="pj-code" tabIndex={0}>
            <code>
              {"> What is a mutex in C++?\n"}
              <span>{"[ MISS: 54084.26ms | embed 140.98ms, search 0.00ms, llm 37247.75ms ]\n"}</span>
              {"> what   IS a MUTEX in c++?\n"}
              <span>{"[ HIT: 0.00ms ]"}</span>
            </code>
          </pre>
          <p className="pj-note">
            The README’s example session. Each response is tagged with its outcome and per-stage latency; the second
            prompt differs only in case and spacing, so the normalized exact match serves it.
          </p>
        </Block>

        <Block label="Eviction priority">
          <pre className="pj-code" tabIndex={0}>
            <code>
              {"replacement_cost = latency_weight * generation_latency_seconds\n"}
              {"                 + token_weight * (input_tokens + output_tokens)\n"}
              {"priority = inflation + replacement_cost / max(size_bytes, 1)"}
            </code>
          </pre>
          <p className="pj-note">
            Both weights default to 1.0. Hits refresh priority, and on eviction the global inflation value advances to
            the evicted priority, so responses that are reused or expensive to recompute outlive large, cheap ones.
          </p>
        </Block>
      </Section>

      <Section labelledBy="measured-h" flush>
        <SectionHeader
          id="measured-h"
          label="Measured"
          lead="The scan is fast."
          rest="No embedding model cleared the bar."
          copy="Apple Silicon MacBook Air, Apple Clang 21, Release build, NEON kernel. Median CPU time over 10 repetitions per cell."
        />
        <Block label="SIMD vs scalar" wide>
          <DataTable
            caption="The same store and query, differing only in the dot-product kernel."
            head={["Store × dimension", "Scalar", "SIMD", "Speedup", "SIMD throughput"]}
            rows={simd}
            numeric={[1, 2, 3, 4]}
            mark={1}
          />
        </Block>
        <Block label="Why one block" wide>
          <DataTable
            caption="One heap allocation per vector against one contiguous block, same kernel and data."
            head={["Store × dimension", "One alloc per vector", "Contiguous", "Change"]}
            rows={layout}
            numeric={[1, 2, 3]}
          />
          <p className="pj-note">
            The old layout lost throughput as the store grew, from 25.7 GiB/s at 1,000 vectors to 22.1 at 100,000. The
            contiguous block holds 26.3–26.4 GiB/s at every size. The scalar path did not change, which is the expected
            control.
          </p>
        </Block>
        <Block label="Held-out eval" wide>
          <DataTable
            caption="Thresholds chosen on 15 calibration clusters, then frozen and replayed on 10 held-out clusters."
            head={["Embedding model", "Threshold", "Precision", "Recall", "False hits"]}
            rows={heldOut}
            numeric={[1, 2, 3, 4]}
          />
          <p className="pj-note">
            None clears the gate of zero held-out false hits and at least 20% paraphrase recall, so I don’t claim a
            semantic hit rate, tokens saved, or spend reduction. The method is in{" "}
            <TextLink href="/research/semantic-cache-eval/">the research write-up</TextLink>.
          </p>
        </Block>
      </Section>

      <Section labelledBy="ui-h" flush>
        <SectionHeader
          id="ui-h"
          label="One lookup"
          lead="What a rejected hard negative looks like."
          copy="The card from the home page, with what is measured and what is illustrative."
        />
        <InterfaceStage
          caption="An illustration of one lookup, not a screenshot. Sample data."
          notes={[
            { label: "Measured", text: "The scan time: 100,000 768-d vectors in about 10.9 ms with the NEON kernel." },
            {
              label: "From the eval set",
              text: "“sort a list in Python” against “sort a list in C++” is one of its 50 hard negatives.",
            },
            { label: "Illustrative", text: "The similarity score and the threshold marker." },
          ]}
        >
          <CacheCard />
        </InterfaceStage>
      </Section>
    </>
  );
}
