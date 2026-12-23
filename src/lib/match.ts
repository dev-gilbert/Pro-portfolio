/**
 * Job-match checker: finds what a job description asks for and compares it with this profile.
 * Runs entirely in the browser. It's a keyword match, not a verdict, and the UI says so.
 */
import { skills, type Skill } from "../career";
import { yearsOfExperience } from "../data";

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const matcher = (alias: string) => new RegExp(`(^|[^a-z0-9+#.])${esc(alias)}(?=$|[^a-z0-9+#])`, "i");
const compiled = skills.map((s) => ({ s, res: s.aliases.map(matcher) }));

/** A non-skill requirement: met, not met, or something the profile doesn't say. */
export type Requirement = { label: string; status: "match" | "gap" | "ask" };

export type MatchResult = {
  matched: Skill[];
  gaps: Skill[];
  requirements: Requirement[];
  /** Null when the description doesn't read like a software role, so a percentage would mislead. */
  score: number | null;
  softwareRole: boolean;
  techCount: number;
};

const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const LANGS = ["kinyarwanda", "french", "swahili", "kiswahili", "german", "spanish", "portuguese", "arabic", "dutch"];

function yearsAsked(jd: string) {
  const re = /\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)\s*\+?\s*(?:(?:-|to|–)\s*\d{1,2}\s*)?(?:years?|yrs)\b/g;
  const n = [...jd.matchAll(re)].map((m) => WORDS[m[1]] ?? Number(m[1])).filter((x) => x > 0 && x < 25);
  return n.length ? Math.max(...n) : 0;
}

export function matchJob(text: string): MatchResult | null {
  const jd = " " + text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ") + " ";
  if (jd.trim().length < 40) return null;

  const found = compiled.filter(({ res }) => res.some((re) => re.test(jd))).map((x) => x.s);
  const matched = found.filter((s) => s.have);
  const gaps = found.filter((s) => !s.have);
  const techCount = found.filter((s) => s.label !== "Microsoft 365 / Office").length;

  // Does this read like a software / IT engineering role at all?
  const roleWords = (jd.match(/\b(software|developer|engineer|engineering|programming|programmer|backend|back-end|frontend|front-end|full[- ]stack|devops|sre|it support|sysadmin|system administrator|tech lead|cto)\b/g) ?? []).length;
  const softwareRole = techCount >= 3 || (roleWords >= 2 && techCount >= 1);

  const req: Requirement[] = [];
  const asked = yearsAsked(jd);
  const have = yearsOfExperience();
  if (asked) req.push({ label: `Asks for ${asked}+ years · Gilbert has ${have}+ years in software and IT`, status: have >= asked ? "match" : "gap" });

  if (/\b(master'?s|msc|m\.sc|mba|ph\.?d|doctorate)\b/.test(jd)) req.push({ label: "Master's or higher asked · Gilbert has a BSc in Software Engineering", status: "gap" });
  else if (/\b(bachelor'?s|bsc|b\.sc|degree)\b/.test(jd)) {
    const relevant = /(computer|software|information technology|\bit\b|engineering|informatics)/.test(jd);
    req.push({ label: relevant ? "Degree in computing · BSc in Software Engineering (AUCA)" : "Degree asked in another field · Gilbert's is in Software Engineering", status: relevant ? "match" : "gap" });
  }

  if (/\b(ngo|non-?profit|not-for-profit|humanitarian|civil society)\b/.test(jd) && /experience/.test(jd))
    req.push({ label: "NGO / non-profit experience · not on this profile", status: "gap" });

  const langs = LANGS.filter((l) => jd.includes(l) && !(l === "swahili" && jd.includes("kiswahili")));
  if (langs.length) req.push({ label: `Languages (${langs.map((l) => l[0].toUpperCase() + l.slice(1)).join(", ")}) · not listed here, ask Gilbert`, status: "ask" });
  if (/(driving|driver'?s) licen[cs]e|licen[cs]e b\b/.test(jd)) req.push({ label: "Driving licence · not listed here, ask Gilbert", status: "ask" });
  if (/relocat|visa|sponsor/.test(jd)) req.push({ label: "Relocation mentioned · open to relocation worldwide", status: "match" });
  else if (/\bremote\b|distributed team|work from home/.test(jd)) req.push({ label: "Remote work · works remotely from Kigali (UTC+2)", status: "match" });

  const yes = matched.length + req.filter((r) => r.status === "match").length;
  const no = gaps.length + req.filter((r) => r.status === "gap").length;
  return {
    matched, gaps, requirements: req, softwareRole, techCount,
    score: softwareRole && yes + no ? Math.round((yes / (yes + no)) * 100) : null,
  };
}
