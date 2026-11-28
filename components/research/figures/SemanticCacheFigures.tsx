import s from "./figures.module.css";

/**
 * Figures for "Evaluating semantic caching for LLM responses". Every number is
 * from the rish-kun/semantic-cache README.
 */

const parts = [
  { n: 1, name: "Seed", desc: "the original prompt", expect: "" },
  { n: 1, name: "Variant", desc: "whitespace and case only", expect: "exact hit" },
  { n: 3, name: "Paraphrases", desc: "the same question, reworded", expect: "semantic hit" },
  { n: 2, name: "Hard negatives", desc: "shared vocabulary, different answer", expect: "must miss", neg: true },
];

/** One cluster: seed, variant, three paraphrases, two hard negatives. */
export function ClusterFigure() {
  return (
    <div className={s.parts} role="list" aria-label="The seven prompts in one cluster">
      {parts.map((p) => (
        <div key={p.name} role="listitem" className={p.neg ? `${s.part} ${s.neg}` : s.part}>
          <span className={s.pips} aria-hidden="true">
            {Array.from({ length: p.n }, (_, i) => (
              <span key={i} className={s.pip} />
            ))}
          </span>
          <span>
            <b>
              {p.n} × {p.name}
            </b>
            <span className={s.desc}>{p.desc}</span>
          </span>
          <span className={s.expect}>{p.expect}</span>
        </div>
      ))}
    </div>
  );
}

const squares = (n: number) => Array.from({ length: n }, (_, i) => <span key={i} className={s.cellsq} />);

/** 25 clusters: 15 choose the threshold, 10 are replayed with it frozen. */
export function SplitFigure() {
  return (
    <div className={s.split}>
      <div className={s.half}>
        <div className={s.cells} aria-hidden="true">
          {squares(15)}
        </div>
        <span className={s.where}>calibration</span>
        <span className={s.name}>15 clusters</span>
        <span className={s.what}>Choose the threshold: the most paraphrase recall with zero false hits.</span>
      </div>
      <div className={`${s.half} ${s.hot}`}>
        <div className={s.cells} aria-hidden="true">
          {squares(10)}
        </div>
        <span className={s.where}>held out</span>
        <span className={s.name}>10 clusters</span>
        <span className={s.what}>Replayed with the threshold frozen.</span>
      </div>
    </div>
  );
}

/** Median CPU time in microseconds, and SIMD throughput, per store size. */
const scans = [
  { cell: "10,000 × 768", scalar: 3277, simd: 1097, speedup: "2.99×", rate: "26.1 GiB/s" },
  { cell: "100,000 × 768", scalar: 32714, simd: 10943, speedup: "2.99×", rate: "26.1 GiB/s" },
  { cell: "10,000 × 1536", scalar: 7438, simd: 2740, speedup: "2.71×", rate: "20.9 GiB/s" },
  { cell: "100,000 × 1024", scalar: 46691, simd: 16335, speedup: "2.86×", rate: "23.4 GiB/s" },
];
const MAX = Math.max(...scans.map((r) => r.scalar));
const us = (n: number) => n.toLocaleString("en-US");
/** Leave room for the value printed after the longest bar. */
const width = (n: number) => `${Math.max((n / MAX) * 84, 0.6)}%`;

export function ScanGridFigure() {
  return (
    <div className={s.scan}>
      <p className={s.legend}>
        <span>
          <i className={s.swatch} aria-hidden="true" />
          Scalar
        </span>
        <span>
          <i className={`${s.swatch} ${s.hot}`} aria-hidden="true" />
          SIMD (NEON)
        </span>
        <span>Speedup, and SIMD throughput, on the right</span>
      </p>
      <dl>
        {scans.map((r) => (
          <div key={r.cell} className={s.scanRow}>
            <dt>{r.cell}</dt>
            <dd className={s.bars}>
              <span className={s.track}>
                <span className={s.bar} style={{ width: width(r.scalar) }} aria-hidden="true" />
                <span className={s.val}>
                  <span className="sr-only">Scalar </span>
                  {us(r.scalar)}
                  <span className="sr-only"> microseconds</span>
                </span>
              </span>
              <span className={s.track}>
                <span className={`${s.bar} ${s.hot}`} style={{ width: width(r.simd) }} aria-hidden="true" />
                <span className={s.val}>
                  <span className="sr-only">NEON </span>
                  {us(r.simd)}
                  <span className="sr-only"> microseconds</span>
                </span>
              </span>
            </dd>
            <dd className={s.speed}>
              {r.speedup}
              <small>{r.rate}</small>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
