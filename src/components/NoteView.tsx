import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Link2 } from "lucide-react";
import type { Note } from "../notes";
import { site } from "../data";
import { useCopy } from "./Toast";
import { lookAt } from "./Eyes";

const EXPAND = [0.76, 0, 0.24, 1] as const;
const ease = [0.22, 1, 0.36, 1] as const;
const FULL = "inset(0px 0px 0px 0px round 0px)";

function clipFromRow(slug: string) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const r = document.querySelector<HTMLElement>(`[data-note="${slug}"]`)?.getBoundingClientRect();
  const visible = r && r.bottom > 0 && r.top < vh;
  if (!r || !visible) return `inset(${vh}px 0px 0px 0px round 0px)`;
  return `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round 4px)`;
}

/** Full-screen article overlay that grows out of the note's row. */
export default function NoteView({ note, next, onClose, onNext }: { note: Note; next: Note; onClose: () => void; onNext: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const copy = useCopy();
  const [from] = useState(() => clipFromRow(note.slug));
  const to = clipFromRow(note.slug);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    back.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    document.documentElement.classList.add("case-open");
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.classList.remove("case-open");
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  useEffect(() => {
    const prev = document.title;
    document.title = `${note.title} · ${site.name}`;
    root.current?.scrollTo({ top: 0 });
    const t = window.setTimeout(() => lookAt(document.getElementById("note-title")), 800);
    return () => { document.title = prev; window.clearTimeout(t); };
  }, [note]);

  const fade = (d: number) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.4 + d, duration: 0.7, ease } });

  return (
    <motion.div ref={root} className="case note" role="dialog" aria-modal="true" aria-labelledby="note-title" data-lenis-prevent
      initial={{ clipPath: from }} animate={{ clipPath: FULL }} exit={{ clipPath: to, transition: { duration: 0.7, ease: EXPAND } }}
      transition={{ duration: 0.85, ease: EXPAND }}>
      <article className="case-inner note-inner" key={note.slug}>
        <div className="case-top">
          <button ref={back} className="case-back" onClick={onClose}><ArrowLeft size={16} /> ALL NOTES</button>
          <span>{note.date.toUpperCase()} — {note.read.toUpperCase()} READ</span>
        </div>
        <motion.p className="eyebrow" {...fade(0)}>NOTES / {note.tags.join(" · ").toUpperCase()}</motion.p>
        <motion.h1 id="note-title" className="note-title" {...fade(0.05)}>{note.title}</motion.h1>
        <motion.p className="note-dek" {...fade(0.1)}>{note.dek}</motion.p>
        <motion.div className="note-body" {...fade(0.2)}>
          {note.body.map((b, i) =>
            "h" in b ? <h2 key={i}>{b.h}</h2>
            : "p" in b ? <p key={i}>{b.p}</p>
            : "ul" in b ? <ul key={i}>{b.ul.map((li) => <li key={li}>{li}</li>)}</ul>
            : <blockquote key={i}>{b.quote}</blockquote>)}
        </motion.div>
        <div className="case-foot">
          <div className="case-actions">
            <button className="case-link case-share" onClick={() => copy(`${site.url}/?note=${note.slug}`, "Link to note copied")}>COPY LINK <Link2 size={15} /></button>
            <a className="case-link" href={site.linkedin} target="_blank" rel="noreferrer">DISCUSS ON LINKEDIN <ArrowUpRight size={15} /></a>
          </div>
          {next.slug !== note.slug && (
            <button className="case-next" onClick={onNext}><small>NEXT NOTE</small><strong>{next.title} <ArrowUpRight size={26} /></strong></button>
          )}
        </div>
      </article>
    </motion.div>
  );
}
