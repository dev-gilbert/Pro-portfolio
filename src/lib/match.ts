/**
 * Job-match checker: finds the skills a job description asks for and compares them with this profile.
 * Runs entirely in the browser. It's a keyword match, not a verdict, and the UI says so.
 */
import { skills, type Skill } from "../career";
import { yearsOfExperience } from "../data";

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const matcher = (alias: string) => new RegExp(`(^|[^a-z0-9+#.])${esc(alias)}(?=$|[^a-z0-9+#])`, "i");
const compiled = skills.map((s) => ({ s, res: s.aliases.map(matcher) }));

export type MatchResult = {
  matched: Skill[];
  gaps: Skill[];
  score: number;
  years: { asked: number; have: number } | null;
  relocation: boolean;
  remote: boolean;
};

export function matchJob(text: string): MatchResult | null {
  const jd = " " + text.toLowerCase().replace(/\s+/g, " ") + " ";
  if (jd.trim().length < 40) return null;
  const found = compiled.filter(({ s, res }) =>
    res.some((re, i) => {
      // "go" and "api" are common words: only count them with stronger signals nearby.
      const a = s.aliases[i];
      if (a === "go") return /\bgo(lang)?\b[^.]{0,40}(developer|engineer|service|backend|experience)|\b(golang|go,|, go\b)/i.test(jd);
      if (a === "ts" || a === "js" || a === "ai" || a === "ml") return new RegExp(`[\\s,(/]${a}[\\s,)/.]`, "i").test(jd);
      return re.test(jd);
    })).map((x) => x.s);
  const matched = found.filter((s) => s.have);
  const gaps = found.filter((s) => !s.have);
  const nums = [...jd.matchAll(/(\d{1,2})\s*\+?\s*(?:-|to|–)?\s*(?:\d{1,2}\s*)?(?:years|yrs)/g)].map((m) => Number(m[1])).filter((n) => n > 0 && n < 25);
  const asked = nums.length ? Math.min(...nums) : 0;
  return {
    matched,
    gaps,
    score: found.length ? Math.round((matched.length / found.length) * 100) : 0,
    years: asked ? { asked, have: yearsOfExperience() } : null,
    relocation: /relocat|visa|sponsor|on-?site|onsite|in office|hybrid/.test(jd),
    remote: /remote|distributed|work from home|anywhere/.test(jd),
  };
}
