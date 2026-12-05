import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Info } from "lucide-react";
import Panel from "./Panel";
import StatNumber from "./StatNumber";
import EstimateBadge from "./EstimateBadge";
import SourcePopover, { type SourceInfo } from "./SourcePopover";
import { accents, colors, type Accent } from "./tokens";

interface Props {
  icon: LucideIcon;
  label: string;
  value: number | null; // null => show emptyText instead of a number
  unit?: string;
  decimals?: number;
  accent?: Accent;
  referenceText?: string; // the "vs reference" line
  progressPct?: number; // 0-100, thin bar at the bottom
  badge?: "estimate" | "placeholder"; // honesty badge
  info?: SourceInfo; // click the (i) icon or badge to see this
  emptyText?: string; // shown when value is null
  children?: ReactNode; // extra content: caveat, low/base/high...
  delay?: number;
}

// KPI card: icon, label, big animated number + unit, reference line, progress bar.
export default function KpiCard({
  icon: Icon,
  label,
  value,
  unit,
  decimals = 0,
  accent = "green",
  referenceText,
  progressPct,
  badge,
  info,
  emptyText = "Not available yet",
  children,
  delay = 0,
}: Props) {
  const { main, soft } = accents[accent];
  const pct = progressPct === undefined ? undefined : Math.max(0, Math.min(100, progressPct));

  return (
    <Panel delay={delay} className="flex h-full flex-col">
      {/* Top row: icon + label on the left, badge + info on the right */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            style={{ background: soft, color: main }}
          >
            <Icon size={22} />
          </span>
          <p className="text-sm font-semibold leading-tight sm:text-base" style={{ color: colors.muted }}>
            {label}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {badge && <EstimateBadge variant={badge} info={info} />}
          {info && (
            <SourcePopover info={info} label="Show source and assumption">
              <Info size={16} style={{ color: colors.muted }} />
            </SourcePopover>
          )}
        </div>
      </div>

      {/* Big number, or an empty state */}
      <div className="mt-5">
        {value === null ? (
          <p className="text-base font-semibold" style={{ color: colors.muted }}>
            {emptyText}
          </p>
        ) : (
          <StatNumber value={value} unit={unit} decimals={decimals} size="lg" />
        )}
      </div>

      {referenceText && (
        <p className="mt-2 text-sm" style={{ color: colors.muted }}>
          {referenceText}
        </p>
      )}

      {children && <div className="mt-3">{children}</div>}

      {/* Thin progress bar pinned to the bottom of the card */}
      {pct !== undefined && (
        <div className="mt-auto pt-4">
          <div className="h-1.5 w-full rounded-full" style={{ background: "#E2E8F0" }}>
            <div
              className="h-1.5 rounded-full transition-all duration-700"
              style={{ width: `${pct}%`, background: main }}
            />
          </div>
        </div>
      )}
    </Panel>
  );
}