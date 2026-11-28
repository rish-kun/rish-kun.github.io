/* Catalogue figures, drawn in hairlines with HTML so they reflow on a phone. */

export function TrackerFigure() {
  return (
    <div className="fig-tracker" role="img" aria-label="claude-tracker data flow. On each laptop, Claude Code transcripts are parsed by the cctrack Rust CLI, and a Claude Code plugin gates work on login. Only counts cross to the server: a Go API with Google OAuth, Neon Postgres, and a React dashboard.">
      <div className="ft-zone-label ft-local-label">Each teammate&rsquo;s laptop</div>
      <div className="ft-zone-label ft-remote-label">Shared service</div>

      <div className="node ft-a1">
        <b>Claude Code</b>
        <span>session transcripts</span>
      </div>
      <div className="node node-key ft-a2">
        <b>cctrack</b>
        <span>Rust CLI · parses on the machine</span>
      </div>
      <div className="node ft-a3">
        <b>Plugin</b>
        <span>hooks + skill · no login, no work</span>
      </div>

      <div className="ft-boundary">
        <p className="ft-boundary-jp" lang="ja">越えるのは、数字だけ。</p>
      </div>
      <div className="ft-cross">
        <span>counts</span>
      </div>

      <div className="node ft-b1">
        <b>Dashboard</b>
        <span>React · approve and revoke devices</span>
      </div>
      <div className="node node-key ft-b2">
        <b>Go API</b>
        <span>Google OAuth · allowlisted domains</span>
      </div>
      <div className="node ft-b3">
        <b>Postgres</b>
        <span>Neon</span>
      </div>
    </div>
  );
}

const PATH: { n: string; title: string; detail: string; branch?: string }[] = [
  { n: "1", title: "Normalise the prompt", detail: "the normalised text is the exact-match key" },
  { n: "2", title: "Exact-match index", detail: "checked before any vector maths", branch: "hit → return" },
  { n: "3", title: "Embed", detail: "the prompt becomes a vector (768-d in the benchmark)" },
  {
    n: "4",
    title: "Flat SIMD scan",
    detail: "100,000 × 768 floats, one contiguous buffer, NEON / AVX2 · 10.9 ms",
  },
  { n: "5", title: "Similarity ≥ threshold", detail: "threshold calibrated on 15 clusters, tested on 10 held out", branch: "yes → return cached" },
  { n: "6", title: "Call the LLM, store the answer", detail: "evict by Greedy-Dual-Size when over the memory budget" },
];

export function CacheFigure() {
  return (
    <ol className="fig-path" aria-label="semantic-cache lookup path">
      {PATH.map((s) => (
        <li key={s.n} className={s.n === "4" ? "is-key" : undefined}>
          <span className="fp-n num">{s.n}</span>
          <span className="fp-text">
            <b>{s.title}</b>
            <span>{s.detail}</span>
          </span>
          {s.branch && <span className="fp-branch">{s.branch}</span>}
        </li>
      ))}
    </ol>
  );
}

export function ScanFigure() {
  return (
    <div className="fig-scan" role="img" aria-label="Scan time for 100,000 768-dimensional vectors: NEON 10.9 milliseconds, scalar 2.99 times longer.">
      <div className="fs-row">
        <span className="fs-label">Scalar</span>
        <span className="fs-track">
          <span className="fs-bar fs-bar--ghost" style={{ width: "100%" }} />
        </span>
        <span className="fs-val num">2.99×</span>
      </div>
      <div className="fs-row">
        <span className="fs-label">NEON</span>
        <span className="fs-track">
          <span className="fs-bar" style={{ width: `${100 / 2.99}%` }} />
        </span>
        <span className="fs-val num">10.9 ms</span>
      </div>
    </div>
  );
}
