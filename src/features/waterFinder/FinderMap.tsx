// src/features/waterFinder/FinderMap.tsx
// The map: clusters, sewage plants (STPs), straight-line links and click handling.

import { Fragment, useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { clusters, plants } from "../../mocks/data";
import type { LayerState } from "./LayersPanel";
import type { Cluster, Plant } from "../../types";
import { nearestPlants } from "../../mocks/engine";
const COLORS = {
  amber: "#F59E0B",
  red: "#EF4444",
  green: "#10B981",
  teal: "#14B8A6",
  grey: "#64748B",
};

// Centre of the map: east Bengaluru
const MAP_CENTER: [number, number] = [12.97, 77.72];

// Is this plant switched on in the Layers panel?
function isPlantVisible(p: Plant, layers: LayerState): boolean {
  if (p.id === "hoskote-proposed") return layers.hoskote;
  return p.status === "existing" ? layers.existingStps : layers.proposedStps;
}

// Small helper: moves the map to a plant when it is selected
function FlyToPlant({ plant }: { plant: Plant | null }) {
  const map = useMap();
  useEffect(() => {
    if (plant) map.flyTo([plant.lat, plant.lng], 12);
  }, [plant, map]);
  return null;
}

interface Props {
  layers: LayerState;
  selectedClusterId: Cluster["id"] | null;
  onSelectCluster: (id: Cluster["id"]) => void;
  selectedPlantId: string | null;
  onSelectPlant: (id: string) => void;
}

export default function FinderMap({
  layers,
  selectedClusterId,
  onSelectCluster,
  selectedPlantId,
  onSelectPlant,
}: Props) {
  const selectedCluster = clusters.find((c) => c.id === selectedClusterId) ?? null;
  const selectedPlant = plants.find((p) => p.id === selectedPlantId) ?? null;

  // The 4 nearest plants to the selected cluster (only ones that are switched on)
  const linkedPlants = selectedCluster
    ? nearestPlants(selectedCluster, plants.filter((p) => isPlantVisible(p, layers)), 4)
    : [];

  return (
    <MapContainer center={MAP_CENTER} zoom={10} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />

      <FlyToPlant plant={selectedPlant} />

      {/* Straight-line links from the selected cluster to its nearest plants */}
           {layers.links &&
        selectedCluster &&
        linkedPlants.map(({ plant, distanceKm }) => (
          <Polyline
            key={plant.id}
            positions={[
              [selectedCluster.lat, selectedCluster.lng],
              [plant.lat, plant.lng],
            ]}
            pathOptions={{ color: COLORS.grey, weight: 2, dashArray: "6 6" }}
          >
            <Tooltip permanent direction="center">
              {distanceKm.toFixed(1)} km straight-line
            </Tooltip>
          </Polyline>
        ))}

      {/* Cluster markers: click to select */}
      {layers.clusters &&
        clusters.map((c) => {
          const colour = c.stressLevel === "very-high" ? COLORS.red : COLORS.amber;
          const isSelected = c.id === selectedClusterId;
          return (
            <CircleMarker
              key={c.id}
              center={[c.lat, c.lng]}
              radius={8 + c.estCapacityMW / 10}
              pathOptions={{
                color: colour,
                fillColor: colour,
                fillOpacity: 0.4,
                weight: isSelected ? 5 : 2,
              }}
              eventHandlers={{ click: () => onSelectCluster(c.id) }}
            >
              <Tooltip>
                <strong>{c.name} cluster</strong>
                <br />
                Estimated capacity: ~{c.estCapacityMW} MW (Estimate)
                <br />
                Baseline split across clusters is our assumption.
                <br />
                Click to see nearest plants.
              </Tooltip>
            </CircleMarker>
          );
        })}

      {/* Plant markers: click to select */}
      {plants
        .filter((p) => isPlantVisible(p, layers))
        .map((p) => {
          const isProposed = p.status === "proposed";
          const isHoskote = p.id === "hoskote-proposed";
          const isSelected = p.id === selectedPlantId;
          return (
            <Fragment key={p.id}>
              {isHoskote && (
                <CircleMarker
                  center={[p.lat, p.lng]}
                  radius={16}
                  pathOptions={{ color: COLORS.amber, fill: false, weight: 3 }}
                  interactive={false}
                />
              )}
              <CircleMarker
                center={[p.lat, p.lng]}
                radius={isSelected ? 10 : 7}
                pathOptions={
                  isProposed
                    ? { color: COLORS.teal, fillColor: COLORS.teal, fillOpacity: 0.1, weight: isSelected ? 4 : 2, dashArray: "4 4" }
                    : { color: COLORS.green, fillColor: COLORS.green, fillOpacity: 0.9, weight: isSelected ? 4 : 2 }
                }
                eventHandlers={{ click: () => onSelectPlant(p.id) }}
              >
                <Tooltip>
                  <strong>{p.name}</strong>
                  <br />
                  {isProposed ? "Proposed" : "Existing"} · reported capacity {p.capacityMLD} MLD
                  <br />
                  Potential source: spare supply, quality and pipeline not verified
                </Tooltip>
              </CircleMarker>
            </Fragment>
          );
        })}
    </MapContainer>
  );
}