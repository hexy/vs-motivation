import * as vscode from "vscode";
import { readConfiguration } from "./config/configuration";
import { applyStyleAction, applyDecay } from "./domain/styleEngine";
import { SessionState } from "./state/sessionState";
import { StatusBarPresenter } from "./ui/statusBarPresenter";
import { HudPresenter } from "./ui/hudPresenter";
import { EditorDecorationPresenter } from "./ui/editorDecorationPresenter";
import { classifyTextChange } from "./vscode/changeClassifier";
import type { StylePresenter } from "./ui/stylePresenter";
import { defaultRankTable } from "./domain/rankTable";

export function activate(context: vscode.ExtensionContext): void {
  const session = new SessionState();
  const presenters: StylePresenter[] = [];
  let decayTimer: ReturnType<typeof setInterval> | undefined;

  function clearDecayTimer(): void {
    if (decayTimer !== undefined) {
      clearInterval(decayTimer);
      decayTimer = undefined;
    }
  }

  function setupDecayTimer(): void {
    clearDecayTimer();
    const config = readConfiguration();
    if (config.decay?.enabled) {
      decayTimer = setInterval(() => {
        const cfg = readConfiguration();
        const current = session.get();
        const decayed = applyDecay(current, cfg);
        if (decayed !== current) {
          session.set(decayed);
          updateView();
        }
      }, Math.min(config.decay.tickInterval, 1000));
    }
  }

  function applyDisplayMode(): void {
    presenters.forEach((p) => p.dispose());
    presenters.length = 0;

    const config = readConfiguration();

    const showStatusBar = config.displayMode === "statusBar" || config.displayMode === "both" || config.displayMode === "full";
    const showHud = config.displayMode === "hud" || config.displayMode === "both" || config.displayMode === "full";
    const showDecor = config.displayMode === "full" || config.editorDecoration;

    if (showStatusBar) presenters.push(new StatusBarPresenter());
    if (showHud) {
      presenters.push(new HudPresenter(
        context,
        () => readConfiguration().rankThresholds ?? defaultRankTable,
        () => applyDisplayMode()
      ));
    }
    if (showDecor) presenters.push(new EditorDecorationPresenter());
  }

  const updateView = () => {
    const state = session.get();
    const enabled = session.enabled;
    presenters.forEach((p) => p.show(state, enabled));
  };

  applyDisplayMode();
  setupDecayTimer();

  context.subscriptions.push(
    ...presenters,
    { dispose: clearDecayTimer },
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
      } else {
        updateView();
      }
    }),
    vscode.window.onDidChangeTextEditorSelection(() => {
      if (readConfiguration().editorDecoration || readConfiguration().displayMode === "full") {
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
