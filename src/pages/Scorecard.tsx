import { OptionCharts } from "../features/cooling/Charts";
import { evaluateOptions, rankOptions, useScenario } from "../features/cooling/imports";

export default function Scorecard() {
  const { scenario } = useScenario();
  const { ranked } = rankOptions(evaluateOptions(scenario), scenario.priority);

  return (
    <div className="space-y-4">
      {/* Visible label: these charts describe the hypothetical facility, not a cluster */}
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
        <b>Hypothetical new facility (bottom-up mode).</b> These charts compare cooling options for the facility
        defined on the Cooling Optimizer page. They do not describe any existing cluster.
      </div>
      <OptionCharts options={ranked} />
      {/* Stretch: cluster ranking by estimated WUE goes here */}
    </div>
  );
}