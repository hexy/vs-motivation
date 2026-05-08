import { rankForPoints, defaultRankTable, getRankLevel, type StyleRank, type RankThreshold } from "./rankTable";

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

export interface DecayConfig {
  enabled: boolean;
  idleDelay: number;
  tickInterval: number;
  ratePerSec: number;
}

export interface StyleEngineConfig {
  pointsPerChar: number;
  deletePenaltyPerChar: number;
  maxPoints: number;
  rankThresholds?: RankThreshold[];
  decay?: DecayConfig;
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

export function applyDecay(
  state: StyleState,
  config: StyleEngineConfig,
  now = Date.now()
): StyleState {
  const decay = config.decay;
  if (!decay || !decay.enabled) return state;

  const idleTime = now - state.lastActionAt;
  if (idleTime < decay.idleDelay) return state;

  const ticks = (idleTime - decay.idleDelay) / decay.tickInterval;
  if (ticks <= 0) return state;

  const level = getRankLevel(state.rank) + 1;
  const decayPerTick = decay.ratePerSec * level * (decay.tickInterval / 1000);

  const points = Math.max(0, state.points - ticks * decayPerTick);
  const combo = Math.max(0, state.combo - ticks * decayPerTick);

  return {
    points,
    rank: rankForPoints(points, config.rankThresholds ?? defaultRankTable),
    combo,
    lastActionAt: state.lastActionAt,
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
