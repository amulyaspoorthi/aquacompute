import { createContext, useContext, useState, type ReactNode } from "react";

// TEMPORARY MOCK. Same shape as the Scenario in the repo contract.
// When P1 pushes /src/state/ScenarioContext.tsx, delete this file
// and change the import line in each file that uses it.
export interface Scenario {
  mode: "existing" | "new-facility";
  clusterId: "whitefield" | "electronic-city" | "devanahalli";
  itMW: number;
  avgLoadPct: number; // FRACTION 0-1, never 70
  freshwaterConstraint: "low" | "medium" | "high";
  freshwaterCapMLD: number | null;
  priority: "water" | "balanced" | "cost";
  liquidReady: boolean;
  tariffRsPerKWh: number;
  freshwaterRsPerKL: number;
  treatedRsPerKL: number;
  selectedPlantId: string | null;
  assumedTreatedSupplyMLD: number | null;
  treatedSharePct: number; // 0-100
  selectedOptionKey: string | null; // "methodId|source"
}

export const defaultScenario: Scenario = {
  mode: "existing",
  clusterId: "whitefield",
  itMW: 20,
  avgLoadPct: 0.7,
  freshwaterConstraint: "medium",
  freshwaterCapMLD: null,
  priority: "balanced",
  liquidReady: false,
  tariffRsPerKWh: 0, // mock only: the real placeholder is P1's
  freshwaterRsPerKL: 0, // mock only
  treatedRsPerKL: 0, // mock only
  selectedPlantId: null,
  assumedTreatedSupplyMLD: null,
  treatedSharePct: 50,
  selectedOptionKey: null,
};

interface Ctx {
  scenario: Scenario;
  update: (partial: Partial<Scenario>) => void;
  reset: () => void;
}

const ScenarioCtx = createContext<Ctx | null>(null);

// Shared state, so every component sees the same scenario.
export function ScenarioProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenario] = useState<Scenario>(defaultScenario);

  const value: Ctx = {
    scenario,
    update: (partial) => setScenario((s) => ({ ...s, ...partial })),
    reset: () => setScenario(defaultScenario),
  };

  return <ScenarioCtx.Provider value={value}>{children}</ScenarioCtx.Provider>;
}

export function useScenario(): Ctx {
  const ctx = useContext(ScenarioCtx);
  if (!ctx) throw new Error("useScenario must be used inside ScenarioProvider");
  return ctx;
}