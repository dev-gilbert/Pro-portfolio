import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import type { Project } from "../data";

type Media = NonNullable<Project["media"]>;

/** Resized copies made by the capture workflow: name-800.jpg (desktop shots), mobile-420.jpg. */
const small = (file: string) => file.replace(/\.jpg$/, file.startsWith("mobile") ? "-420.jpg" : "-800.jpg");

function Bar({ domain }: { domain: string }) {
  return <div className="shot-bar" aria-hidden="true"><i /><i /><i /><span>{domain}</span></div>;
}

/** Real screenshot of the live site in a browser frame (used on the project card). */
export function ShotCard({ media, name }: { media: Media; name: string }) {
  return (
    <div className="shot-frame shot-card">
      <Bar domain={media.domain} />
      <img src={media.dir + small(media.poster)} srcSet={`${media.dir + small(media.poster)} 800w, ${media.dir + media.poster} 1440w`}
        sizes="(max-width: 640px) 90vw, 560px" alt={`${name} home page`} loading="lazy" decoding="async" width={800} height={500} />
    </div>
  );
}

/** Muted, looping scroll-through recording of the live site (case study hero). */
export function ShotVideo({ media, name }: { media: Media; name: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  // Some browsers ignore the autoplay attribute on elements added after load; nudge it.
  useEffect(() => { if (!reduced) ref.current?.play().catch(() => {}); }, [reduced]);
  return (
    <div className="shot-frame shot-video">
      <Bar domain={media.domain} />
      <video ref={ref} src={media.dir + media.video} poster={media.dir + media.poster} muted loop playsInline preload="metadata"
        autoPlay={!reduced} controls={!!reduced} aria-label={`Screen recording scrolling through ${name}`} />
    </div>
  );
}

/** Grid of real screenshots plus the mobile view, with a click-to-zoom lightbox. */
export function ShotGallery({ media, name }: { media: Media; name: string }) {
  const [zoom, setZoom] = useState<number | null>(null);
  const all = [...media.shots.map((s) => ({ ...s, src: media.dir + s.file, thumb: media.dir + small(s.file) })),
    { file: media.mobile, label: "Mobile", src: media.dir + media.mobile, thumb: media.dir + small(media.mobile) }];

  useEffect(() => {
    if (zoom === null) return;
    // Capture phase so Escape closes the lightbox before it reaches the case study.
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopImmediatePropagation(); setZoom(null); }
      if (e.key === "ArrowRight") setZoom((z) => (z === null ? z : (z + 1) % all.length));
      if (e.key === "ArrowLeft") setZoom((z) => (z === null ? z : (z - 1 + all.length) % all.length));
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [zoom, all.length]);

  return (
    <div className="shot-gallery">
      <small>INSIDE THE PRODUCT · CAPTURED FROM {media.domain.toUpperCase()}</small>
      <div className="shot-grid">
        {all.map((s, i) => (
          <button key={s.file} type="button" className={"shot-tile" + (s.label === "Mobile" ? " is-mobile" : "")} onClick={() => setZoom(i)} data-cursor="ZOOM"
            aria-label={`Enlarge screenshot: ${s.label}`}>
            <img src={s.thumb} alt={`${name}: ${s.label}`} loading="lazy" decoding="async" width={800} height={500} />
            <span>{String(i + 1).padStart(2, "0")} — {s.label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {zoom !== null && (
          <motion.div className="shot-lightbox" role="dialog" aria-label={all[zoom].label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoom(null)}>
            <motion.img key={all[zoom].src} src={all[zoom].src} alt={`${name}: ${all[zoom].label}`}
              initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 26 }}
              onClick={(e) => { e.stopPropagation(); setZoom((zoom + 1) % all.length); }} />
            <p>{String(zoom + 1).padStart(2, "0")} / {String(all.length).padStart(2, "0")} — {all[zoom].label} · click for next, Esc to close</p>
            <button type="button" className="shot-close" aria-label="Close" onClick={() => setZoom(null)}><X size={18} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
