import { Droplets, Snowflake, Waves, Wind } from "lucide-react";
import { EstimateBadge, Panel, isZeroWater, wueBandStatus } from "./imports";
import type { MethodId, OptionResult, Range } from "./imports";
import { METHOD_NAMES, SOURCE_NAMES } from "./KpiRow";

// MOCK: P1's assumptions.json will replace this. Both incentives are UNVERIFIED (news coverage).
const INCENTIVES = [
  { id: "treated-water", label: "Treated-water charge reimbursement", capLakhPerYear: 8 },
  { id: "wue-linked", label: "WUE-linked reimbursement (WUE 0.7 to 1.3 L/kWh)", capLakhPerYear: 30 },
];

// Convert every value in a Range (e.g. litres -> megalitres)
const scale = (r: Range, f: (n: number) => number): Range => ({ low: f(r.low), base: f(r.base), high: f(r.high) });
const fmt = (n: number, d = 0) => n.toLocaleString("en-IN", { maximumFractionDigits: d });

// Static icons only, no animation
function MethodIcon({ id }: { id: MethodId }) {
  if (id === "evaporative") return <Droplets size={20} className="text-sky-500" />;
  if (id === "air-cooled") return <Wind size={20} className="text-slate-500" />;
  if (id === "adiabatic") return <Waves size={20} className="text-teal-500" />;
  return <Snowflake size={20} className="text-emerald-500" />;
}

// One line of text about the WUE policy band. Never says "fails".
function wueNote(wueBase: number): string {
  if (isZeroWater(wueBase)) return "No on-site water; reimbursement eligibility unknown, check the policy text";
  const status = wueBandStatus(wueBase);
  const text = `WUE about ${wueBase.toFixed(2)} L/kWh`;
  if (status === "inside") return `${text}: inside the reported policy band of 0.7 to 1.3 L/kWh (band unverified).`;
  if (status === "below") return `${text}: below the reported policy band of 0.7 to 1.3 L/kWh (band unverified).`;
  return `${text}: above the reported policy band of 0.7 to 1.3 L/kWh (band unverified).`;
}

// One row: label on the left, value + unit + Estimate badge on the right
function Metric({ label, value, unit, badge }: { label: string; value: string; unit: string; badge: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="flex items-center gap-2">
        <span className="font-semibold text-slate-900">{value}</span>
        <span className="text-xs text-slate-500">{unit}</span>
        {badge}
      </span>
    </div>
  );
}

function OptionCard({ option, isRecommended, capMLD }: { option: OptionResult; isRecommended: boolean; capMLD: number | null }) {
  const fresh = scale(option.freshwaterLitresPerDay, (l) => l / 1e6); // litres/day -> ML/day
  const treated = scale(option.treatedLitresPerDay, (l) => l / 1e6);
  const cost = scale(option.costRsPerYear, (rs) => rs / 1e7); // Rs -> Rs crore

  // Small tag at the top right of the card
  let tag = "";
  if (!option.feasible) tag = "Rejected";
  else if (isRecommended) tag = "Recommended";
  else if (option.rank !== null) tag = `Rank #${option.rank}`;

  return (
    <div className={"rounded-2xl p-4 shadow-sm " + (option.feasible ? "bg-white" : "bg-slate-100 opacity-70")}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <MethodIcon id={option.methodId} />
          <div>
            <p className="font-semibold text-slate-900">{METHOD_NAMES[option.methodId]}</p>
            <p className="text-xs text-slate-500">{SOURCE_NAMES[option.source]}</p>
          </div>
        </div>
        {tag && (
          <span className={"rounded-full px-2 py-0.5 text-xs font-medium " + (isRecommended ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600")}>
            {tag}
          </span>
        )}
      </div>

      {option.methodId === "closed-loop" && (
        <p className="mt-2 text-xs">
          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-700">Placeholder, not rigorously sourced</span>
        </p>
      )}

      {/* Feasible: show numbers. Rejected: show the reasons instead. */}
      {option.feasible ? (
        <div className="mt-3 space-y-2">
          <Metric label="Freshwater" value={fmt(fresh.base, 2)} unit="ML/day"
            badge={<EstimateBadge range={fresh} unit="ML/day" decimals={2} assumption="WUE x IT energy. On-site water only; indirect power-plant water excluded." />} />
          {option.source === "treated" && (
            <Metric label="Treated water" value={fmt(treated.base, 2)} unit="ML/day"
              badge={<EstimateBadge range={treated} unit="ML/day" decimals={2} assumption="Uses the treated supply you assumed on the Water Finder (a scenario assumption, not verified supply)." />} />
          )}
          <Metric label="Electricity" value={fmt(option.electricityMWhPerYear.base)} unit="MWh/yr"
            badge={<EstimateBadge range={option.electricityMWhPerYear} unit="MWh/yr" assumption="MW x 8,760 h x load x PUE." />} />
          <Metric label="CO2" value={fmt(option.co2TonnesPerYear.base)} unit="tCO2/yr"
            badge={<EstimateBadge range={option.co2TonnesPerYear} unit="tCO2/yr" assumption="Electricity x 0.675 tCO2/MWh (CEA, 2025-26)." />} />
          <Metric label="Cost (placeholder prices)" value={fmt(cost.base, 1)} unit="Rs crore/yr"
            badge={<EstimateBadge range={cost} unit="Rs crore/yr" decimals={1} assumption="Tariff and water prices are placeholders until sourced." />} />
          <p className="text-xs text-slate-500">
            {option.meetsCap
              ? capMLD === null ? "No freshwater cap set." : `Meets your freshwater cap of ${capMLD} MLD (a user-defined scenario limit).`
              : "Over your freshwater cap."}
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-1 text-sm text-slate-700">
          {option.rejectedReasons.map((reason) => (
            <p key={reason}>Rejected: {reason}</p>
          ))}
        </div>
      )}

      <p className="mt-3 border-t border-slate-200 pt-2 text-xs text-slate-500">{wueNote(option.wue.base)}</p>
    </div>
  );
}

export function OptionCards({ options, recommendedKey, capMLD }: { options: OptionResult[]; recommendedKey: string | null; capMLD: number | null }) {
  return (
    <Panel title="Option comparison: 4 cooling methods x 2 water sources">
      <div className="grid gap-4 md:grid-cols-2">
        {options.map((o) => (
          <OptionCard key={o.key} option={o} isRecommended={o.key === recommendedKey} capMLD={capMLD} />
        ))}
      </div>

      {/* Both incentives shown separately. Neither is verified. */}
      <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
        <p className="font-medium text-slate-900">Reported incentives (Karnataka Sustainable Data Centre Policy 2026-2031, per news coverage)</p>
        <div className="mt-2 space-y-1">
          {INCENTIVES.map((i) => (
            <p key={i.id}>
              {i.label}: reported cap Rs {i.capLakhPerYear} lakh/yr.{" "}
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">Unverified, confirm in policy document</span>
            </p>
          ))}
        </div>
      </div>
    </Panel>
  );
}