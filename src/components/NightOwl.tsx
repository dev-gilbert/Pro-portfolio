import { AnimatePresence, motion } from "motion/react";
import { Moon } from "lucide-react";
import { useI18n } from "../i18n";
import { useNightOwl } from "../lib/nightOwl";

/** Hero badge for late-night visitors: "Hello, night owl · 12:28 AM for you". */
export default function NightOwl() {
  const { t } = useI18n();
  const { on, time } = useNightOwl();
  return (
    <AnimatePresence>
      {on && (
        <motion.span className="night-owl" role="status"
          initial={{ opacity: 0, y: -6, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -6 }}
          transition={{ delay: 0.9, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          <Moon size={13} aria-hidden="true" />
          <span>{t.nightOwl}</span>
          <small>{time} {t.forYou}</small>
        </motion.span>
      )}
    </AnimatePresence>
  );
}
