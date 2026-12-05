import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { colors, radii, shadows } from "./tokens";

interface Props {
  title?: string;
  subtitle?: string;
  action?: ReactNode; // top-right slot: badge, button, toggle...
  children: ReactNode;
  className?: string;
  delay?: number; // fade-in delay in seconds, for staggering
}

// White rounded card with soft shadow. The base of every card in the app.
// Note: no overflow-hidden, so popovers can overflow the card.
export default function Panel({ title, subtitle, action, children, className = "", delay = 0 }: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={`p-5 sm:p-6 ${className}`}
      style={{ background: colors.card, borderRadius: radii.card, boxShadow: shadows.card }}
    >
      {(title || action) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && (
              <h2 className="text-base font-semibold sm:text-lg" style={{ color: colors.text }}>
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs sm:text-sm" style={{ color: colors.muted }}>
                {subtitle}
              </p>
            )}
          </div>
          {action}
        </header>
      )}
      {children}
    </motion.section>
  );
}