import { X } from "lucide-react";
import { colors, shadows } from "./tokens";

type Status = "sourced" | "unverified" | "placeholder";

interface Item {
  name: string;
  value: string;
  source: string;
  status: Status;
}

interface Group {
  title: string;
  items: Item[];
}

// TEMPORARY hardcoded list. Later this is built from /src/data/*.json.
const groups: Group[] = [
  {
    title: "Baseline and city context",
    items: [
      { name: "Data-centre baseline draw", value: "1,964 KLD peak (12 BWSSB-linked centres)", source: "BWSSB, per news coverage", status: "sourced" },
      { name: "Split across 3 clusters", value: "Whitefield 1,000 / Electronic City 600 / Devanahalli 364 KLD", source: "Our assumption", status: "unverified" },
      { name: "Bengaluru water deficit", value: "~500 MLD of ~2,600 MLD required", source: "News coverage (verify)", status: "sourced" },
      { name: "National cooling-water demand", value: "~150 billion L now to ~358 billion L by 2030", source: "TERI (a projection)", status: "sourced" },
    ],
  },
  {
    title: "Assumptions",
    items: [
      { name: "Household water use", value: "135 L per person per day, 4 persons per household", source: "To be verified", status: "unverified" },
      { name: "Grid emission factor", value: "0.675 tCO2/MWh", source: "CEA, 2025-26", status: "sourced" },
    ],
  },
  {
    title: "Policy (Karnataka Sustainable Data Centre Policy 2026-2031)",
    items: [
      { name: "Treated-water charge reimbursement", value: "Reported cap Rs 8 lakh/yr", source: "News coverage, policy text not checked", status: "unverified" },
      { name: "WUE-linked reimbursement", value: "Reported cap Rs 30 lakh/yr for WUE 0.7-1.3 L/kWh", source: "News coverage, policy text not checked", status: "unverified" },
    ],
  },
  {
    title: "Cooling and cost figures",
    items: [
      { name: "Evaporative, air-cooled, adiabatic PUE and WUE ranges", value: "Ranges from a US-based ASHRAE column", source: "Placeholder, not India-specific", status: "placeholder" },
      { name: "Closed-loop cooling", value: "~85% less evaporative loss (trade press)", source: "Not rigorously sourced", status: "placeholder" },
      { name: "Electricity tariff and water prices", value: "Not set yet", source: "Placeholder until sourced", status: "placeholder" },
    ],
  },
];

// Colours and labels for each status chip
const chip: Record<Status, { label: string; style: React.CSSProperties }> = {
  sourced: { label: "Sourced", style: { background: "#D1FAE5", color: "#047857" } },
  unverified: { label: "Unverified", style: { background: "#FEF3C7", color: "#B45309", border: "1px solid #FCD34D" } },
  placeholder: { label: "Placeholder", style: { background: "#F1F5F9", color: "#475569", border: "1px dashed #94A3B8" } },
};

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function SourcesModal({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6"
        style={{ boxShadow: shadows.popover }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold" style={{ color: colors.text }}>
              Sources & Assumptions
            </h2>
            <p className="mt-1 text-sm" style={{ color: colors.muted }}>
              AquaCompute is a what-if simulator on estimated numbers, not a measurement tool. Only on-site water is
              counted; indirect power-plant water is excluded.
            </p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {groups.map((group) => (
          <section key={group.title} className="mt-6">
            <h3 className="text-sm font-bold uppercase tracking-wide" style={{ color: colors.muted }}>
              {group.title}
            </h3>
            <ul className="mt-2 divide-y" style={{ borderColor: colors.border }}>
              {group.items.map((item) => (
                <li key={item.name} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm font-semibold" style={{ color: colors.text }}>
                      {item.name}
                    </p>
                    <p className="text-sm" style={{ color: colors.text }}>
                      {item.value}
                    </p>
                    <p className="text-xs" style={{ color: colors.muted }}>
                      Source: {item.source}
                    </p>
                  </div>
                  <span
                    className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                    style={chip[item.status].style}
                  >
                    {chip[item.status].label}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}