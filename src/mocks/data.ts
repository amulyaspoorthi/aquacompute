// src/mocks/data.ts
// MOCK data so the Water Finder can be built before P1 pushes /src/data.
// Every number here is a PLACEHOLDER (verified: false). Replace with P1's JSON files later.

import type { Cluster, Plant, Assumptions } from "../types";

// The 3 clusters. Baseline split is OUR ASSUMPTION (1,964 KLD total across 12 BWSSB-linked centres).
// low/base/high are all the same for now because we have no sourced range.
export const clusters: Cluster[] = [
  {
    id: "whitefield",
    name: "Whitefield",
    lat: 12.9698,
    lng: 77.75,
    estCapacityMW: 120,
    avgLoadPct: 0.7,
    assumedCoolingMix: { evaporative: 1, "air-cooled": 0, adiabatic: 0, "closed-loop": 0 },
    baselineKLD: { low: 1000, base: 1000, high: 1000 },
    stressLevel: "very-high",
    note: "Cluster split is our assumption, not a reported figure.",
    verified: false,
    sources: ["Mock placeholder"],
  },
  {
    id: "electronic-city",
    name: "Electronic City",
    lat: 12.8452,
    lng: 77.6602,
    estCapacityMW: 60, // placeholder
    avgLoadPct: 0.7,
    assumedCoolingMix: { evaporative: 1, "air-cooled": 0, adiabatic: 0, "closed-loop": 0 },
    baselineKLD: { low: 600, base: 600, high: 600 },
    stressLevel: "high",
    note: "Cluster split is our assumption, not a reported figure.",
    verified: false,
    sources: ["Mock placeholder"],
  },
  {
    id: "devanahalli",
    name: "Devanahalli",
    lat: 13.2473,
    lng: 77.7137,
    estCapacityMW: 40, // placeholder
    avgLoadPct: 0.7,
    assumedCoolingMix: { evaporative: 1, "air-cooled": 0, adiabatic: 0, "closed-loop": 0 },
    baselineKLD: { low: 364, base: 364, high: 364 },
    stressLevel: "high",
    note: "Cluster split is our assumption, not a reported figure.",
    verified: false,
    sources: ["Mock placeholder"],
  },
];

// Sewage treatment plants. Names, positions and capacities are MOCK placeholders.
// spareMLD is null everywhere: STP capacity is NOT spare water.
export const plants: Plant[] = [
  {
    id: "hoskote-proposed",
    name: "Hoskote proposal (60 MLD)",
    lat: 13.0707,
    lng: 77.7981,
    capacityMLD: 60,
    status: "proposed",
    treatmentLevel: "Secondary (proposed)",
    spareMLD: null,
    verified: false,
    sources: ["Mock placeholder; reported proposal, verify"],
  },
  {
    id: "stp-mock-1",
    name: "Mock STP A (east)",
    lat: 12.9352,
    lng: 77.7184,
    capacityMLD: 90,
    status: "existing",
    treatmentLevel: "Tertiary",
    spareMLD: null,
    verified: false,
    sources: ["Mock placeholder"],
  },
  {
    id: "stp-mock-2",
    name: "Mock STP B (south-east)",
    lat: 12.8802,
    lng: 77.6921,
    capacityMLD: 40,
    status: "existing",
    treatmentLevel: "Secondary",
    spareMLD: null,
    verified: false,
    sources: ["Mock placeholder"],
  },
  {
    id: "stp-mock-3",
    name: "Mock STP C (north)",
    lat: 13.0801,
    lng: 77.6702,
    capacityMLD: 10,
    status: "existing",
    treatmentLevel: "Tertiary",
    spareMLD: null,
    verified: false,
    sources: ["Mock placeholder"],
  },
  {
    id: "stp-mock-4",
    name: "Mock STP D (planned, south)",
    lat: 12.8101,
    lng: 77.6401,
    capacityMLD: 25,
    status: "proposed",
    treatmentLevel: "Secondary (planned)",
    spareMLD: null,
    verified: false,
    sources: ["Mock placeholder"],
  },
];

// Shared assumptions. Values come from the general prompt; prices and overheads are placeholders.
export const assumptions: Assumptions = {
  litresPerPersonPerDay: 135,
  personsPerHousehold: 4,
  bengaluruDeficitMLD: 500,
  bengaluruRequirementMLD: 2600,
  gridEmissionFactorTCO2PerMWh: 0.675,
  wueBand: { min: 0.7, max: 1.3 },
  baselineKLD: 1964,
  baselineCaveat:
    "1,964 KLD is the peak figure for 12 BWSSB-linked centres, not all data-centre use in Bengaluru. The split across clusters is our assumption.",
  treatedPumpingOverheadPct: 0, // PLACEHOLDER
  defaultTariffRsPerKWh: 0, // PLACEHOLDER
  defaultFreshwaterRsPerKL: 0, // PLACEHOLDER
  defaultTreatedRsPerKL: 0, // PLACEHOLDER
  incentives: [],
  notes: [],
};