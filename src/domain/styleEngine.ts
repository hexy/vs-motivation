import { rankForPoints, defaultRankTable, type StyleRank, type RankThreshold } from "./rankTable";

export type StyleAction =
  | { type: "input"; charCount: number }
  | { type: "delete"; charCount: number }
  | { type: "replace"; inserted: number; deleted: number }
  | { type: "reset" };

export interface StyleState {
  points: number;
  rank: StyleRank;
  combo: number;
  lastActionAt: number;
}

export interface StyleEngineConfig {
  pointsPerChar: number;
  deletePenaltyPerChar: number;
  maxPoints: number;
  rankThresholds?: RankThreshold[];
}

export const initialStyleState: StyleState = {
  points: 0,
  rank: "D",
  combo: 0,
  lastActionAt: 0
};

export function applyStyleAction(
  state: StyleState,
  action: StyleAction,
  config: StyleEngineConfig,
  now = Date.now()
): StyleState {
  if (action.type === "reset") {
    return { ...initialStyleState, lastActionAt: now };
  }

  const delta = getPointDelta(action, config);
  const rawPoints = Math.max(0, state.points + delta);
  const points = config.maxPoints > 0 ? Math.min(rawPoints, config.maxPoints) : rawPoints;
  const table = config.rankThresholds ?? defaultRankTable;

  return {
    points,
    rank: rankForPoints(points, table),
    combo: action.type === "delete" ? 0 : state.combo + 1,
    lastActionAt: now
  };
}

function getPointDelta(action: Exclude<StyleAction, { type: "reset" }>, config: StyleEngineConfig): number {
  switch (action.type) {
    case "input":
      return action.charCount * config.pointsPerChar;
    case "delete":
      return -action.charCount * config.deletePenaltyPerChar;
    case "replace":
      return action.inserted * config.pointsPerChar - action.deleted * config.deletePenaltyPerChar;
  }
}
