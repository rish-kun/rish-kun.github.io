import type { Metadata } from "next";
import { PageHeader, Quiet } from "@/components/ui";
import { ResearchIndex } from "@/components/research";
import { research } from "@/content/research";

const description =
  "Studies and working notes on the systems I build and how I evaluate them, each with its status stated plainly.";

export const metadata: Metadata = {
  title: "Research",
  description,
  alternates: { canonical: "/research/" },
  openGraph: { title: "Research — Rishit Verma", description, url: "/research/", type: "website" },
};

export default function Research() {
  return (
    <>
      <PageHeader
        margin="Research"
        title={
          <>
            Studies and working notes on the systems I build and how I evaluate them,{" "}
            <Quiet>each with its status stated plainly.</Quiet>
          </>
        }
      >
        <p>
          Each entry carries one figure I can point to a source for. A filled dot means it reports measured results; a
          hollow dot means no results are claimed yet, and the figure is a dash.
        </p>
      </PageHeader>
      <ResearchIndex entries={research.map((e) => e.meta)} />
    </>
  );
}
