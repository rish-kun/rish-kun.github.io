/** Project figures, keyed by project slug so pages can look one up. */
import type { ComponentType } from "react";
import { BoundaryFigure } from "./BoundaryFigure";
import { ScanFigure } from "./ScanFigure";

export { BoundaryFigure, ScanFigure };

export const projectFigures: Record<string, ComponentType<{ label?: string; className?: string }>> = {
  "claude-tracker": BoundaryFigure,
  "semantic-cache": ScanFigure,
};
