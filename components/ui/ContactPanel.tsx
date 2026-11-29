import { site, mailto } from "@/content/site";
import { Icon, type KitIconName } from "@/components/kit/Icon";
import { ButtonLink } from "./Button";
import { SmartLink } from "./SmartLink";

const LINKS: { label: string; href: string; icon: KitIconName }[] = [
  { label: "GitHub", href: site.github.href, icon: "github" },
  { label: "LinkedIn", href: site.linkedin.href, icon: "linkedin" },
  { label: "Resume (PDF)", href: site.resume, icon: "resume" },
];

/** The contact block used on Home and About. Details come from content/site.ts. */
export function ContactPanel() {
  return (
    <div className="contact">
      <ButtonLink href={mailto} mono icon="mail">
        {site.email}
      </ButtonLink>
      <ul className="contact-links" aria-label="Profiles and resume">
        {LINKS.map((l) => (
          <li key={l.href}>
            <SmartLink href={l.href}>
              <Icon name={l.icon} size={15} />
              {l.label}
            </SmartLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
