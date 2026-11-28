import type { Metadata } from "next";
import { Evidence, PageHeader, Quiet, Row, Rows, Section, Wide } from "@/components/ui";
import { projects } from "@/content/projects";
import { research } from "@/content/research";

export const metadata: Metadata = {
  title: "Page not found",
  description: "There is no page at this address.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <PageHeader
        margin="404"
        title={
          <>
            There is no page at this address. <Quiet>The rest of the site is one link away.</Quiet>
          </>
        }
        aside={<Evidence value="0" caption="pages at this address" />}
      >
        <p>The link may be old, or the address may have a typo.</p>
      </PageHeader>

      <Section label="Go to" i={3}>
        <Wide>
          <Rows>
            <Row href="/" title="Home" desc="What I build, what I’m building now, and how to reach me." />
            <Row
              href="/projects/"
              title="Projects"
              desc="Systems work, developer tools, and AI agents."
              aside={<Evidence value={String(projects.length)} caption="projects" />}
            />
            <Row
              href="/research/"
              title="Research"
              desc="Studies and working notes."
              aside={<Evidence value={String(research.length)} caption={research.length === 1 ? "entry" : "entries"} />}
            />
            <Row href="/about/" title="About" desc="Experience, skills, education and resume." />
          </Rows>
        </Wide>
      </Section>
    </>
  );
}
