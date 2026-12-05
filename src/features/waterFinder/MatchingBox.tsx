// src/features/waterFinder/MatchingBox.tsx
// Matching box. Existing mode: top-down savings. New-facility mode: demand vs plant.

import CountUpModule from "react-countup";
// Vite sometimes wraps this library in an object, so we pick out the real component
const CountUp = (CountUpModule as any).default ?? CountUpModule;
import { useNavigate } from "react-router-dom";
import { clusters, plants, assumptions } from "../../mocks/data";
import { treatedWaterSavings, shareOfPlant, waterDemandMLD, matchStatus, findOption } from "../../mocks/engine";
import { useScenario } from "../../state/ScenarioContext";

// Small amber badge for estimated numbers
function EstimateBadge() {
  return <span className="ml-2 text-[10px] bg-amber-100 text-amber-700 rounded-full px-2 py-0.5">Estimate</span>;
}

export default function MatchingBox() {
  const { scenario, update } = useScenario();
  const navigate = useNavigate();
  const plant = plants.find((p) => p.id === scenario.selectedPlantId) ?? null;

  // ---------- EXISTING MODE (top-down baseline only) ----------
  if (scenario.mode === "existing") {
    const cluster = clusters.find((c) => c.id === scenario.clusterId)!;
    const savings = treatedWaterSavings(cluster.baselineKLD, scenario.treatedSharePct);
    const savedKLD = savings.savedKLD.base;
    const hoskote = plants.find((p) => p.id === "hoskote-proposed")!;

    return (
      <div className="bg-white rounded-2xl shadow p-4 w-72 text-sm text-slate-600">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">
          Existing clusters: {cluster.name}
        </h3>

        <label className="block text-xs mb-1">
          % of cooling moved to treated water:{" "}
          <span className="font-semibold text-slate-900">{scenario.treatedSharePct}%</span>
        </label>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={scenario.treatedSharePct}
          onChange={(e) => update({ treatedSharePct: Number(e.target.value) })}
          className="w-full mb-3"
        />

        {/* Headline: households' worth of freshwater demand avoided */}
        <p className="text-xs">Reduces freshwater demand equal to about</p>
        <p className="text-3xl font-bold text-emerald-600">
          <CountUp end={Math.round(savings.households.base)} duration={0.6} separator="," preserveValue />
          <span className="text-sm font-normal text-slate-500"> households</span>
          <EstimateBadge />
        </p>

        <div className="space-y-1 mt-2">
          <p>
            Freshwater avoided:{" "}
            <span className="font-semibold text-slate-900">{Math.round(savedKLD).toLocaleString()} KLD/day</span>
          </p>
          <p>
            Per year:{" "}
            <span className="font-semibold text-slate-900">
              {(savings.savedLitresPerYear.base / 1_000_000).toFixed(0)} million L
            </span>
          </p>
          <p className="text-xs">
            About {savings.pctOfDeficit.base.toFixed(2)}% of the 500 MLD deficit (small context)
          </p>
          <p className="text-xs">
            About {(shareOfPlant(savedKLD, hoskote.capacityMLD) * 100).toFixed(1)}% of the Hoskote 60 MLD
            proposal. This avoids adding to the deficit.
          </p>
        </div>

        <p className="text-[11px] text-slate-500 mt-3">{assumptions.baselineCaveat}</p>
      </div>
    );
  }

  // ---------- NEW FACILITY MODE (demand from the Optimizer) ----------
  const option = findOption(scenario.selectedOptionKey);
  const demandMLD = option ? waterDemandMLD(option) : null;
  const match = option && plant && demandMLD !== null
    ? matchStatus(demandMLD, plant, scenario.assumedTreatedSupplyMLD)
    : null;

  return (
    <div className="bg-white rounded-2xl shadow p-4 w-72 text-sm text-slate-600">
      <h3 className="text-sm font-semibold text-slate-900 mb-2">New facility: demand vs plant</h3>

      {demandMLD === null ? (
        <p>Pick an option in the Cooling Optimizer first.</p>
      ) : (
        <p>
          Demand from the Optimizer's choice:{" "}
          <span className="font-semibold text-slate-900">{demandMLD.toFixed(3)} MLD</span>
          <EstimateBadge />
        </p>
      )}

      {demandMLD !== null && !plant && <p className="mt-2">Click a plant on the map to compare.</p>}
      {match && <p className="mt-2 bg-slate-50 rounded-lg p-2 text-xs">{match.text}</p>}

      <label className="block text-xs mt-3 mb-1">
        Assumed treated-water supply (MLD): scenario assumption, unverified
      </label>
      <input
        type="number"
        min={0}
        step={0.1}
        value={scenario.assumedTreatedSupplyMLD ?? ""}
        onChange={(e) =>
          update({ assumedTreatedSupplyMLD: e.target.value === "" ? null : Number(e.target.value) })
        }
        className="w-full border border-slate-200 rounded-lg px-2 py-1 mb-3"
        placeholder="empty = not established"
      />

      <button
        className="w-full bg-emerald-500 text-white rounded-lg py-2 text-sm font-medium"
        onClick={() => navigate("/cooling")}
      >
        Use this in the Cooling Optimizer
      </button>
    </div>
  );
}