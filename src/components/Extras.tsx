import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowUp } from "lucide-react";

export function skipIntro() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches || sessionStorage.getItem("intro") === "1";
  } catch {
    return false;
  }
}

/** Trailing ring cursor that grows over links and buttons (mouse only). */
export function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 420, damping: 32, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 420, damping: 32, mass: 0.4 });
  const [big, setBig] = useState(false);
  const [fine] = useState(() => window.matchMedia("(pointer: fine)").matches);
  useEffect(() => {
    if (!fine) return;
    const move = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY); };
    const over = (e: MouseEvent) => setBig(!!(e.target as HTMLElement).closest("a,button"));
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("mouseover", over);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("mouseover", over); };
  }, [fine]);
  if (!fine) return null;
  return <motion.div className="cursor-ring" style={{ x: sx, y: sy }} animate={{ scale: big ? 2.6 : 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} />;
}

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {row.map((t, i) => <span key={i}>{t}<i>✳</i></span>)}
      </div>
    </div>
  );
}

export function Counter({ to, suffix = "", label }: { to: number; suffix?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (n) => setV(Math.round(n)) });
    return () => c.stop();
  }, [inView, to]);
  return <div ref={ref} className="stat"><strong>{v}{suffix}</strong><span>{label}</span></div>;
}

/** Floating button that appears after the first screen and scrolls to the top. */
export function BackToTop() {
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > window.innerHeight * 1.2));
  return (
    <AnimatePresence>
      {show && (
        <motion.a href="#home" className="to-top" aria-label="Back to top"
          initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.6, y: 20 }}
          whileHover={{ y: -3 }}>
          <ArrowUp size={18} />
        </motion.a>
      )}
    </AnimatePresence>
  );
}
