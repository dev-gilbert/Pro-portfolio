// POST /api/stats {days?}: totals for the terminal's `admin stats`. Admin password required.
import { denyUnlessAdmin, readBody, redis, send, store } from "./_lib/store.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST only" });
  const s = store();
  if (await denyUnlessAdmin(req, res, s)) return;
  const { days: d } = await readBody(req);
  const days = Math.min(Math.max(Number(d) || 30, 1), 365);
  const dates = Array.from({ length: days }, (_, i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)).reverse();
  const rows = await redis(s, ...dates.map((x) => ["HGETALL", `portfolio:stats:${x}`]));
  const totals = {}, countries = {}, referrers = {}, cases = {};
  const daily = rows.map((flat) => {
    let views = 0;
    for (let i = 0; flat && i < flat.length; i += 2) {
      const k = flat[i], v = Number(flat[i + 1]) || 0;
      if (k.startsWith("c:")) countries[k.slice(2)] = (countries[k.slice(2)] || 0) + v;
      else if (k.startsWith("r:")) referrers[k.slice(2)] = (referrers[k.slice(2)] || 0) + v;
      else if (k.startsWith("case:")) cases[k.slice(5)] = (cases[k.slice(5)] || 0) + v;
      else totals[k] = (totals[k] || 0) + v;
      if (k === "view") views = v;
    }
    return views;
  });
  const top = (o, n = 5) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
  return send(res, 200, { days, from: dates[0], to: dates[dates.length - 1], totals, daily, cases: top(cases, 8), countries: top(countries), referrers: top(referrers) });
}
