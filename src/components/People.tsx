import { ArrowUpRight, CalendarClock } from "lucide-react";
import Reveal from "./Reveal";
import { site, testimonials } from "../data";
import { notes } from "../notes";
import { Rich, useI18n } from "../i18n";

/** Notes list on the home page; each row opens the article overlay. */
export function Notes({ onOpen }: { onOpen: (i: number) => void }) {
  const { t } = useI18n();
  return (
    <section className="notes-section section-wrap" id="notes" aria-labelledby="notes-title">
      <Reveal className="section-heading">
        <div><p className="eyebrow">{t.notes.eyebrow}</p><h2 id="notes-title"><Rich text={t.notes.title} /></h2>{t.notes.english && <p className="lang-note">{t.notes.english}</p>}</div>
        <p className="section-aside"><Rich text={t.notes.aside} /></p>
      </Reveal>
      <div className="notes-list">
        {notes.map((n, i) => (
          <Reveal key={n.slug} delay={i * 0.06}>
            <a className="note-row" href={"?note=" + n.slug} data-note={n.slug} data-cursor="READ"
              onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onOpen(i); }}>
              <span className="note-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="note-main">
                <strong>{n.title}</strong>
                <span>{n.dek}</span>
              </span>
              <span className="note-meta">{n.tags[0]}<br />{n.read} {t.notes.read}</span>
              <span className="project-arrow" aria-hidden="true"><ArrowUpRight size={20} /></span>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** Real testimonials only; renders nothing until data.ts has some. */
export function Testimonials() {
  if (!testimonials.length) return null;
  return (
    <section className="testimonials-section section-wrap" id="testimonials" aria-labelledby="testimonials-title">
      <Reveal className="section-heading">
        <div><p className="eyebrow">KIND WORDS</p><h2 id="testimonials-title">What people <i>say.</i></h2></div>
      </Reveal>
      <div className="testimonials">
        {testimonials.map((t, i) => (
          <Reveal key={t.name + i} delay={i * 0.08} className="testimonial">
            <blockquote>“{t.quote}”</blockquote>
            <p><strong>{t.name}</strong><span>{t.role} · {t.org}</span></p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** "Book a call" link; hidden until site.booking is set. */
export function BookCall({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  if (!site.booking) return null;
  return (
    <a className={"book-call " + className} href={site.booking} target="_blank" rel="noreferrer" data-cursor="BOOK">
      <CalendarClock size={15} /> {t.contact.book} <ArrowUpRight size={14} />
    </a>
  );
}
