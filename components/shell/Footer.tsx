import { site, mailto } from "@/content/site";

/** The colophon: contact on every page. No phone number, by design. */
export function Footer() {
  return (
    <footer className="foot">
      <p>
        {site.name}, BITS Pilani. Set in Newsreader, Hanken Grotesk and IBM Plex Mono. Every marked number has a
        source, and <a href="/numbers/">Appendix B</a> lists them all.
      </p>
      <nav aria-label="Contact">
        <a href={mailto}>{site.email}</a>
        <a href={site.github.href} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <a href={site.linkedin.href} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
        <a href={site.resume}>Résumé</a>
      </nav>
    </footer>
  );
}
