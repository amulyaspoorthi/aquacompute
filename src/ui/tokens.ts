// Design tokens: one place for colours, radii and shadows.
// Everyone imports from here so the whole app looks consistent.

export const colors = {
  bg: "#F1F7F9",
  card: "#FFFFFF",
  text: "#0F172A", // slate-900
  muted: "#64748B", // slate-500
  border: "#E2E8F0", // slate-200
  primary: "#10B981", // green: sustainability
  water: "#0EA5E9", // blue: water
  amber: "#F59E0B", // trade-offs / estimates
  red: "#EF4444", // deficit / over cap
  teal: "#14B8A6",
} as const;

export const radii = {
  card: "20px",
  chip: "9999px",
  small: "12px",
} as const;

export const shadows = {
  card: "0 1px 2px rgba(15,23,42,0.04), 0 8px 24px rgba(15,23,42,0.06)",
  popover: "0 10px 40px rgba(15,23,42,0.18)",
} as const;

// Accent names used by KpiCard etc. "soft" is a pale tint for icon backgrounds.
export type Accent = "green" | "blue" | "amber" | "red" | "teal";

export const accents: Record<Accent, { main: string; soft: string }> = {
  green: { main: colors.primary, soft: "#D1FAE5" },
  blue: { main: colors.water, soft: "#E0F2FE" },
  amber: { main: colors.amber, soft: "#FEF3C7" },
  red: { main: colors.red, soft: "#FEE2E2" },
  teal: { main: colors.teal, soft: "#CCFBF1" },
};