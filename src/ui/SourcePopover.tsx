import { useEffect, useRef, useState, type ReactNode } from "react";
import { colors, shadows } from "./tokens";

// What we show when someone clicks an estimate: where it came from.
export interface SourceInfo {
  title?: string; // e.g. "Baseline draw"
  assumption?: string; // plain-language assumption
  sources?: string[]; // source names or URLs
  verified: boolean; // false => shown as "Unverified"
}

interface Props {
  info: SourceInfo;
  children: ReactNode; // the thing you click (a badge, an icon...)
  label?: string; // accessible name for the trigger button
}

// Click-to-open popover. Closes on outside click or Escape.
export default function SourcePopover({ info, children, label = "Show source" }: Props) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span ref={boxRef} className="relative inline-flex">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex cursor-pointer items-center"
      >
        {children}
      </button>

      {open && (
        <div
          role="dialog"
          className="absolute left-0 top-full z-50 mt-2 w-72 rounded-xl border bg-white p-4 text-left"
          style={{ borderColor: colors.border, boxShadow: shadows.popover }}
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold" style={{ color: colors.text }}>
              {info.title ?? "Source & assumption"}
            </p>
            {/* Verified status chip */}
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={
                info.verified
                  ? { background: "#D1FAE5", color: "#047857" }
                  : { background: "#FEF3C7", color: "#B45309" }
              }
            >
              {info.verified ? "Sourced" : "Unverified"}
            </span>
          </div>

          {info.assumption && (
            <p className="mt-2 text-xs leading-relaxed" style={{ color: colors.muted }}>
              <span className="font-semibold">Assumption: </span>
              {info.assumption}
            </p>
          )}

          {info.sources && info.sources.length > 0 && (
            <ul className="mt-2 list-disc pl-4 text-xs" style={{ color: colors.muted }}>
              {info.sources.map((s) => (
                <li key={s} className="break-words">
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </span>
  );
}