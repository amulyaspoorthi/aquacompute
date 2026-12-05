import { useEffect } from "react";
import { InputsPanel } from "../features/cooling/InputsPanel";
import { KpiRow } from "../features/cooling/KpiRow";
import { OptionCards } from "../features/cooling/OptionCards";
import { OptionCharts } from "../features/cooling/Charts";
import { HowWeCalculated, WhyNotPanel } from "../features/cooling/InfoPanels";
import { RecommendationBox } from "../features/cooling/RecommendationBox";
import { evaluateOptions, rankOptions, useScenario } from "../features/cooling/imports";

export default function CoolingOptimizer() {
  const { scenario, update } = useScenario(); // called once, passed down as props

  // 4 cooling methods x 2 water sources, then rank the feasible ones
  const results = evaluateOptions(scenario);
  const { ranked, recommendation, explanation } = rankOptions(results, scenario.priority);
  const recKey = recommendation ? recommendation.key : null;

  // Share the recommended option with the Dashboard and Water Finder (only write when it changed)
  useEffect(() => {
    if (scenario.selectedOptionKey !== recKey) update({ selectedOptionKey: recKey });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recKey, scenario.selectedOptionKey]);

  // TEMPORARY: replace with navigate("/water-finder") once the router is connected
  const goToWaterFinder = () => alert("Water Finder is not connected yet");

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
          <RecommendationBox recommendation={recommendation} explanation={explanation} onEvaluateTreated={goToWaterFinder} />
          <OptionCards options={ranked} recommendedKey={recKey} capMLD={scenario.freshwaterCapMLD} />
          <OptionCharts options={ranked} />
          <WhyNotPanel />
          <HowWeCalculated />
        </div>
      </div>
    </div>
  );
}