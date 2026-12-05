import { useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Snowflake,
  MapPinned,
  BarChart3,
  BookOpen,
  RotateCcw,
  Droplets,
  type LucideIcon,
} from "lucide-react";
import { useScenario } from "../state/ScenarioContext";
import SourcesModal from "./SourcesModal";
import { colors } from "./tokens";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  stretch?: boolean;
}

const navItems: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/cooling", label: "Cooling Optimizer", icon: Snowflake },
  { to: "/water-finder", label: "Water Finder", icon: MapPinned },
  { to: "/scorecard", label: "Scorecard", icon: BarChart3, stretch: true },
];

// Page title shown in the top bar, by route
const titles: Record<string, string> = {
  "/": "Dashboard",
  "/cooling": "Cooling Optimizer",
  "/water-finder": "Water Finder",
  "/scorecard": "Scorecard",
};

const clusterNames = {
  whitefield: "Whitefield",
  "electronic-city": "Electronic City",
  devanahalli: "Devanahalli",
} as const;

const methodNames: Record<string, string> = {
  evaporative: "Evaporative",
  "air-cooled": "Air-cooled",
  adiabatic: "Adiabatic",
  "closed-loop": "Closed-loop",
};

export default function AppShell({ children }: { children: ReactNode }) {
  const { scenario, reset } = useScenario();
  const { pathname } = useLocation();
  const [sourcesOpen, setSourcesOpen] = useState(false);

  // Build the scenario chip. Each mode is labelled so they are never mixed silently.
  const cluster = clusterNames[scenario.clusterId];
  let chip: string;
  if (scenario.mode === "existing") {
    chip = `${cluster} · Existing clusters · ${scenario.treatedSharePct}% treated`;
  } else {
    const [methodId, source] = (scenario.selectedOptionKey ?? "").split("|");
    const option = methodId
      ? `${methodNames[methodId] ?? methodId} · ${source === "treated" ? "Treated" : "Freshwater"}`
      : "No option selected";
    chip = `${cluster} · ${scenario.itMW} MW · ${Math.round(scenario.avgLoadPct * 100)}% · ${option}`;
  }

  // Shared look for sidebar links
  const linkClass = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors";

  return (
    <div className="flex min-h-screen" style={{ background: colors.bg, color: colors.text }}>
      {/* Sidebar: icons only on small screens, full labels from lg up */}
      <aside
        className="sticky top-0 flex h-screen w-16 shrink-0 flex-col border-r bg-white p-2 lg:w-64 lg:p-4"
        style={{ borderColor: colors.border }}
      >
        {/* Logo */}
        <div className="mb-6 flex items-center gap-3 px-1 py-2">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
            style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.water})` }}
          >
            <Droplets size={22} />
          </span>
          <span className="hidden text-xl font-extrabold tracking-tight lg:inline">AquaCompute</span>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon, stretch }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              title={label}
              className={linkClass}
              style={({ isActive }) => ({
                background: isActive ? "#D1FAE5" : "transparent",
                color: isActive ? "#047857" : colors.muted,
              })}
            >
              <Icon size={20} className="shrink-0" />
              <span className="hidden lg:inline">{label}</span>
              {stretch && (
                <span className="ml-auto hidden rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 lg:inline">
                  stretch
                </span>
              )}
            </NavLink>
          ))}

          {/* Sources opens a modal, so it is a button, not a link */}
          <button
            type="button"
            title="Sources & Assumptions"
            onClick={() => setSourcesOpen(true)}
            className={`${linkClass} text-left hover:bg-slate-50`}
            style={{ color: colors.muted }}
          >
            <BookOpen size={20} className="shrink-0" />
            <span className="hidden lg:inline">Sources & Assumptions</span>
          </button>
        </nav>

        <p className="mt-auto hidden px-2 text-xs lg:block" style={{ color: colors.muted }}>
          Estimates only
        </p>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar: title, scenario chip, reset */}
        <header
          className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 px-4 py-3 backdrop-blur sm:px-8"
          style={{ background: "rgba(241,247,249,0.85)" }}
        >
          <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{titles[pathname] ?? "AquaCompute"}</h1>

          <div className="flex min-w-0 items-center gap-2">
            <span
              className="truncate rounded-full border bg-white px-3 py-1.5 text-xs font-semibold sm:text-sm"
              style={{ borderColor: colors.border, color: colors.text }}
              title="Current shared scenario"
            >
              {chip}
            </span>
            <button
              type="button"
              onClick={reset}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white sm:text-sm"
              style={{ background: colors.primary }}
            >
              <RotateCcw size={14} />
              Reset scenario
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 pb-10 pt-2 sm:px-8">
                    {children}
        </main>
      </div>

      <SourcesModal open={sourcesOpen} onClose={() => setSourcesOpen(false)} />
    </div>
  );
}