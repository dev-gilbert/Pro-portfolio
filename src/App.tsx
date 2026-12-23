import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight, Code2, Copy, FileText, Mail, Menu, X } from "lucide-react";
import { isLowPower } from "./lib/device";
import ThemeToggle from "./components/ThemeToggle";
import SoundToggle from "./components/SoundToggle";
import { sound } from "./lib/sound";
import { Magnetic, Tilt } from "./components/Interactions";
import type { Cmd } from "./components/CommandPalette";
import { isMac } from "./lib/platform";
import ContactForm from "./components/ContactForm";
import { Scramble, KigaliClock } from "./components/Scramble";
import { useTheme } from "./hooks/useTheme";
import { Cursor, Marquee, Counter, BackToTop, skipIntro } from "./components/Extras";
import Intro from "./components/Intro";
import StatusBadge from "./components/StatusBadge";
import NightOwl from "./components/NightOwl";
import Eyes, { PeekEyes } from "./components/Eyes";
import { useSmoothScroll } from "./hooks/useSmoothScroll";
import Reveal from "./components/Reveal";
import HScroll from "./components/HScroll";
import Hills from "./components/Hills";
import GitHubActivity from "./components/GitHubActivity";
import { NowSection, WorkingHours } from "./components/Now";
import { ShotCard, ShotVideo } from "./components/Footage";
import { BookCall, Notes, Testimonials } from "./components/People";
import { notes } from "./notes";
import { I18nProvider, LANGS, Rich, useI18n } from "./i18n";
import { Faq, Process, Resume, Services, Stack } from "./components/Sections";
import { ToastProvider, useCopy, useToast } from "./components/Toast";
import { cvUrl, projects, site, skillCount, yearsOfExperience, type Project } from "./data";
import { caseStudies } from "./career";
import Ecosystem, { SystemVisual } from "./components/Ecosystem";
import Timeline from "./components/Timeline";
import RecruiterView from "./components/RecruiterView";
import AskGilbert from "./components/AskGilbert";
import ContactCard from "./components/ContactCard";
import { track, trackView } from "./lib/track";

// Only needed after interaction: keep them out of the initial bundle.
const CaseStudy = lazy(() => import("./components/CaseStudy"));
const CommandPalette = lazy(() => import("./components/CommandPalette"));
const NoteView = lazy(() => import("./components/NoteView"));
const Archive = lazy(() => import("./components/Archive"));
const Terminal = lazy(() => import("./components/Terminal"));

