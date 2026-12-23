// GET /api/status: is each live product up, and how fast did it answer? Cached at the edge for 5 minutes.
const TARGETS = [
  { slug: "zebracode", url: "https://zebracode.app" },
  { slug: "swiftmarket", url: "https://www.swiftmarket.app" },
];

async function check({ slug, url }) {
  const t0 = Date.now();
  try {
    const r = await fetch(url, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(8000), headers: { "User-Agent": "gilbertmuhire.zebracode.app status check" } });
    return { slug, url, up: r.status < 500, code: r.status, ms: Date.now() - t0 };
  } catch {
    return { slug, url, up: false, code: 0, ms: Date.now() - t0 };
  }
}

export default async function handler(req, res) {
  const results = await Promise.all(TARGETS.map(check));
  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.end(JSON.stringify({ checkedAt: new Date().toISOString(), results }));
}
