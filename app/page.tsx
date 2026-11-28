import type { Metadata } from "next";
import { site } from "@/content/site";
import { pageMeta } from "@/components/projects/metadata";
import { featuredExperience } from "@/content/experience";
import { latestResearch } from "@/content/research";
import { Rows, Section, SectionHeader } from "@/components/ui";
import { ExperienceRow, ResearchRow } from "@/components/rows";
import { Contact } from "@/components/site/Contact";
import { Hero } from "@/components/home/Hero";
import { NowStrip } from "@/components/home/NowStrip";
import { SelectedWork } from "@/components/home/SelectedWork";

/* The title comes from the root layout's default; this adds the canonical URL and the cards. */
export const metadata: Metadata = pageMeta({ description: site.description, path: "/" });

export default function HomePage() {
  const research = latestResearch(2);

  return (
    <>
      <Hero />
      {/* Flagships come straight after the opening so they land within the first screen and a half. */}
      <SelectedWork />
      <NowStrip />

      {/* Hidden entirely while there is nothing to show. */}
      {research.length > 0 ? (
        <Section labelledBy="research-h">
          <SectionHeader
            id="research-h"
            label="Research"
            lead="Things I measured,"
            rest="and things I’m still working out."
            copy="Studies and working notes. Each one states its status, and none claims a result it hasn’t measured."
            more={{ href: "/research/", label: "All research" }}
          />
          <Rows>
            {research.map((entry) => (
              <ResearchRow key={entry.slug} entry={entry} />
            ))}
          </Rows>
        </Section>
      ) : null}

      <Section labelledBy="experience-h" flush>
        <SectionHeader
          id="experience-h"
          label="Experience"
          lead="Where I’ve been working."
          copy="An internship, a fest to run, and an investment fund. Dates, context and details are on About."
          more={{ href: "/about/#experience", label: "The longer story" }}
        />
        <Rows>
          {featuredExperience.map((role) => (
            <ExperienceRow key={role.id} role={role} />
          ))}
        </Rows>
      </Section>

      <Contact />
    </>
  );
}
