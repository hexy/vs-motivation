import * as vscode from "vscode";
import type { StyleAction } from "../domain/styleEngine";

export function classifyTextChange(
  change: vscode.TextDocumentContentChangeEvent,
  maxChangeSize: number
): StyleAction | undefined {
  const inserted = change.text.length;
  const deleted = change.rangeLength;

  if (inserted + deleted > maxChangeSize) {
    return undefined;
  }

  if (inserted > 0 && deleted === 0) {
    return { type: "input", charCount: inserted };
  }

  if (inserted === 0 && deleted > 0) {
    return { type: "delete", charCount: deleted };
  }

  if (inserted > 0 && deleted > 0) {
    return { type: "replace", inserted, deleted };
  }

  return undefined;
}
