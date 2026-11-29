/**
 * How things look in the kit: one glyph and one hue per project, per
 * research entry and per site page, and the hue each area is drawn in.
 * Nothing here is a fact about the work; facts stay in content/.
 *
 * A project or entry without a line here still renders: it gets the
 * default glyph in grey.
 */
import type { ProjectArea } from "@/content/projects";
import type { ResearchStatus, ResearchType } from "@/content/research/schema";
import type { KitIconName } from "@/components/kit/Icon";

/** The eight hues. Each is a CSS palette (--kit-<hue>-0…3, -chip, -glow) defined in components/kit/kit.css. */
export const HUES = ["grey", "clay", "amber", "green", "teal", "blue", "violet", "rose"] as const;
export type Hue = (typeof HUES)[number];

export interface Look {
  icon: KitIconName;
  hue: Hue;
}

/** Keyed by the slugs in content/projects.ts. */
export const projectLook: Record<string, Look> = {
  "claude-tracker": { icon: "p-bars", hue: "clay" },
  "semantic-cache": { icon: "p-rows", hue: "teal" },
  "bits-fest-backend": { icon: "p-ticket", hue: "rose" },
  "university-admin-systems": { icon: "p-building", hue: "green" },
  "agent-harness": { icon: "p-loop", hue: "violet" },
  hushnote: { icon: "p-wave", hue: "blue" },
  dealproof: { icon: "p-check", hue: "amber" },
  openlane: { icon: "p-lane", hue: "grey" },
};

/** Keyed by the slugs in content/research/. */
export const researchLook: Record<string, Look> = {
  "evaluating-semantic-caching": { icon: "flask", hue: "teal" },
  "self-evolving-agent-harness": { icon: "note", hue: "violet" },
};

/** Site pages and contact routes. Plain pages carry no hue by default; pass one to PageIcon if a design wants it. */
export const pageIcon = {
  home: "home",
  now: "now",
  projects: "projects",
  research: "research",
  about: "about",
  resume: "resume",
  email: "mail",
  github: "github",
  linkedin: "linkedin",
} as const satisfies Record<string, KitIconName>;

export const DEFAULT_PROJECT_LOOK: Look = { icon: "file", hue: "grey" };
export const DEFAULT_RESEARCH_LOOK: Look = { icon: "note", hue: "grey" };

export const lookOfProject = (slug: string): Look => projectLook[slug] ?? DEFAULT_PROJECT_LOOK;
export const lookOfResearch = (slug: string): Look => researchLook[slug] ?? DEFAULT_RESEARCH_LOOK;

/** Chip colour by meaning: a hue is never decoration. */
export const areaHue: Record<ProjectArea, Hue> = {
  Backend: "blue",
  Infrastructure: "teal",
  "AI agents": "violet",
  "Developer tools": "amber",
  Apps: "rose",
};

export const typeHue: Record<ResearchType, Hue> = {
  study: "blue",
  experiment: "teal",
  notes: "amber",
  paper: "violet",
};

export const statusLook: Record<ResearchStatus, { hue: Hue; mark: "dot" | "ring" }> = {
  "in-progress": { hue: "amber", mark: "dot" },
  "working-notes": { hue: "grey", mark: "ring" },
  published: { hue: "green", mark: "dot" },
  archived: { hue: "grey", mark: "dot" },
};

/** The class that puts a hue's palette on --k0…--k3, --kb, --kt and --kg. */
export const hueClass = (hue: Hue) => `kh-${hue}`;
