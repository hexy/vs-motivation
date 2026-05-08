import * as vscode from "vscode";
import { readConfiguration } from "./config/configuration";
import { applyStyleAction } from "./domain/styleEngine";
import { SessionState } from "./state/sessionState";
import { StatusBarPresenter } from "./ui/statusBarPresenter";
import { HudPresenter } from "./ui/hudPresenter";
import { classifyTextChange } from "./vscode/changeClassifier";
import type { StylePresenter } from "./ui/stylePresenter";
import { defaultRankTable } from "./domain/rankTable";

export function activate(context: vscode.ExtensionContext): void {
  const session = new SessionState();
  const presenters: StylePresenter[] = [];

  function applyDisplayMode(): void {
    presenters.forEach((p) => p.dispose());
    presenters.length = 0;

    const config = readConfiguration();

    if (config.displayMode === "statusBar" || config.displayMode === "both") {
      presenters.push(new StatusBarPresenter());
    }
    if (config.displayMode === "hud" || config.displayMode === "both") {
      const hud = new HudPresenter(
        context,
        () => readConfiguration().rankThresholds ?? defaultRankTable,
        () => applyDisplayMode()
      );
      presenters.push(hud);
    }
  }

  const updateView = () => {
    const state = session.get();
    const enabled = session.enabled;
    presenters.forEach((p) => p.show(state, enabled));
  };

  applyDisplayMode();

  context.subscriptions.push(
    ...presenters,
    vscode.workspace.onDidChangeTextDocument((event) => {
      const config = readConfiguration();

      if (!session.enabled || !config.enabled || event.document !== vscode.window.activeTextEditor?.document) {
        return;
      }

      for (const change of event.contentChanges) {
        const action = classifyTextChange(change, config.maxChangeSize);

        if (action) {
          session.set(applyStyleAction(session.get(), action, config));
        }
      }

      updateView();
    }),
    vscode.window.onDidChangeActiveTextEditor(() => {
      const config = readConfiguration();
      if (config.resetOnFileChange) {
        session.reset(config);
        updateView();
      }
    }),
    vscode.commands.registerCommand("vsMotivation.resetStyle", () => {
      const config = readConfiguration();
      session.reset(config);
      updateView();
    }),
    vscode.commands.registerCommand("vsMotivation.toggle", () => {
      const enabled = session.toggle();
      updateView();
      void vscode.window.showInformationMessage(
        enabled ? "VS Motivation enabled" : "VS Motivation disabled"
      );
    }),
    vscode.commands.registerCommand("vsMotivation.showStats", () => {
      const state = session.get();
      void vscode.window.showInformationMessage(`Style ${state.rank}: ${state.points} pts, combo ${state.combo}`);
    })
  );

  updateView();
}

export function deactivate(): void {}
