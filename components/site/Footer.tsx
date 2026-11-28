import { contact, site } from "@/content/site";
import { QuietLink } from "@/components/ui";

/** One ruled line on every page: who, where, and the four ways to reach me. */
export function Footer() {
  return (
    <footer className="wrap">
      <div className="foot">
        <p>
          {site.name} · {site.affiliation}
        </p>
        <nav aria-label="Contact">
          <ul>
            <li>
              <QuietLink href={`mailto:${contact.email}`}>{contact.email}</QuietLink>
            </li>
            <li>
              <QuietLink href={contact.github.href} bare>
                {contact.github.label}
              </QuietLink>
            </li>
            <li>
              <QuietLink href={contact.linkedin.href} bare>
                {contact.linkedin.label}
              </QuietLink>
            </li>
            <li>
              <QuietLink href={contact.resume.href}>{contact.resume.label}</QuietLink>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
