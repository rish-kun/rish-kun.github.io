import { contact, home, site } from "@/content/site";
import { ButtonLink, Grid, NoteList, QuietLink, RichText, Wrap } from "@/components/ui";
import s from "./home.module.css";

/**
 * The front-page lead: kicker, the positioning line, one "currently" sentence,
 * two buttons and the contact links. Everything a recruiter needs is here.
 */
export function Lead() {
  return (
    <Wrap>
      <div className={s.lead}>
        <p className="kicker">{home.kicker}</p>
        <h1 className={s.headline}>
          <RichText>{home.headline}</RichText>
        </h1>
        <p className={s.currentlyText}>
          <RichText>{home.currently}</RichText>
        </p>
        <div className={s.actions}>
          <ButtonLink href={home.cta.primary.href} variant="solid">
            {home.cta.primary.label}
            <span aria-hidden="true">↓</span>
          </ButtonLink>
          <ButtonLink href={home.cta.secondary.href}>
            {home.cta.secondary.label}
            <span className="mono text-ink-3" aria-hidden="true">
              PDF
            </span>
          </ButtonLink>
          <ul className={s.reach}>
            <li>
              <QuietLink href={`mailto:${contact.email}`}>{contact.email}</QuietLink>
            </li>
            <li>
              <QuietLink href={contact.github.href}>{contact.github.label}</QuietLink>
            </li>
            <li>
              <QuietLink href={contact.linkedin.href}>{contact.linkedin.label}</QuietLink>
            </li>
          </ul>
        </div>
      </div>
    </Wrap>
  );
}

/** Byline in the margin, a short first-person introduction, and its evidence notes. */
export function Intro() {
  return (
    <Wrap>
      <Grid className={s.introGrid}>
        <div className={`col-margin ${s.byline}`}>
          <b>{site.name}</b>
          {home.byline.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className={`col-text standfirst ${s.intro}`}>
          {home.intro.map((p, i) => (
            <p key={i}>
              <RichText>{p}</RichText>
            </p>
          ))}
        </div>
        <NoteList notes={home.notes} aside className="col-aside self-start" label="Notes on the introduction" />
      </Grid>
    </Wrap>
  );
}
