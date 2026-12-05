import { Link } from "react-router-dom";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { accents, colors, radii, shadows, type Accent } from "./tokens";

interface Props {
  to: string; // route to open, e.g. "/cooling"
  icon: LucideIcon;
  title: string;
  teaserValue: string; // the big teaser number or phrase
  teaserText: string; // small line under it
  buttonLabel: string;
  accent?: Accent;
  delay?: number;
}

// Clickable card that leads to another page, with one teaser number.
export default function CtaCard({
  to,
  icon: Icon,
  title,
  teaserValue,
  teaserText,
  buttonLabel,
  accent = "green",
  delay = 0,
}: Props) {
  const { main, soft } = accents[accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      whileHover={{ y: -3 }}
    >
      <Link
        to={to}
        className="flex h-full flex-col gap-4 p-5 sm:p-6"
        style={{ background: colors.card, borderRadius: radii.card, boxShadow: shadows.card }}
      >
        <div className="flex items-center gap-3">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-xl"
            style={{ background: soft, color: main }}
          >
            <Icon size={22} />
          </span>
          <h3 className="text-base font-semibold sm:text-lg" style={{ color: colors.text }}>
            {title}
          </h3>
        </div>

        <div>
          <p className="text-3xl font-extrabold tracking-tight" style={{ color: main }}>
            {teaserValue}
          </p>
          <p className="mt-1 text-sm" style={{ color: colors.muted }}>
            {teaserText}
          </p>
        </div>

        <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: main }}>
          {buttonLabel}
          <ArrowRight size={16} />
        </span>
      </Link>
    </motion.div>
  );
}