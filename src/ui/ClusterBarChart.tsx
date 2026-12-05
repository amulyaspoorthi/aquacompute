import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Panel from "./Panel";
import EstimateBadge from "./EstimateBadge";
import BaselineCaveat from "./BaselineCaveat";
import { colors } from "./tokens";

// One row per cluster, with low / base / high baseline in KLD
export interface ClusterBar {
  name: string;
  low: number;
  base: number;
  high: number;
}

interface Props {
  data: ClusterBar[];
  delay?: number;
}

// Grouped bar chart: baseline water draw by cluster, shown as a range.
export default function ClusterBarChart({ data, delay = 0 }: Props) {
  // Round so tooltips show clean whole numbers
  const rows = data.map((d) => ({
    name: d.name,
    Low: Math.round(d.low),
    Base: Math.round(d.base),
    High: Math.round(d.high),
  }));

  return (
    <Panel
      title="Baseline draw by cluster"
      subtitle="KLD per day, peak. Existing clusters (top-down)"
      action={
        <EstimateBadge
          info={{
            title: "Cluster split",
            verified: false,
            assumption:
              "The split of 1,964 KLD across clusters is our assumption. Low and high are placeholder +/-20% around it, not sourced.",
            sources: ["Our assumption"],
          }}
        />
      }
      delay={delay}
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border} />
            <XAxis dataKey="name" tick={{ fill: colors.muted, fontSize: 13 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: colors.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v) => `${v} KLD`} />
            <Legend />
            <Bar dataKey="Low" fill="#BAE6FD" radius={[6, 6, 0, 0]} />
            <Bar dataKey="Base" fill={colors.water} radius={[6, 6, 0, 0]} />
            <Bar dataKey="High" fill="#0369A1" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3">
        <BaselineCaveat showModeNote={false} />
      </div>
    </Panel>
  );
}