import { Panel } from "./imports";

const REASONS = [
  "Water is cheap or invisible to operators, so it rarely drives decisions.",
  "PUE is the metric usually reported, so water is tracked less closely.",
  "Uptime conservatism: operators stay with cooling designs they trust.",
  "Dry cooling can cost more to run in hot weather.",
  "Liquid cooling is hard to retrofit into existing halls.",
  "Treated water needs a nearby supply and pipes.",
];

export function WhyNotPanel() {
  return (
    <Panel title="Why isn't everyone doing this?">
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
        {REASONS.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </Panel>
  );
}

// MOCK table: P1's cooling.json will replace these values. All are placeholders.
const ROWS = [
  { method: "Evaporative", pue: "1.15 to 1.23", wue: "1.7 to 2.8", note: "ASHRAE-based, US column" },
  { method: "Air-cooled", pue: "1.3 to 1.6", wue: "0", note: "ASHRAE-based, US column" },
  { method: "Adiabatic", pue: "1.02 to 1.32", wue: "0 to 0.2", note: "ASHRAE-based, US column" },
  { method: "Closed-loop", pue: "1.1 to 1.3", wue: "0.3 to 0.5", note: "Not rigorously sourced. Trade press: about 85% less evaporative loss. Needs liquid-cooling-ready hardware." },
];

export function HowWeCalculated() {
  return (
    <Panel title="How we calculated this">
      <details>
        <summary className="cursor-pointer text-sm font-medium text-emerald-700">Show formulas, PUE/WUE table and caveats</summary>
        <div className="mt-3 space-y-4 text-sm text-slate-700">
          <div>
            <p className="font-semibold text-slate-900">Formulas</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>IT energy (kWh/yr) = MW x 1,000 x 8,760 x average load</li>
              <li>Electricity (MWh/yr) = IT energy x PUE / 1,000</li>
              <li>On-site water (L/yr) = IT energy x WUE</li>
              <li>CO2 (t/yr) = electricity (MWh/yr) x 0.675 (CEA, 2025-26)</li>
              <li>Cost = electricity (kWh) x tariff + freshwater (kL) x price + treated water (kL) x price</li>
              <li>Treated-water options: freshwater = 0, and electricity x (1 + pumping overhead, a placeholder)</li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-slate-900">Ranking weights (freshwater / CO2 / cost)</p>
            <p>Water 0.6 / 0.2 / 0.2. Balanced 0.34 / 0.33 / 0.33. Cost 0.1 / 0.2 / 0.7. Lower score is better. Hard constraints are never bypassed by price.</p>
          </div>

          <div className="overflow-x-auto">
            <p className="mb-1 font-semibold text-slate-900">PUE and WUE ranges</p>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1 pr-3">Method</th>
                  <th className="py-1 pr-3">PUE</th>
                  <th className="py-1 pr-3">WUE (L/kWh)</th>
                  <th className="py-1 pr-3">Source</th>
                  <th className="py-1">Status</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.method} className="border-b border-slate-100 align-top">
                    <td className="py-1 pr-3 font-medium text-slate-900">{r.method}</td>
                    <td className="py-1 pr-3">{r.pue}</td>
                    <td className="py-1 pr-3">{r.wue}</td>
                    <td className="py-1 pr-3">{r.note}</td>
                    <td className="py-1">
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-700">Placeholder</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-1 text-xs text-slate-500">
            <p>These ranges come from a US-based ASHRAE column and have not been checked for Bengaluru's climate.</p>
            <p>Only on-site water is counted. Indirect water used by power plants is excluded.</p>
            <p>Tariff, water prices and pumping overhead are placeholders until sourced.</p>
          </div>
        </div>
      </details>
    </Panel>
  );
}