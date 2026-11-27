import type { Metadata } from "next";
import FeaturedProjects from "@/components/FeaturedProjects";
import ProjectBrowser from "@/components/ProjectBrowser";
import { config } from "@/config";

export const metadata: Metadata = {
  title: `Projects — ${config.fullName}`,
  description: config.projectsIntro,
};

export default function Projects() {
  return (
    <div className="flex flex-col">
      <header className="mb-5">
        <h1 className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-4xl">
          Projects
        </h1>
        <p className="mt-2 max-w-[64ch] leading-relaxed text-muted">{config.projectsIntro}</p>
      </header>
      <section aria-label="Featured projects">
        <FeaturedProjects headingLevel="h2" />
      </section>
      <ProjectBrowser />
    </div>
  );
}
