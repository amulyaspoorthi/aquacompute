import SourcePopover, { type SourceInfo } from "./SourcePopover";

interface Props {
  variant?: "estimate" | "placeholder";
  info?: SourceInfo; // if given, the badge is clickable and shows the source
}

// Small pill: "Estimate" (amber) or "Placeholder" (dashed grey).
export default function EstimateBadge({ variant = "estimate", info }: Props) {
  const isPlaceholder = variant === "placeholder";

  const pill = (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold"
      style={
        isPlaceholder
          ? { background: "#F1F5F9", color: "#475569", border: "1px dashed #94A3B8" }
          : { background: "#FEF3C7", color: "#B45309", border: "1px solid #FCD34D" }
      }
    >
      {isPlaceholder ? "Placeholder" : "Estimate"}
    </span>
  );

  // Clickable only when we have source info to show
  return info ? <SourcePopover info={info}>{pill}</SourcePopover> : pill;
}