// Routes for all pages. Owner: P1.
import { Route, Routes } from 'react-router-dom'
import CoolingOptimizer from './pages/CoolingOptimizer'
import Dashboard from './pages/Dashboard'
import Scorecard from './pages/Scorecard'
import WaterFinder from './pages/WaterFinder'
import AppShell from './ui/AppShell'

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/cooling" element={<CoolingOptimizer />} />
        <Route path="/water-finder" element={<WaterFinder />} />
        <Route path="/scorecard" element={<Scorecard />} />
      </Routes>
    </AppShell>
  )
}