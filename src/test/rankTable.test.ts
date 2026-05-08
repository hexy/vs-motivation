import { describe, it, expect } from "vitest";
import { rankForPoints, rankTable, type StyleRank } from "../domain/rankTable";

describe("rankForPoints", () => {
  it.each(rankTable)("returns $rank for $minPoints points", ({ rank, minPoints }: { rank: StyleRank; minPoints: number }) => {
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
