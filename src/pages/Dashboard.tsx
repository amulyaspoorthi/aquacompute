import { Link } from "react-router-dom";
import { Scale, Droplets, Home, Zap } from "lucide-react";
import KpiCard from "../ui/KpiCard";
import BaselineCaveat from "../ui/BaselineCaveat";
import { colors } from "../ui/tokens";
import { useScenario } from "../mocks/ScenarioMock"; // SWAP to "../state/ScenarioContext" when P1 pushes
import { assumptions, clusters, treatedWaterSavings, type Range } from "../mocks/mockData"; // SWAP to "../engine" and "../data" later

// Whole numbers with Indian digit grouping, e.g. 1,818
const fmt = (n: number) => Math.round(n).toLocaleString("en-IN");

// Total baseline across the 3 clusters, as low/base/high
function totalBaseline(): Range {
  return clusters.reduce(
    (sum, c) => ({
      low: sum.low + c.baselineKLD.low,
      base: sum.base + c.baselineKLD.base,
      high: sum.high + c.baselineKLD.high,
    }),
    { low: 0, base: 0, high: 0 }
  );
}

export default function Dashboard() {
  const { scenario, update } = useScenario();

  // KPI 3: top-down savings (existing clusters mode)
  const savings = treatedWaterSavings(totalBaseline(), scenario.treatedSharePct);

  // KPI 1: deficit as a share of the requirement (about 19%)
  const deficitPct = (assumptions.bengaluruDeficitMLD / assumptions.bengaluruRequirementMLD) * 100;

  // KPI 4: the Optimizer's choice. Nothing is selected yet, so we show an empty state.
  const hasOption = scenario.selectedOptionKey !== null;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl" style={{ color: colors.text }}>
          Bengaluru is short of water. Data centres are growing.
        </h2>
        <p className="mt-2 text-sm sm:text-lg" style={{ color: colors.muted }}>
          A BWSSB planner or a citizen can see which cluster should switch first.
        </p>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* 1. Deficit */}
        <KpiCard
          icon={Scale}
          label="Bengaluru water deficit"
          value={assumptions.bengaluruDeficitMLD}
          unit="MLD"
          accent="red"
          badge="estimate"
          referenceText={`of ~${fmt(assumptions.bengaluruRequirementMLD)} MLD required`}
          progressPct={deficitPct}
          info={{
            title: "Bengaluru deficit",
            verified: true,
            assumption: "Shortfall of about 500 MLD against a requirement of about 2,600 MLD.",
            sources: ["News coverage (verify before relying)"],
          }}
          delay={0}
        />

        {/* 2. Baseline */}
        <KpiCard
          icon={Droplets}
          label="Data-centre baseline draw"
          value={assumptions.baselineKLD}
          unit="KLD"
          accent="blue"
          badge="estimate"
          referenceText="Peak, 12 BWSSB-linked centres. Assumed entirely freshwater."
          info={{
            title: "Baseline draw",
            verified: true,
            assumption: "Assumed entirely freshwater (utility, treated, tanker and groundwater use is hard to verify).",
            sources: ["BWSSB, per news coverage"],
          }}
          delay={0.05}
        >
          <BaselineCaveat />
        </KpiCard>

        {/* 3. Freshwater demand avoided (existing clusters, top-down) */}
        <KpiCard
          icon={Home}
          label="Freshwater demand avoided"
          value={savings.households.base}
          unit="households' worth"
          accent="green"
          badge="estimate"
          referenceText={`Existing clusters (top-down) · ${scenario.treatedSharePct}% moved to treated water`}
          info={{
            title: "Freshwater demand avoided",
            verified: false,
            assumption:
              "Households = KLD x 1000 / (135 L x 4 persons), to be verified. This reduces freshwater demand; it does not give water to households.",
            sources: ["Our scenario: share of baseline moved to treated water"],
          }}
          delay={0.1}
        >
          <ul className="space-y-1 text-sm" style={{ color: colors.text }}>
            <li>
              <span className="font-bold">{fmt(savings.savedKLD.base)}</span> KLD per day
            </li>
            <li>
              <span className="font-bold">{fmt(savings.savedLitresPerYear.base / 1_000_000)}</span> million L per year
            </li>
            <li style={{ color: colors.muted }}>
              About {(savings.pctOfDeficit.base * 100).toFixed(1)}% of the deficit (small context)
            </li>
          </ul>

          {/* Click to see low / base / high */}
          <details className="mt-2 text-xs" style={{ color: colors.muted }}>
            <summary className="cursor-pointer font-semibold">Low / base / high (households)</summary>
            <p className="mt-1">
              {fmt(savings.households.low)} / {fmt(savings.households.base)} / {fmt(savings.households.high)}
            </p>
          </details>

          {/* Slider: how much of the baseline moves to treated water */}
          <label className="mt-3 block text-xs font-semibold" style={{ color: colors.muted }}>
            Share moved to treated water: {scenario.treatedSharePct}%
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={scenario.treatedSharePct}
              onChange={(e) => update({ treatedSharePct: Number(e.target.value) })}
              className="mt-1 w-full accent-emerald-500"
            />
          </label>
        </KpiCard>

        {/* 4. The trade-off (comes from the Cooling Optimizer) */}
        <KpiCard
          icon={Zap}
          label="The trade-off"
          value={null}
          accent="amber"
          emptyText={hasOption ? "Option selected. Trade-off numbers appear once the engine is connected." : "Run the Cooling Optimizer"}
          referenceText="Extra or less electricity and CO2 versus evaporative + freshwater"
          delay={0.15}
        >
          <Link
            to="/cooling"
            className="inline-block rounded-full px-3 py-1.5 text-xs font-semibold text-white"
            style={{ background: colors.primary }}
          >
            Open Cooling Optimizer
          </Link>
        </KpiCard>
      </div>
    </div>
  );
}