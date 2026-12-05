// TEMPORARY mocks of useScenario (P1) and /src/ui (P2). Props here are my GUESS: agree them with P2.
import { useState } from "react";
import type { ReactNode } from "react";
import type { Range, Scenario } from "./types";

// Placeholder defaults. Real defaults come from P1's assumptions.json.
// TEST VERSION: assumedTreatedSupplyMLD is 5. Change it back to null before you commit.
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
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

export function PlaceholderBadge() {
  return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">Placeholder</span>;
}

// Click the badge to see low / base / high and the assumption behind the number
export function EstimateBadge({ range, unit, assumption, decimals = 0 }: { range: Range; unit: string; assumption: string; decimals?: number }) {
  const [open, setOpen] = useState(false);
  const f = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: decimals });
  return (
    <span className="relative">
      <button type="button" onClick={() => setOpen(!open)} className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
        Estimate
      </button>
      {open && (
        <span className="absolute right-0 top-7 z-10 block w-60 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700 shadow-lg">
          <span className="block">Low: {f(range.low)} {unit}</span>
          <span className="block font-semibold">Base: {f(range.base)} {unit}</span>
          <span className="block">High: {f(range.high)} {unit}</span>
          <span className="mt-2 block text-slate-500">{assumption}</span>
        </span>
      )}
    </span>
  );
}

export function KpiCard({ icon, label, value, unit, note, badge }: { icon: ReactNode; label: string; value: string; unit: string; note?: string; badge: ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span className="flex items-center gap-2">{icon}{label}</span>
        {badge}
      </div>
      <div className="mt-2 text-3xl font-bold text-slate-900">
        {value} <span className="text-sm font-normal text-slate-500">{unit}</span>
      </div>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  );
}