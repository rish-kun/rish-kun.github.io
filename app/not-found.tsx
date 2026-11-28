import type { Metadata } from "next";
import { nav } from "@/content/site";
import { Arrow, Button, Meta, PageHeader, Row, Rows, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
  description: "There is no page at this address.",
  robots: { index: false, follow: true },
};

const places: { href: string; label: string; text: string }[] = [
  { href: "/", label: "Home", text: "What I build, and what I’m building now." },
  { href: "/projects/", label: "Projects", text: "Systems work, developer tools and AI agents, with the commit history." },
  { href: "/research/", label: "Research", text: "Studies and working notes, each with its status." },
  { href: "/about/", label: "About", text: "Experience, skills, education and a resume." },
];

export default function NotFound() {
  return (
    <>
      <PageHeader
        label="404"
        lead="There is no page at this address."
        rest="Everything else is still here."
        lede="The link may be old, or the address may have a typo in it."
      >
        <div className="actions">
          <Button href="/" arrow="right">
            Go to the home page
          </Button>
          <Button href="/projects/" variant="ghost">
            See my work
          </Button>
        </div>
      </PageHeader>
      <Section labelledBy="places-h" flush>
        <h2 id="places-h" className="sr-only">
          Pages on this site
        </h2>
        <Rows>
          {places.map((p, i) => (
            <Row
              key={p.href}
              href={p.href}
              compact
              meta={<Meta>{String(i + 1).padStart(2, "0")}</Meta>}
              end={<Arrow />}
            >
              <h3>{p.label}</h3>
              <p>{p.text}</p>
            </Row>
          ))}
        </Rows>
      </Section>
    </>
  );
}
