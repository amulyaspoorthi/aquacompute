import { useState } from "react";
import type { ReactNode } from "react";
import { Panel, PlaceholderBadge } from "./imports";
import type { Scenario } from "./imports";

type Props = { scenario: Scenario; update: (partial: Partial<Scenario>) => void };

// A title above each input, with an optional hint and Placeholder badge
function Field({ label, hint, badge, children }: { label: string; hint?: string; badge?: boolean; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-900">{label}</span>
        {badge && <PlaceholderBadge />}
      </div>
      {children}
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

// A row of buttons where exactly one is selected
function Choice<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={
            "rounded-lg border px-3 py-1.5 text-sm " +
            (o.value === value ? "border-emerald-500 bg-emerald-50 font-medium text-emerald-700" : "border-slate-200 text-slate-600 hover:bg-slate-50")
          }
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function NumberField({ value, onChange, unit, step = 1 }: { value: number | ""; onChange: (n: number | null) => void; unit: string; step?: number }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="number" min={0} step={step} value={value}
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        className="w-28 rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
      />
      <span className="text-sm text-slate-500">{unit}</span>
    </div>
  );
}

export function InputsPanel({ scenario, update }: Props) {
  // "Custom" location is a label only, so it lives in local state (clusterId has no "custom" value)
  const [custom, setCustom] = useState(false);

  return (
    <Panel title="Hypothetical facility inputs">
      <div className="space-y-5">
        <Field label="Location preset" hint="Label only. No verified water-stress rating.">
          <Choice<string>
            value={custom ? "custom" : scenario.clusterId}
            options={[
              { value: "whitefield", label: "Whitefield" },
              { value: "electronic-city", label: "Electronic City" },
              { value: "devanahalli", label: "Devanahalli" },
              { value: "custom", label: "Custom" },
            ]}
            onChange={(v) => {
              setCustom(v === "custom");
              if (v !== "custom") update({ clusterId: v as Scenario["clusterId"] });
            }}
          />
        </Field>

        <Field label="IT capacity">
          <NumberField value={scenario.itMW} unit="MW" onChange={(n) => n !== null && update({ itMW: n })} />
        </Field>

        <Field label={`Average load: ${Math.round(scenario.avgLoadPct * 100)}%`}>
          {/* Slider shows 10-100 but we store a fraction (0.1-1) */}
          <input
            type="range" min={10} max={100} step={5} className="w-full accent-emerald-500"
            value={Math.round(scenario.avgLoadPct * 100)}
            onChange={(e) => update({ avgLoadPct: Number(e.target.value) / 100 })}
          />
        </Field>

        <Field label="Freshwater constraint">
          <Choice
            value={scenario.freshwaterConstraint}
            options={[{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]}
            onChange={(v) => update({ freshwaterConstraint: v })}
          />
        </Field>

        <Field label="Freshwater cap (optional)" hint="User-defined scenario limit, not an official regulation. Empty = no cap.">
          <NumberField
            value={scenario.freshwaterCapMLD ?? ""} unit="MLD" step={0.1}
            onChange={(n) => update({ freshwaterCapMLD: n })}
          />
        </Field>

        <Field label="Priority">
          <Choice
            value={scenario.priority}
            options={[{ value: "water", label: "Water" }, { value: "balanced", label: "Balanced" }, { value: "cost", label: "Cost" }]}
            onChange={(v) => update({ priority: v })}
          />
        </Field>

        <label className="flex items-center gap-2 text-sm text-slate-900">
          <input type="checkbox" className="accent-emerald-500" checked={scenario.liquidReady} onChange={(e) => update({ liquidReady: e.target.checked })} />
          Hardware is liquid-cooling-ready
        </label>

        <Field label="Electricity tariff" badge>
          <NumberField value={scenario.tariffRsPerKWh} unit="Rs/kWh" step={0.5} onChange={(n) => n !== null && update({ tariffRsPerKWh: n })} />
        </Field>
        <Field label="Freshwater price" badge>
          <NumberField value={scenario.freshwaterRsPerKL} unit="Rs/kL" onChange={(n) => n !== null && update({ freshwaterRsPerKL: n })} />
        </Field>
        <Field label="Treated water price" badge>
          <NumberField value={scenario.treatedRsPerKL} unit="Rs/kL" onChange={(n) => n !== null && update({ treatedRsPerKL: n })} />
        </Field>

        {/* Read-only: this value is set on the Water Finder page */}
        <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          Assumed treated supply (from Water Finder):{" "}
          <b>{scenario.assumedTreatedSupplyMLD === null ? "none set" : `${scenario.assumedTreatedSupplyMLD} MLD`}</b>
          <span className="mt-1 block text-xs text-slate-500">A scenario assumption, not verified supply. Set it on the Water Finder page.</span>
        </div>
      </div>
          </Panel>
  );
}