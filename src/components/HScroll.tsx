import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";

function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return match;
}

/**
 * Pinned, sideways-scrolling gallery: the section sticks to the screen and vertical scrolling
 * slides the cards horizontally. Falls back to a normal vertical list on smaller screens
 * and for reduced motion.
 */
export default function HScroll({ heading, children, count }: { heading: ReactNode; children: ReactNode; count: number }) {
  const wide = useMedia("(min-width: 1024px) and (min-height: 640px)");
  const reduced = useReducedMotion();
  if (!wide || reduced) return <>{heading}<div className="project-list section-wrap">{children}</div></>;
  return <Pinned heading={heading} count={count}>{children}</Pinned>;
}

function Pinned({ heading, children, count }: { heading: ReactNode; children: ReactNode; count: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const [vh, setVh] = useState(() => window.innerHeight);
  const [index, setIndex] = useState(1);

  useEffect(() => {
    // Measured from a ResizeObserver callback (after layout) to avoid a forced reflow on load.
    const measure = () => {
      const el = track.current;
      if (!el) return;
      setDist(Math.max(0, el.scrollWidth - window.innerWidth));
      setVh(window.innerHeight);
    };
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  useMotionValueEvent(scrollYProgress, "change", (p) => setIndex(Math.min(count, Math.floor(p * count * 0.999) + 1)));

  return (
    <div ref={wrap} className="hscroll" style={{ height: vh + dist }}>
      <div className="hscroll-sticky">
        {heading}
        <div className="hscroll-viewport">
          <motion.div ref={track} className="hscroll-track" style={{ x }}>{children}</motion.div>
        </div>
        <div className="hscroll-foot section-wrap" aria-hidden="true">
          <span>{String(index).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
          <span className="hscroll-bar"><motion.i style={{ scaleX: scrollYProgress }} /></span>
          <span>SCROLL →</span>
        </div>
      </div>
    </div>
  );
}
