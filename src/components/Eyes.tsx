import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { createPortal } from "react-dom";
import { animate, motion, useAnimationControls, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, type MotionValue } from "motion/react";

/**
 * A pair of cartoon eyes that live inside the hero headline.
 * - Pupils follow the pointer (each eye aims on its own, so they cross when you get close).
 * - Any click: a quick double blink.
 * - Idle: blinks once every few seconds, sometimes rolls its eyes or glances around.
 * - Hovering a link or button: the eyes widen with interest.
 * - Drag them out of the headline and drop them anywhere: they float above the page
 *   and keep watching while you scroll. Double-click (or drop them back on their
 *   empty sockets) to send them home. Their spot is remembered for the session.
 * - Leave them alone for 30 seconds and they doze off (z z z); move, scroll, tap or press
 *   a key and they jolt awake.
 * - Other parts of the page can ask them to look somewhere: window.dispatchEvent(
 *   new CustomEvent("eyes:look", { detail: { x, y, ms } })). Case studies use it to glance at the title.
 * Sized in `em`, so they scale with the headline on every screen.
 */
const SLEEP_AFTER = 30000;

/** Ask every pair of eyes on the page to look at an element for a moment. */
export function lookAt(el: Element | null, ms = 1600) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent("eyes:look", { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2, ms } }));
}
const POS_KEY = "eyes-pos-v1";
type Saved = { fx: number; fy: number; fs: number }; // position as viewport fractions + font size in px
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
  const lastMove = useRef(Date.now());
  const busy = useRef(false);
  const [asleep, setAsleepState] = useState(false);
  const asleepRef = useRef(false);
  const setAsleep = (v: boolean) => { asleepRef.current = v; setAsleepState(v); };
  const lookUntil = useRef(0);
  const [jolt, setJolt] = useState(0);

  const sleep = () => {
    if (asleepRef.current) return;
    setAsleep(true);
    controls.start({ scaleY: [1, 0.5, 0.62, 0.08], transition: { duration: 1.4, times: [0, 0.45, 0.6, 1], ease: "easeInOut" } });
  };
  const wake = () => {
    if (!asleepRef.current) return;
    setAsleep(false);
    setJolt((j) => j + 1);
    controls.start({ scaleY: [0.08, 1.25, 1, 0.06, 1], transition: { duration: 0.7, times: [0, 0.25, 0.45, 0.65, 1], ease: "easeOut" } });
  };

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
      if (asleepRef.current) wake();
      if (!s.rollOn.get() && Date.now() > lookUntil.current) { s.tx.set(e.clientX); s.ty.set(e.clientY); }
    };
    const down = (e: PointerEvent) => { const was = asleepRef.current; move(e); if (!was) blink(2); };
    const poke = () => { lastMove.current = Date.now(); if (asleepRef.current) wake(); };
    const look = (e: Event) => {
      const d = (e as CustomEvent<{ x: number; y: number; ms?: number }>).detail;
      if (!d) return;
      poke();
      lookUntil.current = Date.now() + (d.ms ?? 1600);
      s.tx.set(d.x); s.ty.set(d.y);
    };
    window.addEventListener("keydown", poke);
    window.addEventListener("wheel", poke, { passive: true });
    window.addEventListener("touchstart", poke, { passive: true });
    window.addEventListener("eyes:look", look);
    const over = (e: MouseEvent) => setWide(!!(e.target as HTMLElement).closest?.("a,button"));
    const scroll = () => s.tick.set(s.tick.get() + 1); // eyes move with the page; re-aim
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("mouseover", over, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", poke);
      window.removeEventListener("wheel", poke);
      window.removeEventListener("touchstart", poke);
      window.removeEventListener("eyes:look", look);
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
      const still = Date.now() - lastMove.current;
      const idle = still > 2500;
      if (!busy.current && !document.hidden && !asleepRef.current && still > SLEEP_AFTER) {
        sleep();
      } else if (!busy.current && !document.hidden && !asleepRef.current) {
        busy.current = true;
        const roll = Math.random();
        if (idle && !reduced && roll < 0.4) {
          // Eye roll: one smooth lap starting from the top, then a blink.
          const start = -Math.PI / 2;
          s.rollA.set(start); s.rollOn.set(1);
          await animate(s.rollA, start + Math.PI * 2, { duration: 1.35, ease: [0.45, 0, 0.55, 1] });
          s.rollOn.set(0); s.tick.set(s.tick.get() + 1);
          await blink(1);
        } else if (idle && !reduced && roll < 0.7 && Date.now() > lookUntil.current) {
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

  // ---------- Drag & drop ----------
  const homeRef = useRef<HTMLSpanElement>(null);
  const eyesRef = useRef<HTMLSpanElement>(null);
  const fx = useMotionValue(0), fy = useMotionValue(0);
  const [free, setFree] = useState(false);
  const [fontSize, setFontSizeState] = useState(0);
  const fontRef = useRef(0); // latest value for event handlers (state would be stale in closures)
  const setFontSize = (v: number) => { fontRef.current = v; setFontSizeState(v); };
  const [grabbed, setGrabbed] = useState(false);

  const save = () => {
    try {
      sessionStorage.setItem(POS_KEY, JSON.stringify({ fx: fx.get() / window.innerWidth, fy: fy.get() / window.innerHeight, fs: fontRef.current } satisfies Saved));
    } catch { /* ignore */ }
  };
  const clampIntoView = (animated = true) => {
    const el = eyesRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect(), m = 8;
    const nx = Math.min(Math.max(fx.get(), m), window.innerWidth - r.width - m);
    const ny = Math.min(Math.max(fy.get(), m), window.innerHeight - r.height - m);
    if (animated) { animate(fx, nx, { type: "spring", stiffness: 300, damping: 26 }); animate(fy, ny, { type: "spring", stiffness: 300, damping: 26 }); }
    else { fx.set(nx); fy.set(ny); }
  };

  // Restore a saved drop position for this session; keep the eyes on screen on resize.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(POS_KEY);
      if (raw) {
        const v = JSON.parse(raw) as Saved;
        if (!v.fs) throw new Error("bad saved size");
        fx.set(v.fx * window.innerWidth); fy.set(v.fy * window.innerHeight);
        setFontSize(v.fs); setFree(true);
        requestAnimationFrame(() => clampIntoView(false));
      }
    } catch { /* ignore */ }
    const resize = () => clampIntoView(false);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goHome = async () => {
    const home = homeRef.current;
    if (!home) return;
    const r = home.getBoundingClientRect();
    await Promise.all([
      animate(fx, r.left, { type: "spring", stiffness: 260, damping: 24 }),
      animate(fy, r.top, { type: "spring", stiffness: 260, damping: 24 }),
    ]);
    setFree(false);
    try { sessionStorage.removeItem(POS_KEY); } catch { /* ignore */ }
    s.tick.set(s.tick.get() + 1);
  };

  const startDrag = (e: RPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const el = eyesRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const offX = e.clientX - r.left, offY = e.clientY - r.top;
    const sx0 = e.clientX, sy0 = e.clientY;
    let dragging = false;
    const move = (ev: PointerEvent) => {
      if (!dragging) {
        if (Math.hypot(ev.clientX - sx0, ev.clientY - sy0) < 4) return;
        dragging = true;
        setGrabbed(true);
        if (!free) {
          setFontSize(parseFloat(getComputedStyle(el).fontSize));
          fx.set(r.left); fy.set(r.top);
          setFree(true);
        }
      }
      ev.preventDefault();
      fx.set(ev.clientX - offX); fy.set(ev.clientY - offY);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (!dragging) return;
      setGrabbed(false);
      // Dropped close to the empty sockets? Snap home.
      const home = homeRef.current?.getBoundingClientRect();
      if (home && Math.hypot(fx.get() - home.left, fy.get() - home.top) < Math.max(48, home.height * 0.8)) { goHome(); return; }
      clampIntoView();
      setTimeout(save, 450);
    };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const eyes = (
    <motion.span ref={eyesRef} className={"eyes" + (grabbed ? " is-grabbed" : "") + (asleep ? " is-asleep" : "")} aria-hidden="true"
      data-cursor="DRAG"
      onPointerDown={startDrag} onDoubleClick={free ? goHome : undefined}
      animate={{ scale: grabbed ? 1.18 : wide && !asleep ? 1.12 : 1, rotate: grabbed ? -6 : asleep ? 4 : 0, y: asleep ? "0.04em" : wide && !grabbed ? "-0.03em" : "0em" }}
      transition={{ type: "spring", stiffness: 320, damping: 16 }}>
      <motion.span key={jolt} className="eyes-jolt" initial={jolt ? { y: "-0.12em", scale: 1.08 } : false} animate={{ y: "0em", scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 12 }}>
        <Eye shared={s} controls={controls} reduced={reduced} />
        <Eye shared={s} controls={controls} reduced={reduced} />
      </motion.span>
      {asleep && <span className="zzz"><i>z</i><i>z</i><i>z</i></span>}
    </motion.span>
  );

  return (
    <>
      <span ref={homeRef} className="eyes-home">
        {free ? <span className="eyes-socket" aria-hidden="true"><i /><i /></span> : eyes}
      </span>
      {free && typeof document !== "undefined" && createPortal(
        <motion.div className="eyes-free" style={{ x: fx, y: fy, fontSize: fontSize || undefined }}>{eyes}</motion.div>,
        document.body,
      )}
    </>
  );
}

/**
 * A smaller pair that peeks over the top edge of the footer when it scrolls into view,
 * following the pointer and blinking on its own.
 */
export function PeekEyes() {
  const reduced = !!useReducedMotion();
  const controls = useAnimationControls();
  const shared: Shared = {
    tx: useMotionValue(0), ty: useMotionValue(0), rollOn: useMotionValue(0), rollA: useMotionValue(0), tick: useMotionValue(0),
  };
  const sRef = useRef(shared);
  const s = sRef.current;
  const box = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShown(e.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    const move = (e: PointerEvent) => { s.tx.set(e.clientX); s.ty.set(e.clientY); };
    const look = (e: Event) => { const d = (e as CustomEvent<{ x: number; y: number }>).detail; if (d) { s.tx.set(d.x); s.ty.set(d.y); } };
    const scroll = () => s.tick.set(s.tick.get() + 1);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("eyes:look", look);
    window.addEventListener("scroll", scroll, { passive: true });
    const t = window.setInterval(() => {
      if (!document.hidden) controls.start({ scaleY: [1, 0.06, 1], transition: { duration: 0.2, ease: "easeInOut" } });
    }, 3800);
    return () => {
      io.disconnect(); window.clearInterval(t);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("eyes:look", look);
      window.removeEventListener("scroll", scroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span ref={box} className="peek-eyes" aria-hidden="true">
      <motion.span className="eyes" initial={{ y: "100%" }} animate={{ y: shown ? "18%" : "100%" }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 18, delay: shown ? 0.25 : 0 }}>
        <Eye shared={s} controls={controls} reduced={reduced} />
        <Eye shared={s} controls={controls} reduced={reduced} />
      </motion.span>
    </span>
  );
}
