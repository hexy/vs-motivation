import * as vscode from "vscode";
import type { StyleEngineConfig } from "../domain/styleEngine";
import { parseRankThresholds, defaultRankTable } from "../domain/rankTable";

export type DisplayMode = "statusBar" | "hud" | "both";

export interface ExtensionConfig extends StyleEngineConfig {
  enabled: boolean;
  displayMode: DisplayMode;
  maxChangeSize: number;
  resetOnFileChange: boolean;
}

export function readConfiguration(): ExtensionConfig {
  const config = vscode.workspace.getConfiguration("vsMotivation");

  const rawThresholds = config.get<Record<string, number>>("rankThresholds", {});
  const rankThresholds = Object.keys(rawThresholds).length > 0
    ? parseRankThresholds(rawThresholds)
    : defaultRankTable;

  return {
    enabled: config.get("enabled", true),
    displayMode: config.get<DisplayMode>("displayMode", "statusBar"),
    pointsPerChar: config.get("pointsPerChar", 1),
    deletePenaltyPerChar: config.get("deletePenaltyPerChar", 2),
    maxChangeSize: config.get("maxChangeSize", 120),
    resetOnFileChange: config.get("resetOnFileChange", false),
    maxPoints: config.get("maxPoints", 0),
    rankThresholds,
  };
}
