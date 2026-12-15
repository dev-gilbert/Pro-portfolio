import { archive, GH_HIDE, GH_TOPIC, site } from "../data";
import { summarize } from "./readme";

export type Repo = {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  created_at: string;
  fork: boolean;
  archived: boolean;
  default_branch: string;
  topics?: string[];
  /** First prose paragraph of the README, filled in when the repo has no description. */
  summary?: string;
};
export type Profile = { public_repos: number; followers: number };

const CACHE_KEY = "gh-repos-v3";
const CACHE_MS = 60 * 60 * 1000; // 1 hour, far below GitHub's 60 requests/hour for visitors
const H = { headers: { Accept: "application/vnd.github+json" } };

/** GitHub's generated preview card for a repo (1200×600). */
export const previewImage = (repo: string) => `https://opengraph.githubassets.com/portfolio/${site.githubUser}/${repo}`;

export const repoUrl = (repo: string) => `https://github.com/${site.githubUser}/${repo}`;

/** raw.githubusercontent.com has no API rate limit and allows cross-origin reads. */
async function readmeSummary(repo: Repo): Promise<string> {
  for (const file of ["README.md", "readme.md"]) {
    try {
      const res = await fetch(`https://raw.githubusercontent.com/${site.githubUser}/${repo.name}/${repo.default_branch || "HEAD"}/${file}`,
        { signal: AbortSignal.timeout?.(4000) });
      if (res.ok) return summarize(await res.text());
      if (res.status !== 404) return "";
    } catch { return ""; }
  }
  return "";
}

const pending = new Map<string, Promise<string>>();

/** Fill in README summaries for repos without a description (in place). Each README is fetched once. */
export async function addSummaries(repos: Repo[]) {
  await Promise.all(repos.filter((r) => !r.description?.trim() && r.summary === undefined).map(async (r) => {
    if (!pending.has(r.name)) pending.set(r.name, readmeSummary(r));
    r.summary = await pending.get(r.name)!;
  }));
  return repos;
}

export const describe = (r?: Repo) => r?.description?.trim() || r?.summary || "";

let inflight: Promise<{ repos: Repo[]; profile: Profile | null }> | null = null;

/** All public, non-fork repos (newest push first) plus the profile, cached for an hour per tab. */
export function loadGitHub() {
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const { t, d } = JSON.parse(raw);
        if (Date.now() - t < CACHE_MS) return d;
      }
    } catch { /* storage unavailable */ }
    const base = `https://api.github.com/users/${site.githubUser}`;
    const [r, p] = await Promise.all([fetch(`${base}/repos?sort=pushed&per_page=100`, H), fetch(base, H)]);
    if (!r.ok) throw new Error("GitHub " + r.status);
    const repos = ((await r.json()) as Repo[]).filter((x) => !x.fork);
    const profile = p.ok ? ((await p.json()) as Profile) : null;
    return { repos, profile };
  })();
  inflight.catch(() => { inflight = null; });
  return inflight;
}

export function saveGitHub(d: { repos: Repo[]; profile: Profile | null }) {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d })); } catch { /* ignore */ }
}

/**
 * What "Recently shipped" shows. Opt-in only, so a new repo never appears by itself:
 * repos with the GitHub topic `portfolio`, or (until any repo has it) the repos listed in the archive.
 * Anything in GH_HIDE is never shown.
 */
export function shipped(repos: Repo[], n = 6) {
  const visible = repos.filter((r) => !GH_HIDE.some((h) => h.toLowerCase() === r.name.toLowerCase()));
  const tagged = visible.filter((r) => r.topics?.includes(GH_TOPIC));
  if (tagged.length) return tagged.slice(0, n);
  const listed = new Set(archive.flatMap((a) => (a.repo ? [a.repo.toLowerCase()] : [])));
  return visible.filter((r) => listed.has(r.name.toLowerCase())).slice(0, n);
}
