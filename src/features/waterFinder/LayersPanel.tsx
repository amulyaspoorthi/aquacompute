// src/features/waterFinder/LayersPanel.tsx
// Layers toggle card + Legend card, shown on top of the map.

// Which layers are switched on
export interface LayerState {
  clusters: boolean;
  existingStps: boolean;
  proposedStps: boolean;
  hoskote: boolean;
  links: boolean; // straight-line links (used in the next step)
}

// Starting state: everything on
export const defaultLayers: LayerState = {
  clusters: true,
  existingStps: true,
  proposedStps: true,
  hoskote: true,
  links: true,
};

// Label for each toggle
const ITEMS: { key: keyof LayerState; label: string }[] = [
  { key: "clusters", label: "Clusters" },
  { key: "existingStps", label: "Existing STPs" },
  { key: "proposedStps", label: "Proposed STPs" },
  { key: "hoskote", label: "Hoskote proposal" },
  { key: "links", label: "Straight-line links" },
];

interface Props {
  layers: LayerState;
  onChange: (next: LayerState) => void;
}

export default function LayersPanel({ layers, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3 w-56">
      {/* Layers card */}
      <div className="bg-white rounded-2xl shadow p-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Layers</h3>
        {ITEMS.map((item) => (
          <label key={item.key} className="flex items-center gap-2 py-1 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={layers[item.key]}
              onChange={() => onChange({ ...layers, [item.key]: !layers[item.key] })}
            />
            {item.label}
          </label>
        ))}
      </div>

      {/* Legend card */}
      <div className="bg-white rounded-2xl shadow p-4 text-xs text-slate-600">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">Legend</h3>
        <p className="flex items-center gap-2 py-1">
          <span className="inline-block w-3 h-3 rounded-full bg-red-500/40 border-2 border-red-500" />
          Cluster, very high stress
        </p>
        <p className="flex items-center gap-2 py-1">
          <span className="inline-block w-3 h-3 rounded-full bg-amber-500/40 border-2 border-amber-500" />
          Cluster, high stress
        </p>
        <p className="flex items-center gap-2 py-1">
          <span className="inline-block w-3 h-3 rounded-full bg-emerald-500" />
          Existing STP
        </p>
        <p className="flex items-center gap-2 py-1">
          <span className="inline-block w-3 h-3 rounded-full border-2 border-dashed border-teal-500" />
          Proposed STP
        </p>
        <p className="flex items-center gap-2 py-1">
          <span className="inline-block w-3 h-3 rounded-full border-2 border-amber-500" />
          Hoskote 60 MLD proposal
        </p>
        <p className="mt-2 text-slate-500">
          Circle size = estimated MW. Distances are straight-line, not pipeline.
        </p>
      </div>
    </div>
  );
}