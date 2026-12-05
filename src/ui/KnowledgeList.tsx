import { CheckCircle2, HelpCircle, CircleDashed, type LucideIcon } from "lucide-react";
import Panel from "./Panel";
import { colors } from "./tokens";

type Status = "sourced" | "unverified" | "placeholder";

interface Item {
  title: string;
  detail: string;
  status: Status;
}

// What is sourced and what is assumed. Matches the honesty rules in the brief.
const items: Item[] = [
  {
    title: "1,964 KLD baseline",
    detail: "Peak for 12 BWSSB-linked centres, per news coverage. Assumed all freshwater.",
    status: "sourced",
  },
  {
    title: "Split across 3 clusters",
    detail: "Whitefield / Electronic City / Devanahalli split is our assumption.",
    status: "unverified",
  },
  {
    title: "Treated-water charge reimbursement",
    detail: "Reported cap Rs 8 lakh/yr. Policy text not checked.",
    status: "unverified",
  },
  {
    title: "WUE-linked reimbursement",
    detail: "Reported cap Rs 30 lakh/yr for WUE 0.7-1.3 L/kWh. Policy text not checked.",
    status: "unverified",
  },
  {
    title: "Household water use",
    detail: "135 L per person per day, 4 persons per household. To be verified.",
    status: "unverified",
  },
  {
    title: "Closed-loop cooling figure",
    detail: "About 85% less evaporative loss from trade press. Not rigorously sourced.",
    status: "placeholder",
  },
];

// Icon, label and colours for each status
const look: Record<Status, { label: string; icon: LucideIcon; chipBg: string; chipText: string; iconColor: string }> = {
  sourced: { label: "Sourced", icon: CheckCircle2, chipBg: "#D1FAE5", chipText: "#047857", iconColor: colors.primary },
  unverified: { label: "Unverified", icon: HelpCircle, chipBg: "#FEF3C7", chipText: "#B45309", iconColor: colors.amber },
  placeholder: { label: "Placeholder", icon: CircleDashed, chipBg: "#F1F5F9", chipText: "#475569", iconColor: "#94A3B8" },
};

interface Props {
  delay?: number;
}

export default function KnowledgeList({ delay = 0 }: Props) {
  return (
    <Panel title="What we know vs what we've assumed" subtitle="Check this before trusting any number" delay={delay}>
      <ul className="divide-y" style={{ borderColor: colors.border }}>
        {items.map((item) => {
          const s = look[item.status];
          const Icon = s.icon;
          return (
            <li key={item.title} className="flex items-start gap-3 py-3">
              <Icon size={20} className="mt-0.5 shrink-0" style={{ color: s.iconColor }} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold sm:text-base" style={{ color: colors.text }}>
                  {item.title}
                </p>
                <p className="text-xs sm:text-sm" style={{ color: colors.muted }}>
                  {item.detail}
                </p>
              </div>
              <span
                className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{ background: s.chipBg, color: s.chipText }}
              >
                {s.label}
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}