import { site, mailto } from "@/content/site";
import { Icon } from "@/components/kit/Icon";

/** Contact on every page. No phone number, by design. */
export function Footer() {
  return (
    <footer className="foot">
      <span>{site.name} · BITS Pilani</span>
      <nav aria-label="Contact">
        <a href={mailto}>
          <Icon name="mail" size={14} />
          {site.email}
        </a>
        <a href={site.github.href} target="_blank" rel="noopener noreferrer">
          <Icon name="github" size={14} />
          GitHub
        </a>
        <a href={site.linkedin.href} target="_blank" rel="noopener noreferrer">
          <Icon name="linkedin" size={14} />
          LinkedIn
        </a>
        <a href={site.resume}>
          <Icon name="resume" size={14} />
          Resume
        </a>
      </nav>
    </footer>
  );
}
