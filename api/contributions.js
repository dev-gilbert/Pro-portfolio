// GET /api/contributions → { total, days: [{ d: "2026-01-31", c: 4, l: 2 }, ...] }
// Reads the public contributions calendar GitHub shows on a profile (the REST API has no endpoint
// for it) and caches the result at the edge for 6 hours, so GitHub sees a handful of requests a day.
const USER = "dev-gilbert"; // keep in sync with site.githubUser in src/data.ts

export function parseContributions(html) {
  const levels = new Map();
  for (const m of html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
    const tag = m[0];
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    const level = Number(/\bdata-level="(\d)"/.exec(tag)?.[1] ?? 0);
    if (id) levels.set(id, { d: m[1], l: level, c: 0 });
  }
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const day = levels.get(m[1]);
    const n = /^([\d,]+) contributions?/.exec(m[2].trim());
    if (day && n) day.c = Number(n[1].replace(/,/g, ""));
  }
  const days = [...levels.values()].sort((a, b) => (a.d < b.d ? -1 : 1));
  const heading = /([\d,]+)\s+contributions?\s+in the last year/.exec(html);
  const total = heading ? Number(heading[1].replace(/,/g, "")) : days.reduce((s, x) => s + x.c, 0);
  return { total, days };
}

export default async function handler(req, res) {
  try {
    const r = await fetch(`https://github.com/users/${USER}/contributions`, {
      headers: { "User-Agent": "gilbertmuhire.zebracode.app portfolio", Accept: "text/html" },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(`GitHub ${r.status}`);
    const data = parseContributions(await r.text());
    if (data.days.length < 300) throw new Error("Unexpected calendar format");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=21600, stale-while-revalidate=86400");
    res.end(JSON.stringify(data));
  } catch (e) {
    res.statusCode = 502;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: String(e?.message ?? e) }));
  }
}
