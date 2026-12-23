/**
 * Everything "Ask about Gilbert" may answer from, built from the same data the site shows.
 * The build writes it to api/_lib/knowledge.json so the server answers from identical facts.
 * Nothing here is invented: edit data.ts / career.ts and this follows.
 */
import { faq, hours, services, site, stack, yearsOfExperience } from "../data";
import { caseStudies, credentials, recruiter, timeline } from "../career";

export type Passage = { id: string; title: string; text: string; href?: string };

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function buildKnowledge(years = yearsOfExperience()): Passage[] {
  const out: Passage[] = [
    { id: "profile", title: "Profile", href: "/recruiter",
      text: `${site.name} (also written Muhire Gilbert) is a ${recruiter.headline} based in ${site.location}. ${recruiter.summary(years)} Status: ${site.status}.` },
    { id: "contact", title: "Contact & availability", href: "/recruiter",
      text: `Email ${site.email}. Phone ${site.phone}. LinkedIn ${site.linkedin}. GitHub ${site.github}. Book a 15-minute call: ${site.booking}. ${recruiter.relocation}. Time zone: Kigali, CAT (UTC+2). Working hours ${String(hours.start).padStart(2, "0")}:00–${hours.end}:00 Kigali time, ${hours.days.map((d) => DAYS[d]).join(", ")}${hours.saturdayEnd ? `, Saturday until ${hours.saturdayEnd}:00` : ""}.` },
    { id: "competencies", title: "Core competencies", href: "/recruiter", text: recruiter.competencies.join("; ") + "." },
    { id: "achievements", title: "Selected achievements", href: "/recruiter", text: recruiter.achievements.join(" ") },
    { id: "stack", title: "Tech stack", href: "/#stack", text: stack.map((g) => `${g.group}: ${g.items.join(", ")}`).join(". ") + "." },
    { id: "services", title: "Services", href: "/#services", text: services.map((s) => `${s.title}: ${s.body}`).join(" ") },
    { id: "credentials", title: "Certifications & education", href: "/recruiter",
      text: credentials.map((c) => `${c.name}, ${c.issuer} (${c.year}).`).join(" ") + " " +
        recruiter.education.map((e) => `${e.title}, ${e.place} (${e.date}).`).join(" ") },
  ];
  recruiter.employment.forEach((j, i) => out.push({
    id: `job-${i + 1}`, title: `${j.title}, ${j.company}`, href: "/#experience",
    text: `${j.title} at ${j.company}, ${j.place.replace("KIGALI, RWANDA", "Kigali, Rwanda")}, ${j.date.replace("NOW", "present")}. ${j.body}`,
  }));
  for (const p of caseStudies) out.push({
    id: `work-${p.slug}`, title: p.name, href: `/work/${p.slug}`,
    text: `${p.name} (${p.type}; ${p.kind === "professional" ? `professional work at ${p.employer}` : p.kind === "cofounded" ? "a company Gilbert co-founded" : "an independent product of Gilbert's"}). Role: ${p.role}. ${p.status ?? p.year}. ${p.description} Problem: ${p.problem} Approach: ${p.approach} Highlights: ${p.highlights.join("; ")}. Technology: ${p.tags.join(", ")}.${p.link ? ` Link: ${p.link}` : ""}`,
  });
  out.push({ id: "timeline", title: "Career timeline", href: "/#experience",
    text: timeline.map((m) => `${m.date}: ${m.title} (${m.org})`).join("; ") + "." });
  faq.forEach((f, i) => out.push({ id: `faq-${i + 1}`, title: f.q, href: "/#contact", text: `${f.q} ${f.a}` }));
  return out;
}

/* ───────────── Local retrieval: works with no server, and is the fallback when AI is off ───────────── */

const STOP = new Set("a an and are as at be by can could did do does for from had has have he her his how i in is it its me my of on or so than that the their them there they this to was what when where which who why will with would you your gilbert muhire about tell know".split(" "));
const SYN: Record<string, string[]> = {
  payment: ["payments", "pay", "momo", "mobile money", "urubutopay", "fintech"],
  tax: ["rra", "revenue", "reporting"],
  cloud: ["aws", "devops", "infrastructure", "digitalocean", "ovh"],
  remote: ["relocation", "relocate", "timezone", "time zone", "visa", "abroad", "move"],
  contact: ["email", "phone", "call", "reach", "hire", "book"],
  certification: ["certificate", "certified", "cisco", "dtp", "solvit"],
  education: ["degree", "university", "diploma", "school", "study"],
  experience: ["years", "worked", "job", "employment", "career"],
  database: ["postgresql", "mysql", "redis", "postgis", "sql", "data"],
  frontend: ["react", "next.js", "typescript", "html", "css", "ui"],
  backend: ["fastapi", "node.js", "python", "api", "services"],
  security: ["rbac", "mfa", "audit", "cyberops", "cloudguard"],
};

/** Crude stemming so "relocating" finds "relocation" and "databases" finds "database". */
const stem = (w: string) => (w.length > 5 ? w.slice(0, w.length - 3) : w);

const tokens = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}+#./ -]/gu, " ").split(/[\s/]+/).filter((w) => w.length > 1 && !STOP.has(w));

export function retrieve(q: string, passages: Passage[], k = 3) {
  return rank(q, passages).slice(0, k).map((x) => x.p);
}

function rank(q: string, passages: Passage[]) {
  const words = new Set(tokens(q).map(stem));
  for (const [key, list] of Object.entries(SYN)) {
    if ([...words].some((w) => key.startsWith(w) || w.startsWith(stem(key))) || list.some((w) => q.toLowerCase().includes(w))) { words.add(key); list.forEach((w) => tokens(w).forEach((t) => words.add(stem(t)))); }
  }
  const scored = passages.map((p) => {
    const hay = (p.title + " " + p.text).toLowerCase();
    let s = 0;
    for (const w of words) {
      const hits = hay.split(w).length - 1;
      if (hits) s += (1 + Math.log(hits)) * (p.title.toLowerCase().includes(w) ? 2 : 1) * (w.length > 4 ? 1.3 : 1);
    }
    return { p, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
  return scored;
}

/** A plain answer made of the best matching facts, for when the AI answer isn't available. */
export function localAnswer(q: string, passages: Passage[]) {
  const ranked = rank(q, passages);
  // A second fact only when it's nearly as relevant as the best one.
  const hits = ranked.filter((x, i) => i === 0 || (i === 1 && x.s >= ranked[0].s * 0.7)).map((x) => x.p);
  if (!hits.length) return { answer: `I couldn't find that on this portfolio. Gilbert can answer directly at ${site.email}.`, sources: [] as Passage[] };
  const trim = (t: string) => (t.length > 420 ? t.slice(0, 417).replace(/\s\S*$/, "") + "…" : t);
  return { answer: hits.map((h) => trim(h.text)).join("\n\n"), sources: hits };
}
