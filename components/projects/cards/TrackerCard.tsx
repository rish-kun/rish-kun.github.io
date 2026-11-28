import { Callout } from "../Stage";
import s from "./cards.module.css";

/**
 * claude-tracker: the team usage view, recreated. The layout illustrates what
 * the dashboard is for; every value in it is sample data.
 */
export const trackerPoints = [
  "Google sign-in, allowed domains",
  "Only counts leave the machine",
  "Parsed locally by cctrack",
  "Admins approve each device key",
  "Uploaded after every turn",
] as const;

const members = [
  { name: "priya", tokens: "14.2M", share: 100, sessions: 88, model: "Opus" },
  { name: "kenji", tokens: "11.6M", share: 82, sessions: 71, model: "Sonnet" },
  { name: "arjun", tokens: "9.8M", share: 69, sessions: 64, model: "Sonnet" },
  { name: "mei", tokens: "7.1M", share: 50, sessions: 52, model: "Opus" },
  { name: "sam", tokens: "5.5M", share: 39, sessions: 37, model: "Haiku" },
];

export function TrackerCard({ annotate = true }: { annotate?: boolean }) {
  return (
    <div className={s.win} role="img" aria-label="Recreated team usage dashboard for claude-tracker, showing sample data: tokens, sessions and top model per member, and a device key waiting for approval.">
      <div className={`${s.r} ${s.head}`}>
        <span className={s.app}>
          <i />
          cctrack <span>Team usage · last 7 days</span>
        </span>
        <span className={s.sample}>Sample data</span>
        <Callout side="right" reach={44} show={annotate}>
          {trackerPoints[0]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.kpis}`}>
        <div className={s.kpi}>
          <span className={s.lab}>Tokens</span>
          <b>48.2M</b>
        </div>
        <div className={s.kpi}>
          <span className={s.lab}>Sessions</span>
          <b>312</b>
        </div>
        <div className={s.kpi}>
          <span className={s.lab}>Devices approved</span>
          <b>9 of 10</b>
        </div>
        <Callout side="left" reach={72} show={annotate}>
          {trackerPoints[1]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.cols}`}>
        <span>Member</span>
        <span>Tokens</span>
        <span className={s.num}>Sessions</span>
        <span>Top model</span>
      </div>
      {members.map((m, i) => (
        <div key={m.name} className={`${s.r} ${s.member}`}>
          <span className={s.who}>
            <i>{m.name[0]}</i>
            {m.name}
          </span>
          <span className={s.usage}>
            <i style={{ width: `${m.share * 0.62}%` }} />
            <span className={s.mono}>{m.tokens}</span>
          </span>
          <span className={`${s.mono} ${s.num}`}>{m.sessions}</span>
          <span className={s.dim}>{m.model}</span>
          {i === 1 ? (
            <Callout side="right" reach={88} show={annotate}>
              {trackerPoints[2]}
            </Callout>
          ) : null}
        </div>
      ))}
      <div className={`${s.r} ${s.device}`}>
        <span>
          <span className={s.lab}>New device key</span> <b>sam</b> <span className={s.dim}>· Linux, musl build</span>
        </span>
        <span className={s.btns}>
          <span className={`${s.btn} ${s.solid}`}>Approve</span>
          <span className={s.btn}>Revoke</span>
        </span>
        <Callout side="left" reach={48} show={annotate}>
          {trackerPoints[3]}
        </Callout>
      </div>
      <div className={`${s.r} ${s.foot}`}>
        <span>Prompts, responses and file contents are not collected.</span>
        <span className={s.mono}>last upload · 2 min ago</span>
        <Callout side="right" reach={60} show={annotate}>
          {trackerPoints[4]}
        </Callout>
      </div>
    </div>
  );
}
