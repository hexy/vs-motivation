export type StyleRank = "D" | "C" | "B" | "A" | "S" | "SS" | "SSS";

export interface RankThreshold {
  rank: StyleRank;
  minPoints: number;
}

export const rankTable: RankThreshold[] = [
  { rank: "D", minPoints: 0 },
  { rank: "C", minPoints: 50 },
  { rank: "B", minPoints: 120 },
  { rank: "A", minPoints: 250 },
  { rank: "S", minPoints: 450 },
  { rank: "SS", minPoints: 700 },
  { rank: "SSS", minPoints: 1000 }
];

export function rankForPoints(points: number): StyleRank {
  return rankTable.reduce<StyleRank>((current, threshold) => {
    return points >= threshold.minPoints ? threshold.rank : current;
  }, "D");
}
