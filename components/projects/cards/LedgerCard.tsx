import { Callout } from "../Stage";
import s from "./cards.module.css";

/**
 * DealProof: a screening case, recreated. Statuses, the disposition names and
 * the approval rule are the product's own; the company and its claims are
 * sample data (the first claim is the illustration in the README).
 */
export const ledgerPoints = [
  "A name alone never confirms",
  "Every status cites a record",
  "Over budget means not_checked",
  "Rules decide, not the model",
  "Named approver required, sent once",
] as const;

const claims = [
  { text: "We employ 250 people", state: "cannot_verify", src: "Ask for a dated payroll summary" },
  { text: "Founded in 2016", state: "supported", src: "Company profile, founded year" },
  { text: "Raised a Series A in 2023", state: "contradicted", src: "Funding rounds, no such round" },
  { text: "Serves 40 enterprise customers", state: "not_checked", src: "Budget reached" },
];

export function LedgerCard({ annotate = true }: { annotate?: boolean }) {
  return (
    <div className={s.win} role="img" aria-label="Recreated DealProof screening case with sample data: a confirmed identity, four seller claims with their statuses and sources, a disposition decided by rule, and a seller request waiting for a named approver.">
      <div className={`${s.r} ${s.head}`}>
        <span className={s.app}>
          <i />
          DealProof <span>Screening case</span>
        </span>
        <span className={s.sample}>Sample data</span>
      </div>
      <div className={`${s.r} ${s.kv}`}>
        <span>Identity</span>
        <span>
          <span className={s.state} data-s="supported">
            confirmed
          </span>{" "}
          <span className={s.dim}>· matched on domain and registry id</span>
        </span>
        <Callout side="right" reach={48} show={annotate}>
          {ledgerPoints[0]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.claim} ${s.claimHead}`}>
        <span>Seller claim</span>
        <span>Status</span>
        <span>Source or next step</span>
      </div>
      {claims.map((c, i) => (
        <div key={c.text} className={`${s.r} ${s.claim}`}>
          <q>{c.text}</q>
          <span className={s.state} data-s={c.state}>
            {c.state}
          </span>
          <span className={s.src}>{c.src}</span>
          {i === 1 ? (
            <Callout side="left" reach={68} show={annotate}>
              {ledgerPoints[1]}
            </Callout>
          ) : null}
          {i === 3 ? (
            <Callout side="right" reach={72} show={annotate}>
              {ledgerPoints[2]}
            </Callout>
          ) : null}
        </div>
      ))}
      <div className={`${s.r} ${s.kv}`}>
        <span>Disposition</span>
        <span>
          <span className={s.mono}>investigate_further</span> <span className={s.dim}>· decided by policy rule</span>
        </span>
        <Callout side="left" reach={44} show={annotate}>
          {ledgerPoints[3]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.device}`}>
        <span>
          <span className={s.lab}>Request to the seller</span> <b>Revision 2</b> <span className={s.dim}>· waiting for an approver</span>
        </span>
        <span className={s.btns}>
          <span className={`${s.btn} ${s.solid}`}>Approve and send</span>
        </span>
        <Callout side="right" reach={56} show={annotate}>
          {ledgerPoints[4]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.foot}`}>
        <span>Cost ledger</span>
        <span className={s.mono}>8.7 of 150 credits</span>
      </div>
    </div>
  );
}
