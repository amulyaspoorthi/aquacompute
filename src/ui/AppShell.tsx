// TEMPORARY layout. P2 replaces this file with the real sidebar and top bar.
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useScenario } from '../state/ScenarioContext'

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/cooling', label: 'Cooling Optimizer' },
  { to: '/water-finder', label: 'Water Finder' },
  { to: '/scorecard', label: 'Scorecard' },
]

export default function AppShell({ children }: { children: ReactNode }) {
  const { scenario, update, reset } = useScenario()

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <nav className="mb-4 flex gap-4">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => (isActive ? 'font-bold text-emerald-600' : 'text-slate-500')}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* Test controls to check that state is shared between pages */}
      <div className="mb-6 flex items-center gap-3">
        <span>IT load: {scenario.itMW} MW</span>
        <button className="rounded bg-white px-3 py-1" onClick={() => update({ itMW: scenario.itMW + 5 })}>
          +5 MW
        </button>
        <button className="rounded bg-white px-3 py-1" onClick={reset}>
          Reset scenario
        </button>
      </div>

      {children}
    </div>
  )
}