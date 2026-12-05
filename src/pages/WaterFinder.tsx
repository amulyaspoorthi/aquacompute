0// src/pages/WaterFinder.tsx
// Page shell: mode switch, map, Layers panel, Legend, detail panel, matching box and chart.

import { useState } from "react";
import FinderMap from "../features/waterFinder/FinderMap";
import LayersPanel, { defaultLayers } from "../features/waterFinder/LayersPanel";
import type { LayerState } from "../features/waterFinder/LayersPanel";
import DetailPanel from "../features/waterFinder/DetailPanel";
import MatchingBox from "../features/waterFinder/MatchingBox";
import BeforeAfterChart from "../features/waterFinder/BeforeAfterChart";
import { useScenario } from "../state/ScenarioContext";
import type { Cluster } from "../types";

export default function WaterFinder() {
  const { scenario, update } = useScenario();
  const [layers, setLayers] = useState<LayerState>(defaultLayers);
  const [selectedClusterId, setSelectedClusterId] = useState<Cluster["id"] | null>(null);

  const buttonClass = (active: boolean) =>
    `px-4 py-2 rounded-lg text-sm font-medium border ${
      active
        ? "bg-emerald-500 text-white border-emerald-500"
        : "bg-white text-slate-600 border-slate-200"
    }`;

  return (
    <div className="flex flex-col h-[calc(100vh-11rem)] min-h-[500px] bg-[#F1F7F9]">
      <div className="flex gap-2 p-4">
        <button
          className={buttonClass(scenario.mode === "existing")}
          onClick={() => update({ mode: "existing" })}
        >
          Existing clusters (top-down baseline)
        </button>
        <button
          className={buttonClass(scenario.mode === "new-facility")}
          onClick={() => update({ mode: "new-facility" })}
        >
          New facility (from Cooling Optimizer)
        </button>
      </div>

      <div className="relative flex-1 mx-4 mb-4 rounded-2xl overflow-hidden shadow">
        <FinderMap
          layers={layers}
          selectedClusterId={selectedClusterId}
          onSelectCluster={(id) => {
            setSelectedClusterId(id);
            update({ clusterId: id });
          }}
          selectedPlantId={scenario.selectedPlantId}
          onSelectPlant={(id) => update({ selectedPlantId: id })}
        />

        {/* Left: Layers + Legend */}
        <div className="absolute top-3 left-16 z-[1000]">
          <LayersPanel layers={layers} onChange={setLayers} />
        </div>

        {/* Right: details, matching box and chart (scrolls if tall) */}
        <div className="absolute top-3 right-3 bottom-3 z-[1000] flex flex-col gap-3 overflow-y-auto">
          <DetailPanel
            selectedPlantId={scenario.selectedPlantId}
            selectedClusterId={selectedClusterId}
          />
          <MatchingBox />
          {scenario.mode === "existing" && <BeforeAfterChart />}
        </div>
      </div>
    </div>
  );
}