// Typed access to the data files. Import from here, not from the JSON directly.
import type { Assumptions, Cluster, CoolingMethod, Plant } from '../types'
import assumptionsJson from './assumptions.json'
import clustersJson from './clusters.json'
import coolingJson from './cooling.json'
import plantsJson from './plants.json'

export const assumptions: Assumptions = assumptionsJson
export const clusters = clustersJson as Cluster[]
export const coolingMethods = coolingJson as CoolingMethod[]
export const plants = plantsJson as Plant[]
