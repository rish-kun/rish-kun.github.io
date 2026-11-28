import { CardHead, Meter, SampleTag, Specimen, type SpecimenRow } from "../Specimen";

/* Every number and name in this card is sample data. The features shown are real. */
const people = [
  { name: "Teammate A", tokens: "18.4M", sessions: 121, share: 0.92 },
  { name: "Teammate B", tokens: "13.9M", sessions: 88, share: 0.7 },
  { name: "Teammate C", tokens: "9.6M", sessions: 64, share: 0.48 },
  { name: "Teammate D", tokens: "6.3M", sessions: 39, share: 0.32 },
];

const models = [
  { id: "claude-fable-5-2", share: 58, tone: "bg-accent" },
  { id: "claude-opus-5-5", share: 31, tone: "bg-ink-3" },
  { id: "claude-haiku-5-5", share: 11, tone: "bg-rule-2" },
];

const devices = [
  { name: "macbook-air", who: "Teammate C", state: "Pending", action: "Approve" },
  { name: "linux-workstation", who: "Teammate A", state: "Approved", action: "Revoke" },
];

const cell = "num text-right text-[12.5px] leading-5 text-ink-2";

const rows: SpecimenRow[] = [
  {
    key: "head",
    wash: true,
    content: <CardHead name="cctrack" title="Team usage, last 7 days" right={<SampleTag />} />,
  },
  {
    key: "signin",
    note: "Google sign-in, limited to allowed domains and emails",
    content: (
      <p className="flex flex-wrap items-baseline gap-x-2 text-[12.5px] leading-5 text-ink-2">
        <span className="text-ink">Signed in with Google</span>
        <code>admin@example.com</code>
        <span className="ml-auto">Admin: sees everyone’s usage</span>
      </p>
    ),
  },
  {
    key: "people",
    note: "Only counts leave each machine: tokens, models, speed, session metadata",
    content: (
      <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto_auto] items-center gap-x-4 gap-y-2">
        <span className="text-[11.5px] leading-4 text-ink-2">Person</span>
        <span className="text-[11.5px] leading-4 text-ink-2">Share of plan</span>
        <span className="text-right text-[11.5px] leading-4 text-ink-2">Tokens</span>
        <span className="text-right text-[11.5px] leading-4 text-ink-2">Sessions</span>
        {people.map((p) => (
          <div key={p.name} className="contents">
            <span className="truncate text-[13px] leading-5">{p.name}</span>
            <Meter value={p.share} />
            <span className={cell}>{p.tokens}</span>
            <span className={cell}>{p.sessions}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    key: "models",
    note: "Uploaded after every turn by the Claude Code plugin",
    content: (
      <div>
        <p className="mb-2 text-[11.5px] leading-4 text-ink-2">Model usage</p>
        <div className="flex h-[5px] gap-px overflow-hidden rounded-[1px]">
          {models.map((m) => (
            <span key={m.id} className={m.tone} style={{ width: `${m.share}%` }} />
          ))}
        </div>
        <ul role="list" className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {models.map((m) => (
            <li key={m.id} className="flex items-center gap-1.5 text-[12px] leading-5 text-ink-2">
              <span className={`h-[7px] w-[7px] ${m.tone}`} />
              <code>{m.id}</code>
              <span className="num">{m.share}%</span>
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    key: "devices",
    note: "Per-device keys for the shared pool, approved or revoked by an admin",
    content: (
      <div>
        <p className="mb-1 text-[11.5px] leading-4 text-ink-2">Shared pool, device keys</p>
        <ul role="list">
          {devices.map((d) => (
            <li key={d.name} className="flex flex-wrap items-center gap-x-3 py-1 text-[12.5px] leading-5">
              <code className="text-ink">{d.name}</code>
              <span className="text-ink-2">{d.who}</span>
              <span className="ml-auto flex items-center gap-1.5 text-ink-2">
                <span className={`h-1.5 w-1.5 rounded-full border border-sand ${d.state === "Approved" ? "bg-sand" : ""}`} />
                {d.state}
              </span>
              <span className="rounded border border-rule-2 px-2 text-[12px] leading-[20px] text-ink">{d.action}</span>
            </li>
          ))}
        </ul>
      </div>
    ),
  },
];

export function ClaudeTrackerSpecimen() {
  return (
    <Specimen
      id="dashboard"
      label="The dashboard"
      rows={rows}
      summary="A recreated team usage dashboard: a signed-in admin, four teammates with their share of plan usage, tokens and sessions, a model usage bar, and two device keys, one pending approval and one approved."
      caption="A recreation of the team dashboard, not a screenshot. People, counts and percentages are sample data; the features in the margin are real."
    />
  );
}
