import { home } from "@/content/site";
import { experience } from "@/content/experience";
import { RoleRow, Rows, OpenerSection, RichText } from "@/components/ui";

export function ExperienceSnapshot({ number }: { number: string }) {
  return (
    <OpenerSection
      id="experience"
      number={number}
      label={home.sections.experience.label}
      title={<RichText>{home.sections.experience.title}</RichText>}
      note={home.sections.experience.note}
      more={{ label: "Full history and résumé", href: "/about/#experience" }}
    >
      <Rows>
        {experience.map((role) => (
          <RoleRow key={role.id} when={role.dates} title={role.title} org={role.org} text={role.short} />
        ))}
      </Rows>
    </OpenerSection>
  );
}
