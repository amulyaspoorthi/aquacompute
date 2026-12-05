import { Panel } from "./imports";
import type { OptionResult } from "./imports";
import { METHOD_NAMES, SOURCE_NAMES } from "./KpiRow";

type Explanation = { benefit: string; tradeoff: string; whyItWon: string; whatChangesWithPriority: string };

// One titled paragraph
function Row({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <p className="text-sm text-slate-700">{text}</p>
    </div>
  );
}

export function RecommendationBox({
  recommendation,
  explanation,
  onEvaluateTreated,
}: {
  recommendation: OptionResult | null;
  explanation: Explanation;
  onEvaluateTreated: () => void;
}) {
  const title = recommendation
    ? `Recommendation: ${METHOD_NAMES[recommendation.methodId]} + ${SOURCE_NAMES[recommendation.source]}`
    : "Recommendation: none";

  return (
    <Panel title={title}>
      <div className="space-y-3">
        <Row title="Benefit" text={explanation.benefit} />
        <Row title="Trade-off" text={explanation.tradeoff} />
        <Row title="Why this option won" text={explanation.whyItWon} />
        <Row title="What changes if you change the priority" text={explanation.whatChangesWithPriority} />
        <p className="text-xs text-slate-500">Hard constraints (hardware, treated supply, freshwater cap) are never bypassed by cost.</p>
        <button
          type="button"
          onClick={onEvaluateTreated}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600"
        >
          Evaluate treated-water sources
        </button>
      </div>
    </Panel>
  );
}