import { projectHref, projects } from "@/content/projects";
import { AREAS, areaHue, isBuildingNow } from "@/content/wiki";
import { pageMetadata } from "@/lib/metadata";
import { ProjectBoard, ProjectGallery, ProjectTable } from "@/components/db/ProjectViews";
import { IndexCover } from "@/components/projects/IndexCover";
import { FilterBar, FilterScope } from "@/components/projects/ProjectFilters";
import { Backlinks } from "@/components/wiki/Backlinks";
import { Chip, Page, PageHeader, PageIcon, PageLink, Properties, TextLink, Views } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "What I’m building now and what I’ve shipped: a Claude Code usage tracker, a C++20 semantic cache, fest backends, campus systems and evaluated AI agents.",
  path: "/projects/",
  image: "/projects/og.png",
});

export default function Projects() {
  const building = projects.filter(isBuildingNow);
  const open = projects.filter((p) => p.visibility === "public").length;
  const areas = AREAS.filter((a) => projects.some((p) => p.areas.includes(a)));

  return (
    <Page wide cover={<IndexCover projects={projects} />} icon={<PageIcon size="lg" icon="db" />}>
      <PageHeader
        eyebrow="Projects"
        title="What I’m building now, and the systems I’ve shipped."
        lede="Systems work, developer tools, and AI agents. Start with the first two: they are public, and each page has a diagram and the numbers I can back."
      >
        <Properties
          items={[
            ...(building.length
              ? [
                  {
                    label: "Building now",
                    icon: "status" as const,
                    value: (
                      <span className="pj-mentions">
                        {building.map((p) => (
                          <PageLink key={p.slug} href={projectHref(p.slug)} />
                        ))}
                      </span>
                    ),
                  },
                ]
              : []),
            {
              label: "Rows",
              icon: "db",
              value: (
                <>
                  <span className="num">{projects.length} projects</span>
                  <span className="sub">{open} with public source</span>
                </>
              ),
            },
            {
              label: "Private work",
              icon: "lock",
              value: (
                <>
                  <Chip outline icon="lock">
                    Private
                  </Chip>
                  <span className="sub">Described, never linked</span>
                </>
              ),
            },
            {
              label: "Commit history",
              icon: "timeline",
              value: <TextLink href="/now/#activity">On the Now page</TextLink>,
            },
          ]}
        />
      </PageHeader>

      {/* Without script the filter buttons can't do anything, so they are not shown. */}
      <noscript>
        <style>{".pjf{display:none}"}</style>
      </noscript>

      <FilterScope
        items={projects.map((p) => ({
          href: projectHref(p.slug),
          areas: p.areas,
          open: p.visibility === "public",
        }))}
        areas={areas.map((name) => ({ name, hue: areaHue[name] }))}
      >
        <h2 className="sr-only" id="database">
          All projects
        </h2>
        <Views
          label="Projects"
          views={[
            { id: "gallery", label: "Gallery", icon: "gallery" },
            { id: "table", label: "Table", icon: "table" },
            { id: "area", label: "By area", icon: "board", note: "A project in two areas has a card in both" },
          ]}
        >
          <>
            <FilterBar />
            <ProjectGallery projects={projects} label="All projects" />
          </>
          <>
            <FilterBar />
            <ProjectTable projects={projects} />
          </>
          <>
            <FilterBar />
            <ProjectBoard projects={projects} />
          </>
        </Views>
      </FilterScope>

      <Backlinks path="/projects/" />
    </Page>
  );
}
