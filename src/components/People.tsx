import { ArrowUpRight, CalendarClock, Rss } from "lucide-react";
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
        <div className="section-aside notes-aside"><p><Rich text={t.notes.aside} /></p>
          <a className="rss-link" href="/rss.xml" target="_blank" rel="noreferrer" title="Subscribe with any RSS reader"><Rss size={14} /> RSS</a></div>
      </Reveal>
      <div className="notes-list">
        {notes.map((n, i) => (
          <Reveal key={n.slug} delay={i * 0.06}>
            <a className="note-row" href={"/notes/" + n.slug} data-note={n.slug} data-cursor="READ"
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
  const { t } = useI18n();
  if (!testimonials.length) return null;
  return (
    <section className="testimonials-section section-wrap" id="testimonials" aria-labelledby="testimonials-title">
      <Reveal className="section-heading">
        <div><p className="eyebrow">{t.kind.eyebrow}</p><h2 id="testimonials-title"><Rich text={t.kind.title} /></h2>{t.kind.english && <p className="lang-note">{t.kind.english}</p>}</div>
        <p className="section-aside"><Rich text={t.kind.aside} /></p>
      </Reveal>
      <div className="testimonials">
        {testimonials.map((q, i) => (
          <Reveal key={q.name} delay={(i % 2) * 0.08} className={"testimonial" + (i === 0 ? " is-featured" : "")}>
            <span className="quote-mark" aria-hidden="true">“</span>
            <blockquote>{q.quote}</blockquote>
            <div className="figcap">
              <span className="team-avatar" aria-hidden="true">{q.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
              <span className="who"><strong>{q.name}</strong><span>{q.role}</span></span>
              <span className="org">{q.org}<small>{q.context}</small></span>
            </div>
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
