import { InputsPanel } from "../features/cooling/InputsPanel";
import { KpiRow } from "../features/cooling/KpiRow";
import { evaluateOptions, rankOptions, useScenario } from "../features/cooling/imports";

export default function CoolingOptimizer() {
  const { scenario, update } = useScenario(); // called once, passed down as props

  // 4 cooling methods x 2 water sources, then rank the feasible ones
  const results = evaluateOptions(scenario);
  const { recommendation } = rankOptions(results, scenario.priority);

  return (
    <div className="space-y-4">
      {/* Visible label: this page is a hypothetical, bottom-up model */}
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
        <b>Hypothetical new facility (bottom-up mode).</b> This page does not describe any existing cluster or facility.
        All numbers are estimates and will not match the top-down 1,964 KLD baseline on the Dashboard.
      </div>

      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        <InputsPanel scenario={scenario} update={update} />
        <div className="space-y-4">
          <KpiRow option={recommendation} />
          {/* Step 3 (option cards), 4 (recommendation), 5 (charts) go here */}
        </div>
      </div>
    </div>
  );
}