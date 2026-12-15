import { motion, useReducedMotion, type Variants } from "motion/react";
import { Plus } from "lucide-react";
import Reveal from "./Reveal";
import { Rich, useI18n } from "../i18n";
import { certifications, education, experience, faq, process, projects, services, site, stack, yearsOfExperience } from "../data";

export function Services() {
  const { t } = useI18n();
  return (
    <section className="services-section section-wrap" id="services" aria-labelledby="services-title">
      <Reveal className="section-heading">
        <div><p className="eyebrow">{t.services.eyebrow}</p><h2 id="services-title"><Rich text={t.services.title} /></h2></div>
        <p className="section-aside"><Rich text={t.services.aside} /></p>
      </Reveal>
      <div className="services-grid">
        {services.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.06} className="service-card">
            <span className="service-num">0{i + 1}</span>
            <h3>{t.services.items[i]?.title ?? s.title}</h3>
            <p>{t.services.items[i]?.body ?? s.body}</p>
            <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Experience() {
  const { t } = useI18n();
  return (
    <section className="experience-section section-wrap" id="experience" aria-labelledby="experience-title">
      <Reveal className="experience-grid">
        <div><p className="eyebrow">{t.experience.eyebrow}</p><h2 id="experience-title"><Rich text={t.experience.title} /></h2>{t.experience.englishNote && <p className="lang-note">{t.experience.englishNote}</p>}</div>
        <div className="experience-list">
          {experience.map((e) => (
            <article className="experience-entry" key={e.title + e.company}>
              <div className="experience-date">{e.date} <span>{e.place}</span></div>
              <h3>{e.title} <span aria-hidden="true">↗</span></h3>
              <p className="experience-company">{e.company}</p>
              <p>{e.body}</p>
              <div className="experience-tags">{e.tags.map((t) => <span key={t}>{t}</span>)}</div>
            </article>
          ))}
          <div className="edu">
            <div>
              <h3 className="edu-title">{t.experience.education}</h3>
              {education.map((e) => (
                <div className="edu-item" key={e.title}><strong>{e.title}</strong><span>{e.place}</span><em>{e.date}</em></div>
              ))}
            </div>
            <div>
              <h3 className="edu-title">{t.experience.certifications}</h3>
              {certifications.map((c) => <div className="edu-item" key={c}><strong>{c}</strong></div>)}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function Process() {
  const { t } = useI18n();
  return (
    <section className="process-section section-wrap" aria-labelledby="process-title">
      <Reveal className="section-heading">
        <div><p className="eyebrow">{t.process.eyebrow}</p><h2 id="process-title"><Rich text={t.process.title} /></h2></div>
      </Reveal>
      <div className="process-list">
        {(t.process.steps.length ? t.process.steps : process).map((p, i) => (
          <Reveal key={i} delay={i * 0.08} className="process-step">
            <span className="process-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const skillContainer: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.03, delayChildren: 0.1 } } };
const skillItem: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.94 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export function Stack() {
  const reduced = useReducedMotion();
  const { t } = useI18n();
  return (
    <section className="stack-section section-wrap" id="stack" aria-labelledby="stack-title">
      <Reveal className="stack-top"><div><p className="eyebrow">{t.stack.eyebrow}</p><h2 id="stack-title"><Rich text={t.stack.title} /></h2></div><p>{t.stack.aside}</p></Reveal>
      <motion.div className="stack-groups" variants={skillContainer} initial={reduced ? "show" : "hidden"} whileInView="show" viewport={{ once: true, amount: 0.2 }}>
        {stack.map((g) => (
          <div className="stack-group" key={g.group}>
            <h3>{g.group}</h3>
            <div className="skill-cloud">
              {g.items.map((skill, index) => (
                <motion.span key={skill} variants={skillItem} whileHover={{ y: -4, rotate: index % 2 ? -1 : 1 }} transition={{ type: "spring", stiffness: 300, damping: 16 }}>{skill}</motion.span>
              ))}
            </div>
          </div>
        ))}
      </motion.div>
    </section>
  );
}

export function Faq() {
  const { t } = useI18n();
  return (
    <section className="faq-section section-wrap" id="faq" aria-labelledby="faq-title">
      <Reveal className="faq-grid">
        <div><p className="eyebrow">{t.faq.eyebrow}</p><h2 id="faq-title"><Rich text={t.faq.title} /></h2></div>
        <div className="faq-list">
          {(t.faq.items.length ? t.faq.items : faq).map((f) => (
            <details key={f.q}>
              <summary>{f.q}<Plus size={18} aria-hidden="true" /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/** Clean one-page résumé. Hidden on screen; it is what prints when you choose "Résumé" (save as PDF). */
export function Resume() {
  return (
    <div className="print-resume" aria-hidden="true">
      <header>
        <h1>{site.name}</h1>
        <p className="r-role">{site.role} · {site.location}</p>
        <p className="r-links">{site.email} · {site.url.replace("https://", "")} · {site.github.replace("https://", "")} · {site.linkedin.replace("https://", "")}</p>
      </header>
      <section>
        <h2>Profile</h2>
        <p>Software engineer with {yearsOfExperience()}+ years of hands-on experience across fintech, payments, e-commerce, ERP and POS products. I work across backend services, APIs, databases, deployment pipelines and the user experience that ties everything together.</p>
      </section>
      <section>
        <h2>Experience</h2>
        {experience.map((e) => (
          <div className="r-item" key={e.title + e.company}>
            <div className="r-row"><strong>{e.title} — {e.company}</strong><span>{e.date} · {e.place}</span></div>
            <p>{e.body}</p>
          </div>
        ))}
      </section>
      <section>
        <h2>Selected projects</h2>
        {projects.map((p) => (
          <div className="r-item" key={p.slug}>
            <div className="r-row"><strong>{p.name} — {p.type}</strong><span>{p.year} · {p.role}</span></div>
            <p>{p.description} <em>{p.tags.join(", ")}</em></p>
          </div>
        ))}
      </section>
      <section>
        <h2>Education & certifications</h2>
        {education.map((e) => <div className="r-row" key={e.title}><strong>{e.title} — {e.place}</strong><span>{e.date}</span></div>)}
        <p>{certifications.join(" · ")}</p>
      </section>
      <section>
        <h2>Skills</h2>
        {stack.map((g) => <p key={g.group}><strong>{g.group}:</strong> {g.items.join(", ")}</p>)}
      </section>
    </div>
  );
}
