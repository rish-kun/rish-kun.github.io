import { LinkList, Measure, Section, TextLink } from "@/components/ui";
import { links, site } from "@/content/site";
import { CopyButton } from "./CopyButton";

/** The contact section shared by Home and About. */
export function Contact({ i }: { i?: number }) {
  return (
    <Section label="Contact" id="contact" i={i}>
      <Measure>
        <p className="text-ink-2">{site.contact.line}</p>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
          <a href={links.email.href} className="link text-[1.125rem] font-medium leading-7 tracking-[-0.015em] lg:text-lede">
            {site.contact.email}
          </a>
          <CopyButton value={site.contact.email} />
        </p>
        <LinkList className="mt-5">
          <TextLink href={links.github.href}>GitHub</TextLink>
          <TextLink href={links.linkedin.href}>LinkedIn</TextLink>
          <TextLink href={links.resume.href}>Resume (PDF)</TextLink>
        </LinkList>
      </Measure>
    </Section>
  );
}
