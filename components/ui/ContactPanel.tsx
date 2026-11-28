import { site, mailto } from "@/content/site";
import { TextLink } from "./TextLink";

/** The contact block used on Home and About. Details come from content/site.ts. */
export function ContactPanel() {
  return (
    <div className="contact">
      <p>{site.contactLine}</p>
      <p className="contact-mail">
        <a className="lnk mono" href={mailto}>
          {site.email}
        </a>
      </p>
      <div className="contact-links">
        <TextLink href={site.github.href}>GitHub</TextLink>
        <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
        <TextLink href={site.resume}>Resume (PDF)</TextLink>
      </div>
    </div>
  );
}
