import { Section, SectionHeader } from "@/components/ui";
import { LedgerCard } from "@/components/stage";
import { InterfaceStage } from "../Parts";

/* Statements are from the DealProof README (rish-kun/contextcon). */

export function DealProofExtras() {
  return (
    <Section labelledBy="ui-h" flush>
      <SectionHeader
        id="ui-h"
        label="The claim ledger"
        lead="Every claim gets one status,"
        rest="and nothing is sent without a named approver."
        copy="The card from the home page, with what is real and what is sample data."
      />
      <InterfaceStage
        caption="An illustration of the claim ledger, not a screenshot. Sample data."
        chipBelow
        notes={[
          {
            label: "Real",
            text: "The statuses. supported, contradicted, cannot_verify and not_checked are four of the ledger’s states.",
          },
          { label: "Sample", text: "The four claims. They do not describe a real company." },
          {
            label: "The rule",
            text: "No email leaves without a named approver, and the email is sent at most once.",
          },
        ]}
      >
        <LedgerCard />
      </InterfaceStage>
    </Section>
  );
}
