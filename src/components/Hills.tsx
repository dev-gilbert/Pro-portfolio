import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { isLowPower } from "../lib/device";

/**
 * "Land of a thousand hills": stacked contour lines of rolling hills drawn on a canvas.
 * The ridges drift slowly and swell up towards the pointer like a magnet.
 * Pauses when off screen or in a background tab; a single still frame for reduced motion.
 */
const LINES = isLowPower ? 18 : 30;
const STEP = isLowPower ? 14 : 8; // px between points along a line

// Smooth deterministic 1D noise from a few sines (cheap and seamless).
function ridge(x: number, i: number, t: number) {
  const a = Math.sin(x * 0.0021 + i * 0.37 + t * 0.12) * 1.0;
  const b = Math.sin(x * 0.0047 - i * 0.21 + t * 0.07 + 1.3) * 0.55;
  const c = Math.sin(x * 0.011 + i * 0.83 - t * 0.05 + 2.1) * 0.22;
  const hill = Math.pow(Math.max(0, Math.sin(x * 0.0016 + i * 0.29 + 0.6)), 2) * 1.2;
  return a + b + c + hill;
}

export default function Hills() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = !!useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0, raf = 0, visible = true, t = 0, last = performance.now();
    const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999, active: 0 };

    const resize = (size?: { width: number; height: number }) => {
      const dpr = isLowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      if (!size) return;
      w = size.width; h = size.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw();
    };

    const draw = () => {
      const light = document.documentElement.classList.contains("theme-light");
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      const amp = h * 0.16;
      const r2 = Math.pow(Math.min(w, h) * 0.32, 2);
      for (let i = 0; i < LINES; i++) {
        const depth = i / (LINES - 1); // 0 = far (top), 1 = near (bottom)
        const baseY = h * (0.18 + depth * 0.78);
        const alpha = 0.05 + depth * 0.3;
        const konami = document.documentElement.classList.contains("konami");
        ctx.strokeStyle = konami ? `rgba(12,13,10,${alpha * 1.1})` : light ? `rgba(95,122,31,${alpha * 0.9})` : `rgba(215,243,106,${alpha})`;
        ctx.beginPath();
        for (let x = -STEP; x <= w + STEP; x += STEP) {
          let y = baseY - ridge(x, i, t) * amp * (0.45 + depth * 0.55);
          // Swell towards the pointer (strongest on the near ridges).
          const dx = x - mouse.sx, dy = y - mouse.sy;
          const pull = Math.exp(-(dx * dx + dy * dy) / r2) * mouse.active;
          y -= pull * (40 + depth * 70);
          if (x === -STEP) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    let skip = false;
    const loop = (now: number) => {
      // Slower devices draw every other frame (~30 fps) — the motion is slow enough not to notice.
      if (isLowPower) { skip = !skip; if (skip) { if (visible && !document.hidden) raf = requestAnimationFrame(loop); return; } }
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      t += dt;
      // Ease the pointer so the hills flow instead of snapping.
      mouse.sx += (mouse.x - mouse.sx) * 0.08;
      mouse.sy += (mouse.y - mouse.sy) * 0.08;
      const target = mouse.x > -9000 ? 1 : 0;
      mouse.active += (target - mouse.active) * 0.05;
      draw();
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const start = () => { if (reduced) return; cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); };

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const inside = e.clientY > r.top - 200 && e.clientY < r.bottom + 40;
      if (!inside) { mouse.x = -9999; mouse.y = -9999; return; }
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      if (mouse.sx < -9000) { mouse.sx = mouse.x; mouse.sy = mouse.y; }
    };
    const leave = () => { mouse.x = -9999; mouse.y = -9999; };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else cancelAnimationFrame(raf); });
    io.observe(canvas);
    // ResizeObserver reports the size after layout, so reading it never forces a reflow.
    const ro = new ResizeObserver(([e]) => resize(e.contentRect));
    ro.observe(canvas);
    const vis = () => { if (!document.hidden && visible) start(); };
    const theme = new MutationObserver(() => { if (reduced) draw(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", vis);
    if (!reduced) start();
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); theme.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [reduced]);

  return <canvas ref={ref} className="hills" aria-hidden="true" />;
}
