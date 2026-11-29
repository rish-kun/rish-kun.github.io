/**
 * The round-10 design kit. Import from "@/components/kit". Every component
 * imports ./kit.css itself. Data and helpers live in lib/kit/.
 * Reference: docs/design/round10/kit/KIT.md.
 */
export { Icon, KIT_ICON_NAMES, type KitIconName } from "./Icon";
export { PageIcon } from "./PageIcon";
export { Chip, Chips } from "./Chip";
export { Unbroken } from "./Unbroken";
export { Cover, type CoverProps } from "./covers/Cover";
export { ProjectCover, DRAWN_PROJECTS, coverCaption } from "./covers/ProjectCover";
export {
  ResearchCover,
  ResearchShelfCover,
  SweepCover,
  LoopCover,
  ShelfCover,
  FallbackCover,
  type SweepSeries,
  type ShelfSheet,
} from "./covers/ResearchCovers";
export { TrackerFlow } from "./diagrams/TrackerFlow";
export { CachePipeline } from "./diagrams/CachePipeline";
export { DiagramFigure, type DiagramCaption, Node as DiagramNode, Join as DiagramJoin, StepNo } from "./diagrams/parts";
export { Atlas } from "./atlas/Atlas";
export { ProjectCard, ProjectCardGrid, ProjectChips, type ProjectCardProps } from "./ProjectCard";
export { Atmosphere, AtmosphereLayer, type AtmosphereLayerProps } from "./Atmosphere";
export {
  HUES,
  type Hue,
  type Look,
  projectLook,
  researchLook,
  pageIcon,
  lookOfProject,
  lookOfResearch,
  areaHue,
  typeHue,
  statusLook,
  hueClass,
} from "@/lib/kit/looks";
export { isBuildingNow, statusOf, type ProjectStatus } from "@/lib/kit/status";
