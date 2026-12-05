// AquaCompute engine: pure functions, no AI, same input gives same output. Owner: P1.
import { assumptions, coolingMethods } from '../data'
import type {
  BandStatus, Cluster, DataRange, Engine, LatLng, MatchStatus, OptionResult, Plant,
  Priority, Range, Ranking, Savings, ScarcityParams, ScarcityPoint, Scenario, ScorecardRow,
  WaterSource,
} from '../types'

const HOURS_PER_YEAR = 8760
const DAYS_PER_YEAR = 365

// Ranking weights (lower score is better). Show these on screen.
export const WEIGHTS: Record<Priority, { water: number; co2: number; cost: number }> = {
  water: { water: 0.6, co2: 0.2, cost: 0.2 },
  balanced: { water: 0.34, co2: 0.33, cost: 0.33 },
  cost: { water: 0.1, co2: 0.2, cost: 0.7 },
}

// ---------- Small helpers ----------

// Apply the same calculation to low, base and high
function mapRange(r: Range, fn: (x: number) => number): Range {
  return { low: fn(r.low), base: fn(r.base), high: fn(r.high) }
}

// Data files say "mid", results say "base"
function toRange(d: DataRange): Range {
  return { low: d.low, base: d.mid, high: d.high }
}

function itEnergyKWhPerYear(itMW: number, avgLoadPct: number) {
  return itMW * 1000 * HOURS_PER_YEAR * avgLoadPct // avgLoadPct is a fraction
}

// ---------- Distance ----------

