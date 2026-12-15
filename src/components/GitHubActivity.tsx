import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { ArrowUpRight, GitFork, Star } from "lucide-react";
import { site } from "../data";
import { summarize } from "../lib/readme";

type Repo = {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
  default_branch: string;
  /** First prose paragraph of the README, used when the repo has no description. */
  summary?: string;
};
type Profile = { public_repos: number; followers: number };
type Data = { repos: Repo[]; profile: Profile | null };

const CACHE_KEY = "gh-activity-v2";
const CACHE_MS = 60 * 60 * 1000; // 1 hour, keeps us far below GitHub's 60 req/h anonymous limit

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

/** raw.githubusercontent.com has no API rate limit and allows cross-origin reads. */
async function readmeSummary(repo: Repo): Promise<string> {
  const owner = site.githubUser;
  for (const file of ["README.md", "readme.md"]) {
    try {
      const res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo.name}/${repo.default_branch || "HEAD"}/${file}`,
        { signal: AbortSignal.timeout?.(4000) });
      if (res.ok) return summarize(await res.text());
      if (res.status !== 404) return "";
    } catch { return ""; }
  }
  return "";
}

async function load(): Promise<Data> {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) {
      const { t, d } = JSON.parse(raw);
      if (Date.now() - t < CACHE_MS) return d;
    }
  } catch { /* storage unavailable */ }
  const base = `https://api.github.com/users/${site.githubUser}`;
  const [r, p] = await Promise.all([
    fetch(`${base}/repos?sort=pushed&per_page=20`, { headers: { Accept: "application/vnd.github+json" } }),
    fetch(base, { headers: { Accept: "application/vnd.github+json" } }),
  ]);
  if (!r.ok) throw new Error("GitHub " + r.status);
  const repos = ((await r.json()) as Repo[]).filter((x) => !x.fork).slice(0, 6);
  await Promise.all(repos.filter((x) => !x.description?.trim()).map(async (x) => { x.summary = await readmeSummary(x); }));
  const profile = p.ok ? ((await p.json()) as Profile) : null;
  const d = { repos, profile };
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d })); } catch { /* ignore */ }
  return d;
}

/** Live list of recently pushed public repositories, fetched only when scrolled near. */
export default function GitHubActivity() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "400px 0px" });
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!near) return;
    let alive = true;
    load().then((d) => alive && setData(d)).catch(() => alive && setFailed(true));
    return () => { alive = false; };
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
      {failed || (data && data.repos.length === 0) ? (
        <a className="gh-fallback" href={site.github} target="_blank" rel="noreferrer">
          Browse my repositories on GitHub <ArrowUpRight size={16} />
        </a>
      ) : (
        <ul className="gh-grid" aria-busy={!data}>
          {items.map((repo, i) => (
            <motion.li key={repo?.name ?? i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              {repo ? (
                <a className="gh-card" href={repo.html_url} target="_blank" rel="noreferrer">
                  <div className="gh-card-top"><strong>{repo.name}</strong><ArrowUpRight size={16} /></div>
                  <p>{repo.description?.trim() || repo.summary || "No description yet."}</p>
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
