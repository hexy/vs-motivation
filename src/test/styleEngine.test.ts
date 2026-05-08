import { describe, it, expect } from "vitest";
import { applyStyleAction, applyDecay, initialStyleState, type StyleAction } from "../domain/styleEngine";
import type { StyleEngineConfig } from "../domain/styleEngine";

const defaultConfig: StyleEngineConfig = {
  pointsPerChar: 1,
  deletePenaltyPerChar: 2,
  maxPoints: 0,
};

describe("applyStyleAction", () => {
  it("returns initial state on reset", () => {
    const state = applyStyleAction(
      { points: 500, rank: "S", combo: 10, lastActionAt: 1000 },
      { type: "reset" },
      defaultConfig,
      2000
    );
    expect(state).toEqual({ points: 0, rank: "D", combo: 0, lastActionAt: 2000 });
  });

  describe("input", () => {
    const action: StyleAction = { type: "input", charCount: 1 };

    it("adds points per character", () => {
      const state = applyStyleAction(initialStyleState, action, defaultConfig);
      expect(state.points).toBe(1);
    });

    it("adds points with custom pointsPerChar", () => {
      const config: StyleEngineConfig = { pointsPerChar: 3, deletePenaltyPerChar: 2, maxPoints: 0 };
      const state = applyStyleAction(initialStyleState, { type: "input", charCount: 5 }, config);
      expect(state.points).toBe(15);
    });

    it("increments combo", () => {
      const state = applyStyleAction(initialStyleState, action, defaultConfig);
      expect(state.combo).toBe(1);
    });

    it("increments combo consecutively", () => {
      const afterFirst = applyStyleAction(initialStyleState, action, defaultConfig);
      const afterSecond = applyStyleAction(afterFirst, action, defaultConfig);
      expect(afterSecond.combo).toBe(2);
    });

    it("raises rank when points cross threshold", () => {
      const highPoints = applyStyleAction(initialStyleState, { type: "input", charCount: 1000 }, defaultConfig);
      expect(highPoints.rank).toBe("SSS");
    });
  });

  describe("delete", () => {
    it("removes points per deleted character", () => {
      const start = { ...initialStyleState, points: 100, rank: "B" as const, combo: 5 };
      const state = applyStyleAction(start, { type: "delete", charCount: 1 }, defaultConfig);
      expect(state.points).toBe(98);
    });

    it("uses custom deletePenaltyPerChar", () => {
      const config: StyleEngineConfig = { pointsPerChar: 1, deletePenaltyPerChar: 5, maxPoints: 0 };
      const start = { ...initialStyleState, points: 100, rank: "B" as const, combo: 5 };
      const state = applyStyleAction(start, { type: "delete", charCount: 2 }, config);
      expect(state.points).toBe(90);
    });

    it("does not go below 0", () => {
      const state = applyStyleAction(initialStyleState, { type: "delete", charCount: 10 }, defaultConfig);
      expect(state.points).toBe(0);
    });

    it("resets combo to 0", () => {
      const start = { ...initialStyleState, points: 100, rank: "B" as const, combo: 5 };
      const state = applyStyleAction(start, { type: "delete", charCount: 1 }, defaultConfig);
      expect(state.combo).toBe(0);
    });

    it("downgrades rank when points decrease", () => {
      const start = { points: 60, rank: "C" as const, combo: 3, lastActionAt: 0 };
      const state = applyStyleAction(start, { type: "delete", charCount: 20 }, defaultConfig);
      expect(state.rank).toBe("D");
    });
  });

  describe("replace", () => {
    it("adds inserted points and subtracts deleted points", () => {
      const state = applyStyleAction(initialStyleState, { type: "replace", inserted: 10, deleted: 5 }, defaultConfig);
      expect(state.points).toBe(0);
    });

    it("can result in net positive", () => {
      const state = applyStyleAction(initialStyleState, { type: "replace", inserted: 10, deleted: 1 }, defaultConfig);
      expect(state.points).toBe(8);
    });

    it("does not go below 0", () => {
      const state = applyStyleAction(initialStyleState, { type: "replace", inserted: 1, deleted: 10 }, defaultConfig);
      expect(state.points).toBe(0);
    });
  });

  describe("custom rank thresholds", () => {
    it("uses custom thresholds from config", () => {
      const customConfig: StyleEngineConfig = {
        pointsPerChar: 1,
        deletePenaltyPerChar: 2,
        maxPoints: 0,
        rankThresholds: [
          { rank: "D", minPoints: 0 },
          { rank: "SSS", minPoints: 5 },
        ],
      };
      const state = applyStyleAction(initialStyleState, { type: "input", charCount: 10 }, customConfig);
      expect(state.rank).toBe("SSS");
      expect(state.points).toBe(10);
    });
  });

  describe("maxPoints", () => {
    it("caps points at the configured maximum", () => {
      const capped: StyleEngineConfig = { pointsPerChar: 10, deletePenaltyPerChar: 2, maxPoints: 50 };
      const state = applyStyleAction(initialStyleState, { type: "input", charCount: 100 }, capped);
      expect(state.points).toBe(50);
    });

    it("does not cap when maxPoints is 0", () => {
      const state = applyStyleAction(initialStyleState, { type: "input", charCount: 100 }, defaultConfig);
      expect(state.points).toBe(100);
    });
  });

  describe("lastActionAt", () => {
    it("records custom timestamp", () => {
      const state = applyStyleAction(initialStyleState, { type: "input", charCount: 1 }, defaultConfig, 9999);
      expect(state.lastActionAt).toBe(9999);
    });

    it("defaults to Date.now()", () => {
      const before = Date.now();
      const state = applyStyleAction(initialStyleState, { type: "input", charCount: 1 }, defaultConfig);
      const after = Date.now();
      expect(state.lastActionAt).toBeGreaterThanOrEqual(before);
      expect(state.lastActionAt).toBeLessThanOrEqual(after);
    });
  });

  describe("applyDecay", () => {
    const decayConfig: StyleEngineConfig = {
      pointsPerChar: 1,
      deletePenaltyPerChar: 2,
      maxPoints: 0,
      decay: { enabled: true, idleDelay: 100, tickInterval: 50, pointsPerTick: 1, comboPerTick: 1 },
    };

    it("does not decay before idleDelay", () => {
      const start = { points: 100, rank: "B" as const, combo: 5, lastActionAt: 0 };
      const state = applyDecay(start, decayConfig, 50);
      expect(state).toEqual(start);
    });

    it("decays points and combo after idleDelay", () => {
      const start = { points: 100, rank: "B" as const, combo: 5, lastActionAt: 0 };
      const state = applyDecay(start, decayConfig, 250);
      expect(state.points).toBe(97);
      expect(state.combo).toBe(2);
    });

    it("does not go below 0", () => {
      const start = { points: 1, rank: "D" as const, combo: 0, lastActionAt: 0 };
      const state = applyDecay(start, decayConfig, 500);
      expect(state.points).toBe(0);
      expect(state.combo).toBe(0);
    });

    it("preserves lastActionAt so decay accumulates", () => {
      const start = { points: 100, rank: "B" as const, combo: 5, lastActionAt: 0 };
      const state = applyDecay(start, decayConfig, 300);
      expect(state.lastActionAt).toBe(0);
    });

    it("is a no-op when decay is disabled", () => {
      const noDecay: StyleEngineConfig = { ...decayConfig, decay: { ...decayConfig.decay!, enabled: false } };
      const start = { points: 100, rank: "B" as const, combo: 5, lastActionAt: 0 };
      const state = applyDecay(start, noDecay, 9999);
      expect(state).toEqual(start);
    });

    it("is a no-op when decay config is undefined", () => {
      const noDecay: StyleEngineConfig = { pointsPerChar: 1, deletePenaltyPerChar: 2, maxPoints: 0 };
      const start = { points: 100, rank: "B" as const, combo: 5, lastActionAt: 0 };
      const state = applyDecay(start, noDecay, 9999);
      expect(state).toEqual(start);
    });

    it("recalculates rank when points drop below threshold", () => {
      const start = { points: 55, rank: "C" as const, combo: 3, lastActionAt: 0 };
      const state = applyDecay(start, decayConfig, 200);
      expect(state.points).toBe(53);
      expect(state.rank).toBe("C");
      const state2 = applyDecay(start, decayConfig, 600);
      expect(state2.points).toBe(45);
      expect(state2.rank).toBe("D");
    });
  });
});
