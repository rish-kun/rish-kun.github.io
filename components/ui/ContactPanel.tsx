import { site, mailto } from "@/content/site";
import { ButtonLink } from "./Button";
import { TextLink } from "./TextLink";

/** The contact block used on Home and About. Details come from content/site.ts. */
export function ContactPanel() {
  return (
    <div className="contact">
      <div>
        <p>{site.contactLine}</p>
        <div className="contact-links">
          <TextLink href={site.github.href}>GitHub</TextLink>
          <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
          <TextLink href={site.resume}>Resume (PDF)</TextLink>
        </div>
      </div>
      <ButtonLink href={mailto} mono icon="mail">
        {site.email}
      </ButtonLink>
    </div>
  );
}
