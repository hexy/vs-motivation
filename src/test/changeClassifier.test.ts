import { describe, it, expect } from "vitest";
import { classifyTextChange } from "../vscode/changeClassifier";
import type * as vscode from "vscode";

function makeChange(text: string, rangeLength: number): Pick<vscode.TextDocumentContentChangeEvent, "text" | "rangeLength" | "range" | "rangeOffset"> {
  return { text, rangeLength, range: {} as any, rangeOffset: 0 };
}

describe("classifyTextChange", () => {
  const maxSize = 120;

  it("classifies insertion (rangeLength=0, text>0) as input", () => {
    const result = classifyTextChange(makeChange("a", 0), maxSize);
    expect(result).toEqual({ type: "input", charCount: 1 });
  });

  it("classifies multi-char insertion", () => {
    const result = classifyTextChange(makeChange("hello", 0), maxSize);
    expect(result).toEqual({ type: "input", charCount: 5 });
  });

  it("classifies deletion (text='', rangeLength>0) as delete", () => {
    const result = classifyTextChange(makeChange("", 1), maxSize);
    expect(result).toEqual({ type: "delete", charCount: 1 });
  });

  it("classifies multi-char deletion", () => {
    const result = classifyTextChange(makeChange("", 3), maxSize);
    expect(result).toEqual({ type: "delete", charCount: 3 });
  });

  it("classifies replace (text>0, rangeLength>0) as replace", () => {
    const result = classifyTextChange(makeChange("new", 3), maxSize);
    expect(result).toEqual({ type: "replace", inserted: 3, deleted: 3 });
  });

  it("returns undefined when change exceeds maxChangeSize", () => {
    const result = classifyTextChange(makeChange("a".repeat(200), 0), 120);
    expect(result).toBeUndefined();
  });

  it("returns undefined when total inserted+deleted exceeds maxChangeSize", () => {
    const result = classifyTextChange(makeChange("a".repeat(100), 100), 120);
    expect(result).toBeUndefined();
  });

  it("returns undefined for no-op change (text='', rangeLength=0)", () => {
    const result = classifyTextChange(makeChange("", 0), maxSize);
    expect(result).toBeUndefined();
  });
});
