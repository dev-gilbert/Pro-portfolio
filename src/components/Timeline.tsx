import { useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { MILESTONE_KINDS, timeline, type Milestone, type MilestoneKind } from "../career";
import { cvUrl } from "../data";
import Reveal from "./Reveal";

const KIND_LABEL = Object.fromEntries(MILESTONE_KINDS.map((k) => [k.kind, k.label])) as Record<MilestoneKind, string>;

function Item({ m, onOpen, index }: { m: Milestone; onOpen: (slug: string) => void; index: number }) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const id = useId();
  const more = !!(m.achievements?.length || m.evidence?.length);
  return (
    <motion.li className={"tl-item k-" + m.kind + (open ? " is-open" : "")} layout={reduced ? false : "position"}
      initial={reduced ? false : { opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: Math.min(index, 3) * 0.04, ease: [0.22, 1, 0.36, 1] }}>
      <span className="tl-dot" aria-hidden="true" />
      <div className="tl-card">
        <div className="tl-top"><time>{m.date}</time><span className="tl-kind">{KIND_LABEL[m.kind]}</span></div>
        <h3>{m.title}</h3>
        <p className="tl-org">{m.org}</p>
        <p className="tl-summary">{m.summary}</p>
        {more && (
          <button className="tl-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
            <Plus size={14} aria-hidden="true" /> {open ? "Less" : "Achievements & evidence"}
          </button>
        )}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div id={id} className="tl-more" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}>
              {m.achievements && <ul>{m.achievements.map((a) => <li key={a}>{a}</li>)}</ul>}
              {m.evidence && (
                <div className="tl-evidence">
                  {m.evidence.map((e) => e.caseStudy
                    ? <button key={e.label} onClick={() => onOpen(e.caseStudy!)} data-slug={e.caseStudy}>{e.label} <ArrowUpRight size={13} /></button>
                    : <a key={e.label} href={e.href} target="_blank" rel="noreferrer">{e.label} <ArrowUpRight size={13} /></a>)}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}

/** Career timeline: education, jobs, integrations, certificates, launches, companies and engineering milestones. */
export default function Timeline({ onOpen }: { onOpen: (slug: string) => void }) {
  const [kind, setKind] = useState<MilestoneKind | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // The line draws itself as the timeline scrolls through the viewport.
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 75%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });

  const items = useMemo(() => [...timeline].sort((a, b) => (a.when < b.when ? 1 : -1)).filter((m) => !kind || m.kind === kind), [kind]);
  const years = useMemo(() => {
    const out: { year: string; items: Milestone[] }[] = [];
    for (const m of items) {
      const y = m.when.slice(0, 4);
      if (out[out.length - 1]?.year !== y) out.push({ year: y, items: [] });
      out[out.length - 1].items.push(m);
    }
    return out;
  }, [items]);
  let n = 0;

  return (
    <section className="timeline-section section-wrap" id="experience" aria-labelledby="timeline-title">
      <Reveal className="section-heading split-heading">
        <div><p className="eyebrow">CAREER / TIMELINE</p><h2 id="timeline-title">From IT support to <i>shipping products.</i></h2></div>
        <p className="section-aside">Jobs, companies, integrations, certificates and the milestones in between. Open any entry for achievements and evidence. <a href={cvUrl()} target="_blank" rel="noreferrer">Download CV <ArrowUpRight size={13} /></a></p>
      </Reveal>

      <div className="tl-filters" role="group" aria-label="Filter the timeline">
        <button className={kind === null ? "is-active" : ""} aria-pressed={kind === null} onClick={() => setKind(null)}>ALL <small>{timeline.length}</small></button>
        {MILESTONE_KINDS.map((k) => {
          const count = timeline.filter((m) => m.kind === k.kind).length;
          return count ? (
            <button key={k.kind} className={"k-" + k.kind + (kind === k.kind ? " is-active" : "")} aria-pressed={kind === k.kind} onClick={() => setKind(kind === k.kind ? null : k.kind)}>
              <i aria-hidden="true" />{k.label.toUpperCase()} <small>{count}</small>
            </button>
          ) : null;
        })}
      </div>

      <div className="tl" ref={list}>
        <div className="tl-rail" aria-hidden="true"><motion.span style={{ scaleY: reduced ? 1 : progress }} /></div>
        {years.map((g) => (
          <div key={g.year} className="tl-year">
            <h3 className="tl-year-label">{g.year}</h3>
            <ol>{g.items.map((m) => <Item key={m.title + m.when} m={m} onOpen={onOpen} index={n++} />)}</ol>
          </div>
        ))}
      </div>
    </section>
  );
}
