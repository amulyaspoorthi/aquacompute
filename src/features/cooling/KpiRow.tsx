import { Cloud, Droplets, IndianRupee, Zap } from "lucide-react";
import { EstimateBadge, KpiCard, Panel } from "./imports";
import type { MethodId, OptionResult, Range, WaterSource } from "./imports";

export const METHOD_NAMES: Record<MethodId, string> = {
  evaporative: "Evaporative",
  "air-cooled": "Air-cooled",
  adiabatic: "Adiabatic",
  "closed-loop": "Closed-loop",
};
export const SOURCE_NAMES: Record<WaterSource, string> = { freshwater: "Freshwater", treated: "Treated water" };

const WATER_NOTE = "On-site water only; indirect power-plant water excluded.";

// Convert every value in a Range (e.g. litres -> megalitres)
const scale = (r: Range, f: (n: number) => number): Range => ({ low: f(r.low), base: f(r.base), high: f(r.high) });
const fmt = (n: number, d = 0) => n.toLocaleString("en-IN", { maximumFractionDigits: d });

export function KpiRow({ option }: { option: OptionResult | null }) {
  if (!option) {
    return (
      <Panel title="Recommended option">
        <p className="text-sm text-slate-700">No feasible option. Relax the freshwater cap or change the hardware / treated-supply assumptions.</p>
      </Panel>
    );
  }

  const freshML = scale(option.freshwaterLitresPerDay, (l) => l / 1e6); // litres/day -> ML/day
  const treatedML = scale(option.treatedLitresPerDay, (l) => l / 1e6);
  const costCrore = scale(option.costRsPerYear, (rs) => rs / 1e7); // Rs -> Rs crore

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">
        Recommended option:{" "}
        <span className="font-semibold text-slate-900">{METHOD_NAMES[option.methodId]} + {SOURCE_NAMES[option.source]}</span>
      </p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={<Droplets size={18} className="text-sky-500" />} label="Freshwater"
          value={fmt(freshML.base, 2)} unit="ML/day"
          note={option.source === "treated" ? `Uses ${fmt(treatedML.base, 2)} ML/day treated water. ${WATER_NOTE}` : WATER_NOTE}
          badge={<EstimateBadge range={freshML} unit="ML/day" decimals={2} assumption="WUE x IT energy. Cooling WUE ranges are US-based ASHRAE placeholders." />}
        />
        <KpiCard
          icon={<Zap size={18} className="text-amber-500" />} label="Electricity"
          value={fmt(option.electricityMWhPerYear.base)} unit="MWh/yr"
          note="IT energy x PUE (plus pumping overhead for treated water, a placeholder)."
          badge={<EstimateBadge range={option.electricityMWhPerYear} unit="MWh/yr" assumption="MW x 8,760 h x load x PUE." />}
        />
        <KpiCard
          icon={<Cloud size={18} className="text-teal-500" />} label="CO2"
          value={fmt(option.co2TonnesPerYear.base)} unit="tCO2/yr"
          note="Grid factor 0.675 tCO2/MWh (CEA, 2025-26)."
          badge={<EstimateBadge range={option.co2TonnesPerYear} unit="tCO2/yr" assumption="Electricity x 0.675 tCO2/MWh." />}
        />
        <KpiCard
          icon={<IndianRupee size={18} className="text-emerald-500" />} label="Annual cost"
          value={fmt(costCrore.base, 1)} unit="Rs crore/yr"
          note="Tariff and water prices are placeholders."
          badge={<EstimateBadge range={costCrore} unit="Rs crore/yr" decimals={1} assumption="Electricity + water cost, using placeholder prices." />}
        />
      </div>
    </div>
  );
}