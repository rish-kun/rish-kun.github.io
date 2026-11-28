import { home } from "@/content/site";
import { stage } from "@/content/stage";
import { projectHref } from "@/content/projects";
import { A, Wrap } from "@/components/ui";
import { StippleField } from "./StippleField";
import s from "./stage.module.css";

/**
 * The stage under the hero: three interfaces from my projects, recreated in
 * HTML and CSS over a stippled field, each tagged with one annotation chip.
 * Sample numbers are labelled as such on the card.
 */
export function Stage() {
  return (
    <Wrap>
      <section className={s.stage} aria-labelledby="stage-title">
        <StippleField className={s.field} />
        <h2 id="stage-title" className="sr-only">
          Three of my projects, as interfaces
        </h2>
        <div className={s.slots} tabIndex={0} role="group" aria-label="Project interfaces, scroll sideways on small screens">
          <Slot chip={stage.tracker.chip}>
            <TrackerCard />
          </Slot>
          <Slot chip={stage.cache.chip}>
            <CacheCard />
          </Slot>
          <Slot chip={stage.ledger.chip}>
            <LedgerCard />
          </Slot>
        </div>
      </section>
      <p className="fig-caption">
        <b>Plate 1</b>
        Three interfaces from my projects, redrawn in HTML and CSS. Numbers are measured unless a card says sample data.
      </p>
      <ul className={s.places} aria-label="Places I have built for">
        <li className={s.placesLabel} aria-hidden="true">
          Built for
        </li>
        {home.places.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </Wrap>
  );
}

function Slot({ chip, children }: { chip: string; children: React.ReactNode }) {
  return (
    <div className={s.slot}>
      <p className={s.chip}>{chip}</p>
      <span className={s.connector} aria-hidden="true" />
      {children}
    </div>
  );
}

function Head({ project, path, sample }: { project: string; path: string; sample?: boolean }) {
  return (
    <div className={s.head}>
      <span className={s.app}>
        <A href={projectHref(project)}>{path}</A>
      </span>
      {sample ? <span className={s.sample}>sample data</span> : null}
    </div>
  );
}

function TrackerCard() {
  const t = stage.tracker;
  return (
    <article className={s.card}>
      <Head project={t.project} path="claude-tracker" sample />
      <div className={s.body}>
        <h3 className={s.title}>{t.title}</h3>
        <p className={s.scope}>{t.scope}</p>
        <table className={s.usage}>
          <thead>
            <tr>
              <th scope="col">Member</th>
              <th scope="col">
                <span className="sr-only">Share of usage</span>
              </th>
              <th scope="col">Tokens</th>
              <th scope="col">Sessions</th>
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r) => (
              <tr key={r.who}>
                <td className={s.mono}>{r.who}</td>
                <td>
                  <span className={s.track} aria-hidden="true">
                    <span className={s.fill} style={{ width: `${r.share}%` }} />
                  </span>
                </td>
                <td className={s.mono}>{r.tokens}</td>
                <td className={s.mono}>{r.sessions}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={s.models}>
          <div className={s.split} aria-hidden="true">
            {t.models.map((m) => (
              <span key={m.name} style={{ width: `${m.share}%` }} />
            ))}
          </div>
          <p className={s.modelKey}>
            {t.models.map((m) => (
              <span key={m.name}>
                <b>{m.name}</b> <span className={s.mono}>{m.share}%</span>
              </span>
            ))}
          </p>
        </div>
      </div>
      <p className={s.foot}>{t.foot}</p>
    </article>
  );
}

function CacheCard() {
  const c = stage.cache;
  return (
    <article className={s.card}>
      <Head project={c.project} path="semantic-cache" />
      <div className={s.body}>
        <h3 className={s.title}>{c.title}</h3>
        <p className={`${s.prompt} ${s.mono}`}>{c.prompt}</p>
        <ol className={s.steps}>
          <li className={s.step}>
            <span className={`${s.stepN} ${s.mono}`}>1</span>
            <span className={s.stepWhat}>Exact match</span>
            <span className={`${s.verdict} ${s.mono}`}>miss</span>
          </li>
          <li className={s.step}>
            <span className={`${s.stepN} ${s.mono}`}>2</span>
            <span className={s.stepWhat}>
              SIMD scan
              <small className={s.mono}>{c.scan}</small>
            </span>
            <span className={`${s.verdict} ${s.mono}`} data-tone="hot">
              10.9 ms
            </span>
          </li>
          <li className={s.step}>
            <span className={`${s.stepN} ${s.mono}`}>3</span>
            <span className={s.stepWhat}>
              Nearest stored prompt
              <small className={s.mono}>{c.nearest}</small>
            </span>
            <span className={`${s.verdict} ${s.mono}`}>
              {c.similarity} &lt; {c.threshold}
            </span>
          </li>
        </ol>
        <p className={s.result}>
          <b>Miss</b>
          <span>A hard negative: call the model.</span>
        </p>
      </div>
      <p className={s.foot}>{c.foot}</p>
    </article>
  );
}

function LedgerCard() {
  const l = stage.ledger;
  return (
    <article className={s.card}>
      <Head project={l.project} path="dealproof" sample />
      <div className={s.body}>
        <h3 className={s.title}>{l.title}</h3>
        <p className={s.scope}>{l.scope}</p>
        <ul className={s.claims}>
          {l.rows.map((r) => (
            <li key={r.claim} className={s.claim}>
              <span>{r.claim}</span>
              <span className={`${s.state} ${s.mono}`} data-status={r.status}>
                {r.status}
              </span>
            </li>
          ))}
        </ul>
        <p className={s.approval}>
          <span>{l.action}</span>
          <b aria-hidden="true">Approve</b>
        </p>
      </div>
      <p className={s.foot}>{l.foot}</p>
    </article>
  );
}
