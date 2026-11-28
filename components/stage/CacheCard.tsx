import { StageCard } from "./Card";

/**
 * semantic-cache: one lookup. The scan time is the measured benchmark from the
 * README; the similarity score and threshold are illustrative, hence the badge.
 * The example is one of the eval's hard negatives, and it is rejected.
 */
export function CacheCard() {
  return (
    <StageCard
      href="/projects/semantic-cache/"
      label="semantic-cache: one cache lookup, from exact match to a SIMD scan to a rejected hard negative. Open the project."
      title="llmcache · lookup"
      sample
      chip={{ text: "100k × 768-d in ~10.9 ms", at: "top-right", tone: "cool" }}
      className="card--cache"
    >
      <p className="cc-prompt">
        <span>prompt</span>“sort a list in Python”
      </p>
      <ol className="cc-steps">
        <li>
          <span>Exact match, normalized</span>
          <b>miss</b>
        </li>
        <li>
          <span>Flat scan, NEON · 100,000 × 768-d</span>
          <b>~10.9 ms</b>
        </li>
        <li>
          <span>Nearest: “sort a list in C++”</span>
          <b>0.93</b>
        </li>
      </ol>
      <div className="cc-score">
        <i style={{ width: "93%" }} />
        <em style={{ left: "96%" }} />
      </div>
      <div className="card-foot">
        <span className="cc-verdict">Hard negative, below threshold</span>
        <span>Forwarded to the LLM</span>
      </div>
    </StageCard>
  );
}
