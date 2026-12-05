// TEMPORARY copy of the shared types. Delete when P1 pushes /src/types.ts.
export type Range = { low: number; base: number; high: number };
export type MethodId = "evaporative" | "air-cooled" | "adiabatic" | "closed-loop";
export type WaterSource = "freshwater" | "treated";

export interface OptionResult {
  key: string; // `${methodId}|${source}`
  methodId: MethodId;
  source: WaterSource;
  feasible: boolean;
  rejectedReasons: string[];
  freshwaterLitresPerDay: Range;
  treatedLitresPerDay: Range;
  electricityMWhPerYear: Range;
  co2TonnesPerYear: Range;
  costRsPerYear: Range;
  wue: Range;
  pue: Range;
  meetsCap: boolean;
  score: number | null;
  rank: number | null;
}

export interface Scenario {
  mode: "existing" | "new-facility";
  clusterId: "whitefield" | "electronic-city" | "devanahalli";
  itMW: number;
  avgLoadPct: number; // FRACTION 0-1
  freshwaterConstraint: "low" | "medium" | "high";
  freshwaterCapMLD: number | null;
  priority: "water" | "balanced" | "cost";
  liquidReady: boolean;
  tariffRsPerKWh: number;
  freshwaterRsPerKL: number;
  treatedRsPerKL: number;
  selectedPlantId: string | null;
  assumedTreatedSupplyMLD: number | null;
  treatedSharePct: number;
  selectedOptionKey: string | null;
}