import * as vscode from "vscode";
import { readConfiguration } from "./config/configuration";
import { applyStyleAction } from "./domain/styleEngine";
import { SessionState } from "./state/sessionState";
import { StatusBarPresenter } from "./ui/statusBarPresenter";
import { classifyTextChange } from "./vscode/changeClassifier";

export function activate(context: vscode.ExtensionContext): void {
  const session = new SessionState();
  const presenter = new StatusBarPresenter();

  const updateView = () => presenter.show(session.get());

  context.subscriptions.push(
    presenter,
    vscode.workspace.onDidChangeTextDocument((event) => {
      const config = readConfiguration();

      if (!config.enabled || event.document !== vscode.window.activeTextEditor?.document) {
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
    vscode.commands.registerCommand("vsMotivation.resetStyle", () => {
      const config = readConfiguration();
      session.set(applyStyleAction(session.get(), { type: "reset" }, config));
      updateView();
    }),
    vscode.commands.registerCommand("vsMotivation.toggle", () => {
      void vscode.window.showInformationMessage("VS Motivation toggle is reserved for the next implementation pass.");
    }),
    vscode.commands.registerCommand("vsMotivation.showStats", () => {
      const state = session.get();
      void vscode.window.showInformationMessage(`Style ${state.rank}: ${state.points} pts, combo ${state.combo}`);
    })
  );

  updateView();
}

export function deactivate(): void {}
