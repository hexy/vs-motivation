import { describe, it, expect } from "vitest";
import { rankForPoints, defaultRankTable, parseRankThresholds, type StyleRank } from "../domain/rankTable";

describe("rankForPoints with default table", () => {
  it.each(defaultRankTable)("returns $rank for $minPoints points", ({ rank, minPoints }: { rank: StyleRank; minPoints: number }) => {
    expect(rankForPoints(minPoints)).toBe(rank);
  });

  it("returns D for 0 points", () => {
    expect(rankForPoints(0)).toBe("D");
  });

  it("returns D for points below first threshold", () => {
    expect(rankForPoints(1)).toBe("D");
    expect(rankForPoints(49)).toBe("D");
  });

  it("returns C for 50 points", () => {
    expect(rankForPoints(50)).toBe("C");
  });

  it("returns SSS for 1000 or more", () => {
    expect(rankForPoints(1000)).toBe("SSS");
    expect(rankForPoints(2000)).toBe("SSS");
  });

  it("returns correct rank at boundaries", () => {
    expect(rankForPoints(49)).toBe("D");
    expect(rankForPoints(50)).toBe("C");
    expect(rankForPoints(119)).toBe("C");
    expect(rankForPoints(120)).toBe("B");
    expect(rankForPoints(249)).toBe("B");
    expect(rankForPoints(250)).toBe("A");
    expect(rankForPoints(449)).toBe("A");
    expect(rankForPoints(450)).toBe("S");
    expect(rankForPoints(699)).toBe("S");
    expect(rankForPoints(700)).toBe("SS");
    expect(rankForPoints(999)).toBe("SS");
    expect(rankForPoints(1000)).toBe("SSS");
  });
});

describe("rankForPoints with custom table", () => {
  const hardTable = [
    { rank: "D" as const, minPoints: 0 },
    { rank: "S" as const, minPoints: 10 },
    { rank: "SSS" as const, minPoints: 50 },
  ];

  it("uses custom thresholds", () => {
    expect(rankForPoints(5, hardTable)).toBe("D");
    expect(rankForPoints(10, hardTable)).toBe("S");
    expect(rankForPoints(49, hardTable)).toBe("S");
    expect(rankForPoints(50, hardTable)).toBe("SSS");
  });
});

describe("parseRankThresholds", () => {
  it("parses a record into sorted RankThreshold array", () => {
    const result = parseRankThresholds({ D: 0, C: 100, SSS: 500 });
    expect(result).toEqual([
      { rank: "D", minPoints: 0 },
      { rank: "C", minPoints: 100 },
      { rank: "SSS", minPoints: 500 },
    ]);
  });

  it("sorts by minPoints ascending regardless of input order", () => {
    const result = parseRankThresholds({ SSS: 500, D: 0, C: 100 });
    expect(result[0].rank).toBe("D");
    expect(result[1].rank).toBe("C");
    expect(result[2].rank).toBe("SSS");
  });

  it("filters out unknown rank keys", () => {
    const result = parseRankThresholds({ D: 0, X: 999 } as Record<string, number>);
    expect(result).toEqual([{ rank: "D", minPoints: 0 }]);
  });
});
