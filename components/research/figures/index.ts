/**
 * Research figures, keyed by the name a body block uses:
 *   { kind: "figure", figure: "cluster", caption: "…" }
 * To add one, write a component here and register it below.
 */
import type { ComponentType } from "react";
import { LoopFigure, TrustFigure } from "./AgentHarnessFigures";
import { ClusterFigure, ScanGridFigure, SplitFigure } from "./SemanticCacheFigures";

export const researchFigures: Record<string, ComponentType> = {
  cluster: ClusterFigure,
  split: SplitFigure,
  scan: ScanGridFigure,
  loop: LoopFigure,
  trust: TrustFigure,
};
