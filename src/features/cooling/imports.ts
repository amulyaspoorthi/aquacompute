// ONE place to swap mocks for the real files. When P1/P2 push, change only these lines.
export type { Scenario, OptionResult, Range, MethodId, WaterSource } from "../../mocks/types";
export { useScenario, Panel, KpiCard, EstimateBadge, PlaceholderBadge } from "../../mocks/mockApp";
export { evaluateOptions, rankOptions, wueBandStatus, isZeroWater } from "../../mocks/mockEngine";