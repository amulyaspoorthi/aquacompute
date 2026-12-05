import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import { Panel } from "./imports";
import type { OptionResult } from "./imports";
import { METHOD_NAMES } from "./KpiRow";

const shortName = (o: OptionResult) => `${METHOD_NAMES[o.methodId]}, ${o.source === "treated" ? "treated" : "fresh"}`;
const fmt = (n: number, d = 0) => n.toLocaleString("en-IN", { maximumFractionDigits: d });

// One small bar chart for one metric. Feasible options only.
function MetricBars({ title, unit, color, options, getValue, decimals = 0 }: {
  title: string; unit: string; color: string; options: OptionResult[]; getValue: (o: OptionResult) => number; decimals?: number;
}) {
  const data = options.filter((o) => o.feasible).map((o) => ({ name: shortName(o), value: getValue(o) }));
  return (
    <div>
      <p className="mb-1 text-sm font-medium text-slate-900">
        {title} <span className="text-xs font-normal text-slate-500">({unit})</span>
      </p>
      {data.length === 0 ? (
        <p className="text-sm text-slate-500">No feasible options to chart.</p>
      ) : (
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => fmt(Number(v), decimals)} fontSize={11} />
              <YAxis type="category" dataKey="name" width={130} fontSize={11} />
              <Tooltip formatter={(v) => fmt(Number(v), decimals)} />
              <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

type Point = { name: string; x: number; y: number };
const toPoint = (o: OptionResult): Point => ({
  name: shortName(o),
  x: o.electricityMWhPerYear.base,
  y: o.freshwaterLitresPerDay.base / 1e6, // litres/day -> ML/day
});

// Hover box for the scatter chart
function PointTip({ active, payload }: { active?: boolean; payload?: { payload: Point }[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-700 shadow">
      <p className="font-semibold text-slate-900">{p.name}</p>
      <p>Electricity: {fmt(p.x)} MWh/yr</p>
      <p>Freshwater: {fmt(p.y, 2)} ML/day</p>
    </div>
  );
}

export function OptionCharts({ options }: { options: OptionResult[] }) {
  // Green = feasible, red = over the freshwater cap, grey = rejected for another reason
  const feasible = options.filter((o) => o.feasible).map(toPoint);
  const overCap = options.filter((o) => !o.feasible && !o.meetsCap).map(toPoint);
  const otherRejected = options.filter((o) => !o.feasible && o.meetsCap).map(toPoint);

  return (
    <Panel title="Charts: each metric has its own axis (different units)">
      <div className="space-y-5">
        <MetricBars title="Freshwater" unit="ML/day" color="#0EA5E9" options={options} getValue={(o) => o.freshwaterLitresPerDay.base / 1e6} decimals={2} />
        <MetricBars title="Electricity" unit="MWh/yr" color="#F59E0B" options={options} getValue={(o) => o.electricityMWhPerYear.base} />
        <MetricBars title="CO2" unit="tCO2/yr" color="#14B8A6" options={options} getValue={(o) => o.co2TonnesPerYear.base} />

        <div>
          <p className="mb-1 text-sm font-medium text-slate-900">Water vs electricity trade-off</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, bottom: 25, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number" dataKey="x" fontSize={11}
                  domain={[(min: number) => Math.floor(min * 0.95), (max: number) => Math.ceil(max * 1.05)]}
                  tickFormatter={(v) => fmt(Number(v))}
                  label={{ value: "Electricity (MWh/yr)", position: "insideBottom", offset: -15 }}
                />
                <YAxis type="number" dataKey="y" fontSize={11} label={{ value: "Freshwater (ML/day)", angle: -90, position: "insideLeft" }} />
                <Tooltip content={<PointTip />} />
                <Scatter data={feasible} fill="#10B981" />
                <Scatter data={overCap} fill="#EF4444" />
                <Scatter data={otherRejected} fill="#94A3B8" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Green = feasible. Red = over your freshwater cap. Grey = rejected for another reason. Lower left is better on both.
          </p>
        </div>
        <p className="text-xs text-slate-500">All values are estimates. On-site water only; indirect power-plant water excluded.</p>
      </div>
    </Panel>
  );
}