import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight, Code2, Copy, FileText, Mail, Menu, X } from "lucide-react";
import ParticleCanvas from "./components/ParticleCanvas";
import ThemeToggle from "./components/ThemeToggle";
import { Magnetic, Tilt } from "./components/Interactions";
import type { Cmd } from "./components/CommandPalette";
import { isMac } from "./lib/platform";
import ContactForm from "./components/ContactForm";
import { Scramble, KigaliClock } from "./components/Scramble";
import { useTheme } from "./hooks/useTheme";
import { Cursor, Marquee, Counter, BackToTop, skipIntro } from "./components/Extras";
import Intro from "./components/Intro";
import StatusBadge from "./components/StatusBadge";
import Eyes from "./components/Eyes";
import { useSmoothScroll } from "./hooks/useSmoothScroll";
import Reveal from "./components/Reveal";
import GitHubActivity from "./components/GitHubActivity";
import { Experience, Faq, Process, Resume, Services, Stack } from "./components/Sections";
import { ToastProvider, useCopy } from "./components/Toast";
import { cvUrl, projects, site, skillCount, yearsOfExperience, type Project } from "./data";

// Only needed after interaction: keep them out of the initial bundle.
const CaseStudy = lazy(() => import("./components/CaseStudy"));
const CommandPalette = lazy(() => import("./components/CommandPalette"));

function ProjectVisual({ kind }: { kind: Project["visual"] }) {
  if (kind === "studio") {
    return <div className="visual-studio">
      <div className="studio-stripes" />
      <div className="visual-top"><span>zebracode.app</span><span>KIGALI · RW</span></div>
      <div className="studio-body">
        <span className="studio-logo">Z</span>
        <strong className="studio-head">We build digital experiences people <em>remember.</em></strong>
        <div className="studio-services"><span>Web</span><span>Mobile</span><span>UI/UX</span><span>Software</span><span>AI</span><span>Academy</span></div>
      </div>
      <div className="studio-stats"><div><b>13</b><small>SERVICES</small></div><div><b>6</b><small>COURSES</small></div><div><b>1 day</b><small>REPLY TIME</small></div></div>
    </div>;
  }
  if (kind === "commerce") {
    return <div className="visual-commerce">
      <div className="dashboard-head"><span>swiftmarket.app / dashboard</span><span className="live-dot">● LIVE</span></div>
      <div className="sm-kpis">
        <div><small>TODAY’S SALES</small><strong>RWF 1.28M</strong><em>+12.4%</em></div>
        <div><small>ORDERS</small><strong>128</strong><em className="muted">24 to deliver</em></div>
      </div>
      <div className="sm-chat">
        <p className="in">Do you have black sneakers size 42?</p>
        <p className="out">Yes! We have 3 pairs available.</p>
        <p className="in">I’ll take one.</p>
      </div>
      <div className="sm-toast"><i /> MoMo payment confirmed <b>+RWF 48,500</b></div>
    </div>;
  }
  if (kind === "cloud") {
    return <div className="visual-cloud">
      <div className="terminal-head"><span/><span/><span/><label>cloudguard / system health</label></div>
      <div className="terminal-body">
        <p><em>$</em> cloudguard status --all</p>
        <p className="term-muted">Scanning infrastructure nodes...</p>
        <p><b>●</b> api-prod-01 <span>HEALTHY</span></p>
        <p><b>●</b> worker-east-02 <span>HEALTHY</span></p>
        <p className="term-warn"><b>●</b> db-replica-01 <span>REVIEW</span></p>
        <div className="term-chart"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div>
      </div>
    </div>;
  }
  return null;
}

/** Hero line revealed character by character, each letter rising out of a mask. */
function SplitLine({ text, tail, className = "", ready, reduced, delay }: { text: string; tail?: ReactNode; className?: string; ready: boolean; reduced: boolean; delay: number }) {
  const chars = [...text];
  return (
    <span className={"hero-line " + className} aria-hidden="true">
      {chars.map((c, i) => (
        <motion.span key={i} className="hero-char" initial={reduced ? false : { y: "115%", rotate: 8 }}
          animate={ready ? { y: 0, rotate: 0 } : undefined}
          transition={{ duration: 0.95, delay: delay + i * 0.045, ease: [0.22, 1, 0.36, 1] }}>{c}</motion.span>
      ))}
      {tail && (
        <motion.span className="hero-char" initial={reduced ? false : { scale: 0, opacity: 0 }} animate={ready ? { scale: 1, opacity: 1 } : undefined}
          transition={{ type: "spring", stiffness: 420, damping: 14, delay: delay + chars.length * 0.045 + 0.25 }}>{tail}</motion.span>
      )}
    </span>
  );
}

