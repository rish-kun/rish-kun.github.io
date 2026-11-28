import type { Metadata } from "next";
import { research } from "@/content/research";
import { Dateline, PageHeader, Section } from "@/components/ui";
import { ResearchIndex, StatusKey } from "@/components/research";
import s from "@/components/research/research.module.css";

const description = "Studies and working notes on systems and evals, with the method and the misses left in.";

export const metadata: Metadata = {
  title: "Research",
  description,
  alternates: { canonical: "/research/" },
  openGraph: { title: "Research", description, url: "/research/", type: "website" },
};

export default function ResearchPage() {
  const count = research.length;
  return (
    <>
      <Dateline
        crumbs={[{ label: "Home", href: "/" }, { label: "Research" }]}
        right={count === 0 ? "No entries yet" : `${count} ${count === 1 ? "entry" : "entries"}`}
      />
      <PageHeader
        kicker="Research"
        title="Studies and working notes."
        standfirst={
          <p>
            What I measured, how I measured it, and what did not work. Each entry says how finished it is.
          </p>
        }
      />
      <Section
        id="entries"
        title="Entries"
        note={count > 1 ? "Newest first." : undefined}
        margin={count > 0 ? <StatusKey /> : undefined}
      >
        {count === 0 ? (
          <p className={`standfirst ${s.empty}`}>
            Nothing published yet. Studies and notes on systems and evals will be filed here.
          </p>
        ) : (
          <>
            <ResearchIndex entries={research} />
            <StatusKey className={`${s.keyBelow} md:hidden`} />
          </>
        )}
      </Section>
    </>
  );
}
