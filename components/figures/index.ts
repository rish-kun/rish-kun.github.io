/** Project figures, keyed by project slug so pages can look one up. */
import type { ComponentType } from "react";
import { BoundaryFigure } from "./BoundaryFigure";
import { LookupFigure } from "./LookupFigure";
import { ScanFigure } from "./ScanFigure";
import { TurnFigure } from "./TurnFigure";

export { BoundaryFigure, LookupFigure, ScanFigure, TurnFigure };

type FigureComponent = ComponentType<{ label?: string; className?: string }>;

export const projectFigures: Record<string, FigureComponent> = {
  "claude-tracker": BoundaryFigure,
  "semantic-cache": ScanFigure,
};

/** The "how it works" diagram on a project's own page. */
export const projectDiagrams: Record<string, FigureComponent> = {
  "claude-tracker": TurnFigure,
  "semantic-cache": LookupFigure,
};