const projectFromUrl = () => {
  const slug = new URLSearchParams(window.location.search).get("project");
  const i = projects.findIndex((p) => p.slug === slug);
  return i >= 0 ? i : null;
};
const setProjectUrl = (slug: string | null, mode: "push" | "replace") => {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set("project", slug); else url.searchParams.delete("project");
  history[mode === "push" ? "pushState" : "replaceState"]({ cs: !!slug }, "", url.pathname + url.search + url.hash);
};

const openResume = () => window.open(cvUrl(), "_blank", "noopener");

const NAV = [
  { id: "work", label: "Work", count: String(projects.length).padStart(2, "0") },
  { id: "services", label: "Services" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
];

function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(() => skipIntro() || projectFromUrl() !== null);
  const [introDone] = useState(ready); // decided once on load; Intro unmounts itself
  useSmoothScroll();
  const [selected, setSelected] = useState<number | null>(projectFromUrl);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteLoaded, setPaletteLoaded] = useState(false);
  const { toggle: toggleTheme } = useTheme();
  const copy = useCopy();

  // Case studies are deep-linkable: /?project=ihute
  const openProject = useCallback((i: number) => { setProjectUrl(projects[i].slug, "push"); setSelected(i); }, []);
  const closeProject = useCallback(() => {
    if (history.state?.cs) history.back();
    else { setProjectUrl(null, "replace"); setSelected(null); }
  }, []);
  const nextProject = useCallback(() => {
    setSelected((s) => { const n = ((s ?? 0) + 1) % projects.length; setProjectUrl(projects[n].slug, "replace"); return n; });
  }, []);
  useEffect(() => {
    const pop = () => setSelected(projectFromUrl());
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);

  // ⌘K / Ctrl+K opens the palette (the palette itself is lazy-loaded).
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletteLoaded(true); setPaletteOpen((o) => !o); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [menuOpen]);

  const goto = (hash: string) => { const a = document.createElement("a"); a.href = hash; document.body.appendChild(a); a.click(); a.remove(); };
  const commands: Cmd[] = useMemo(() => [
    ...[...NAV, { id: "faq", label: "FAQ" }, { id: "contact", label: "Contact" }].map((n) => ({
      id: "go-" + n.id, label: "Go to " + n.label, hint: "Section",
      run: () => { setSelected(null); setTimeout(() => goto("#" + n.id), 50); },
    })),
    ...projects.map((p, i) => ({ id: "open-" + p.slug, label: "Open " + p.name, hint: "Case study", run: () => openProject(i) })),
    { id: "resume", label: "Open résumé / CV (PDF)", hint: "Download", run: openResume },
    { id: "theme", label: "Toggle dark / light mode", hint: "Theme", run: toggleTheme },
    { id: "email", label: "Copy email address", hint: "Contact", run: () => copy(site.email, "Email address copied") },
    { id: "github", label: "Open GitHub", hint: "Link", run: () => window.open(site.github, "_blank", "noopener") },
    { id: "linkedin", label: "Open LinkedIn", hint: "Link", run: () => window.open(site.linkedin, "_blank", "noopener") },
  ], [openProject, toggleTheme, copy]);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const titleY = useTransform(heroProgress, [0, 1], reduced ? [0, 0] : [0, 140]);
  const introY = useTransform(heroProgress, [0, 1], reduced ? [0, 0] : [0, 60]);
  const heroFade = useTransform(heroProgress, [0, 0.75], reduced ? [1, 1] : [1, 0]);
  const stampY = useTransform(heroProgress, [0, 1], reduced ? [0, 0] : [0, -90]);
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  const closeMenu = () => setMenuOpen(false);
  const openPalette = () => { setPaletteLoaded(true); setPaletteOpen(true); };

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      {!introDone && <Intro onReveal={() => setReady(true)} />}
      <Cursor />
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="grain" aria-hidden="true" />
      <ParticleCanvas />
      <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
      <motion.header className="site-header" initial={reduced ? false : { opacity: 0, y: -18 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        <a href="#home" className="wordmark" onClick={closeMenu} aria-label={site.name + " — home"}>GM<span>®</span></a>
        <ThemeToggle />
        <button className="cmdk-btn" onClick={openPalette} aria-label="Open command palette" aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}><kbd>{isMac ? "⌘K" : "Ctrl K"}</kbd></button>
        <nav id="site-nav" aria-label="Main" className={menuOpen ? "nav-links nav-open" : "nav-links"}>
          {NAV.map((n) => (
            <a key={n.id} href={"#" + n.id} onClick={closeMenu}><Scramble text={n.label} />{n.count && <> <span>{n.count}</span></>}</a>
          ))}
          <a className="nav-contact" href="#contact" onClick={closeMenu}>Let’s talk <ArrowUpRight size={15}/></a>
        </nav>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="site-nav" aria-label={menuOpen ? "Close navigation" : "Open navigation"}>
          {menuOpen ? <X size={21}/> : <Menu size={21}/>}
        </button>
      </motion.header>

      <main id="main" tabIndex={-1}>
        <section className="hero section-wrap" id="home" ref={heroRef} aria-label="Introduction">
          <div className="hero-meta">
            <StatusBadge href="#contact" className="hero-status" />
            <span>KIGALI <KigaliClock /> <span className="meta-cross" aria-hidden="true">✳</span> WORKING EVERYWHERE</span>
          </div>
          <motion.div className="hero-title-wrap" style={{ y: titleY, opacity: heroFade }}>
            <motion.p className="eyebrow hero-eyebrow" initial={reduced ? false : { opacity: 0, y: 14 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.15, duration: 0.65 }}>SOFTWARE ENGINEER · BUILDER · SYSTEMS THINKER</motion.p>
            <h1>
              <span className="sr-only">Gilbert Muhire, software engineer. </span>
              <SplitLine text="HELLO," tail={<Eyes />} ready={ready} reduced={!!reduced} delay={0.15} />
              <SplitLine text="WORLD" tail={<i>.</i>} className="hero-line-two" ready={ready} reduced={!!reduced} delay={0.32} />
            </h1>
          </motion.div>
          <motion.div className="hero-bottom" style={{ y: introY, opacity: heroFade }}>
            <div>
              <p className="hero-intro">I’m Gilbert, a software engineer turning complex problems into useful products, dependable systems, and thoughtful digital experiences.</p>
              <div className="hero-ctas">
                <a href="#work" className="hero-cta primary">See my work <ArrowDown size={15} /></a>
                <a className="hero-cta" href={cvUrl()} target="_blank" rel="noreferrer"><FileText size={15} /> Résumé</a>
              </div>
            </div>
            <Magnetic><a href="#work" className="round-link" aria-label="Explore selected work"><ArrowDown size={21}/></a></Magnetic>
            <div className="hero-index" aria-hidden="true"><span>01 / {String(projects.length).padStart(2, "0")}</span><span>SCROLL TO EXPLORE ↓</span></div>
          </motion.div>
          <motion.div className="hero-stamp" aria-hidden="true" style={{ y: stampY }} initial={{ rotate: 12 }} animate={reduced ? { rotate: 12 } : { rotate: 372 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }}><span>ENGINEERED WITH INTENTION</span><strong>G.</strong><span>BUILT TO BE USEFUL · 2026</span></motion.div>
        </section>

        <Marquee items={["Software Engineer","Full-stack","Payments","Infrastructure","Product thinking","Cloud & DevOps"]} />

        <section className="work-section section-wrap" id="work" aria-labelledby="work-title">
          <Reveal className="section-heading">
            <div><p className="eyebrow">SELECTED WORK / 2024—26</p><h2 id="work-title">Ideas into <i>impact.</i></h2></div>
            <p className="section-aside">A few problems I’m working on.<br/>More than pixels, built for people.</p>
          </Reveal>
          <div className="project-list">
            {projects.map((project, index) => (
              <Reveal key={project.slug} delay={index * 0.06}>
                <Tilt><a className={"project-card " + project.className} href={"?project=" + project.slug} data-slug={project.slug}
                  aria-label={`${project.name} — ${project.type}. Open case study`}
                  onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openProject(index); }}>
                  <div className="project-info">
                    <div className="project-kicker"><span>{project.number} / PROJECT</span><span>{project.year}</span></div>
                    <div className="project-title-row"><h3>{project.name}</h3><span className="project-arrow" aria-hidden="true"><ArrowUpRight size={22}/></span></div>
                    <p className="project-type">{project.type}</p>
                    <p className="project-description">{project.description}</p>
                    <div className="project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                  </div>
                  <motion.div layoutId={"art-" + project.slug} className="project-art" aria-hidden="true"><ProjectVisual kind={project.visual}/></motion.div>
                </a></Tilt>
              </Reveal>
            ))}
          </div>
          <Reveal className="work-footer"><span>BUILT WITH CURIOSITY AND A HEALTHY RESPECT FOR EDGE CASES.</span><a href={site.github} target="_blank" rel="noreferrer">MORE ON GITHUB <ArrowUpRight size={15}/></a></Reveal>
        </section>

        <Services />

        <section className="about-section section-wrap" id="about" aria-labelledby="about-title">
          <Reveal className="about-grid">
            <div className="about-label"><p className="eyebrow">A LITTLE ABOUT ME</p><span className="about-number">[ 02 — PROFILE ]</span></div>
            <div className="about-content">
              <h2 id="about-title">I care about the <i>whole system.</i></h2>
              <p className="about-lead">Not just shipping code. Understanding the problem, designing the right solution, and making sure it keeps working long after launch.</p>
              <p className="about-copy">I’m a software engineer with {yearsOfExperience()}+ years building, integrating, deploying and supporting systems across fintech, payments, e-commerce, ERP and POS. My work moves between backend services, APIs, databases, cloud infrastructure and the user experience that ties everything together, from first requirements to production support. I hold a BSc in Software Engineering (AUCA) and an Advanced Diploma in IT (IPRC Kigali).</p>
              <div className="stat-row"><Counter to={yearsOfExperience()} suffix="+" label="YEARS SHIPPING" /><Counter to={site.productsBuilt} suffix="+" label="PRODUCTS BUILT" /><Counter to={skillCount} label="TECHNOLOGIES" /></div>
              <div className="about-facts">
                <div><span>01</span><strong>Product-minded</strong><p>Start with the real problem. Build what matters.</p></div>
                <div><span>02</span><strong>Infrastructure-aware</strong><p>Reliable systems are part of the product.</p></div>
                <div><span>03</span><strong>Always learning</strong><p>Curious about the next layer of the stack.</p></div>
              </div>
            </div>
          </Reveal>
        </section>

        <Experience />
        <Process />
        <Stack />

        <section className="oss-section section-wrap" id="open-source" aria-labelledby="oss-title">
          <Reveal className="section-heading">
            <div><p className="eyebrow">OPEN SOURCE / LIVE</p><h2 id="oss-title">Recently <i>shipped.</i></h2></div>
            <p className="section-aside">Pulled live from GitHub.<br/>What I’ve been pushing lately.</p>
          </Reveal>
          <GitHubActivity />
        </section>

        <Faq />

        <section className="contact-section section-wrap" id="contact" aria-labelledby="contact-title">
          <Reveal className="contact-inner">
            <div className="contact-top"><p className="eyebrow">HAVE A GOOD PROBLEM?</p><span>OPEN TO COLLABORATION ↗</span></div>
            <h2 id="contact-title">Let’s make<br/><i>something matter.</i></h2>
            <div className="contact-email-row">
              <a className="contact-email" href={"mailto:" + site.email}>{site.email} <ArrowUpRight size={22}/></a>
              <button type="button" className="copy-btn" onClick={() => copy(site.email, "Email address copied")} aria-label="Copy email address"><Copy size={16} /></button>
            </div>
            <ContactForm />
            <div className="contact-bottom">
              <p>Interested in engineering, infrastructure, or products that solve real problems? I’d like to hear about it.</p>
              <div className="social-links">
                <a href={site.github} target="_blank" rel="noreferrer"><Code2 size={16}/> GitHub <ArrowUpRight size={14}/></a>
                <a href={site.linkedin} target="_blank" rel="noreferrer"><span className="linkedin-mark" aria-hidden="true">in</span> LinkedIn <ArrowUpRight size={14}/></a>
                <a href={"mailto:" + site.email}><Mail size={16}/> Email <ArrowUpRight size={14}/></a>
                <a href={cvUrl()} download="Gilbert-Muhire-CV.pdf"><FileText size={16}/> Download CV <ArrowUpRight size={14}/></a>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="site-footer section-wrap">
        <a href="#home" className="wordmark" aria-label="Back to top">GM<span>®</span></a>
        <span>DESIGNED WITH INTENTION. BUILT WITH CODE.</span>
        <a href="#home">BACK TO TOP <ArrowUpRight size={13}/></a>
        <span>© {site.name.toUpperCase()} {new Date().getFullYear()}</span>
      </footer>
      <BackToTop />
      <Resume />
      <Suspense fallback={null}>
        <AnimatePresence>
          {selected !== null && (
            <CaseStudy key="case" project={projects[selected]} total={projects.length} next={projects[(selected + 1) % projects.length]}
              visual={<ProjectVisual kind={projects[selected].visual} />} onClose={closeProject} onNext={nextProject} />
          )}
        </AnimatePresence>
        {paletteLoaded && <CommandPalette commands={commands} open={paletteOpen} setOpen={setPaletteOpen} />}
      </Suspense>
    </div>
  );
}

export default function App() {
  return <ToastProvider><Portfolio /></ToastProvider>;
}
