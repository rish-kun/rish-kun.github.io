import { glossary } from "@/content/glossary";
import { pageMetadata } from "@/lib/metadata";
import { Page, PageHeader } from "@/components/ui";

export const metadata = pageMetadata({
  title: "Glossary",
  description: "The terms this site defines in its margins, in one list: fest and campus names, and the vocabulary of my evals.",
  path: "/glossary/",
});

export default function Glossary() {
  const terms = [...glossary].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));

  return (
    <Page>
      <PageHeader
        opener
        eyebrow="Appendix"
        title="The terms I use, defined once."
        lede="Where one of these first appears in the text it is marked, and its definition is printed in the margin beside it. This is the same list in one place."
      />

      <dl className="gloss">
        {terms.map((t) => (
          <div key={t.id} id={t.id}>
            <dt>{t.term}</dt>
            <dd>
              {t.definition}
              <small className="src">{t.from}</small>
            </dd>
          </div>
        ))}
      </dl>
    </Page>
  );
}
