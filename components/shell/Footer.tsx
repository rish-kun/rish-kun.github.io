import { site, mailto } from "@/content/site";
import { IntentLink } from "@/components/ui/IntentLink";

/** Contact on every page. No phone number, by design. */
export function Footer() {
  return (
    <footer className="foot">
      <span>{site.name} · BITS Pilani</span>
      <nav aria-label="Contact">
        <a href={mailto}>{site.email}</a>
        <a href={site.github.href} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <a href={site.linkedin.href} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
        <a href={site.resume}>Resume</a>
        <IntentLink href="/about/#colophon">Colophon</IntentLink>
      </nav>
    </footer>
  );
}
