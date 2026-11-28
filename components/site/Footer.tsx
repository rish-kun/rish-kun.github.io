import { A } from "@/components/ui";
import { links, site } from "@/content/site";

export function Footer() {
  return (
    <footer className="wrap foot">
      <div className="grid3 foot-inner">
      <div className="c-margin mono">{site.name}</div>
      <nav className="foot-links c-measure" aria-label="Contact">
        <A href={links.email.href}>{links.email.display}</A>
        <A href={links.github.href}>GitHub</A>
        <A href={links.linkedin.href}>LinkedIn</A>
        <A href={links.resume.href}>Resume</A>
      </nav>
        <div className="colophon c-aside mono">{site.colophon}</div>
      </div>
    </footer>
  );
}
