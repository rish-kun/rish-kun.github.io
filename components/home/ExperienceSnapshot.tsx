import { home } from "@/content/site";
import { experience } from "@/content/experience";
import { RoleRow, Rows, Section } from "@/components/ui";

export function ExperienceSnapshot({ number }: { number: string }) {
  return (
    <Section
      id="experience"
      number={number}
      title={home.sections.experience.title}
      note={home.sections.experience.note}
      more={{ label: "Full history and résumé", href: "/about/#experience" }}
    >
      <Rows>
        {experience.map((role) => (
          <RoleRow key={role.id} when={role.dates} title={role.title} org={role.org} text={role.short} />
        ))}
      </Rows>
    </Section>
  );
}
