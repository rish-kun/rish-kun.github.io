import { Dateline, OpenerSection, RichText } from "@/components/ui";
import { ContactBlock } from "@/components/site/ContactBlock";
import { ExperienceSnapshot } from "@/components/home/ExperienceSnapshot";
import { LatestResearch } from "@/components/home/LatestResearch";
import { Intro, Lead } from "@/components/home/Lead";
import { Now } from "@/components/home/Now";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Stage } from "@/components/home/Stage";
import { home, site } from "@/content/site";
import { research } from "@/content/research";

export default function HomePage() {
  // Sections are numbered in order; Research drops out (and the count closes up) when empty.
  const numbers = ["01", "02", "03", "04", "05"];
  const next = () => numbers.shift() as string;
  return (
    <>
      <Dateline left={site.place} right="Backend · Infrastructure · AI agents" />
      <Lead />
      <Stage />
      <Intro />
      <SelectedWork number={next()} />
      <Now number={next()} />
      {research.length > 0 ? <LatestResearch number={next()} /> : null}
      <ExperienceSnapshot number={next()} />
      <OpenerSection
        id="contact"
        number={next()}
        label={home.sections.contact.label}
        title={<RichText>{home.sections.contact.title}</RichText>}
        note={home.sections.contact.note}
      >
        <ContactBlock />
      </OpenerSection>
    </>
  );
}
