import * as vscode from "vscode";
import type { StyleState } from "../domain/styleEngine";
import type { StylePresenter } from "./stylePresenter";
import type { StyleRank } from "../domain/rankTable";

const rankColors: Record<StyleRank, string | undefined> = {
  D: undefined,
  C: undefined,
  B: undefined,
  A: "#ff8800",
  S: "#aa66ff",
  SS: "#44aaff",
  SSS: "#ff4444",
};

export class StatusBarPresenter implements StylePresenter {
  private readonly item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);

  constructor() {
    this.item.command = "vsMotivation.showStats";
  }

  show(state: StyleState, enabled = true): void {
    if (!enabled) {
      this.item.text = "$(circle-slash) Style: OFF";
      this.item.tooltip = "VS Motivation is disabled";
      this.item.color = undefined;
      this.item.show();
      return;
    }

    this.item.text = `Style: ${state.rank} ${state.points} pts`;
    this.item.tooltip = `VS Motivation: combo ${state.combo}`;
    this.item.color = rankColors[state.rank];
    this.item.show();
  }

  dispose(): void {
    this.item.dispose();
  }
}
