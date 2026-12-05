import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import Panel from "./Panel";
import EstimateBadge from "./EstimateBadge";
import BaselineCaveat from "./BaselineCaveat";
import { colors } from "./tokens";

interface Props {
  baselineKLD: number; // total baseline, KLD
  treatedSharePct: number; // 0-100, from the shared scenario
  delay?: number;
}

// Donut: how the baseline splits after the switch to treated water.
export default function ShareDonutChart({ baselineKLD, treatedSharePct, delay = 0 }: Props) {
  const treated = Math.round((baselineKLD * treatedSharePct) / 100);
  const remaining = Math.round(baselineKLD - treated);

  const slices = [
    { name: "Treated water", value: treated, color: colors.primary },
    { name: "Remaining freshwater", value: remaining, color: colors.water },
  ];

  return (
    <Panel
      title="Baseline after the switch"
      subtitle="KLD per day. Existing clusters (top-down)"
      action={
        <EstimateBadge
          info={{
            title: "Treated share",
            verified: false,
            assumption:
              "The treated share is a scenario setting you choose with the slider. It is not verified supply: treatment plant capacity is not spare water.",
            sources: ["Our scenario"],
          }}
        />
      }
      delay={delay}
    >
      {/* Donut with a label in the centre */}
      <div className="relative h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="88%"
              paddingAngle={treated > 0 && remaining > 0 ? 3 : 0}
              stroke="none"
            >
              {slices.map((s) => (
                <Cell key={s.name} fill={s.color} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => `${Number(v).toLocaleString("en-IN")} KLD`} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold tabular-nums" style={{ color: colors.text }}>
            {treatedSharePct}%
          </span>
          <span className="text-sm font-medium" style={{ color: colors.muted }}>
            moved to treated water
          </span>
        </div>
      </div>

      {/* Compact legend with the KLD values */}
      <ul className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm">
        {slices.map((s) => (
          <li key={s.name} className="flex items-center gap-2" style={{ color: colors.text }}>
            <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
            {s.name}: <span className="font-bold">{s.value.toLocaleString("en-IN")} KLD</span>
          </li>
        ))}
      </ul>

      <div className="mt-3">
        <BaselineCaveat showModeNote={false} />
      </div>
    </Panel>
  );
}