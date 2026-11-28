import { builtFor, currently, links, site } from "@/content/site";
import { getProject } from "@/content/projects";
import { Button, Meta, SmartLink, Status, TextLink, Wrap } from "@/components/ui";
import { Stage } from "@/components/stage";

/**
 * The first frame: a centred headline that says what I build, one line on
 * what I'm building now, two actions, the links a recruiter looks for, and
 * then the stage with my projects' interfaces on it.
 */
export function Hero() {
  const building = currently.building.map(getProject).filter((p) => p !== undefined);

  return (
    <section className="hero" aria-label="Introduction">
      <Wrap className="hero-copy">
        <p className="hero-eyebrow">
          <strong>{site.name}</strong>
          <span>{site.eyebrow}</span>
        </p>
        {site.availability ? (
          <p className="hero-availability">
            <Status tone="warm">{site.availability}</Status>
          </p>
        ) : null}
        <h1 className="hero-title two-tone">
          {site.positioning.lead} <span>{site.positioning.rest}</span>
        </h1>
        <p className="hero-sub">
          Currently building{" "}
          {building.map((p, i) => (
            <span key={p.slug}>
              {i === building.length - 1 && !p.flagship ? "a " : ""}
              <SmartLink className="link" href={`/projects/${p.slug}/`}>
                {p.flagship ? p.name : p.name.toLowerCase()}
              </SmartLink>
              {i < building.length - 2 ? ", " : i === building.length - 2 ? " and " : ". "}
            </span>
          ))}
          {currently.also.join(", and ")}.
        </p>
        <div className="actions">
          <Button href="/projects/" arrow="right">
            See my work
          </Button>
          <Button href={links.resume.href} variant="ghost" arrow="down">
            Resume (PDF)
          </Button>
        </div>
        <p className="hero-reach">
          <TextLink href={links.email.href}>{site.email}</TextLink>
          <TextLink href={links.github.href}>GitHub</TextLink>
          <TextLink href={links.linkedin.href}>LinkedIn</TextLink>
        </p>
      </Wrap>

      <Stage />

      <Wrap className="built-for">
        <Meta as="h2">Built for</Meta>
        <ul>
          {builtFor.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
}
