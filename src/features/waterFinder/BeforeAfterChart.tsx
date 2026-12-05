// src/features/waterFinder/BeforeAfterChart.tsx
// Before/after bar chart of freshwater draw, plus the honesty notes and formulas.
// Existing mode only: uses the top-down baseline, never the bottom-up cooling functions.

import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { clusters, assumptions } from "../../mocks/data";
import { treatedWaterSavings } from "../../mocks/engine";
import { useScenario } from "../../state/ScenarioContext";

export default function BeforeAfterChart() {
  const { scenario } = useScenario();
  const [open, setOpen] = useState(false); // is "How this is calculated" expanded?

  const cluster = clusters.find((c) => c.id === scenario.clusterId)!;
  const savings = treatedWaterSavings(cluster.baselineKLD, scenario.treatedSharePct);

  const before = cluster.baselineKLD.base;
  const after = before - savings.savedKLD.base;

  // Two bars: freshwater draw before and after the switch
  const data = [
    { name: "Before", kld: Math.round(before), colour: "#EF4444" },
    { name: "After", kld: Math.round(after), colour: "#10B981" },
  ];

  return (
    <div className="bg-white rounded-2xl shadow p-4 w-72 text-sm text-slate-600">
      <h3 className="text-sm font-semibold text-slate-900 mb-1">
        Freshwater draw: {cluster.name}
        <span className="ml-2 text-[10px] bg-amber-100 text-amber-700 rounded-full px-2 py-0.5">
          Estimate
        </span>
      </h3>

      <div style={{ height: 140 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 11 }} width={40} />
            <Tooltip formatter={(v) => [`${v} KLD/day`, "Freshwater"]} />
            <Bar dataKey="kld" radius={[6, 6, 0, 0]}>
              {data.map((d) => (
                <Cell key={d.name} fill={d.colour} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-[11px] text-slate-500">KLD per day, peak. Only on-site water is counted.</p>

      <p className="text-[11px] text-slate-500 mt-2">
        Assumes the baseline is entirely freshwater. Indirect power-plant water is excluded.
      </p>
      <p className="text-[11px] text-slate-500 mt-1">{assumptions.baselineCaveat}</p>

      {/* Expandable formulas */}
      <button
        className="mt-3 text-xs font-medium text-emerald-600"
        onClick={() => setOpen(!open)}
      >
        {open ? "Hide" : "Show"} how this is calculated
      </button>
      {open && (
        <div className="mt-2 text-[11px] space-y-1 bg-slate-50 rounded-lg p-2">
          <p>Saved KLD = cluster baseline KLD × (% moved to treated water ÷ 100)</p>
          <p>Households = saved KLD × 1,000 ÷ ({assumptions.litresPerPersonPerDay} L × {assumptions.personsPerHousehold} persons)</p>
          <p>Litres per year = saved KLD × 1,000 × 365</p>
          <p>% of deficit = saved MLD ÷ {assumptions.bengaluruDeficitMLD} MLD × 100</p>
          <p>Share of Hoskote = saved MLD ÷ 60 MLD</p>
          <p className="text-slate-500">
            Household figures (135 L per person per day, 4 persons) are to be verified. The cluster
            split of 1,964 KLD is our assumption (verified: false). Plant capacity is not spare water.
          </p>
        </div>
      )}
    </div>
  );
}