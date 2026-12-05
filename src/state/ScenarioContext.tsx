// One shared scenario for all pages. Owner: P1.
import { createContext, useContext, useState, type ReactNode } from 'react'
import { assumptions } from '../data'
import type { Scenario, ScenarioContextValue } from '../types'

const defaultScenario: Scenario = {
  mode: 'existing',
  clusterId: 'whitefield',
  itMW: 20,
  avgLoadPct: 0.7,
  freshwaterCapMLD: null,
  priority: 'water',
  liquidReady: false,
  // PLACEHOLDER prices from assumptions.json
  tariffRsPerKWh: assumptions.defaultTariffRsPerKWh,
  freshwaterRsPerKL: assumptions.defaultFreshwaterRsPerKL,
  treatedRsPerKL: assumptions.defaultTreatedRsPerKL,
  selectedPlantId: null,
  assumedTreatedSupplyMLD: null,
  treatedSharePct: 50,
  selectedOptionKey: null,
}

const ScenarioContext = createContext<ScenarioContextValue | null>(null)

export function ScenarioProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenario] = useState<Scenario>(defaultScenario)

  // Change only the fields passed in; keep the rest
  const update = (partial: Partial<Scenario>) =>
    setScenario((current) => ({ ...current, ...partial }))

  const reset = () => setScenario(defaultScenario)

  return (
    <ScenarioContext.Provider value={{ scenario, update, reset }}>
      {children}
    </ScenarioContext.Provider>
  )
}

export function useScenario() {
  const value = useContext(ScenarioContext)
  if (!value) throw new Error('useScenario must be used inside ScenarioProvider')
  return value
}
