// src/mocks/engine.ts
// MOCK of P1's engine. Same function names as the team contract.
// Pure functions only: numbers in, numbers out. No React here.

import type { Cluster, Plant, Range, OptionResult } from "../types";
import { assumptions } from "./data";

// Straight-line distance in km between two points (haversine formula)
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371; // Earth radius in km
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// The n plants closest to a cluster, nearest first
export function nearestPlants(
  cluster: Cluster,
  plants: Plant[],
  n: number
): { plant: Plant; distanceKm: number }[] {
  return plants
    .map((plant) => ({ plant, distanceKm: haversineKm(cluster, plant) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, n);
}

// How many households' worth of water a KLD amount is (135 L x 4 persons)
export function householdsFromKLD(kld: number): number {
  return (kld * 1000) / (assumptions.litresPerPersonPerDay * assumptions.personsPerHousehold);
}

// Litres per year from KLD
export function annualLitres(kld: number): number {
  return kld * 1000 * 365;
}

// Share of a plant's reported capacity, as a fraction (0.016 = 1.6%)
export function shareOfPlant(kld: number, plantMLD: number): number {
  return kld / 1000 / plantMLD;
}

// Apply one function to low, base and high
function mapRange(r: Range, fn: (x: number) => number): Range {
  return { low: fn(r.low), base: fn(r.base), high: fn(r.high) };
}

// TOP-DOWN savings for existing-cluster mode
export function treatedWaterSavings(baselineKLD: Range, sharePct: number) {
  const savedKLD = mapRange(baselineKLD, (k) => (k * sharePct) / 100);
  return {
    savedKLD,
    savedLitresPerYear: mapRange(savedKLD, annualLitres),
    // percent of the 500 MLD deficit (KLD / 1000 = MLD)
    pctOfDeficit: mapRange(savedKLD, (k) => (k / 1000 / assumptions.bengaluruDeficitMLD) * 100),
    households: mapRange(savedKLD, householdsFromKLD),
  };
}

// Daily water demand of an Optimizer option, in MLD (million litres per day)
export function waterDemandMLD(option: OptionResult): number {
  const litresPerDay = option.freshwaterLitresPerDay.base + option.treatedLitresPerDay.base;
  return litresPerDay / 1_000_000;
}

// Compare a plant's reported capacity with demand, and check the assumed supply
export function matchStatus(
  demandMLD: number,
  plant: Plant,
  assumedSupplyMLD: number | null
): {
  capacityVsDemand: "exceeds" | "below";
  supplyStatus:
    | "not-established"
    | "scenario-assumption-covers-demand"
    | "scenario-assumption-below-demand";
  text: string;
} {
  const capacityVsDemand = plant.capacityMLD >= demandMLD ? "exceeds" : "below";

  let supplyStatus: "not-established" | "scenario-assumption-covers-demand" | "scenario-assumption-below-demand";
  if (assumedSupplyMLD === null) supplyStatus = "not-established";
  else if (assumedSupplyMLD >= demandMLD) supplyStatus = "scenario-assumption-covers-demand";
  else supplyStatus = "scenario-assumption-below-demand";

  const supplyText =
    supplyStatus === "not-established"
      ? "Spare supply is not established."
      : supplyStatus === "scenario-assumption-covers-demand"
      ? "Your assumed supply covers the demand (a scenario assumption, unverified)."
      : "Your assumed supply is below the demand (a scenario assumption, unverified).";

  const text = `Reported plant capacity ${capacityVsDemand === "exceeds" ? "exceeds" : "is below"} the demand. ${supplyText}`;
  return { capacityVsDemand, supplyStatus, text };
}
// MOCK: stands in for the Cooling Optimizer's chosen option.
// Real version: P1's evaluateOptions(scenario), then find the one whose key matches.
export function findOption(key: string | null): OptionResult | null {
  if (key !== "evaporative|treated") return null;
  const r = (x: number): Range => ({ low: x, base: x, high: x });
  return {
    key,
    methodId: "evaporative",
    source: "treated",
    feasible: true,
    rejectedReasons: [],
    freshwaterLitresPerDay: r(0),
    treatedLitresPerDay: r(756000), // mock: 20 MW, 70% load, WUE 2.25
    electricityMWhPerYear: r(0),
    co2TonnesPerYear: r(0),
    costRsPerYear: r(0),
    wue: r(2.25),
    pue: r(1.2),
    meetsCap: true,
    score: null,
    rank: null,
  };
}