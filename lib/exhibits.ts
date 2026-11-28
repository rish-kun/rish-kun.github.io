import type { Role } from "@/content/experience";
import { getProject, projectHref, type Metric } from "@/content/projects";

/** "32,714 µs" → 32714. For bar lengths only; the text shown is the source's. */
export const toNumber = (s: string) => Number(s.replace(/[^0-9.]/g, ""));

/**
 * The numbers for a role. Most roles carry their own; the fest-backend
 * role has none, so it borrows the sourced metrics of the project it
 * describes. Nothing is derived that is not already in content/.
 */
export function roleReceipts(role: Role): { items: { value: string; label: string }[]; href?: string; from?: string } {
  if (role.numbers?.length) return { items: role.numbers };
  if (role.id === "dvm-fest-backends") {
    const p = getProject("bits-fest-backend");
    if (p) return { items: p.metrics.map((m: Metric) => ({ value: m.value, label: m.label })), href: projectHref(p.slug), from: p.name };
  }
  return { items: [] };
}
