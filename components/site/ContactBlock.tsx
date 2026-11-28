import { contact } from "@/content/site";
import { QuietLink } from "@/components/ui";

/** The contact sentence, the address set large, and the other three links. Used on Home and About. */
export function ContactBlock() {
  return (
    <div>
      <p className="standfirst max-w-[30em] text-ink-2">{contact.line}</p>
      <p className="mt-4">
        <a
          href={`mailto:${contact.email}`}
          className="draw font-serif text-[clamp(1.5rem,0.6rem+4.3vw,3.375rem)] leading-[1.15] tracking-[-0.025em] [overflow-wrap:anywhere]"
        >
          {contact.email}
        </a>
      </p>
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <li>
          <QuietLink href={contact.github.href} className="inline-block py-1.5">
            github.com/{contact.github.handle}
          </QuietLink>
        </li>
        <li>
          <QuietLink href={contact.linkedin.href} className="inline-block py-1.5">
            linkedin.com/in/{contact.linkedin.handle}
          </QuietLink>
        </li>
        <li>
          <QuietLink href={contact.resume.href} className="inline-block py-1.5">
            {contact.resume.label} (PDF)
          </QuietLink>
        </li>
      </ul>
    </div>
  );
}
