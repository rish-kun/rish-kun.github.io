import { cx } from "@/components/ui";
import { StageCard } from "./Card";

/* Illustrative claims. The four statuses are the real ledger states. */
const claims = [
  { text: "Incorporated in Delaware in 2019", status: "supported" },
  { text: "Annual recurring revenue above $4M", status: "contradicted" },
  { text: "SOC 2 Type II certified", status: "cannot_verify" },
  { text: "No pending litigation", status: "not_checked" },
] as const;

/** DealProof: the cited claim ledger, and the approval gate on outreach. */
export function LedgerCard() {
  return (
    <StageCard
      href="/projects/dealproof/"
      label="DealProof: a ledger of seller claims marked supported, contradicted, cannot verify or not checked, with outreach held for a named approver. Open the project."
      title="DealProof · claim ledger"
      sample
      chip={{ text: "Named approver required", at: "bottom-right" }}
      className="card--ledger"
    >
      <ul className="lg-rows">
        {claims.map((c) => (
          <li key={c.text}>
            <span>{c.text}</span>
            <b className={cx("lg-status", `lg-${c.status}`)}>{c.status}</b>
          </li>
        ))}
      </ul>
      <div className="card-foot">
        <span>Seller outreach · send once</span>
        <span className="lg-hold">Held for approval</span>
      </div>
    </StageCard>
  );
}
