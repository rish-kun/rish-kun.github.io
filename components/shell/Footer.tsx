import { site, mailto } from "@/content/site";
import { Icon } from "@/components/kit/Icon";

/** Contact on every page. No phone number, by design. */
export function Footer() {
  return (
    <footer className="foot">
      <span>{site.name} · BITS Pilani</span>
      <nav aria-label="Contact">
        <a href={mailto}>{site.email}</a>
        <a href={site.github.href} target="_blank" rel="noopener noreferrer">
          GitHub
          <Icon name="ext" size={11} />
        </a>
        <a href={site.linkedin.href} target="_blank" rel="noopener noreferrer">
          LinkedIn
          <Icon name="ext" size={11} />
        </a>
        <a href={site.resume}>Resume</a>
      </nav>
    </footer>
  );
}
