import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Code2 } from "lucide-react";
import { archive, GH_HIDE, GH_TOPIC, HOME_TITLE, site, type ArchiveItem } from "../data";
import { addSummaries, describe, HIDDEN_EVENT, hiddenRepos, loadGitHub, repoUrl, saveGitHub, type Repo } from "../lib/github";

const EXPAND = [0.76, 0, 0.24, 1] as const;
const FULL = "inset(0px 0px 0px 0px round 0px)";
const KINDS = ["All", "Product", "Work", "Open source"] as const;
type Kind = (typeof KINDS)[number];

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Repos tagged `portfolio` on GitHub that aren't already in the list. */
function extraFromTopics(repos: Repo[], hidden: Set<string>): ArchiveItem[] {
  const listed = new Set(archive.map((a) => a.repo?.toLowerCase()));
  return repos
    .filter((r) => r.topics?.includes(GH_TOPIC) && !listed.has(r.name.toLowerCase()) && !hidden.has(r.name.toLowerCase()))
    .map((r) => ({ name: r.name.replace(/[-_]+/g, " "), year: r.created_at.slice(0, 4), kind: "Open source" as const, tech: r.language ? [r.language] : [], repo: r.name, link: r.homepage || undefined }));
}

/** Full-screen list of everything I've built, with live descriptions for GitHub repos. */
export default function Archive({ onClose }: { onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const [kind, setKind] = useState<Kind>("All");
  const [repos, setRepos] = useState<Map<string, Repo>>(new Map());
  const [extra, setExtra] = useState<ArchiveItem[]>([]);
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    back.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    document.documentElement.classList.add("case-open");
    document.title = `Archive — everything I've built · ${site.name}`;
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.classList.remove("case-open");
      document.title = HOME_TITLE;
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  useEffect(() => {
    let alive = true;
    const refresh = () => loadGitHub().then(async (d) => {
      const hide = await hiddenRepos(d.repos);
      const more = extraFromTopics(d.repos, hide);
      const wanted = new Set([...archive, ...more].filter((a) => a.repo && !a.line).map((a) => a.repo!.toLowerCase()));
      await addSummaries(d.repos.filter((r) => wanted.has(r.name.toLowerCase())));
      saveGitHub(d);
      if (!alive) return;
      setRepos(new Map(d.repos.map((r) => [r.name.toLowerCase(), r])));
      setExtra(more);
      setHidden(hide);
    }).catch(() => { /* static list still works without GitHub */ });
    refresh();
    window.addEventListener(HIDDEN_EVENT, refresh);
    return () => { alive = false; window.removeEventListener(HIDDEN_EVENT, refresh); };
  }, []);

  // GH_HIDE applies straight away; the terminal's list once GitHub has loaded.
  const all = useMemo(() => [...archive, ...extra].filter((a) => !a.repo || !(hidden.size ? hidden : new Set(GH_HIDE.map((h) => h.toLowerCase()))).has(a.repo.toLowerCase())), [extra, hidden]);
  const rows = kind === "All" ? all : all.filter((a) => a.kind === kind);
  const count = (k: Kind) => (k === "All" ? all.length : all.filter((a) => a.kind === k).length);

  return (
    <motion.div ref={root} className="case archive" role="dialog" aria-modal="true" aria-labelledby="archive-title" data-lenis-prevent
      initial={{ clipPath: `inset(${window.innerHeight}px 0px 0px 0px round 0px)` }} animate={{ clipPath: FULL }}
      exit={{ clipPath: `inset(${window.innerHeight}px 0px 0px 0px round 0px)`, transition: { duration: 0.7, ease: EXPAND } }}
      transition={{ duration: 0.85, ease: EXPAND }}>
      <div className="case-inner archive-inner">
        <div className="case-top">
          <button ref={back} className="case-back" onClick={onClose}><ArrowLeft size={16} /> BACK</button>
          <span>{all.length} THINGS · {site.productsBuilt}+ PRODUCTS</span>
        </div>
        <p className="eyebrow">ARCHIVE / 2021 — {new Date().getFullYear()}</p>
        <h1 id="archive-title" className="archive-title">Everything I&rsquo;ve <em>built.</em></h1>
        <p className="archive-dek">Products I co-founded, systems I work on and the projects I learned on along the way. Newest first.</p>

        <div className="archive-filters" role="tablist" aria-label="Filter">
          {KINDS.map((k) => (
            <button key={k} role="tab" aria-selected={kind === k} className={kind === k ? "is-active" : ""} onClick={() => setKind(k)}>
              {k.toUpperCase()} <small>{count(k)}</small>
            </button>
          ))}
        </div>

        <ol className="archive-list">
          <li className="archive-row archive-headrow" aria-hidden="true"><span>YEAR</span><span>PROJECT</span><span>BUILT WITH</span><span>LINKS</span></li>
          {rows.map((a, i) => {
            const repo = a.repo ? repos.get(a.repo.toLowerCase()) : undefined;
            const line = a.line || describe(repo);
            const tech = a.tech.length ? a.tech : repo?.language ? [repo.language] : [];
            const live = a.link || repo?.homepage || undefined;
            return (
              <motion.li key={a.name} className="archive-row" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + Math.min(i, 12) * 0.03 }}>
                <span className="archive-year">{a.year}</span>
                <div className="archive-what">
                  <strong>{a.name}</strong> <small className={"archive-kind k-" + a.kind.split(" ")[0].toLowerCase()}>{a.kind}</small>
                  {line ? <p>{line}</p> : a.repo && <p className="archive-muted">Source on GitHub.</p>}
                </div>
                <div className="archive-tech">{tech.map((t) => <span key={t}>{t}</span>)}</div>
                <div className="archive-links">
                  {live && <a href={live.startsWith("http") ? live : "https://" + live} target="_blank" rel="noreferrer" data-cursor="OPEN">{host(live)} <ArrowUpRight size={13} /></a>}
                  {a.repo && <a href={repoUrl(a.repo)} target="_blank" rel="noreferrer" aria-label={`${a.name} source code on GitHub`} data-cursor="OPEN"><Code2 size={14} /> CODE</a>}
                </div>
              </motion.li>
            );
          })}
        </ol>
        <p className="archive-note">Smaller experiments and coursework live on GitHub. <a href={site.github} target="_blank" rel="noreferrer">All repositories on GitHub <ArrowUpRight size={13} /></a></p>
      </div>
    </motion.div>
  );
}
