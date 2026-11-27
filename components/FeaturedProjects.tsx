import Link from "next/link";
import { config, projects } from "@/config";
import ProjectCard from "./ProjectCard";

/** The two featured cards plus one line pointing at the agent-evals work. */
export default function FeaturedProjects({
  headingLevel = "h3",
}: {
  headingLevel?: "h2" | "h3";
}) {
  const featured = projects.filter((p) => p.featured);
  const proof = config.agentProof;

  return (
    <>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {featured.map((p) => (
          <ProjectCard key={p.slug} project={p} headingLevel={headingLevel} />
        ))}
      </div>
      <p className="mt-3 max-w-[80ch] text-sm leading-relaxed text-muted">
        {proof.lead}{" "}
        <Link href={`/projects/#${proof.slug}`} className="text-link text-ink">
          {proof.link}
        </Link>{" "}
        {proof.tail}
      </p>
    </>
  );
}
