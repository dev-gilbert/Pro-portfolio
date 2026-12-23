import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, BadgeCheck, Briefcase, Download, Github, Globe2, Linkedin, Mail, MapPin, Phone, Printer } from "lucide-react";
import { caseStudies, credentials, ecosystem, ECO_KINDS, recruiter } from "../career";
import JobMatch from "./JobMatch";
import TimeOverlap from "./TimeOverlap";
import ContactCard from "./ContactCard";
import LiveStatus from "./LiveStatus";
import { track } from "../lib/track";
import { cvUrl, site, yearsOfExperience } from "../data";

const ease = [0.22, 1, 0.36, 1] as const;

/** The portfolio as a one-page professional profile for recruiters and HR: facts first, no effects. */
export default function RecruiterView({ onOpenCase, onExit }: { onOpenCase: (slug: string) => void; onExit: () => void }) {
  const reduced = useReducedMotion();
  const years = yearsOfExperience();
  const rise = (i: number) => (reduced ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay: 0.05 + i * 0.05, ease } });
  const bySlug = new Map(caseStudies.map((p) => [p.slug, p]));
  const tel = site.phone.replace(/[^+\d]/g, "");

  return (
    <div className="rec section-wrap" aria-labelledby="rec-name">
      <motion.header className="rec-head glass" {...rise(0)}>
        <picture className="rec-photo">
          <source type="image/webp" srcSet="/gilbert-muhire-400.webp" />
          <img src="/gilbert-muhire-400.jpg" alt="Gilbert Muhire (Muhire Gilbert)" width={400} height={500} />
        </picture>
        <div className="rec-id">
          <p className="eyebrow">RECRUITER MODE · PROFESSIONAL PROFILE</p>
          <h1 id="rec-name">Gilbert Muhire <span>(MUHIRE Gilbert)</span></h1>
          <p className="rec-headline">{recruiter.headline}</p>
          <ul className="rec-facts">
            <li><MapPin size={14} aria-hidden="true" /> {site.location} · UTC+2</li>
            <li><Briefcase size={14} aria-hidden="true" /> {years}+ years of experience</li>
            <li className="rec-relocate"><Globe2 size={14} aria-hidden="true" /> {recruiter.relocation}</li>
          </ul>
        </div>
        <div className="rec-actions">
          <a className="rec-btn is-primary" href={cvUrl()} download="Gilbert-Muhire-CV.pdf" onClick={() => track("cv")}><Download size={16} aria-hidden="true" /> Download CV <small>PDF · ATS-friendly</small></a>
          <a className="rec-btn" href={"mailto:" + site.email + "?subject=" + encodeURIComponent("Opportunity for Gilbert Muhire")}><Mail size={16} aria-hidden="true" /> Email</a>
          <button className="rec-btn" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Print</button>
        </div>
      </motion.header>

      <div className="rec-body">
        <div className="rec-main">
          <motion.section className="rec-block" {...rise(1)} aria-labelledby="rec-summary">
            <h2 id="rec-summary">Professional summary</h2>
            <p>{recruiter.summary(years)}</p>
          </motion.section>

          <motion.section className="rec-block rec-match glass" id="job-match" {...rise(2)} aria-labelledby="rec-match">
            <h2 id="rec-match">Check the fit</h2>
            <JobMatch onOpenCase={onOpenCase} />
          </motion.section>

          <motion.section className="rec-block" {...rise(2)} aria-labelledby="rec-history">
            <h2 id="rec-history">Employment history</h2>
            <ol className="rec-jobs">
              {recruiter.employment.map((j) => (
                <li key={j.company + j.title}>
                  <div className="rec-job-head"><strong>{j.title}</strong><span>{j.date.replace("NOW", "Present").replace(/—/g, "–")}</span></div>
                  <p className="rec-job-org">{j.company} · {j.place.replace("KIGALI, RWANDA", "Kigali, Rwanda")}</p>
                  <p>{j.body}</p>
                </li>
              ))}
            </ol>
          </motion.section>

          <motion.section className="rec-block" {...rise(3)} aria-labelledby="rec-achievements">
            <h2 id="rec-achievements">Selected achievements</h2>
            <ul className="rec-list">{recruiter.achievements.map((a) => <li key={a}>{a}</li>)}</ul>
          </motion.section>

          <motion.section className="rec-block" {...rise(4)} aria-labelledby="rec-work">
            <h2 id="rec-work">Products &amp; case studies</h2>
            {ECO_KINDS.map((k) => (
              <div key={k.kind} className="rec-work-group">
                <h3>{k.label} <small>{k.hint}</small></h3>
                <ul>
                  {ecosystem.filter((e) => bySlug.get(e.slug)?.kind === k.kind).map((e) => {
                    const p = bySlug.get(e.slug)!;
                    return (
                      <li key={e.slug}>
                        <button data-slug={p.slug} onClick={() => onOpenCase(p.slug)}><span><strong>{p.name}</strong> — {e.label}{p.employer ? ` (${p.employer.split(" / ")[0]})` : ""} <LiveStatus slug={p.slug} compact /></span> <ArrowUpRight size={13} aria-hidden="true" /></button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </motion.section>
        </div>

        <aside className="rec-side">
          <motion.section className="rec-block glass" {...rise(2)} aria-labelledby="rec-skills">
            <h2 id="rec-skills">Core competencies</h2>
            <ul className="rec-chips">{recruiter.competencies.map((c) => <li key={c}>{c}</li>)}</ul>
          </motion.section>
          <motion.section className="rec-block glass" {...rise(3)} aria-labelledby="rec-certs">
            <h2 id="rec-certs">Certifications</h2>
            <ul className="rec-list rec-creds">{credentials.map((c) => (
              <li key={c.name}>{c.name} — {c.issuer} ({c.year})
                {c.verifyUrl && <a className="rec-verify" href={c.verifyUrl} target="_blank" rel="noreferrer"><BadgeCheck size={13} aria-hidden="true" /> Verify</a>}
              </li>))}
            </ul>
            <h2>Education</h2>
            <ul className="rec-list">{recruiter.education.map((e) => <li key={e.title}><strong>{e.title}</strong><br />{e.place} · {e.date}</li>)}</ul>
          </motion.section>
          <motion.section className="rec-block glass" {...rise(4)} aria-labelledby="rec-hours">
            <h2 id="rec-hours">Working hours overlap</h2>
            <TimeOverlap />
          </motion.section>
          <motion.section className="rec-block glass" {...rise(5)} aria-labelledby="rec-contact">
            <h2 id="rec-contact">Contact</h2>
            <ul className="rec-contact">
              <li><Mail size={14} aria-hidden="true" /><a href={"mailto:" + site.email}>{site.email}</a></li>
              <li><Phone size={14} aria-hidden="true" /><a href={"tel:" + tel}>{site.phone}</a></li>
              <li><Linkedin size={14} aria-hidden="true" /><a href={site.linkedin} target="_blank" rel="noreferrer">linkedin.com/in/gilbert-muhire</a></li>
              <li><Github size={14} aria-hidden="true" /><a href={site.github} target="_blank" rel="noreferrer">github.com/dev-gilbert</a></li>
              <li><MapPin size={14} aria-hidden="true" />{site.location} · {recruiter.relocation}</li>
            </ul>
            <ContactCard compact />
          </motion.section>
          <button className="rec-exit" onClick={onExit}>View the full portfolio <ArrowUpRight size={14} aria-hidden="true" /></button>
        </aside>
      </div>
    </div>
  );
}
