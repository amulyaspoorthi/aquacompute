// Shared types for AquaCompute. Owner: P1. Tell P1 before changing anything here.

// ---------- Basics ----------
export type Range = { low: number; base: number; high: number }
// Cooling data uses "mid"; engine results use "base" (the engine maps mid -> base)
export type DataRange = { low: number; mid: number; high: number }
export type LatLng = { lat: number; lng: number }

export type MethodId = 'evaporative' | 'air-cooled' | 'adiabatic' | 'closed-loop'
export type WaterSource = 'freshwater' | 'treated'
export type ClusterId = 'whitefield' | 'electronic-city' | 'devanahalli'
export type Priority = 'water' | 'balanced' | 'cost'
export type Mode = 'existing' | 'new-facility'
export type OptionKey = `${MethodId}|${WaterSource}`

// ---------- Data files (/src/data) ----------
export interface Cluster {
  id: ClusterId
  name: string
  lat: number
  lng: number
  estCapacityMW: number
  avgLoadPct: number // fraction 0-1
  assumedCoolingMix: Record<MethodId, number> // shares that add up to 1
  baselineKLD: Range
  stressLevel: 'high' | 'very-high'
  note: string
  verified: boolean
  sources: string[]
}

export interface Plant {
  id: string
  name: string
  lat: number
  lng: number
  capacityMLD: number
  status: 'existing' | 'proposed'
  treatmentLevel: string
  spareMLD: number | null // null = not known
  verified: boolean
  sources: string[]
}

export interface CoolingMethod {
  id: MethodId
  name: string
  pue: DataRange
  wue: DataRange // litres per kWh of IT energy
  requires: string
  notes: string
  verified: boolean
  sources: string[]
}

export interface Incentive {
  id: string
  label: string
  capLakhPerYear: number
  verified: boolean
}

// Source and status of one assumption, for the Sources modal
export interface AssumptionNote {
  id: string
  label: string
  source: string
  verified: boolean
}

export interface Assumptions {
  litresPerPersonPerDay: number
  personsPerHousehold: number
  bengaluruDeficitMLD: number
  bengaluruRequirementMLD: number
  gridEmissionFactorTCO2PerMWh: number
  wueBand: { min: number; max: number }
  baselineKLD: number
  baselineCaveat: string
  treatedPumpingOverheadPct: number // percent, e.g. 2 means 2%
  defaultTariffRsPerKWh: number
  defaultFreshwaterRsPerKL: number
  defaultTreatedRsPerKL: number
  incentives: Incentive[]
  notes: AssumptionNote[]
}

// ---------- Shared scenario (/src/state) ----------
export interface Scenario {
  mode: Mode
  clusterId: ClusterId
  itMW: number
  avgLoadPct: number // FRACTION 0-1, never 70
  freshwaterCapMLD: number | null // user-defined limit, not a regulation
  priority: Priority
  liquidReady: boolean
  tariffRsPerKWh: number
  freshwaterRsPerKL: number
  treatedRsPerKL: number
  selectedPlantId: string | null
  assumedTreatedSupplyMLD: number | null // scenario assumption, NOT verified supply
  treatedSharePct: number // 0-100
  selectedOptionKey: OptionKey | null
}

export interface ScenarioContextValue {
  scenario: Scenario
  update: (partial: Partial<Scenario>) => void
  reset: () => void
}

// ---------- Engine results ----------
export interface Savings {
  savedKLD: Range
  savedLitresPerYear: Range
  pctOfDeficit: Range // percent
  households: Range
}

export interface OptionResult {
  key: OptionKey
  methodId: MethodId
  source: WaterSource
  feasible: boolean
  rejectedReasons: string[]
  freshwaterLitresPerDay: Range
  treatedLitresPerDay: Range
  electricityMWhPerYear: Range
  co2TonnesPerYear: Range
  costRsPerYear: Range
  wue: Range
  pue: Range
  meetsCap: boolean
  score: number | null // lower is better; null if rejected
  rank: number | null
}

export interface Ranking {
  ranked: OptionResult[]
  recommendation: OptionResult | null
  explanation: {
    benefit: string
    tradeoff: string
    whyItWon: string
    whatChangesWithPriority: string
  }
}

export interface MatchStatus {
  capacityVsDemand: 'exceeds' | 'below'
  supplyStatus:
    | 'not-established'
    | 'scenario-assumption-covers-demand'
    | 'scenario-assumption-below-demand'
  text: string
}

export type BandStatus = 'below' | 'inside' | 'above'

export interface ScorecardRow {
  clusterId: ClusterId
  estimatedWue: Range // from the assumed cooling mix
  impliedWue: Range // from baseline, MW and load
  band: BandStatus // based on estimatedWue.base
  reportedWue: null
  gap: null
}

export interface ScarcityParams {
  startYear: number
  years: number
  demandMLD: number
  supplyMLD: number
  annualDemandGrowthPct: number // percent
}

export interface ScarcityPoint {
  year: number
  demandMLD: number
  supplyMLD: number
}

// ---------- Engine signatures (/src/engine/index.ts) ----------
export interface Engine {
  haversineKm: (a: LatLng, b: LatLng) => number
  nearestPlants: (cluster: Cluster, plants: Plant[], n: number) => { plant: Plant; distanceKm: number }[]
  householdsFromKLD: (kld: number) => number
  annualLitres: (kld: number) => number
  shareOfPlant: (kld: number, plantMLD: number) => number // fraction
  treatedWaterSavings: (baselineKLD: Range, sharePct: number) => Savings
  evaluateOptions: (scenario: Scenario) => OptionResult[]
  rankOptions: (results: OptionResult[], priority: Priority) => Ranking
  waterDemandMLD: (option: OptionResult) => number // base value, either source
  matchStatus: (demandMLD: number, plant: Plant, assumedSupplyMLD: number | null) => MatchStatus
  wueBandStatus: (wue: number) => BandStatus
  isZeroWater: (wue: number) => boolean
  impliedWue: (cluster: Cluster) => Range
  clusterWueEstimate: (cluster: Cluster) => Range
  scorecard: (clusters: Cluster[]) => ScorecardRow[]
  projectScarcity: (params: ScarcityParams) => ScarcityPoint[]
}