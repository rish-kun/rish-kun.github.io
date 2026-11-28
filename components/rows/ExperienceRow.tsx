import type { Role } from "@/content/experience";
import { formatRange } from "@/content/experience";
import { Meta, Row } from "@/components/ui";

/** The one-line version of a role, used on Home. About shows the full version. */
export function ExperienceRow({ role }: { role: Role }) {
  return (
    <Row compact meta={<Meta>{formatRange(role)}</Meta>}>
      <h3>
        {role.title} <span>· {role.org}</span>
      </h3>
      <p>{role.snapshot}</p>
    </Row>
  );
}
