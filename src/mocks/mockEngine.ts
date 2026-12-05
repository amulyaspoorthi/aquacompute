// TEMPORARY mock of /src/engine. Same function names and signatures as the contract.
import type { MethodId, OptionResult, Range, Scenario, WaterSource } from "./types";

type Level = keyof Range; // "low" | "base" | "high"

// [low, high] ranges. Closed-loop is a PLACEHOLDER, not rigorously sourced.
const METHODS: Record<MethodId, { pue: [number, number]; wue: [number, number] }> = {
  evaporative: { pue: [1.15, 1.23], wue: [1.7, 2.8] },
  "air-cooled": { pue: [1.3, 1.6], wue: [0, 0] },
  adiabatic: { pue: [1.02, 1.32], wue: [0, 0.2] },
  "closed-loop": { pue: [1.1, 1.3], wue: [0.3, 0.5] },
};
const PUMPING_OVERHEAD = 0.05; // PLACEHOLDER
const GRID_FACTOR = 0.675; // tCO2/MWh (CEA 2025-26)

// Pick the low, base (midpoint) or high value of a pair
function pick(pair: [number, number], level: Level): number {
  if (level === "low") return pair[0];
  if (level === "high") return pair[1];
  return (pair[0] + pair[1]) / 2;
}

// Build a Range by running one calculation three times
function calc(f: (level: Level) => number): Range {
  return { low: f("low"), base: f("base"), high: f("high") };
}

export function evaluateOptions(s: Scenario): OptionResult[] {
  const itKWh = s.itMW * 1000 * 8760 * s.avgLoadPct; // IT energy per year
  const results: OptionResult[] = [];

  for (const methodId of Object.keys(METHODS) as MethodId[]) {
    for (const source of ["freshwater", "treated"] as WaterSource[]) {
      const m = METHODS[methodId];
      const treated = source === "treated";

      const waterL = calc((l) => (itKWh * pick(m.wue, l)) / 365); // litres/day
      const elec = calc((l) => ((itKWh * pick(m.pue, l)) / 1000) * (treated ? 1 + PUMPING_OVERHEAD : 1));
      const freshL = calc((l) => (treated ? 0 : waterL[l]));
      const treatedL = calc((l) => (treated ? waterL[l] : 0));
      const cost = calc(
        (l) =>
          elec[l] * 1000 * s.tariffRsPerKWh +
          ((freshL[l] * 365) / 1000) * s.freshwaterRsPerKL +
          ((treatedL[l] * 365) / 1000) * s.treatedRsPerKL
      );

      // Hard constraints: reject with a reason
      const demandMLD = waterL.base / 1e6;
      const reasons: string[] = [];
      if (methodId === "closed-loop" && !s.liquidReady) reasons.push("needs liquid-cooling-ready hardware");
      if (treated && s.assumedTreatedSupplyMLD === null) reasons.push("no treated-water supply assumed");
      if (treated && s.assumedTreatedSupplyMLD !== null && s.assumedTreatedSupplyMLD < demandMLD)
        reasons.push("assumed treated supply is below demand");
      const meetsCap = s.freshwaterCapMLD === null || freshL.base / 1e6 <= s.freshwaterCapMLD;
      if (!meetsCap) reasons.push("exceeds freshwater cap");

      results.push({
        key: `${methodId}|${source}`,
        methodId,
        source,
        feasible: reasons.length === 0,
        rejectedReasons: reasons,
        freshwaterLitresPerDay: freshL,
        treatedLitresPerDay: treatedL,
        electricityMWhPerYear: elec,
        co2TonnesPerYear: calc((l) => elec[l] * GRID_FACTOR),
        costRsPerYear: cost,
        wue: calc((l) => pick(m.wue, l)),
        pue: calc((l) => pick(m.pue, l)),
        meetsCap,
        score: null,
        rank: null,
      });
    }
  }
  return results;
}

// Min-max normalise a value between the smallest and largest of a list
function norm(v: number, all: number[]): number {
  const min = Math.min(...all);
  const max = Math.max(...all);
  return max === min ? 0 : (v - min) / (max - min);
}

export function rankOptions(results: OptionResult[], priority: Scenario["priority"]) {
  const W = { water: [0.6, 0.2, 0.2], balanced: [0.34, 0.33, 0.33], cost: [0.1, 0.2, 0.7] }[priority];
  const ok = results.filter((r) => r.feasible);
  const fw = ok.map((r) => r.freshwaterLitresPerDay.base);
  const co2 = ok.map((r) => r.co2TonnesPerYear.base);
  const cost = ok.map((r) => r.costRsPerYear.base);

  const scored = ok
    .map((r) => ({
      ...r,
      score:
        W[0] * norm(r.freshwaterLitresPerDay.base, fw) +
        W[1] * norm(r.co2TonnesPerYear.base, co2) +
        W[2] * norm(r.costRsPerYear.base, cost),
    }))
    .sort((a, b) => a.score - b.score)
    .map((r, i) => ({ ...r, rank: i + 1 }));

  return {
    ranked: [...scored, ...results.filter((r) => !r.feasible)],
    recommendation: scored[0] ?? null,
    explanation: { benefit: "(mock)", tradeoff: "(mock)", whyItWon: "(mock)", whatChangesWithPriority: "(mock)" },
  };
}

// WUE policy band in L/kWh, as reported in news coverage (UNVERIFIED)
const WUE_BAND = { min: 0.7, max: 1.3 };

export function wueBandStatus(wue: number): "below" | "inside" | "above" {
  if (wue < WUE_BAND.min) return "below";
  if (wue > WUE_BAND.max) return "above";
  return "inside";
}

// True when the option uses no on-site water
export function isZeroWater(wue: number): boolean {
  return wue === 0;
}