// TEMPORARY mocks of useScenario (P1) and /src/ui (P2). Props here are my GUESS: agree them with P2.
import { useState } from "react";
import type { ReactNode } from "react";
import type { Range, Scenario } from "./types";

// Placeholder defaults. Real defaults come from P1's assumptions.json.
const DEFAULT: Scenario = {
  mode: "new-facility", clusterId: "whitefield", itMW: 20, avgLoadPct: 0.7,
  freshwaterConstraint: "medium", freshwaterCapMLD: null, priority: "balanced",
  liquidReady: false, tariffRsPerKWh: 8, freshwaterRsPerKL: 40, treatedRsPerKL: 20,
  selectedPlantId: null, assumedTreatedSupplyMLD: null, treatedSharePct: 50, selectedOptionKey: null,
};

// Mock hook: local state only. The real one is shared across pages through React context.
export function useScenario() {
  const [scenario, setScenario] = useState<Scenario>(DEFAULT);
  return {
    scenario,
    update: (partial: Partial<Scenario>) => setScenario((s) => ({ ...s, ...partial })),
    reset: () => setScenario(DEFAULT),
  };