export type StyleRank = "D" | "C" | "B" | "A" | "S" | "SS" | "SSS";

export interface RankThreshold {
  rank: StyleRank;
  minPoints: number;
}

export const defaultRankTable: RankThreshold[] = [
  { rank: "D", minPoints: 0 },
  { rank: "C", minPoints: 50 },
  { rank: "B", minPoints: 120 },
  { rank: "A", minPoints: 250 },
  { rank: "S", minPoints: 450 },
  { rank: "SS", minPoints: 700 },
  { rank: "SSS", minPoints: 1000 }
];

const rankOrder: StyleRank[] = ["D", "C", "B", "A", "S", "SS", "SSS"];

export function parseRankThresholds(raw: Record<string, number>): RankThreshold[] {
  return rankOrder
    .filter((r) => r in raw)
    .map((rank) => ({ rank, minPoints: raw[rank] }))
    .sort((a, b) => a.minPoints - b.minPoints);
}

export function getRankLevel(rank: StyleRank): number {
  const idx = rankOrder.indexOf(rank);
  return idx === -1 ? 0 : idx;
}

export function computeProgress(points: number, currentRank: StyleRank, table: RankThreshold[]): number {
  const idx = table.findIndex((t) => t.rank === currentRank);
  if (idx === -1 || idx >= table.length - 1) return 100;
  const current = table[idx].minPoints;
  const next = table[idx + 1].minPoints;
  const range = next - current;
  if (range <= 0) return 100;
  return Math.min(100, Math.max(0, ((points - current) / range) * 100));
}

export function rankForPoints(points: number, table: RankThreshold[] = defaultRankTable): StyleRank {
  return table.reduce<StyleRank>((current, threshold) => {
    return points >= threshold.minPoints ? threshold.rank : current;
  }, "D");
}
