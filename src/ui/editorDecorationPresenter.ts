import * as vscode from "vscode";
import type { StyleState } from "../domain/styleEngine";
import type { StylePresenter } from "./stylePresenter";
import type { StyleRank } from "../domain/rankTable";

const rankColors: Record<StyleRank, string> = {
  D: "#ffffff22",
  C: "#44aaff22",
  B: "#44dd4422",
  A: "#ff880022",
  S: "#cc66ff22",
  SS: "#44aaff22",
  SSS: "#ff444422",
};

export class EditorDecorationPresenter implements StylePresenter {
  private decoration: vscode.TextEditorDecorationType | undefined;

  show(state: StyleState, _enabled?: boolean): void {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    this.decoration?.dispose();

    this.decoration = vscode.window.createTextEditorDecorationType({
      isWholeLine: true,
      backgroundColor: rankColors[state.rank],
      overviewRulerColor: rankColors[state.rank].replace("22", "88"),
      overviewRulerLane: vscode.OverviewRulerLane.Right,
    });

    const line = editor.document.lineAt(editor.selection.active.line);
    editor.setDecorations(this.decoration, [{ range: line.range }]);
  }

  dispose(): void {
    this.decoration?.dispose();
  }
}
