import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Link2 } from "lucide-react";
import type { Project } from "../data";
import { HOME_TITLE, site } from "../data";
import { useCopy } from "./Toast";
import { lookAt } from "./Eyes";
import { ShotGallery } from "./Footage";
import ArchDiagram from "./ArchDiagram";
import LiveStatus from "./LiveStatus";
import { architecture } from "../career";
import { track } from "../lib/track";

const ease = [0.22, 1, 0.36, 1] as const;
const EXPAND = [0.76, 0, 0.24, 1] as const;
const FULL = "inset(0px 0px 0px 0px round 0px)";

/**
 * Clip-path that matches the project card on screen, so the case study grows out of it.
 * Falls back to a wipe up from the bottom when the card isn't visible (deep link, palette, "next").
 */
function clipFromCard(slug: string) {
  const vw = window.innerWidth, vh = window.innerHeight;
  // The same project can have several cards (Work gallery, ecosystem): use the one on screen.
  const onScreen = (b: DOMRect) => b.bottom > vh * 0.15 && b.top < vh * 0.85 && b.right > vw * 0.1 && b.left < vw * 0.9;
  const r = [...document.querySelectorAll<HTMLElement>(`[data-slug="${slug}"]`)].map((el) => el.getBoundingClientRect()).find(onScreen);
  const visible = !!r;
  if (!r || !visible) return { clip: `inset(${vh}px 0px 0px 0px round 0px)`, fromCard: false };
  return { clip: `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round 4px)`, fromCard: true };
}

const KIND_LABEL = { professional: "PROFESSIONAL", cofounded: "CO-FOUNDED", independent: "INDEPENDENT" } as const;

export default function CaseStudy({ project, total, next, visual, onClose, onNext }: {
  project: Project; total: number; next: Project; visual: ReactNode; onClose: () => void; onNext: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const copy = useCopy();

  useEffect(() => { track(`case:${project.slug}`); }, [project.slug]);

  // Escape to close, keep focus inside the dialog, restore focus on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    back.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !root.current) return;
      const f = root.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", key);
    document.documentElement.classList.add("case-open");
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.classList.remove("case-open");
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  // Per-project tab title and scroll reset when switching projects.
  useEffect(() => {
    document.title = `${project.name} — Case study · ${site.name}`;
    root.current?.scrollTo({ top: 0 });
    return () => { document.title = HOME_TITLE; };
  }, [project]);

  // Where the overlay grows from on open (measured once) and shrinks back to on close (measured each render).
  const [origin] = useState(() => clipFromCard(project.slug));
  const back_to = clipFromCard(project.slug);
  const base = origin.fromCard ? 0.45 : 0.3;

  // The eyes glance at the title once it has landed.
  useEffect(() => {
    const t = window.setTimeout(() => lookAt(document.getElementById("case-title")), origin.fromCard ? 900 : 700);
    return () => window.clearTimeout(t);
  }, [project]);

  const fade = (d: number) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay: base + d, duration: 0.7, ease } });

  return (
    <motion.div ref={root} className="case" role="dialog" aria-modal="true" aria-labelledby="case-title" data-lenis-prevent
      initial={{ clipPath: origin.clip }} animate={{ clipPath: FULL }}
      exit={{ clipPath: back_to.clip, transition: { duration: back_to.fromCard ? 0.75 : 0.6, ease: EXPAND } }}
      transition={{ duration: origin.fromCard ? 0.9 : 0.75, ease: EXPAND }}>
      <div className="case-inner" key={project.name}>
        <div className="case-top">
          <button ref={back} className="case-back" onClick={onClose}><ArrowLeft size={16} /> BACK TO WORK</button>
          <span>{project.number} / {String(total).padStart(2, "0")} — {project.year}</span>
        </div>
        <motion.p className="eyebrow case-eyebrow" {...fade(0)}>
          {project.kind && <span className={"kind-badge k-" + project.kind}>{KIND_LABEL[project.kind]}</span>}
          {project.type.toUpperCase()}{project.employer ? ` · ${project.employer.toUpperCase()}` : ""}
        </motion.p>
        <motion.h1 id="case-title" className="case-title" {...fade(0.05)}>{project.name}</motion.h1>
        <motion.p className="case-lead" {...fade(0.1)}>{project.description}</motion.p>
        <motion.div className="case-meta" {...fade(0.15)}>
          <div><small>ROLE</small><b>{project.role}</b></div>
          <div><small>{project.status ? "STATUS" : "YEAR"}</small><b>{project.status ?? project.year} <LiveStatus slug={project.slug} /></b></div>
          <div><small>STACK</small><b>{project.tags.join(" · ")}</b></div>
        </motion.div>
        <motion.div {...fade(0.2)} className={"project-art case-art " + project.className + (project.media ? " has-shot" : "")} aria-hidden="true">{visual}</motion.div>
        <motion.div className="case-grid" {...fade(0.3)}>
          <div><small>01 — THE PROBLEM</small><p>{project.problem}</p></div>
          <div><small>02 — THE APPROACH</small><p>{project.approach}</p></div>
        </motion.div>
        {project.note && <motion.p className="case-note" {...fade(0.33)}>{project.note}</motion.p>}
        <motion.ul className="case-highlights" {...fade(0.35)}>
          {project.highlights.map((h, i) => <li key={h}><span>0{i + 1}</span>{h}</li>)}
        </motion.ul>
        {architecture[project.slug] && (
          <motion.div className="case-arch" {...fade(0.37)}>
            <small>03 — HOW IT FITS TOGETHER</small>
            <ArchDiagram arch={architecture[project.slug]} name={project.name} />
          </motion.div>
        )}
        {project.media && <motion.div {...fade(0.38)}><ShotGallery media={project.media} name={project.name} /></motion.div>}
        {project.team && (
          <motion.div className="case-team" {...fade(0.4)}>
            <small>THE TEAM · AS LISTED ON {project.link.replace(/^https?:\/\/(www\.)?/, "").toUpperCase()}</small>
            <div>
              {project.team.map((m) => (
                <div key={m.name} className="team-member">
                  <span className="team-avatar" aria-hidden="true">{m.name.split(" ").map((w) => w[0]).join("")}</span>
                  <p><strong>{m.name}</strong><span>{m.role}</span></p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
        <div className="case-foot">
          <div className="case-actions">
            {project.link && <a className="case-link" href={project.link} target="_blank" rel="noreferrer">{project.linkLabel} <ArrowUpRight size={15} /></a>}
            <button className="case-link case-share" onClick={() => copy(`${site.url}/work/${project.slug}`, "Link to case study copied")}>
              COPY LINK <Link2 size={15} />
            </button>
          </div>
          <button className="case-next" onClick={onNext}><small>NEXT PROJECT</small><strong>{next.name} <ArrowUpRight size={26} /></strong></button>
        </div>
      </div>
    </motion.div>
  );
}
