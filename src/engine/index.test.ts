// Hand-calculated checks for the engine
import { describe, expect, it } from 'vitest'
import { clusters } from '../data'
import type { OptionResult, Range, Scenario } from '../types'
import * as e from './index'

const scenario: Scenario = {
  mode: 'new-facility', clusterId: 'whitefield', itMW: 20, avgLoadPct: 0.7,
  freshwaterCapMLD: null, priority: 'water', liquidReady: false,
  tariffRsPerKWh: 8, freshwaterRsPerKL: 90, treatedRsPerKL: 40,
  selectedPlantId: null, assumedTreatedSupplyMLD: null, treatedSharePct: 50, selectedOptionKey: null,
}
const baseline: Range = { low: 1964, base: 1964, high: 1964 }
const find = (list: OptionResult[], key: string) => list.find((o) => o.key === key)!
const ordered = (r: Range) => r.low <= r.base && r.base <= r.high

describe('top-down savings', () => {
  it('0%, 50% and 100% of 1,964 KLD', () => {
    expect(e.treatedWaterSavings(baseline, 0).savedKLD.base).toBe(0)
    expect(e.treatedWaterSavings(baseline, 50).savedKLD.base).toBe(982)
    expect(e.treatedWaterSavings(baseline, 100).savedKLD.base).toBe(1964)
  })
  it('982 KLD in households and litres per year', () => {
    expect(Math.floor(e.householdsFromKLD(982))).toBe(1818) // 982,000 / 540 = 1,818.5, rounded down
    expect(e.annualLitres(982)).toBe(358_430_000)
  })
})

describe('new facility', () => {
  const options = e.evaluateOptions(scenario)
  const evap = find(options, 'evaporative|freshwater')

  it('gives 8 options', () => expect(options).toHaveLength(8))
  it('20 MW at 70%: 122,640 MWh IT energy and about 0.756 MLD', () => {
    expect(evap.electricityMWhPerYear.base / evap.pue.base).toBeCloseTo(122_640)
    expect(e.waterDemandMLD(evap)).toBeCloseTo(0.756)
  })
  it('keeps low <= base <= high', () => {
    for (const o of options) {
      for (const r of [o.freshwaterLitresPerDay, o.treatedLitresPerDay, o.electricityMWhPerYear,
        o.co2TonnesPerYear, o.costRsPerYear, o.wue, o.pue]) expect(ordered(r)).toBe(true)
    }
    for (const c of clusters) {
      expect(ordered(c.baselineKLD) && ordered(e.impliedWue(c)) && ordered(e.clusterWueEstimate(c))).toBe(true)
    }
  })
  it('rejects closed-loop and treated options by default', () => {
    expect(find(options, 'closed-loop|freshwater').feasible).toBe(false)
    expect(options.filter((o) => o.source === 'treated').every((o) => !o.feasible)).toBe(true)
  })
  it('allows them once the conditions are met', () => {
    const open = e.evaluateOptions({ ...scenario, liquidReady: true, assumedTreatedSupplyMLD: 1 })
    expect(find(open, 'evaporative|treated').feasible).toBe(true)
    expect(find(open, 'closed-loop|treated').feasible).toBe(true)
    expect(find(open, 'air-cooled|treated').feasible).toBe(false)
  })
  it('a tight cap rejects evaporative freshwater, even with cost priority', () => {
    const capped = e.evaluateOptions({ ...scenario, freshwaterCapMLD: 0.1, treatedRsPerKL: 0 })
    const result = e.rankOptions(capped, 'cost')
    expect(find(result.ranked, 'evaporative|freshwater').rank).toBeNull()
    expect(result.recommendation?.feasible).toBe(true)
    expect(result.recommendation?.meetsCap).toBe(true)
  })
})

describe('WUE and matching', () => {
  it('treats zero as below the band', () => {
    expect(e.wueBandStatus(0)).toBe('below')
    expect(e.isZeroWater(0)).toBe(true)
  })
  it('uses a fraction for load', () => {
    expect(clusters.every((c) => c.avgLoadPct > 0 && c.avgLoadPct <= 1)).toBe(true)
  })
  it('never calls supply available', () => {
    const plant = { id: 'x', name: 'x', lat: 0, lng: 0, capacityMLD: 10, status: 'existing' as const,
      treatmentLevel: '', spareMLD: null, verified: false, sources: [] }
    const status = e.matchStatus(1, plant, null)
    expect(status.supplyStatus).toBe('not-established')
    expect(status.text).not.toMatch(/available/i)
  })
})
