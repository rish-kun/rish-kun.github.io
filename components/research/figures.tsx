import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/ui";

/**
 * Diagrams used by the entries. They are plain HTML and CSS drawn with the
 * site tokens, so they follow the theme and stay sharp at any size. Each one
 * sits inside <Figure>, which supplies the frame, caption and text alternative.
 */

/* ---------- semantic-cache-eval: one cluster of the dataset ---------- */

type Group = { count: number; name: string; rule: string; tone?: "warm" | "cool" };

const clusterGroups: Group[] = [
  { count: 1, name: "seed", rule: "the first ask" },
  { count: 1, name: "variant", rule: "must be an exact hit" },
  { count: 3, name: "paraphrases", rule: "should be semantic hits", tone: "cool" },
  { count: 2, name: "hard negatives", rule: "must miss", tone: "warm" },
];

export function ClusterFigure() {
  return (
    <div className="f-cluster">
      <div className="f-cluster-row">
        {clusterGroups.map((g) => (
          <div key={g.name} className={cx("f-group", g.tone && `f-group--${g.tone}`)} style={{ flexGrow: g.count }}>
            <div className="f-cells">
              {Array.from({ length: g.count }, (_, i) => (
                <span key={i} className="f-cell" />
              ))}
            </div>
            <p>
              <b>
                {g.count} {g.name}
              </b>
              <span>{g.rule}</span>
            </p>
          </div>
        ))}
      </div>
      <dl className="f-sum">
        <div>
          <dt>25 clusters × 7</dt>
          <dd>175</dd>
        </div>
        <div>
          <dt>unrelated prompts</dt>
          <dd>+ 15</dd>
        </div>
        <div>
          <dt>labelled prompts</dt>
          <dd>= 190</dd>
        </div>
        <div className="f-sum-warm">
          <dt>hard negatives</dt>
          <dd>50</dd>
        </div>
      </dl>
    </div>
  );
}

/* ---------- semantic-cache-eval: calibration and held-out clusters ---------- */

export function SplitFigure() {
  return (
    <div className="f-split">
      <div className="f-split-row">
        <div className="f-split-part f-split-part--warm" style={{ flexGrow: 15 }}>
          <div className="f-dots">
            {Array.from({ length: 15 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <p>
            <b>15 clusters · calibration</b>
            <span>Pick the threshold with the most paraphrase recall and zero false hits.</span>
          </p>
        </div>
        <div className="f-split-gate">
          <span>freeze</span>
        </div>
        <div className="f-split-part f-split-part--cool" style={{ flexGrow: 10 }}>
          <div className="f-dots">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <p>
            <b>10 clusters · held out</b>
            <span>Replay once with that threshold. These are the numbers reported.</span>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- semantic-cache-eval: scalar and SIMD scan times ---------- */

export type ScanRow = { label: string; scalar: number; simd: number; speedup: string };

export function ScanBars({ rows, unit }: { rows: ScanRow[]; unit: string }) {
  const max = Math.max(...rows.map((r) => r.scalar));
  const fmt = (n: number) => n.toLocaleString("en-US");
  return (
    <div className="f-bars">
      <p className="f-key">
        <span className="f-key-scalar">scalar</span>
        <span className="f-key-simd">SIMD (NEON)</span>
      </p>
      {rows.map((r) => (
        <div key={r.label} className="f-bar-row">
          <p className="f-bar-label">{r.label}</p>
          <div className="f-bar-pair">
            <p>
              <span className="f-bar f-bar--scalar" style={{ "--r": r.scalar / max } as CSSProperties} />
              <span className="f-bar-v">
                {fmt(r.scalar)} {unit}
              </span>
            </p>
            <p>
              <span className="f-bar f-bar--simd" style={{ "--r": r.simd / max } as CSSProperties} />
              <span className="f-bar-v f-bar-v--strong">
                {fmt(r.simd)} {unit} <i>{r.speedup}</i>
              </span>
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- self-evolving-harness: one iteration of the search ---------- */

function Node({ title, tone, children }: { title: string; tone?: "warm" | "cool"; children: ReactNode }) {
  return (
    <div className={cx("f-node", tone && `f-node--${tone}`)}>
      <b>{title}</b>
      <span>{children}</span>
    </div>
  );
}

function Step({ children }: { children?: ReactNode }) {
  return (
    <div className="f-step" aria-hidden="true">
      {children ? <span>{children}</span> : null}
      <i />
    </div>
  );
}

export function LoopFigure() {
  return (
    <div className="f-loop">
      <div className="f-flow">
        <Node title="Proposer">reads earlier runs</Node>
        <Step>one change</Step>
        <Node title="Paired runs">same task and seed, with and without the change</Node>
        <Step>difference</Step>
        <Node title="Gate" tone="warm">
          is it larger than the measured noise?
        </Node>
      </div>
      <div className="f-outcomes">
        <p>
          <b>Yes</b> the change is kept
        </p>
        <p>
          <b>No</b> the change is dropped
        </p>
        <p className="f-outcomes-note">The noise comes from repeated baseline runs.</p>
      </div>
    </div>
  );
}

/* ---------- self-evolving-harness: the three trust boundaries ---------- */

export function TrustFigure() {
  return (
    <div className="f-trust">
      <div className="f-host">
        <p className="f-box-h">
          <b>Host CLI process</b>
          <span>brokers every model and tool call</span>
        </p>
        <p className="f-egress">
          <span>network</span> allow-listed egress only
        </p>
      </div>
      <div className="f-wire" aria-hidden="true">
        <span>JSON lines</span>
      </div>
      <div className="f-boxes">
        <div className="f-box f-box--core">
          <p className="f-box-h">
            <b>Core</b>
            <span>its own sandbox</span>
          </p>
          <p>Names no domain, tool, language or answer format.</p>
        </div>
        <div className="f-box f-box--workers">
          <p className="f-box-h">
            <b>Workers</b>
            <span>one sandbox per task</span>
          </p>
          <div className="f-workers" aria-hidden="true">
            <span>task</span>
            <span>task</span>
            <span>task</span>
          </div>
        </div>
      </div>
    </div>
  );
}
