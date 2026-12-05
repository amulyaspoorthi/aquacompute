// TEMPORARY MOCK of P1's /src/data and /src/engine.
// Same names and shapes as the repo contract. Delete when P1 pushes the real files.

export type Range = { low: number; base: number; high: number };

// ---------- Assumptions (from the brief) ----------
export const assumptions = {
  litresPerPersonPerDay: 135, // to be verified
  personsPerHousehold: 4, // to be verified
  bengaluruDeficitMLD: 500,
  bengaluruRequirementMLD: 2600,
  baselineKLD: 1964,
};

// ---------- Clusters ----------
// The base split (1000 / 600 / 364) is OUR ASSUMPTION (verified: false).
// low/high are PLACEHOLDER +/-20% so the chart can show a range. Not sourced.
const spread = (base: number): Range => ({ low: base * 0.8, base, high: base * 1.2 });

export const clusters = [
  { id: "whitefield", name: "Whitefield", baselineKLD: spread(1000), verified: false },
  { id: "electronic-city", name: "Electronic City", baselineKLD: spread(600), verified: false },
  { id: "devanahalli", name: "Devanahalli", baselineKLD: spread(364), verified: false },
];

// ---------- Engine functions (same signatures as the contract) ----------

// Households whose freshwater demand is covered by a KLD figure
export function householdsFromKLD(kld: number): number {
  return (kld * 1000) / (assumptions.litresPerPersonPerDay * assumptions.personsPerHousehold);
}

// Litres per year from KLD
export function annualLitres(kld: number): number {
  return kld * 1000 * 365;
}

// Top-down savings when sharePct (0-100) of the baseline moves to treated water.
// pctOfDeficit is a FRACTION (0.002 = 0.2%), same style as shareOfPlant.
export function treatedWaterSavings(baselineKLD: Range, sharePct: number) {
  const f = sharePct / 100;
  const savedKLD: Range = {
    low: baselineKLD.low * f,
    base: baselineKLD.base * f,
    high: baselineKLD.high * f,
  };
  const toLitres = (r: Range): Range => ({ low: annualLitres(r.low), base: annualLitres(r.base), high: annualLitres(r.high) });
  const toDeficit = (r: Range): Range => ({
    low: r.low / 1000 / assumptions.bengaluruDeficitMLD,
    base: r.base / 1000 / assumptions.bengaluruDeficitMLD,
    high: r.high / 1000 / assumptions.bengaluruDeficitMLD,
  });
  const toHouseholds = (r: Range): Range => ({
    low: householdsFromKLD(r.low),
    base: householdsFromKLD(r.base),
    high: householdsFromKLD(r.high),
  });
  return {
    savedKLD,
    savedLitresPerYear: toLitres(savedKLD),
    pctOfDeficit: toDeficit(savedKLD),
    households: toHouseholds(savedKLD),
  };
}