import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Link2 } from "lucide-react";
import type { Project } from "../data";
import { site } from "../data";
import { useCopy } from "./Toast";

const ease = [0.22, 1, 0.36, 1] as const;

export default function CaseStudy({ project, total, next, visual, onClose, onNext }: {
  project: Project; total: number; next: Project; visual: ReactNode; onClose: () => void; onNext: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const copy = useCopy();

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
    const prev = document.title;
    document.title = `${project.name} — Case study · ${site.name}`;
    root.current?.scrollTo({ top: 0 });
    return () => { document.title = prev; };
  }, [project]);

  const fade = (d: number) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.25 + d, duration: 0.7, ease } });

  return (
    <motion.div ref={root} className="case" role="dialog" aria-modal="true" aria-labelledby="case-title" data-lenis-prevent
      initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ duration: 0.55, ease }}>
      <div className="case-inner" key={project.name}>
        <div className="case-top">
          <button ref={back} className="case-back" onClick={onClose}><ArrowLeft size={16} /> BACK TO WORK</button>
          <span>{project.number} / {String(total).padStart(2, "0")} — {project.year}</span>
        </div>
        <motion.p className="eyebrow" {...fade(0)}>{project.type.toUpperCase()}</motion.p>
        <motion.h1 id="case-title" className="case-title" {...fade(0.05)}>{project.name}</motion.h1>
        <motion.p className="case-lead" {...fade(0.1)}>{project.description}</motion.p>
        <motion.div className="case-meta" {...fade(0.15)}>
          <div><small>ROLE</small><b>{project.role}</b></div>
          <div><small>YEAR</small><b>{project.year}</b></div>
          <div><small>STACK</small><b>{project.tags.join(" · ")}</b></div>
        </motion.div>
        <motion.div layoutId={"art-" + project.slug} className={"project-art case-art " + project.className} aria-hidden="true">{visual}</motion.div>
        <motion.div className="case-grid" {...fade(0.3)}>
          <div><small>01 — THE PROBLEM</small><p>{project.problem}</p></div>
          <div><small>02 — THE APPROACH</small><p>{project.approach}</p></div>
        </motion.div>
        <motion.ul className="case-highlights" {...fade(0.35)}>
          {project.highlights.map((h, i) => <li key={h}><span>0{i + 1}</span>{h}</li>)}
        </motion.ul>
        <div className="case-foot">
          <div className="case-actions">
            <a className="case-link" href={project.link} target="_blank" rel="noreferrer">VIEW ON GITHUB <ArrowUpRight size={15} /></a>
            <button className="case-link case-share" onClick={() => copy(`${site.url}/?project=${project.slug}`, "Link to case study copied")}>
              COPY LINK <Link2 size={15} />
            </button>
          </div>
          <button className="case-next" onClick={onNext}><small>NEXT PROJECT</small><strong>{next.name} <ArrowUpRight size={26} /></strong></button>
        </div>
      </div>
    </motion.div>
  );
}
