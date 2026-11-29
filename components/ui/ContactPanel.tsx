import { site, mailto } from "@/content/site";
import { Icon } from "@/components/kit/Icon";
import { ButtonLink } from "./Button";
import { CopyButton } from "./CopyButton";
import { TextLink } from "./TextLink";

/** The contact block used on Home and About: the address (write, or copy it), then the profiles. The resume is not a way to reach me; the footer under this panel and the sidebar carry it. Details come from content/site.ts. */
export function ContactPanel() {
  return (
    <div className="contact">
      <div className="contact-mail">
        <ButtonLink href={mailto} mono>
          <Icon name="mail" size={15} />
          <span id="contact-email">{site.email}</span>
        </ButtonLink>
        <CopyButton text={site.email} label="Copy email address" selects="contact-email" />
      </div>
      <div className="contact-links">
        <TextLink href={site.github.href}>GitHub</TextLink>
        <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
      </div>
    </div>
  );
}
