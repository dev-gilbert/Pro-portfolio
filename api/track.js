// POST /api/track {e, ref?}: anonymous counters for `admin stats`. Stores counts per day, nothing per person.
import { ipOf, readBody, redis, send, store, sha256 } from "./_lib/store.js";

const EVENT = /^(view|recruiter|cv|match|ask|vcard|book|case:[a-z0-9-]{1,40})$/;
const DAY_TTL = 400 * 24 * 3600;

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST only" });
  const s = store();
  if (!s) return send(res, 204, {});
  const { e, ref } = await readBody(req);
  if (typeof e !== "string" || !EVENT.test(e)) return send(res, 400, { error: "bad event" });
  // Crude flood guard: 60 events a minute per address (the address is hashed, never stored).
  const bucket = `portfolio:rate:${sha256(ipOf(req)).slice(0, 16)}:${Math.floor(Date.now() / 60000)}`;
  const day = `portfolio:stats:${new Date().toISOString().slice(0, 10)}`;
  try {
    const [n] = await redis(s, ["INCR", bucket], ["EXPIRE", bucket, 120]);
    if (n > 60) return send(res, 429, {});
    const cmds = [["HINCRBY", day, e, 1], ["EXPIRE", day, DAY_TTL]];
    if (e === "view") {
      const cc = String(req.headers["x-vercel-ip-country"] || "").toUpperCase();
      if (/^[A-Z]{2}$/.test(cc)) cmds.push(["HINCRBY", day, `c:${cc}`, 1]);
      let host = "";
      try { host = ref ? new URL(ref).hostname.replace(/^www\./, "") : ""; } catch { /* ignore */ }
      const self = String(req.headers.host || "").replace(/^www\./, "");
      if (host && host !== self && host.length < 60) cmds.push(["HINCRBY", day, `r:${host}`, 1]);
    }
    await redis(s, ...cmds);
    return send(res, 204, {});
  } catch {
    return send(res, 204, {});
  }
}
