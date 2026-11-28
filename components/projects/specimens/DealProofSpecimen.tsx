import { cx } from "@/lib/cx";
import { CardHead, SampleTag, Specimen, type SpecimenRow } from "../Specimen";

type Status = "supported" | "contradicted" | "cannot_verify" | "not_checked";

/* Sample claims. The four statuses and the "budget reached" reason are the real ones. */
const claims: { claim: string; status: Status; basis: string }[] = [
  { claim: "“Founded in 2015”", status: "supported", basis: "Registry record, founded year" },
  { claim: "“Raised a Series A in 2023”", status: "contradicted", basis: "Funding rounds list a seed round only" },
  { claim: "“We employ 250 people”", status: "cannot_verify", basis: "Request a dated payroll summary" },
  { claim: "“Serves 40 enterprise customers”", status: "not_checked", basis: "Budget reached" },
];

function Mark({ status }: { status: Status }) {
  return (
    <span
      className={cx(
        "mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full border",
        status === "supported" && "border-ink bg-ink",
        status === "contradicted" && "border-accent bg-accent",
        status === "cannot_verify" && "border-sand",
        status === "not_checked" && "border-rule-2",
      )}
    />
  );
}

const rows: SpecimenRow[] = [
  {
    key: "head",
    wash: true,
    content: <CardHead name="DealProof" title="Screening case" right={<SampleTag />} />,
  },
  {
    key: "identity",
    note: "Identity is confirmed on an identifier, never on a name alone",
    content: (
      <p className="flex flex-wrap items-baseline gap-x-3 text-[12.5px] leading-5 text-ink-2">
        <span className="text-[13px] text-ink">Target company</span>
        <code>identity: confirmed</code>
        <span className="ml-auto">matched on domain and registry id</span>
      </p>
    ),
  },
  {
    key: "ledger",
    note: "Each claim gets one status, with its source",
    content: (
      <ul role="list" className="space-y-2">
        {claims.map((c) => (
          <li key={c.claim} className="flex gap-2.5">
            <Mark status={c.status} />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px] leading-5">
                <span>{c.claim}</span>
                <code className="text-[12px] text-ink-2">{c.status}</code>
              </p>
              <p className="text-[12px] leading-[18px] text-ink-2">{c.basis}</p>
            </div>
          </li>
        ))}
      </ul>
    ),
  },
  {
    key: "disposition",
    note: "Fixed rules decide the disposition, not the model",
    content: (
      <p className="flex flex-wrap items-baseline gap-x-3 text-[12.5px] leading-5 text-ink-2">
        <span className="text-[13px] text-ink">Disposition</span>
        <code>investigate_further</code>
        <span className="ml-auto">decided by a policy rule</span>
      </p>
    ),
  },
  {
    key: "approval",
    wash: true,
    note: "A named approver, then the email is sent once",
    content: (
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] leading-5 text-ink-2">
        <span className="text-[13px] text-ink">Request to the seller</span>
        <span>waiting for approval</span>
        <span className="ml-auto rounded border border-rule-2 bg-bg px-2 text-[12px] leading-[20px] text-ink">Approve</span>
      </p>
    ),
  },
];

export function DealProofSpecimen() {
  return (
    <Specimen
      id="case"
      label="A screening case"
      rows={rows}
      summary="A recreated screening case: a company with a confirmed identity, four seller claims marked supported, contradicted, cannot verify and not checked, a disposition of investigate further, and a request to the seller waiting for approval."
      caption="A recreation of a screening case, not a screenshot. The company and its claims are sample data; the statuses and the rules in the margin are real."
    />
  );
}
