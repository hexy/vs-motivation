import * as vscode from "vscode";
import type { StyleEngineConfig } from "../domain/styleEngine";

export type DisplayMode = "statusBar" | "hud" | "both";

export interface ExtensionConfig extends StyleEngineConfig {
  enabled: boolean;
  displayMode: DisplayMode;
  maxChangeSize: number;
  resetOnFileChange: boolean;
}

export function readConfiguration(): ExtensionConfig {
  const config = vscode.workspace.getConfiguration("vsMotivation");

  return {
    enabled: config.get("enabled", true),
    displayMode: config.get<DisplayMode>("displayMode", "statusBar"),
    pointsPerChar: config.get("pointsPerChar", 1),
    deletePenaltyPerChar: config.get("deletePenaltyPerChar", 2),
    maxChangeSize: config.get("maxChangeSize", 120),
    resetOnFileChange: config.get("resetOnFileChange", false),
    maxPoints: config.get("maxPoints", 0),
  };
}
