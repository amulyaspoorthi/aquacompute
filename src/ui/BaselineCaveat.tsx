import { AlertTriangle } from "lucide-react";

interface Props {
  showModeNote?: boolean; // top-down vs bottom-up note, default true
}

// Must appear wherever 1,964 KLD appears (honesty rule). Text is exact.
export default function BaselineCaveat({ showModeNote = true }: Props) {
  return (
    <div
      className="rounded-xl p-3 text-xs leading-relaxed"
      style={{ background: "#FFFBEB", border: "1px solid #FDE68A", color: "#92400E" }}
    >
      <p className="flex gap-1.5">
        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
        <span>
          1,964 KLD is the peak figure for 12 BWSSB-linked centres, not all data-centre use in Bengaluru. The
          split across clusters is our assumption.
        </span>
      </p>
      {showModeNote && (
        <p className="mt-1.5 pl-5">
          Existing clusters are top-down (the 1,964 KLD baseline). A new facility is bottom-up (MW × load ×
          WUE/PUE). The two will not match.
        </p>
      )}
    </div>
  );
}