import type { ReactNode } from "react";
import { Code, ExBody, Exhibit, Fields, Ln, SmartLink, Tabs } from "@/components/ui";
import { CountBars, GateTrack, Listing, Miss, Quote, SweepChart, lit, litAlso } from "@/components/research";
import { replSession } from "@/content/exhibits";
import {
  EVIDENCE,
  at,
  composition,
  evidenceFiles,
  gateCode,
  heldOut,
  layout,
  scan,
  scanHost,
  selectThreshold,
  split,
  sweep,
  sweepSample,
} from "./data";

/*
 * The exhibits of this entry. Each is one artefact from the public
 * repository, read from ./data.ts, with its source in the footer. Lit ids
 * (the lines a <Mark> in body.tsx can point at) are listed above each one.
 */

const A = ({ href, children }: { href: string; children: ReactNode }) => <SmartLink href={href}>{children}</SmartLink>;

const pct = (recall: string) => `${(Number(recall) * 100).toFixed(1)}%`;

/** The REPL session from the README: a miss, then an exact hit. Lit: `rq-miss`, `rq-hit`. */
export function ReplExhibit() {
  return (
    <Exhibit
      title="./build/llmcache"
      note="a session"
      source={
        <>
          <A href={at.running}>semantic-cache · README.md, “Running the cache”</A>. The second prompt is the first
          with different spacing and case.
        </>
      }
    >
      <ExBody>
        <Code label="A session in the cache’s REPL">
          {replSession.map((l) => (
            <Ln key={l.text} lit={l.kind === "miss" ? "rq-miss" : l.kind === "hit" ? "rq-hit" : undefined}>
              {l.kind === "prompt" ? <span className="k">{l.text}</span> : l.text}
            </Ln>
          ))}
        </Code>
      </ExBody>
    </Exhibit>
  );
}

/** The bar, as the evaluation script states it. Lit: `rq-recall`, `rq-false`. */
export function BarExhibit() {
  return (
    <Exhibit
      title="tests/evaluate_models.py"
      href={at.script}
      note="the bar"
      source={
        <>
          <A href={at.script}>semantic-cache · tests/evaluate_models.py</A>
        </>
      }
    >
      <ExBody>
        <Code label="The bar a model has to clear">
          <Ln lit="rq-recall">{gateCode.constant}</Ln>
          <Ln tone="c">…</Ln>
          <Ln lit="rq-false">{gateCode.check[0]}</Ln>
          <Ln>{gateCode.check[1]}</Ln>
        </Code>
      </ExBody>
    </Exhibit>
  );
}

/** What the 190 prompts are. Lit: `ds-total`, `ds-neg`. */
export function DatasetExhibit() {
  const total = composition.reduce((n, p) => n + p.value, 0);
  return (
    <Exhibit
      id="figure-1"
      title="tests/data/dataset.jsonl"
      href={at.dataset}
      note="Figure 1"
      source={
        <>
          <A href={at.dataset}>semantic-cache · tests/data/dataset.jsonl</A>, counted by <code>role</code>.
        </>
      }
    >
      <ExBody>
        <CountBars
          label={`${total} prompts by role`}
          rows={composition.map((p) => ({
            label: p.label,
            value: p.value,
            current: p.marked,
            lit: p.marked ? "ds-neg" : undefined,
          }))}
        />
        <p className="rx-total" {...lit("ds-total")}>
          <span>prompts</span>
          <b>{total}</b>
        </p>
      </ExBody>
    </Exhibit>
  );
}

