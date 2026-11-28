import { contact, home, site } from "@/content/site";
import { Grid, NoteList, QuietLink, RichText, Wrap } from "@/components/ui";
import s from "./home.module.css";

/** The front-page lead: kicker, the positioning line, then byline / intro / evidence notes. */
export function Lead() {
  return (
    <Wrap>
      <div className={s.lead}>
        <Grid>
          <p className="kicker col-span-full">{home.kicker}</p>
          <h1 className={s.headline}>
            <RichText>{home.headline}</RichText>
          </h1>
        </Grid>
        <Grid className={s.leadBody}>
          <div className={`col-margin ${s.byline}`}>
            <b>{site.name}</b>
            {home.byline.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <div className={s.bylineLinks}>
              <QuietLink href={contact.resume.href}>{contact.resume.label} (PDF)</QuietLink>
              <QuietLink href={contact.github.href}>{contact.github.label}</QuietLink>
              <QuietLink href={contact.linkedin.href}>{contact.linkedin.label}</QuietLink>
            </div>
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
      </div>
    </Wrap>
  );
}
