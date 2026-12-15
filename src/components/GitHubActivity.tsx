import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { ArrowUpRight, GitFork, Star } from "lucide-react";
import { site } from "../data";
import { addSummaries, describe, HIDDEN_EVENT, hiddenRepos, loadGitHub, previewImage, saveGitHub, shipped, type Profile, type Repo } from "../lib/github";
import Contributions from "./Contributions";

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", Python: "#3572A5", Go: "#00ADD8", HTML: "#e34c26",
  CSS: "#663399", Shell: "#89e051", Java: "#b07219", PHP: "#4F5D95", Dart: "#00B4AB", Rust: "#dea584",
};

function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const units: [number, Intl.RelativeTimeFormatUnit][] = [[31536000, "year"], [2592000, "month"], [604800, "week"], [86400, "day"], [3600, "hour"], [60, "minute"]];
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [sec, unit] of units) if (s >= sec) return rtf.format(-Math.floor(s / sec), unit);
  return "just now";
}

/** Live list of recently pushed public repositories, fetched only when scrolled near. */
export default function GitHubActivity() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "400px 0px" });
  const [data, setData] = useState<{ repos: Repo[]; profile: Profile | null } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!near) return;
    let alive = true;
    const refresh = () => loadGitHub()
      .then(async (d) => {
        const list = shipped(d.repos, await hiddenRepos(d.repos));
        await addSummaries(list);
        saveGitHub(d);
        if (alive) setData({ repos: list, profile: d.profile });
      })
      .catch(() => alive && setFailed(true));
    refresh();
    window.addEventListener(HIDDEN_EVENT, refresh);
    return () => { alive = false; window.removeEventListener(HIDDEN_EVENT, refresh); };
  }, [near]);

  const items: (Repo | null)[] = data?.repos ?? Array.from({ length: 6 }, () => null);

  return (
    <div ref={ref} className="gh">
      {data?.profile && (
        <div className="gh-stats">
          <span><b>{data.profile.public_repos}</b> PUBLIC REPOS</span>
          <span><b>{data.profile.followers}</b> FOLLOWERS</span>
          <span className="gh-live"><i /> LIVE FROM GITHUB</span>
        </div>
      )}
      {near && <Contributions />}
      {failed || (data && data.repos.length === 0) ? (
        <a className="gh-fallback" href={site.github} target="_blank" rel="noreferrer">
          Browse my repositories on GitHub <ArrowUpRight size={16} />
        </a>
      ) : (
        <ul className="gh-grid" aria-busy={!data}>
          {items.map((repo, i) => (
            <motion.li key={repo?.name ?? i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              {repo ? (
                <a className="gh-card" href={repo.html_url} target="_blank" rel="noreferrer" data-cursor="OPEN">
                  <span className="gh-shot">
                    <img src={previewImage(repo.name)} alt="" loading="lazy" decoding="async" width={1200} height={600}
                      onError={(e) => { (e.currentTarget.parentElement as HTMLElement).hidden = true; }} />
                  </span>
                  <div className="gh-card-top"><strong>{repo.name}</strong><ArrowUpRight size={16} /></div>
                  <p>{describe(repo) || "No description yet."}</p>
                  <div className="gh-meta">
                    {repo.language && <span><i style={{ background: LANG_COLORS[repo.language] ?? "#8d9086" }} />{repo.language}</span>}
                    {repo.stargazers_count > 0 && <span><Star size={12} />{repo.stargazers_count}</span>}
                    {repo.forks_count > 0 && <span><GitFork size={12} />{repo.forks_count}</span>}
                    <span className="gh-time">Updated {timeAgo(repo.pushed_at)}</span>
                  </div>
                </a>
              ) : (
                <div className="gh-card gh-skeleton" aria-hidden="true"><i /><i /><i /></div>
              )}
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