/** The three models and the prefix each one is given. */
export function ModelsExhibit() {
  return (
    <Exhibit
      title="model_evaluation_summary.json"
      href={at.report}
      note="models"
      source={
        <>
          <A href={at.report}>semantic-cache · model_evaluation_summary.json</A>. qwen3’s instruction is shortened
          here.
        </>
      }
    >
      <ExBody>
        <table className="ptbl rx-models" aria-label="The three embedding models">
          <thead>
            <tr>
              <th scope="col">model, input prefix</th>
              <th scope="col" className="r">
                dim
              </th>
            </tr>
          </thead>
          <tbody>
            {heldOut.map((m) => (
              <tr key={m.model}>
                <th scope="row">
                  {m.model}
                  <small>{m.prefix}</small>
                </th>
                <td className="r">{m.dim}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ExBody>
    </Exhibit>
  );
}

/** How a threshold is chosen: the function itself. Lit: `mt-safe`, `mt-none`, `mt-key`. */
export function RuleExhibit() {
  return (
    <Exhibit
      title="tests/evaluate_models.py"
      href={at.script}
      note="select_threshold"
      source={
        <>
          <A href={at.script}>semantic-cache · tests/evaluate_models.py</A>, the whole function.
        </>
      }
    >
      <ExBody>
        <Code label="The select_threshold function">
          {selectThreshold.map((l) => {
            // A wrapped line continues under its own indentation, not under the margin.
            const hang = l.text.length - l.text.trimStart().length + 2;
            return (
              <span
                key={l.text}
                className="ln"
                style={{ paddingLeft: `calc(14px + ${hang}ch)`, textIndent: `-${hang}ch` }}
                {...lit(l.id ? `mt-${l.id}` : undefined)}
              >
                {l.text}
                {"\n"}
              </span>
            );
          })}
        </Code>
      </ExBody>
    </Exhibit>
  );
}

/**
 * Held-out results for the three models: the README's table, with the
 * paraphrase counts from the report drawn against the 20% bar.
 * Lit: `ev-m<i>` (a model's values), `ev-p<i>` (its paraphrase count),
 * `ev-embed` (the two larger models' latency), `ev-bar` (the bar itself).
 */
export function ResultsExhibit() {
  const of = split.heldOut.paraphrases;
  return (
    <Exhibit
      id="table-2"
      title="python3 tests/evaluate_models.py"
      note="Table 2"
      source={
        <>
          <A href={at.evidence}>semantic-cache · README.md, “Embedding-model evidence”</A>. Counts of 30 are from{" "}
          <A href={at.report}>model_evaluation_summary.json</A>.
        </>
      }
    >
      <ExBody>
        <table className="ptbl rx-rec" aria-label="Held-out results by embedding model">
          <thead>
            <tr>
              <th scope="col" colSpan={2}>
                model
              </th>
              <th scope="col" colSpan={2} className="r">
                embed median / p95
              </th>
            </tr>
            <tr>
              <th scope="col">threshold</th>
              <th scope="col" className="r">
                precision
              </th>
              <th scope="col" className="r">
                recall
              </th>
              <th scope="col" className="r">
                false hits
              </th>
            </tr>
          </thead>
          {heldOut.map((m, i) => {
            // The README's "90–100 ms median embedding latency of the two larger local models".
            const slow = Number.parseFloat(m.embed) >= 85;
            return (
              <tbody key={m.model}>
                <tr className="g">
                  <th scope="rowgroup" colSpan={2}>
                    {m.model}
                  </th>
                  <td colSpan={2} className="r" {...(slow ? (i === 0 ? lit("ev-embed") : litAlso("ev-embed")) : {})}>
                    {m.embed}
                  </td>
                </tr>
                <tr {...lit(`ev-m${i}`)}>
                  <td>{m.threshold}</td>
                  <td className="r">{m.precision}</td>
                  <td className="r">
                    {Number(m.recall) < 0.2 ? <Miss why="below the bar">{m.recall}</Miss> : m.recall}
                  </td>
                  <td className="r">{m.falseHits > 0 ? <Miss why="fails the bar">{m.falseHits}</Miss> : m.falseHits}</td>
                </tr>
                <tr className="b" {...lit(`ev-p${i}`)}>
                  <td colSpan={3}>
                    <GateTrack
                      value={Number(m.recall) * 100}
                      bar={20}
                      max={30}
                      label={`${m.model}: ${pct(m.recall)} paraphrase recall, against a bar of 20%`}
                    />
                  </td>
                  <td className="r">
                    {m.paraphrases} of {of}
                  </td>
                </tr>
              </tbody>
            );
          })}
        </table>
        <p className="rx-legend" {...lit("ev-bar")}>
          <i aria-hidden="true" /> the bar: 20% of the {of} held-out paraphrases
        </p>
      </ExBody>
    </Exhibit>
  );
}

/**
 * The calibration sweep, one tab per model.
 * Lit: `sw-85-<i>`, `sw-clean-<i>`, `sw-frozen-<i>`.
 */
export function SweepExhibit() {
  const of = split.calibration.paraphrases;
  return (
    <Exhibit
      id="figure-2"
      title="calibration sweep"
      note="Figure 2"
      source={
        <>
          <A href={at.report}>semantic-cache · model_evaluation_summary.json</A>, <code>calibration.sweep</code>. The
          vertical line is the threshold frozen for the held-out run.
        </>
      }
    >
      <div className="rx-tabs">
        <Tabs
          label="Calibration sweep by model"
          items={sweep.map((s, i) => {
            const at85 = s.points.find((p) => p.threshold === 0.85)!;
            const clean = s.points.find((p) => p.falseHits === 0);
            return {
              label: s.name,
              content: (
                <>
                  <ExBody>
                    <SweepChart
                      series={s}
                      yMax={45}
                      yTicks={[0, 15, 30, 45]}
                      hitsLabel={`Paraphrases recovered, of ${of}`}
                      falseLabel="False hits"
                    />
                  </ExBody>
                  <ExBody>
                    <Fields
                      label={`${s.name}: three points on the sweep`}
                      items={[
                        {
                          name: "at 0.85",
                          value: (
                            <>
                              <b>{at85.hits}</b> recovered, <b>{at85.falseHits}</b> false hits
                            </>
                          ),
                          lit: `sw-85-${i}`,
                        },
                        {
                          name: "first clean",
                          value: clean ? (
                            <>
                              <b>{clean.threshold.toFixed(2)}</b>, with <b>{clean.hits}</b> of {of} left
                            </>
                          ) : (
                            "none"
                          ),
                          lit: `sw-clean-${i}`,
                        },
                        { name: "frozen at", value: <b>{s.frozen.toFixed(2)}</b>, lit: `sw-frozen-${i}` },
                      ]}
                    />
                    <details className="rx-data">
                      <summary>Show more thresholds</summary>
                      <table className="ptbl" aria-label={`${s.name}: the sweep at selected thresholds`}>
                        <thead>
                          <tr>
                            <th scope="col">threshold</th>
                            <th scope="col" className="r">
                              recovered, of {of}
                            </th>
                            <th scope="col" className="r">
                              false hits
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {sweepSample.map((t) => {
                            const p = s.points.find((point) => point.threshold === t)!;
                            return (
                              <tr key={t}>
                                <th scope="row">{t.toFixed(2)}</th>
                                <td className="r">{p.hits}</td>
                                <td className="r">{p.falseHits}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </details>
                  </ExBody>
                </>
              ),
            };
          })}
        />
      </div>
    </Exhibit>
  );
}

/**
 * Both benchmark tables from the README.
 * Lit: `sn-scan`, `sn-speedup`, `sn-throughput` (the 100,000 × 768 row),
 * `ly-last`, `ly-gain` (the 100,000 × 768 row of the layout table).
 */
export function ScanExhibit() {
  return (
    <Exhibit
      id="table-3"
      title="bench_vector_scan"
      note="NEON"
      source={
        <>
          <A href={at.scan}>semantic-cache · README.md, “SIMD vs scalar”</A> and{" "}
          <A href={at.layout}>“Why the layout is contiguous”</A>.
        </>
      }
    >
      <ExBody>
        <p className="ex-label" id="table-3-label">
          <b>Table 3</b> <span>SIMD against scalar</span>
        </p>
        <table className="ptbl rx-rec" aria-label="Vector scan: SIMD against scalar">
          <thead>
            <tr>
              <th scope="col" colSpan={4}>
                store × dimension
              </th>
            </tr>
            <tr>
              <th scope="col">scalar</th>
              <th scope="col" className="r">
                SIMD
              </th>
              <th scope="col" className="r">
                speedup
              </th>
              <th scope="col" className="r">
                SIMD throughput
              </th>
            </tr>
          </thead>
          {scan.map((r) => (
            <tbody key={r.store}>
              <tr className="g">
                <th scope="rowgroup" colSpan={4}>
                  {r.store}
                </th>
              </tr>
              <tr className={r.lead ? "lead" : undefined}>
                <td>{r.scalar}</td>
                <td className="r" {...(r.lead ? lit("sn-scan") : {})}>
                  {r.simd}
                </td>
                <td className="r" {...(r.lead ? lit("sn-speedup") : {})}>
                  {r.speedup}
                </td>
                <td className="r" {...(r.lead ? lit("sn-throughput") : {})}>
                  {r.throughput}
                </td>
              </tr>
            </tbody>
          ))}
        </table>
      </ExBody>
      <ExBody>
        <p className="ex-label" id="table-4">
          <b>Table 4</b> <span>SIMD throughput by memory layout</span>
        </p>
        <table className="ptbl rx-lay" aria-label="Throughput by memory layout">
          <thead>
            <tr>
              <th scope="col">store × dim</th>
              <th scope="col" className="r">
                one allocation per vector
              </th>
              <th scope="col" className="r">
                contiguous
              </th>
              <th scope="col" className="r">
                change
              </th>
            </tr>
          </thead>
          <tbody>
            {layout.map((r, i) => {
              const last = i === layout.length - 1;
              return (
                <tr key={r.store}>
                  <th scope="row">{r.store}</th>
                  <td className="r" {...lit(last ? "ly-last" : undefined)}>
                    {r.perVector}
                  </td>
                  <td className="r">{r.contiguous}</td>
                  <td className="r" {...lit(last ? "ly-gain" : undefined)}>
                    {r.gain}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ExBody>
    </Exhibit>
  );
}

/** Where the benchmark ran, from the report's own header. Lit: `lm-avx`. */
export function HostExhibit() {
  return (
    <Exhibit
      title="vector_scan_summary.md"
      href={at.scanSummary}
      note="host"
      source={<A href={at.scanSummary}>semantic-cache · reports/resume-evidence/vector_scan_summary.md</A>}
    >
      <ExBody>
        <Fields
          kind="prose"
          label="Where the scan benchmark ran"
          items={[
            { name: "machine", value: <span className="mono">{scanHost.machine}</span> },
            { name: "compiler", value: <span className="mono">{scanHost.compiler}</span> },
          ]}
        />
        <Quote lit="lm-avx">“{scanHost.note}”</Quote>
      </ExBody>
    </Exhibit>
  );
}

/** The evidence directory, as the repository lists it. Lit: `rp-summary`, `rp-raw`. */
export function EvidenceExhibit() {
  return (
    <Exhibit
      title="reports/resume-evidence/"
      href={EVIDENCE}
      note={`${evidenceFiles.length} entries`}
      source={
        <>
          <A href={EVIDENCE}>semantic-cache · reports/resume-evidence/</A>. Notes are from{" "}
          <A href={at.evidenceReadme}>its README.md</A>.
        </>
      }
    >
      <ExBody>
        <Listing
          label="Files in reports/resume-evidence/"
          files={evidenceFiles.map((f) => ({ name: f.name, note: f.note, lit: f.id ? `rp-${f.id}` : undefined }))}
        />
      </ExBody>
    </Exhibit>
  );
}
