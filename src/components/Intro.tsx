import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import StatusBadge from "./StatusBadge";
import { isNightOwl, localTime } from "../lib/nightOwl";

/**
 * Opening sequence, shown once per browser session (skipped for reduced motion).
 * 1. A greeting cycles through languages and lands on Kinyarwanda ("Muraho") while a counter runs.
 * 2. The counter waits for the web fonts, so the hero never appears with fallback type.
 * 3. Two layers of columns (ink, then acid) lift away in a stagger and hand off to the hero.
 * Click, tap or any key skips straight to the reveal.
 */
const GREETINGS = ["Hello", "Bonjour", "Hola", "Ciao", "Hallo", "Olá", "Jambo", "Muraho"];
const COLS = 6;
const EASE = [0.76, 0, 0.24, 1] as const;

export default function Intro({ onReveal }: { onReveal: () => void }) {
  const [word, setWord] = useState(0);
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const left = useRef(false);
  const [owl] = useState(() => (isNightOwl() ? localTime() : null));

  const leave = () => {
    if (left.current) return;
    left.current = true;
    try { sessionStorage.setItem("intro", "1"); } catch { /* private mode */ }
    setCount(100);
    setWord(GREETINGS.length - 1);
    setLeaving(true);
    window.setTimeout(onReveal, 350); // hero starts rising while the columns are still lifting
    window.setTimeout(() => setGone(true), 1500);
  };

  // Lock the page under the intro and start at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
    const html = document.documentElement;
    html.classList.add("intro-lock");
    return () => html.classList.remove("intro-lock");
  }, []);
  useEffect(() => { if (gone) document.documentElement.classList.remove("intro-lock"); }, [gone]);

  // Greeting cycle: first word lingers, the middle ones flick past, the last one lands.
  useEffect(() => {
    if (leaving) return;
    if (word >= GREETINGS.length - 1) return;
    const t = window.setTimeout(() => setWord((w) => w + 1), word === 0 ? 750 : 165);
    return () => window.clearTimeout(t);
  }, [word, leaving]);

  // Counter runs ~2.1s but only reaches 100 once fonts are ready (max 2s extra wait).
  useEffect(() => {
    let raf = 0, fontsReady = false;
    const start = performance.now(), DURATION = 2100;
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    Promise.race([fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, DURATION + 2000))]).then(() => { fontsReady = true; });
    const tick = (now: number) => {
      if (left.current) return;
      const t = Math.min(1, (now - start) / DURATION);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const v = Math.round(eased * 100);
      setCount(fontsReady ? v : Math.min(v, 96));
      if (t >= 1 && fontsReady) { window.setTimeout(leave, 380); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Skip on click / key.
  useEffect(() => {
    const skip = (e: Event) => { if (e instanceof KeyboardEvent && (e.metaKey || e.ctrlKey)) return; leave(); };
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  const last = word === GREETINGS.length - 1;

  return (
    <div className={"intro" + (leaving ? " is-leaving" : "")} data-lenis-prevent onClick={leave} role="status" aria-label="Loading portfolio">
      {/* Two stacked layers of columns: acid underneath, ink on top (later in the DOM), lifting in sequence. */}
      {[0, 1].map((layer) => (
        <div key={layer} className={"intro-cols" + (layer ? " ink" : " acid")} aria-hidden="true">
          {Array.from({ length: COLS }, (_, i) => (
            <motion.i key={i} initial={{ y: 0 }} animate={leaving ? { y: "-102%" } : { y: 0 }}
              transition={{ duration: 0.95, ease: EASE, delay: (layer ? 0.18 : 0.34) + i * 0.055 }} />
          ))}
        </div>
      ))}

      <motion.div className="intro-ui" aria-hidden="true" animate={leaving ? { opacity: 0, y: -40 } : { opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>
        <div className="intro-top">
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>GILBERT MUHIRE</motion.span>
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>SOFTWARE ENGINEER</motion.span>
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }}>PORTFOLIO ©2026</motion.span>
        </div>

        <div className="intro-center">
          <motion.span className="intro-dot" initial={{ scale: 0 }} animate={{ scale: last ? 1.35 : 1 }} transition={{ type: "spring", stiffness: 380, damping: 18 }} />
          <span className="intro-word-mask">
            <AnimatePresence mode="popLayout" initial={true}>
              <motion.span key={word} className={"intro-word" + (last ? " is-last" : "")}
                initial={word === 0 ? { y: "105%" } : last ? { y: "60%", opacity: 0 } : { opacity: 0.001 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.06 } }}
                transition={word === 0 ? { duration: 0.8, ease: [0.22, 1, 0.36, 1] } : last ? { duration: 0.5, ease: [0.22, 1, 0.36, 1] } : { duration: 0.06 }}>
                {GREETINGS[word]}{last && <i>.</i>}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
        <AnimatePresence>
          {last && !leaving && (
            <motion.p className="intro-translate" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {owl ? `HELLO, NIGHT OWL — IT’S ${owl.toUpperCase()} WHERE YOU ARE` : "“HELLO” IN KINYARWANDA — FROM KIGALI, RWANDA"}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="intro-bottom">
          <div className="intro-meta">
            <StatusBadge />
            <span className="intro-skip">CLICK OR PRESS ANY KEY TO SKIP</span>
          </div>
          <strong className="intro-count">{String(count).padStart(3, "0")}<i>%</i></strong>
        </div>
        <div className="intro-bar"><span style={{ transform: `scaleX(${count / 100})` }} /></div>
      </motion.div>
    </div>
  );
}
