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

/**
 * Trailing ring cursor (mouse only). Grows over interactive things and shows a label:
 * an element's data-cursor value ("VIEW" on project cards, "DRAG" on the eyes),
 * "OPEN" on links, "GO" on in-page links.
 */
function cursorLabel(el: HTMLElement | null): { big: boolean; label: string } {
  if (!el) return { big: false, label: "" };
  const tagged = el.closest<HTMLElement>("[data-cursor]");
  if (tagged) return { big: true, label: tagged.dataset.cursor ?? "" };
  const a = el.closest("a");
  if (a) return { big: true, label: (a.getAttribute("href") ?? "").startsWith("#") ? "GO" : "OPEN" };
  if (el.closest("button,summary")) return { big: true, label: "" };
  return { big: false, label: "" };
}

export function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 420, damping: 32, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 420, damping: 32, mass: 0.4 });
  const [state, setState] = useState({ big: false, label: "" });
  const [down, setDown] = useState(false);
  const [fine] = useState(() => window.matchMedia("(pointer: fine)").matches);
  useEffect(() => {
    if (!fine) return;
    const move = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY); };
    const over = (e: MouseEvent) => {
      const next = cursorLabel(e.target as HTMLElement);
      setState((s) => (s.big === next.big && s.label === next.label ? s : next));
    };
    const press = () => setDown(true), release = () => setDown(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("mouseover", over);
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    return () => {
      window.removeEventListener("pointermove", move); window.removeEventListener("mouseover", over);
      window.removeEventListener("pointerdown", press); window.removeEventListener("pointerup", release);
    };
  }, [fine]);
  if (!fine) return null;
  const hasLabel = !!state.label;
  return (
    <motion.div className={"cursor" + (hasLabel ? " has-label" : "")} style={{ x: sx, y: sy }} aria-hidden="true">
      <motion.span className="cursor-ring"
        animate={{ scale: down ? (hasLabel ? 2.7 : 0.8) : hasLabel ? 3.1 : state.big ? 2.6 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }} />
      <AnimatePresence>
        {hasLabel && (
          <motion.span key={state.label} className="cursor-label" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.18 }}>
            {state.label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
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
