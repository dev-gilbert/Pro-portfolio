import { useEffect, useRef, useState } from "react";
import { animate, motion, useAnimationControls, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, type MotionValue } from "motion/react";

/**
 * A pair of cartoon eyes that live inside the hero headline.
 * - Pupils follow the pointer (each eye aims on its own, so they cross when you get close).
 * - Any click: a quick double blink.
 * - Idle: blinks once every few seconds, sometimes rolls its eyes or glances around.
 * - Hovering a link or button: the eyes widen with interest.
 * Sized in `em`, so they scale with the headline on every screen.
 */
type Shared = { tx: MotionValue<number>; ty: MotionValue<number>; rollOn: MotionValue<number>; rollA: MotionValue<number>; tick: MotionValue<number> };

function Eye({ shared, controls, reduced }: { shared: Shared; controls: ReturnType<typeof useAnimationControls>; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const cfg = reduced ? { stiffness: 1000, damping: 100 } : { stiffness: 260, damping: 20, mass: 0.6 };
  const sx = useSpring(x, cfg), sy = useSpring(y, cfg);

  const update = () => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const maxX = r.width * 0.25, maxY = r.height * 0.27;
    if (shared.rollOn.get()) {
      const a = shared.rollA.get();
      x.set(Math.cos(a) * maxX); y.set(Math.sin(a) * maxY);
      return;
    }
    const dx = shared.tx.get() - (r.left + r.width / 2);
    const dy = shared.ty.get() - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / (r.width * 3)); // ease towards the centre when the pointer is close
    x.set((dx / d) * maxX * k); y.set((dy / d) * maxY * k);
  };
  useMotionValueEvent(shared.tx, "change", update);
  useMotionValueEvent(shared.ty, "change", update);
  useMotionValueEvent(shared.rollA, "change", update);
  useMotionValueEvent(shared.tick, "change", update);

  return (
    <motion.span ref={ref} className="eye" animate={controls} style={{ originY: 0.5 }}>
      <motion.span className="pupil" style={{ x: sx, y: sy }}><i /></motion.span>
    </motion.span>
  );
}

export default function Eyes() {
  const reduced = !!useReducedMotion();
  const controls = useAnimationControls();
  const shared: Shared = {
    tx: useMotionValue(typeof window === "undefined" ? 0 : window.innerWidth / 2),
    ty: useMotionValue(typeof window === "undefined" ? 0 : window.innerHeight),
    rollOn: useMotionValue(0),
    rollA: useMotionValue(0),
    tick: useMotionValue(0),
  };
  const sharedRef = useRef(shared);
  const s = sharedRef.current;
  const [wide, setWide] = useState(false);
  const lastMove = useRef(0);
  const busy = useRef(false);

  const blink = (times: 1 | 2) => {
    const t = times === 2
      ? { scaleY: [1, 0.06, 1, 0.06, 1], transition: { duration: 0.48, times: [0, 0.22, 0.46, 0.7, 1], ease: "easeInOut" as const } }
      : { scaleY: [1, 0.06, 1], transition: { duration: 0.2, times: [0, 0.5, 1], ease: "easeInOut" as const } };
    return controls.start(t);
  };

  // Follow the pointer, blink twice on click, widen over interactive elements.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      lastMove.current = Date.now();
      if (!s.rollOn.get()) { s.tx.set(e.clientX); s.ty.set(e.clientY); }
    };
    const down = (e: PointerEvent) => { move(e); blink(2); };
    const over = (e: MouseEvent) => setWide(!!(e.target as HTMLElement).closest?.("a,button"));
    const scroll = () => s.tick.set(s.tick.get() + 1); // eyes move with the page; re-aim
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("mouseover", over, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("mouseover", over);
      window.removeEventListener("scroll", scroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Idle life: a single blink every few seconds; when the visitor is still, sometimes roll or glance.
  useEffect(() => {
    let timer = 0, alive = true;
    const loop = async () => {
      if (!alive) return;
      const idle = Date.now() - lastMove.current > 2500;
      if (!busy.current && !document.hidden) {
        busy.current = true;
        const roll = Math.random();
        if (idle && !reduced && roll < 0.4) {
          // Eye roll: one smooth lap starting from the top, then a blink.
          const start = -Math.PI / 2;
          s.rollA.set(start); s.rollOn.set(1);
          await animate(s.rollA, start + Math.PI * 2, { duration: 1.35, ease: [0.45, 0, 0.55, 1] });
          s.rollOn.set(0); s.tick.set(s.tick.get() + 1);
          await blink(1);
        } else if (idle && !reduced && roll < 0.7) {
          // Glance somewhere on screen, then blink.
          s.tx.set(Math.random() * window.innerWidth); s.ty.set(Math.random() * window.innerHeight);
          await new Promise((r) => setTimeout(r, 450));
          await blink(1);
        } else {
          await blink(1);
        }
        busy.current = false;
      }
      timer = window.setTimeout(loop, 2600 + Math.random() * 2800);
    };
    timer = window.setTimeout(loop, 2200);
    return () => { alive = false; window.clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return (
    <motion.span className="eyes" aria-hidden="true" animate={{ scale: wide ? 1.12 : 1, y: wide ? "-0.03em" : "0em" }}
      transition={{ type: "spring", stiffness: 320, damping: 16 }}>
      <Eye shared={s} controls={controls} reduced={reduced} />
      <Eye shared={s} controls={controls} reduced={reduced} />
    </motion.span>
  );
}
