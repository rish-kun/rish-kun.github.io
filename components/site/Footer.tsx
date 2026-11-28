import { links, nav, site } from "@/content/site";
import { Grid, Meta, SmartLink, Wrap } from "@/components/ui";
import { Cities } from "./Cities";
import { Horizon } from "./Horizon";

/** Every page ends on the horizon, with both clocks and the contact links. */
export function Footer() {
  return (
    <footer className="foot">
      <Horizon glow />
      <Wrap>
        <Cities />
        <Grid className="foot-grid">
          <p className="foot-who">
            <strong>{site.name}</strong>
            {site.footerLine}
          </p>
          <nav className="foot-col" aria-label="Site">
            <Meta>Site</Meta>
            <SmartLink href="/">Home</SmartLink>
            {nav.map((item) => (
              <SmartLink key={item.href} href={item.href}>
                {item.label}
              </SmartLink>
            ))}
          </nav>
          <nav className="foot-col" aria-label="Elsewhere">
            <Meta>Elsewhere</Meta>
            <SmartLink href={links.github.href}>GitHub</SmartLink>
            <SmartLink href={links.linkedin.href}>LinkedIn</SmartLink>
            <SmartLink href={links.resume.href}>Resume (PDF)</SmartLink>
          </nav>
          <nav className="foot-col" aria-label="Contact">
            <Meta>Contact</Meta>
            <SmartLink href={links.email.href}>{site.email}</SmartLink>
          </nav>
        </Grid>
        <div className="colophon meta">
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
          <span>The line is the horizon between my two homes.</span>
        </div>
      </Wrap>
    </footer>
  );
}