// Straight-line distance, not pipeline length
export function haversineKm(a: LatLng, b: LatLng) {
  const rad = (deg: number) => (deg * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

export function nearestPlants(cluster: Cluster, plants: Plant[], n: number) {
  return plants
    .map((plant) => ({ plant, distanceKm: haversineKm(cluster, plant) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, n)
}

// ---------- Top-down (existing clusters) ----------

export function householdsFromKLD(kld: number) {
  const litresPerHousehold = assumptions.litresPerPersonPerDay * assumptions.personsPerHousehold
  return (kld * 1000) / litresPerHousehold
}

export function annualLitres(kld: number) {
  return kld * 1000 * DAYS_PER_YEAR
}

export function shareOfPlant(kld: number, plantMLD: number) {
  return plantMLD > 0 ? kld / (plantMLD * 1000) : 0
}

export function treatedWaterSavings(baselineKLD: Range, sharePct: number): Savings {
  const share = Math.min(Math.max(sharePct, 0), 100) / 100
  const savedKLD = mapRange(baselineKLD, (kld) => kld * share)
  return {
    savedKLD,
    savedLitresPerYear: mapRange(savedKLD, annualLitres),
    pctOfDeficit: mapRange(savedKLD, (kld) => (kld / 1000 / assumptions.bengaluruDeficitMLD) * 100),
    households: mapRange(savedKLD, householdsFromKLD),
  }
}

// ---------- Bottom-up (hypothetical new facility) ----------

export function evaluateOptions(scenario: Scenario): OptionResult[] {
  const itKWh = itEnergyKWhPerYear(scenario.itMW, scenario.avgLoadPct)
  const sources: WaterSource[] = ['freshwater', 'treated']
  const zero: Range = { low: 0, base: 0, high: 0 }

  return coolingMethods.flatMap((method) =>
    sources.map((source): OptionResult => {
      const treated = source === 'treated'
      const wue = toRange(method.wue)
      const pue = toRange(method.pue)
      // Treated water needs some extra pumping electricity
      const pumping = treated ? 1 + assumptions.treatedPumpingOverheadPct / 100 : 1

      const waterPerDay = mapRange(wue, (w) => (itKWh * w) / DAYS_PER_YEAR)
      const freshwaterLitresPerDay = treated ? zero : waterPerDay
      const treatedLitresPerDay = treated ? waterPerDay : zero

      const electricityMWhPerYear = mapRange(pue, (p) => (itKWh * p * pumping) / 1000)
      const co2TonnesPerYear = mapRange(
        electricityMWhPerYear,
        (mwh) => mwh * assumptions.gridEmissionFactorTCO2PerMWh,
      )

      const pricePerKL = treated ? scenario.treatedRsPerKL : scenario.freshwaterRsPerKL
      const cost = (level: keyof Range) =>
        electricityMWhPerYear[level] * 1000 * scenario.tariffRsPerKWh +
        ((waterPerDay[level] * DAYS_PER_YEAR) / 1000) * pricePerKL // litres -> kL
      const costRsPerYear = { low: cost('low'), base: cost('base'), high: cost('high') }

      // Hard constraints
      const rejectedReasons: string[] = []
      if (method.id === 'closed-loop' && !scenario.liquidReady) {
        rejectedReasons.push('Hardware is not liquid-cooling-ready')
      }
      if (treated) {
        const demandMLD = waterPerDay.base / 1_000_000
        if (demandMLD === 0) {
          rejectedReasons.push('No on-site water to switch to treated water')
        } else if (scenario.assumedTreatedSupplyMLD === null) {
          rejectedReasons.push('No treated-water supply assumed')
        } else if (scenario.assumedTreatedSupplyMLD < demandMLD) {
          rejectedReasons.push(`Assumed treated supply is below demand (${demandMLD.toFixed(2)} MLD)`)
        }
      }
      const meetsCap =
        scenario.freshwaterCapMLD === null ||
        freshwaterLitresPerDay.base / 1_000_000 <= scenario.freshwaterCapMLD
      if (!meetsCap) rejectedReasons.push('Freshwater use exceeds your scenario cap')

      return {
        key: `${method.id}|${source}`,
        methodId: method.id,
        source,
        feasible: rejectedReasons.length === 0,
        rejectedReasons,
        freshwaterLitresPerDay,
        treatedLitresPerDay,
        electricityMWhPerYear,
        co2TonnesPerYear,
        costRsPerYear,
        wue,
        pue,
        meetsCap,
        score: null,
        rank: null,
      }
    }),
  )
}

// Score feasible options and sort them. Rejected ones go last, unscored.
function scoreOptions(results: OptionResult[], priority: Priority): OptionResult[] {
  const feasible = results.filter((r) => r.feasible)
  const rejected = results.filter((r) => !r.feasible)

  // Min-max normalise: best = 0, worst = 1
  const normalise = (pick: (r: OptionResult) => number) => {
    const values = feasible.map(pick)
    const min = Math.min(...values)
    const max = Math.max(...values)
    return (r: OptionResult) => (max === min ? 0 : (pick(r) - min) / (max - min))
  }
  const water = normalise((r) => r.freshwaterLitresPerDay.base)
  const co2 = normalise((r) => r.co2TonnesPerYear.base)
  const cost = normalise((r) => r.costRsPerYear.base)
  const w = WEIGHTS[priority]

  const scored = feasible
    .map((r) => ({ ...r, score: w.water * water(r) + w.co2 * co2(r) + w.cost * cost(r) }))
    .sort((a, b) => a.score - b.score)
    .map((r, i) => ({ ...r, rank: i + 1 }))

  return [...scored, ...rejected.map((r) => ({ ...r, score: null, rank: null }))]
}

function optionName(option: OptionResult) {
  const method = coolingMethods.find((m) => m.id === option.methodId)!
  return `${method.name} with ${option.source === 'treated' ? 'treated water' : 'freshwater'}`
}

// "12% more electricity" / "5% less cost" / "the same cost"
function compare(value: number, reference: number, label: string) {
  if (reference === 0) return `the same ${label}`
  const pct = ((value - reference) / reference) * 100
  if (Math.abs(pct) < 0.05) return `the same ${label}`
  return `${Math.abs(pct).toFixed(1)}% ${pct > 0 ? 'more' : 'less'} ${label}`
}

export function rankOptions(results: OptionResult[], priority: Priority): Ranking {
  const ranked = scoreOptions(results, priority)
  const best = ranked[0]?.feasible ? ranked[0] : null

  if (!best) {
    return {
      ranked,
      recommendation: null,
      explanation: {
        benefit: 'No option meets all the constraints.',
        tradeoff: '',
        whyItWon: '',
        whatChangesWithPriority: 'Priority cannot override a hard constraint. Check the rejection reasons.',
      },
    }
  }

  // Compare against the conventional setup: evaporative cooling on freshwater
  const reference = results.find((r) => r.key === 'evaporative|freshwater')!
  const avoidedKLD = (reference.freshwaterLitresPerDay.base - best.freshwaterLitresPerDay.base) / 1000
  const benefit =
    avoidedKLD > 0
      ? `Avoids about ${Math.floor(householdsFromKLD(avoidedKLD)).toLocaleString('en-IN')} households' worth of freshwater demand: ${Math.round(avoidedKLD).toLocaleString('en-IN')} KLD less than evaporative cooling on freshwater (estimate).`
      : 'No freshwater reduction against evaporative cooling on freshwater.'
  const tradeoff = `Against evaporative on freshwater: ${compare(best.electricityMWhPerYear.base, reference.electricityMWhPerYear.base, 'electricity')} and ${compare(best.costRsPerYear.base, reference.costRsPerYear.base, 'cost')} (placeholder prices).`

  const feasible = ranked.filter((r) => r.feasible)
  const w = WEIGHTS[priority]
  let whyItWon = `Lowest weighted score of ${feasible.length} feasible options (freshwater ${w.water}, CO2 ${w.co2}, cost ${w.cost}).`
  const bestOnWater = feasible.every((r) => best.freshwaterLitresPerDay.base <= r.freshwaterLitresPerDay.base)
  const bestOnPower = feasible.every((r) => best.electricityMWhPerYear.base <= r.electricityMWhPerYear.base)
  if (bestOnWater && bestOnPower) {
    whyItWon += ' It is also the best feasible option on both freshwater and electricity.'
  }

  const others = (Object.keys(WEIGHTS) as Priority[])
    .filter((p) => p !== priority)
    .map((p) => `${p}: ${optionName(scoreOptions(results, p)[0])}`)

  return {
    ranked,
    recommendation: best,
    explanation: {
      benefit,
      tradeoff,
      whyItWon,
      whatChangesWithPriority: `Winner under other priorities. ${others.join('; ')}.`,
    },
  }
}

// ---------- Water Finder matching ----------

export function waterDemandMLD(option: OptionResult) {
  return (option.freshwaterLitresPerDay.base + option.treatedLitresPerDay.base) / 1_000_000
}

// Capacity is NOT spare water, so never say the water is "available"
export function matchStatus(
  demandMLD: number,
  plant: Plant,
  assumedSupplyMLD: number | null,
): MatchStatus {
  const capacityVsDemand = plant.capacityMLD >= demandMLD ? 'exceeds' : 'below'
  const supplyStatus =
    assumedSupplyMLD === null
      ? 'not-established'
      : assumedSupplyMLD >= demandMLD
        ? 'scenario-assumption-covers-demand'
        : 'scenario-assumption-below-demand'
  const supplyText = {
    'not-established': 'Supply not established.',
    'scenario-assumption-covers-demand': 'Your assumed supply covers the demand (not verified).',
    'scenario-assumption-below-demand': 'Your assumed supply is below the demand.',
  }[supplyStatus]
  const capacityText = `${plant.status === 'proposed' ? 'Proposed' : 'Plant'} capacity ${capacityVsDemand === 'exceeds' ? 'exceeds' : 'is below'} the demand.`
  return { capacityVsDemand, supplyStatus, text: `${capacityText} ${supplyText}` }
}

// ---------- WUE and scorecard ----------

export function wueBandStatus(wue: number): BandStatus {
  if (wue < assumptions.wueBand.min) return 'below'
  if (wue > assumptions.wueBand.max) return 'above'
  return 'inside'
}

export function isZeroWater(wue: number) {
  return wue === 0
}

// WUE implied by the top-down baseline: yearly water / yearly IT energy
export function impliedWue(cluster: Cluster): Range {
  const itKWh = itEnergyKWhPerYear(cluster.estCapacityMW, cluster.avgLoadPct)
  return mapRange(cluster.baselineKLD, (kld) => (itKWh > 0 ? annualLitres(kld) / itKWh : 0))
}

// Weighted average WUE of the assumed cooling mix
export function clusterWueEstimate(cluster: Cluster): Range {
  const weighted = (level: keyof DataRange) =>
    coolingMethods.reduce((sum, m) => sum + m.wue[level] * cluster.assumedCoolingMix[m.id], 0)
  return { low: weighted('low'), base: weighted('mid'), high: weighted('high') }
}

// Highest estimated WUE first
export function scorecard(clusters: Cluster[]): ScorecardRow[] {
  return clusters
    .map((cluster): ScorecardRow => {
      const estimatedWue = clusterWueEstimate(cluster)
      return {
        clusterId: cluster.id,
        estimatedWue,
        impliedWue: impliedWue(cluster),
        band: wueBandStatus(estimatedWue.base),
        reportedWue: null,
        gap: null,
      }
    })
    .sort((a, b) => b.estimatedWue.base - a.estimatedWue.base)
}

// ---------- Scarcity line (illustrative, not a forecast) ----------

export function projectScarcity(params: ScarcityParams): ScarcityPoint[] {
  return Array.from({ length: params.years }, (_, i) => ({
    year: params.startYear + i,
    demandMLD: params.demandMLD * (1 + params.annualDemandGrowthPct / 100) ** i,
    supplyMLD: params.supplyMLD,
  }))
}

// Type check: every function matches the signatures in types.ts
export const engine: Engine = {
  haversineKm, nearestPlants, householdsFromKLD, annualLitres, shareOfPlant, treatedWaterSavings,
  evaluateOptions, rankOptions, waterDemandMLD, matchStatus, wueBandStatus, isZeroWater,
  impliedWue, clusterWueEstimate, scorecard, projectScarcity,
}
