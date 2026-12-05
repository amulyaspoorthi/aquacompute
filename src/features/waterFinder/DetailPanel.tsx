// src/features/waterFinder/DetailPanel.tsx
// Right-hand card with details of the selected plant.
// Everything about spare water, pipeline and quality is shown as "Unverified".

import { clusters, plants } from "../../mocks/data";
import { haversineKm } from "../../mocks/engine";
import type { Cluster } from "../../types";

// Static checklist: these are labels, not checkboxes, so nobody can tick them
const CHECKLIST = [
  "Water quality suitable for cooling use",
  "Spare supply confirmed by operator",
  "Pipeline feasibility",
  "Reliability and permissions",
];

interface Props {
  selectedPlantId: string | null;
  selectedClusterId: Cluster["id"] | null;
}

export default function DetailPanel({ selectedPlantId, selectedClusterId }: Props) {
  const plant = plants.find((p) => p.id === selectedPlantId) ?? null;
  const cluster = clusters.find((c) => c.id === selectedClusterId) ?? null;

  // Nothing selected yet: show a hint
  if (!plant) {
    return (
      <div className="bg-white rounded-2xl shadow p-4 w-72 text-sm text-slate-500">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Plant details</h3>
        Click a cluster to see its nearest plants, then click a plant to see details.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow p-4 w-72 text-sm text-slate-600">
      <h3 className="text-base font-semibold text-slate-900">{plant.name}</h3>
      <p className="mb-3">{plant.status === "proposed" ? "Proposed plant" : "Existing plant"}</p>

      {/* Key facts */}
      <div className="space-y-1 mb-3">
        <p>
          Reported capacity:{" "}
          <span className="font-semibold text-slate-900">{plant.capacityMLD} MLD</span>
        </p>
        <p>
          Straight-line distance:{" "}
          <span className="font-semibold text-slate-900">
            {cluster
              ? `${haversineKm(cluster, plant).toFixed(1)} km from ${cluster.name}`
              : "select a cluster"}
          </span>
        </p>
        <p>Spare treated water: <span className="font-semibold text-amber-600">Unverified</span></p>
        <p>Pipeline access: <span className="font-semibold text-amber-600">Unverified</span></p>
      </div>

      {/* Mandatory honesty label */}
      <p className="bg-amber-50 text-amber-700 rounded-lg p-2 text-xs mb-3">
        Potential source: spare supply, quality and pipeline not verified
      </p>

      {/* Static checklist: chips only, not tickable */}
      <h4 className="text-xs font-semibold text-slate-900 mb-1">Suitability checklist</h4>
      <div className="flex flex-col gap-1">
        {CHECKLIST.map((item) => (
          <div key={item} className="flex items-center justify-between text-xs">
            <span>{item}</span>
            <span className="bg-slate-100 text-slate-500 rounded-full px-2 py-0.5">Unverified</span>
          </div>
        ))}
      </div>
    </div>
  );
}