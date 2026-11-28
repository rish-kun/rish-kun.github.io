import { Meta } from "@/components/ui";
import { Still } from "./Still";

/** semantic-cache: one contiguous block of vectors and the scan beam crossing it. */
export function SemanticCacheStill() {
  return (
    <Still tone="cool">
      <div
        className="st-sc"
        role="img"
        aria-label="Diagram: one contiguous block of vectors scanned by a single beam. 100,000 768-dimensional vectors are scanned in about 10.9 milliseconds, 2.99 times faster than the scalar kernel, at about 26.3 gibibytes per second."
      >
        <div className="st-lbl">
          <Meta>FlatVectorStore, one contiguous row-major block</Meta>
          <Meta>NEON · Apple Silicon · Release</Meta>
        </div>
        <div className="st-block" />
        <div className="st-done" />
        <div className="st-beam" />
        <i className="st-hit" />
        <div className="st-stats">
          <p className="st-big">
            ~10.9<small>ms</small>
          </p>
          <dl>
            <div>
              <dt>scanned</dt>
              <dd>100,000 × 768-d</dd>
            </div>
            <div>
              <dt>vs scalar</dt>
              <dd>2.99×</dd>
            </div>
            <div>
              <dt>throughput</dt>
              <dd>~26.3 GiB/s</dd>
            </div>
          </dl>
        </div>
      </div>
    </Still>
  );
}
