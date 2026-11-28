import { Dateline, Section } from "@/components/ui";
import { ContactBlock } from "@/components/site/ContactBlock";
import { ExperienceSnapshot } from "@/components/home/ExperienceSnapshot";
import { LatestResearch } from "@/components/home/LatestResearch";
import { Lead } from "@/components/home/Lead";
import { Now } from "@/components/home/Now";
import { SelectedWork } from "@/components/home/SelectedWork";
import { home, site } from "@/content/site";
import { research } from "@/content/research";

export default function HomePage() {
  // Sections are numbered in order; Research drops out (and the count closes up) when empty.
  const numbers = ["01", "02", "03", "04", "05"];
  const next = () => numbers.shift() as string;
  return (
    <>
      <Dateline
        left={
          <>
            {site.place}
            <span className="sep" aria-hidden="true">
              ·
            </span>
            {site.previously}
          </>
        }
        right="Backend · Infrastructure · AI agents"
      />
      <Lead />
      <Now number={next()} />
      <SelectedWork number={next()} />
      {research.length > 0 ? <LatestResearch number={next()} /> : null}
      <ExperienceSnapshot number={next()} />
      <Section id="contact" number={next()} title={home.sections.contact.title} note={home.sections.contact.note}>
        <ContactBlock />
      </Section>
    </>
  );
}
