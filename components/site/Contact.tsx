import { contactLinks, site } from "@/content/site";
import { ArrowLink, Section } from "@/components/ui";

/** Contact section for Home and About. The header's Contact link points at #contact. */
export function Contact() {
  return (
    <Section id="contact" label="Contact" ja="連絡先">
      <p className="mb-6 max-w-[34em] text-ink-2">{site.contactLine}</p>
      <a
        href={`mailto:${site.email}`}
        className="inline-block border-b border-rule-2 pb-1 font-serif text-[clamp(21px,3vw,34px)] font-medium leading-[1.3] tracking-[-0.01em] transition-colors duration-fast ease-site [overflow-wrap:anywhere] hover:border-accent hover:text-accent"
      >
        {site.email}
      </a>
      <ul role="list" className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        {contactLinks.map((l) => (
          <li key={l.label}>
            <ArrowLink href={l.href} mark={l.mark} className="text-[15px]">
              {l.label}
            </ArrowLink>
          </li>
        ))}
      </ul>
    </Section>
  );
}
