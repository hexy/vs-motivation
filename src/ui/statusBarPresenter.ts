import * as vscode from "vscode";
import type { StyleState } from "../domain/styleEngine";
import type { StylePresenter } from "./stylePresenter";

export class StatusBarPresenter implements StylePresenter {
  private readonly item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);

  constructor() {
    this.item.command = "vsMotivation.showStats";
  }

  show(state: StyleState): void {
    this.item.text = `Style: ${state.rank} ${state.points} pts`;
    this.item.tooltip = `VS Motivation: combo ${state.combo}`;
    this.item.show();
  }

  dispose(): void {
    this.item.dispose();
  }
}
