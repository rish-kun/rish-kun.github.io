import { site, mailto } from "@/content/site";

/** Contact on every page, and the site's one rule on the pane. No phone number, by design. */
export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-paper">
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
        </nav>
      </div>
      <div className="foot-pane pane">
        <p>If I can’t source a number, it isn’t on this site.</p>
      </div>
    </footer>
  );
}