function ProjectVisual({ kind, project }: { kind: Project["visual"]; project?: Project }) {
  if (kind === "system" && project) return <SystemVisual project={project} />;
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
  const chars = [...text].map((c) => (c === " " ? "\u00a0" : c));
  // Once the letters have risen, let the line overflow (so the eyes' "z z z" and hover scale aren't clipped).
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setRevealed(true), reduced ? 0 : (delay + chars.length * 0.045 + 1.1) * 1000);
    return () => window.clearTimeout(t);
  }, [ready, reduced, delay, chars.length]);
  return (
    <span className={"hero-line " + className + (revealed ? " is-revealed" : "")} aria-hidden="true">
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

// Case studies live at /work/<slug> and notes at /notes/<slug> (real pages, prerendered at build).
// Older ?project= / ?note= links still work.
const slugFromUrl = (section: "work" | "notes", legacyParam: string) => {
  const m = window.location.pathname.match(new RegExp(`^/${section}/([^/]+)/?$`));
  return m ? decodeURIComponent(m[1]) : new URLSearchParams(window.location.search).get(legacyParam);
};
const pushPath = (path: string, state: object, mode: "push" | "replace") => {
  const url = new URL(window.location.href);
  url.searchParams.delete("project"); url.searchParams.delete("note");
  history[mode === "push" ? "pushState" : "replaceState"](state, "", path + url.search);
};
const projectFromUrl = () => {
  const slug = slugFromUrl("work", "project");
  const i = caseStudies.findIndex((p) => p.slug === slug);
  return i >= 0 ? i : null;
};
// The cs/note flag means "this entry was pushed by the app, so Back returns to the home page".
// A replace keeps the current entry's flag: a page opened straight from a link has none, so closing it
// must not call history.back() (that would leave the site).
const setProjectUrl = (slug: string | null, mode: "push" | "replace") =>
  pushPath(slug ? `/work/${slug}` : "/", { cs: !!slug && (mode === "push" || !!history.state?.cs) }, mode);

const noteFromUrl = () => {
  const slug = slugFromUrl("notes", "note");
  const i = notes.findIndex((n) => n.slug === slug);
  return i >= 0 ? i : null;
};
const setNoteUrl = (slug: string | null, mode: "push" | "replace") =>
  pushPath(slug ? `/notes/${slug}` : "/", { note: !!slug && (mode === "push" || !!history.state?.note) }, mode);

const recruiterFromUrl = () => /^\/recruiter\/?$/.test(location.pathname) || new URLSearchParams(location.search).get("view") === "recruiter";

const openResume = () => { track("cv"); window.open(cvUrl(), "_blank", "noopener"); };

const NAV = [
  { id: "work", label: "Work", count: String(projects.length).padStart(2, "0") },
  { id: "services", label: "Services" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
  { id: "notes", label: "Notes" },
];

function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(() => skipIntro() || projectFromUrl() !== null || noteFromUrl() !== null || /^\/archive\/?$/.test(location.pathname) || recruiterFromUrl());
  const [introDone] = useState(ready); // decided once on load; Intro unmounts itself
  useSmoothScroll();
  const [selected, setSelected] = useState<number | null>(projectFromUrl);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteLoaded, setPaletteLoaded] = useState(false);
  const { toggle: toggleTheme } = useTheme();
  const copy = useCopy();
  const copyToast = useToast();
  const { t, lang, setLang } = useI18n();
  const navLabel = (id: string) => (t.nav as Record<string, string>)[id] ?? id;

  // Case studies are deep-linkable: /work/<slug>
  // `selected` indexes caseStudies; the first entries are the featured `projects`, so Work card i is case study i.
  const openProject = useCallback((i: number) => { sound.whoosh(true); setProjectUrl(caseStudies[i].slug, "push"); setSelected(i); }, []);
  const openCaseBySlug = useCallback((slug: string) => { const i = caseStudies.findIndex((p) => p.slug === slug); if (i >= 0) openProject(i); }, [openProject]);
  const closeProject = useCallback(() => {
    sound.whoosh(false);
    if (history.state?.cs) history.back();
    else { setProjectUrl(null, "replace"); setSelected(null); }
  }, []);
  const nextProject = useCallback(() => {
    setSelected((s) => { const n = ((s ?? 0) + 1) % caseStudies.length; setProjectUrl(caseStudies[n].slug, "replace"); return n; });
  }, []);
  // Notes are deep-linkable too: /notes/<slug>
  const [noteSel, setNoteSel] = useState<number | null>(noteFromUrl);
  const openNote = useCallback((i: number) => { sound.whoosh(true); setNoteUrl(notes[i].slug, "push"); setNoteSel(i); }, []);
  const closeNote = useCallback(() => {
    sound.whoosh(false);
    if (history.state?.note) history.back();
    else { setNoteUrl(null, "replace"); setNoteSel(null); }
  }, []);
  const nextNote = useCallback(() => {
    setNoteSel((s) => { const n = ((s ?? 0) + 1) % notes.length; setNoteUrl(notes[n].slug, "replace"); return n; });
  }, []);

  // The archive lives at /archive
  const [archiveOpen, setArchiveOpen] = useState(() => /^\/archive\/?$/.test(location.pathname));
  const openArchive = useCallback(() => { sound.whoosh(true); pushPath("/archive", { archive: true }, "push"); setArchiveOpen(true); }, []);
  const closeArchive = useCallback(() => {
    sound.whoosh(false);
    if (history.state?.archive) history.back();
    else { pushPath("/", {}, "replace"); setArchiveOpen(false); }
  }, []);

  // Recruiter Mode lives at /recruiter (a shareable, prerendered page).
  const [recruiter, setRecruiter] = useState(recruiterFromUrl);
  const recruiterRef = useRef(recruiter);
  recruiterRef.current = recruiter;
  const toggleRecruiter = useCallback(() => {
    const next = !recruiterRef.current;
    sound.whoosh(next);
    if (next) pushPath("/recruiter", { recruiter: true }, "push");
    else if (history.state?.recruiter) history.back();
    else pushPath("/", {}, "replace");
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setMenuOpen(false);
    setRecruiter(next);
  }, []);

  useEffect(() => { if (recruiter) track("recruiter"); }, [recruiter]);

  // Anonymous counts for `admin stats`: one view per tab, plus CV downloads and booking clicks.
  useEffect(() => {
    trackView();
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a");
      const href = a?.getAttribute("href") ?? "";
      if (/\/cv\/|CV\.pdf$/i.test(href)) track("cv");
      else if (/cal\.com\//.test(href)) track("book");
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);

  // "Ask about me": sources link to case studies, Recruiter Mode or a section of the page.
  const [askOpen, setAskOpen] = useState(false);
  const navigateTo = useCallback((href: string) => {
    const work = href.match(/^\/work\/([\w-]+)/);
    if (work) { openCaseBySlug(work[1]); return; }
    if (href === "/recruiter") { if (!recruiterRef.current) toggleRecruiter(); return; }
    const hash = href.replace(/^\//, "");
    if (hash.startsWith("#")) {
      if (recruiterRef.current) toggleRecruiter();
      setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), recruiterRef.current ? 450 : 0);
    }
  }, [openCaseBySlug, toggleRecruiter]);

  // Old ?project= / ?note= links: show the new address without adding a history entry.
  useEffect(() => {
    if (selected !== null && !location.pathname.startsWith("/work/")) setProjectUrl(caseStudies[selected].slug, "replace");
    else if (noteSel !== null && !location.pathname.startsWith("/notes/")) setNoteUrl(notes[noteSel].slug, "replace");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const pop = () => { setSelected(projectFromUrl()); setNoteSel(noteFromUrl()); setArchiveOpen(/^\/archive\/?$/.test(location.pathname)); setRecruiter(recruiterFromUrl()); };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);

  // Easter eggs: ` opens a hidden terminal; ↑↑↓↓←→←→BA toggles a secret lime theme.
  const [termOpen, setTermOpen] = useState(false);
  const toggleKonami = useCallback(() => {
    const on = document.documentElement.classList.toggle("konami");
    copyToast(on ? "Secret theme unlocked ↑↑↓↓←→←→BA" : "Back to normal");
  }, [copyToast]);
  useEffect(() => {
    const SEQ = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let pos = 0;
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.closest?.("input,textarea,[contenteditable=true]");
      if (!typing && (e.key === "`" || e.code === "Backquote") && !e.metaKey && !e.ctrlKey) { e.preventDefault(); setTermOpen((o) => !o); return; }
      if (typing) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = k === SEQ[pos] ? pos + 1 : k === SEQ[0] ? 1 : 0;
      if (pos === SEQ.length) { pos = 0; toggleKonami(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [toggleKonami]);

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
      run: () => { setSelected(null); setNoteSel(null); setTimeout(() => goto("#" + n.id), 50); },
    })),
    ...notes.map((n, i) => ({ id: "note-" + n.slug, label: "Read: " + n.title, hint: "Note", run: () => openNote(i),
      text: [n.dek, n.tags.join(" "), ...n.body.map((b) => ("h" in b ? b.h : "p" in b ? b.p : "ul" in b ? b.ul.join(" ") : b.quote))].join(" ") })),
    { id: "archive", label: "Open the archive: everything I've built", hint: "Work", run: () => openArchive() },
    { id: "recruiter", label: "Recruiter Mode: concise professional profile", hint: "View", run: () => toggleRecruiter() },
    { id: "ask", label: "Ask about Gilbert (answers from this portfolio)", hint: "Chat", run: () => setAskOpen(true) },
    { id: "match", label: "Check a job description against this profile", hint: "Recruiter", run: () => {
      if (!recruiterRef.current) toggleRecruiter();
      setTimeout(() => { const el = document.getElementById("job-match"); el?.scrollIntoView({ behavior: "smooth", block: "start" }); el?.querySelector("textarea")?.focus({ preventScroll: true }); }, 500);
    } },
    { id: "vcard", label: "Save Gilbert's contact card (.vcf)", hint: "Contact", run: () => { track("vcard"); location.href = "/gilbert-muhire.vcf"; } },
    { id: "rss", label: "Subscribe to notes (RSS)", hint: "Notes", run: () => window.open("/rss.xml", "_blank", "noopener") },
    ...(site.booking ? [{ id: "book", label: "Book a 15-minute call", hint: "Calendar", run: () => window.open(site.booking, "_blank", "noopener") }] : []),
    ...(site.bookingLong ? [{ id: "book-long", label: "Book a 30-minute call", hint: "Calendar", run: () => window.open(site.bookingLong, "_blank", "noopener") }] : []),
    ...caseStudies.map((p, i) => ({ id: "open-" + p.slug, label: "Open " + p.name, hint: "Case study", run: () => openProject(i),
      text: [p.type, p.description, p.problem, p.approach, ...p.highlights, ...p.tags].join(" ") })),
    { id: "resume", label: "Open résumé / CV (PDF)", hint: "Download", run: openResume },
    { id: "theme", label: "Toggle dark / light mode", hint: "Theme", run: toggleTheme },
    { id: "terminal", label: "Open the secret terminal", hint: "Press `", run: () => setTermOpen(true) },
    { id: "email", label: "Copy email address", hint: "Contact", run: () => copy(site.email, "Email address copied") },
    { id: "github", label: "Open GitHub", hint: "Link", run: () => window.open(site.github, "_blank", "noopener") },
    { id: "linkedin", label: "Open LinkedIn", hint: "Link", run: () => window.open(site.linkedin, "_blank", "noopener") },
  ], [openProject, openNote, openArchive, toggleRecruiter, toggleTheme, copy]);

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
      <div className="grid-bg" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
      <motion.header className="site-header" initial={reduced ? false : { opacity: 0, y: -18 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        <a href="#home" className="wordmark" onClick={closeMenu} aria-label={site.name + " — home"}>GM<span>®</span></a>
        <ThemeToggle />
        <SoundToggle />
        <div className="lang-switch" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button key={l.id} type="button" className={lang === l.id ? "is-active" : ""} aria-pressed={lang === l.id} title={l.name} onClick={() => setLang(l.id)}>{l.label}</button>
          ))}
        </div>
        <button className={"rec-toggle" + (recruiter ? " is-on" : "")} role="switch" aria-checked={recruiter} onClick={toggleRecruiter}
          title="Recruiter Mode: a concise professional profile">
          <span className="rec-switch" aria-hidden="true"><i /></span><span className="rec-toggle-label">Recruiter<span className="rec-toggle-full"> mode</span></span>
        </button>
        <button className="cmdk-btn" onClick={openPalette} aria-label="Open command palette" aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}><kbd>{isMac ? "⌘K" : "Ctrl K"}</kbd></button>
        <nav id="site-nav" aria-label="Main" className={(menuOpen ? "nav-links nav-open" : "nav-links") + (recruiter ? " is-recruiter" : "")}>
          {!recruiter && NAV.map((n) => (
            <a key={n.id} href={"#" + n.id} onClick={closeMenu}><Scramble key={lang} text={navLabel(n.id)} />{n.count && <> <span>{n.count}</span></>}</a>
          ))}
          {recruiter
            ? <a className="nav-contact" href={"mailto:" + site.email} onClick={closeMenu}>{t.nav.talk} <ArrowUpRight size={15}/></a>
            : <a className="nav-contact" href="#contact" onClick={closeMenu}>{t.nav.talk} <ArrowUpRight size={15}/></a>}
        </nav>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="site-nav" aria-label={menuOpen ? "Close navigation" : "Open navigation"}>
          {menuOpen ? <X size={21}/> : <Menu size={21}/>}
        </button>
      </motion.header>

      <main id="main" tabIndex={-1}>
        <AnimatePresence mode="wait" initial={false}>
        {recruiter ? (
          <motion.div key="recruiter" className="view" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
            transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <RecruiterView onOpenCase={openCaseBySlug} onExit={toggleRecruiter} />
          </motion.div>
        ) : (
        <motion.div key="portfolio" className="view" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
          transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <section className="hero section-wrap" id="home" ref={heroRef} aria-label="Introduction">
          <Hills />
          <div className="hero-meta">
            <span className="hero-badges"><StatusBadge href="#contact" className="hero-status" /><NightOwl /></span>
            <span>KIGALI <KigaliClock /> <span className="meta-cross" aria-hidden="true">✳</span> {t.hero.working}</span>
          </div>
          <motion.div className="hero-title-wrap" style={{ y: titleY, opacity: heroFade }}>
            <motion.p className="eyebrow hero-eyebrow" initial={reduced ? false : { opacity: 0, y: 14 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.15, duration: 0.65 }}>{t.hero.eyebrow}</motion.p>
            <h1>
              <span className="sr-only">Gilbert Muhire, software engineer. </span>
              <SplitLine text={t.hero.line1} tail={<Eyes />} ready={ready} reduced={!!reduced} delay={0.15} />
              <SplitLine text={t.hero.line2} tail={<i>.</i>} className="hero-line-two" ready={ready} reduced={!!reduced} delay={0.32} />
            </h1>
          </motion.div>
          <motion.div className="hero-bottom" style={{ y: introY, opacity: heroFade }}>
            <div>
              <p className="hero-intro">{t.hero.intro}</p>
              <div className="hero-ctas">
                <a href="#work" className="hero-cta primary">{t.hero.work} <ArrowDown size={15} /></a>
                <a className="hero-cta" href={cvUrl()} target="_blank" rel="noreferrer"><FileText size={15} /> {t.hero.resume}</a>
                <BookCall className="hero-cta" />
              </div>
            </div>
            <Magnetic><a href="#work" className="round-link" aria-label={t.hero.explore}><ArrowDown size={21}/></a></Magnetic>
            <div className="hero-index" aria-hidden="true"><span>01 / {String(projects.length).padStart(2, "0")}</span><span>{t.hero.scroll}</span></div>
          </motion.div>
          <motion.div className="hero-stamp" aria-hidden="true" style={{ y: stampY }} initial={{ rotate: 12 }} animate={reduced ? { rotate: 12 } : { rotate: 372 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }}><span>ENGINEERED WITH INTENTION</span><strong>G.</strong><span>BUILT TO BE USEFUL · 2026</span></motion.div>
        </section>

        <Marquee items={["Software Engineer","Full-stack","Payments","Infrastructure","Product thinking","Cloud & DevOps"]} />

        <section className="work-section" id="work" aria-labelledby="work-title">
          <HScroll count={projects.length} heading={
            <div className="section-wrap work-head">
              <Reveal className="section-heading">
                <div><p className="eyebrow">{t.work.eyebrow}</p><h2 id="work-title"><Rich text={t.work.title} /></h2></div>
                <p className="section-aside"><Rich text={t.work.aside} /></p>
              </Reveal>
            </div>
          }>
            {projects.map((project, index) => (
              <Reveal key={project.slug} delay={index * 0.06} className="project-slide">
                <Tilt><a className={"project-card " + project.className} href={"/work/" + project.slug} data-slug={project.slug} data-cursor="VIEW"
                  aria-label={`${project.name} — ${project.type}. Open case study`}
                  onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openProject(index); }}>
                  <div className="project-info">
                    <div className="project-kicker"><span>{project.number} / PROJECT</span><span>{project.year}</span></div>
                    <div className="project-title-row"><h3>{project.name}</h3><span className="project-arrow" aria-hidden="true"><ArrowUpRight size={22}/></span></div>
                    <p className="project-type">{project.type}</p>
                    <p className="project-description">{project.description}</p>
                    <div className="project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                  </div>
                  <motion.div className={"project-art" + (project.media ? " has-shot" : "")} aria-hidden="true">{project.media ? <ShotCard media={project.media} name={project.name} /> : <ProjectVisual kind={project.visual}/>}</motion.div>
                </a></Tilt>
              </Reveal>
            ))}
            <a className="project-end" href="/archive" data-cursor="VIEW"
              onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openArchive(); }}>
              <small>{String(site.productsBuilt)}+ PRODUCTS BUILT</small>
              <strong><Rich text={t.work.more} /></strong>
              <span className="project-arrow"><ArrowUpRight size={26}/></span>
            </a>
          </HScroll>
          <div className="section-wrap">
            <Reveal className="work-footer"><span>{t.work.footer}</span><span className="work-footer-links"><a href="/archive" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openArchive(); }}>{t.work.archive} <ArrowUpRight size={15}/></a><a href={site.github} target="_blank" rel="noreferrer">{t.work.github} <ArrowUpRight size={15}/></a></span></Reveal>
          </div>
        </section>

        <section className="eco-section section-wrap" id="ecosystem" aria-labelledby="eco-title">
          <Reveal className="section-heading split-heading">
            <div><p className="eyebrow">ENGINEERING ECOSYSTEM</p><h2 id="eco-title">Everything I&rsquo;ve <i>shipped into.</i></h2></div>
            <p className="section-aside">Products I&rsquo;ve built or contributed to, split by how: as an employee, as a co-founder, or on my own. Open any one for its engineering case study.</p>
          </Reveal>
          <Ecosystem onOpen={openCaseBySlug} />
        </section>

        <Services />

        <section className="about-section section-wrap" id="about" aria-labelledby="about-title">
          <Reveal className="about-grid">
            <div className="about-label"><p className="eyebrow">{t.about.eyebrow}</p><span className="about-number">[ 02 — PROFILE ]</span>
              <figure className="about-photo">
                <picture>
                  <source type="image/webp" srcSet="/gilbert-muhire-400.webp 400w, /gilbert-muhire-800.webp 800w" sizes="(max-width: 900px) 160px, 220px" />
                  <img src="/gilbert-muhire-400.jpg" srcSet="/gilbert-muhire-400.jpg 400w, /gilbert-muhire-800.jpg 800w" sizes="(max-width: 900px) 160px, 220px"
                    alt="Gilbert Muhire (Muhire Gilbert), software engineer in Kigali, Rwanda" width={400} height={500} loading="lazy" decoding="async" />
                </picture>
                <figcaption className="about-name"><strong>Gilbert Muhire</strong><span>MUHIRE Gilbert · Kigali, Rwanda</span></figcaption>
              </figure></div>
            <div className="about-content">
              <h2 id="about-title"><Rich text={t.about.title} /></h2>
              <p className="about-lead">{t.about.lead}</p>
              <p className="about-copy">{t.about.copy(yearsOfExperience())}</p>
              <div className="stat-row"><Counter to={yearsOfExperience()} suffix="+" label={t.about.years} /><Counter to={site.productsBuilt} suffix="+" label={t.about.products} /><Counter to={skillCount} label={t.about.tech} /></div>
              <div className="about-facts">
                {t.about.facts.map((f, i) => <div key={i}><span>0{i + 1}</span><strong>{f.title}</strong><p>{f.body}</p></div>)}
              </div>
            </div>
          </Reveal>
        </section>

        <Timeline onOpen={openCaseBySlug} />
        <Process />
        <Stack />

        <NowSection />

        <section className="oss-section section-wrap" id="open-source" aria-labelledby="oss-title">
          <Reveal className="section-heading">
            <div><p className="eyebrow">OPEN SOURCE / LIVE</p><h2 id="oss-title"><Rich text={t.oss.title} /></h2></div>
            <p className="section-aside"><Rich text={t.oss.aside} /></p>
          </Reveal>
          <GitHubActivity />
        </section>

        <Notes onOpen={openNote} />
        <Testimonials />
        <Faq />

        <section className="contact-section section-wrap" id="contact" aria-labelledby="contact-title">
          <Reveal className="contact-inner">
            <div className="contact-top"><p className="eyebrow">{t.contact.eyebrow}</p><span>{t.contact.open}</span></div>
            <h2 id="contact-title"><Rich text={t.contact.title} /></h2>
            <div className="contact-email-row">
              <a className="contact-email" href={"mailto:" + site.email}>{site.email} <ArrowUpRight size={22}/></a>
              <button type="button" className="copy-btn" onClick={() => copy(site.email, t.contact.copy)} aria-label="Copy email address"><Copy size={16} /></button>
            </div>
            <WorkingHours />
            <ContactForm />
            <ContactCard />
            <div className="contact-bottom">
              <p>{t.contact.text}</p>
              <div className="social-links">
                <a href={site.github} target="_blank" rel="noreferrer"><Code2 size={16}/> GitHub <ArrowUpRight size={14}/></a>
                <a href={site.linkedin} target="_blank" rel="noreferrer"><span className="linkedin-mark" aria-hidden="true">in</span> LinkedIn <ArrowUpRight size={14}/></a>
                <a href={"mailto:" + site.email}><Mail size={16}/> Email <ArrowUpRight size={14}/></a>
                <a href={cvUrl()} download="Gilbert-Muhire-CV.pdf"><FileText size={16}/> {t.contact.cv} <ArrowUpRight size={14}/></a>
                <BookCall />
              </div>
            </div>
          </Reveal>
        </section>
        </motion.div>
        )}
        </AnimatePresence>
      </main>

      <footer className="site-footer section-wrap">
        <PeekEyes />
        <a href="#home" className="wordmark" aria-label="Back to top">GM<span>®</span></a>
        <span>{t.footer.tagline}</span>
        <a href="#home">{t.footer.top} <ArrowUpRight size={13}/></a>
        <span>© {site.name.toUpperCase()} (MUHIRE GILBERT) {new Date().getFullYear()}</span>
      </footer>
      <BackToTop />
      <Resume />
      <Suspense fallback={null}>
        <AnimatePresence>
          {selected !== null && (
            <CaseStudy key="case" project={caseStudies[selected]} total={caseStudies.length} next={caseStudies[(selected + 1) % caseStudies.length]}
              visual={caseStudies[selected].media ? <ShotVideo media={caseStudies[selected].media!} name={caseStudies[selected].name} /> : <ProjectVisual kind={caseStudies[selected].visual} project={caseStudies[selected]} />} onClose={closeProject} onNext={nextProject} />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {noteSel !== null && (
            <NoteView key="note" note={notes[noteSel]} next={notes[(noteSel + 1) % notes.length]} onClose={closeNote} onNext={nextNote} />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {archiveOpen && <Archive key="archive" onClose={closeArchive} />}
        </AnimatePresence>
        <AnimatePresence>
          {termOpen && (
            <Terminal key="term" openProject={openProject} openNote={openNote} toggleTheme={toggleTheme} setLang={setLang}
              setSound={(on) => sound.set(on)} toggleKonami={toggleKonami} copy={copy} goto={goto} close={() => setTermOpen(false)} />
          )}
        </AnimatePresence>
        <AskGilbert open={askOpen} setOpen={setAskOpen} onNavigate={navigateTo} />
        {paletteLoaded && <CommandPalette commands={commands} open={paletteOpen} setOpen={setPaletteOpen} />}
      </Suspense>
    </div>
  );
}

export default function App() {
  return <I18nProvider><ToastProvider><Portfolio /></ToastProvider></I18nProvider>;
}
