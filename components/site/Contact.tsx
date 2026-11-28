import { links, site } from "@/content/site";
import { Button, Grid, Meta, TwoTone, Wrap } from "@/components/ui";

/** The contact section shared by Home and About. */
export function Contact({ id = "contact" }: { id?: string }) {
  return (
    <section className="contact" id={id} aria-labelledby={`${id}-h`}>
      <Wrap>
        <Grid>
          <Meta as="p">Contact</Meta>
          <div className="contact-body reveal">
            <h2 id={`${id}-h`} className="two-tone">
              <TwoTone lead={site.contactLine.lead} rest={site.contactLine.rest} />
            </h2>
            <a className="mail" href={links.email.href}>
              {site.email}
            </a>
            <div className="actions">
              <Button href={links.github.href} variant="ghost" arrow="out">
                GitHub
              </Button>
              <Button href={links.linkedin.href} variant="ghost" arrow="out">
                LinkedIn
              </Button>
              <Button href={links.resume.href} variant="ghost" arrow="down">
                Resume (PDF)
              </Button>
            </div>
          </div>
        </Grid>
      </Wrap>
    </section>
  );
}
