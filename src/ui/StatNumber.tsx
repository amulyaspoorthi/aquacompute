import CountUpImport from "react-countup";
import { colors } from "./tokens";

// react-countup is an older-style package. Depending on the bundler, the import
// can arrive wrapped as { default: Component }. This line unwraps it either way.
const CountUp: typeof CountUpImport =
  (CountUpImport as unknown as { default?: typeof CountUpImport }).default ?? CountUpImport;

interface Props {
  value: number;
  unit?: string; // small text after the number, e.g. "KLD"
  decimals?: number;
  size?: "md" | "lg" | "xl";
  color?: string;
  animate?: boolean; // false => show the final number immediately
}

const sizes = { md: "text-2xl", lg: "text-4xl", xl: "text-5xl" };

// Big bold number with a small unit. Counts up on load and on value change.
export default function StatNumber({
  value,
  unit,
  decimals = 0,
  size = "lg",
  color = colors.text,
  animate = true,
}: Props) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className={`${sizes[size]} font-extrabold tracking-tight tabular-nums`} style={{ color }}>
        {animate ? (
          <CountUp end={value} decimals={decimals} duration={1.1} separator="," preserveValue />
        ) : (
          value.toLocaleString("en-IN", { maximumFractionDigits: decimals, minimumFractionDigits: decimals })
        )}
      </span>
      {unit && (
        <span className="text-sm font-medium sm:text-base" style={{ color: colors.muted }}>
          {unit}
        </span>
      )}
    </span>
  );
}