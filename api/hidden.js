// Repos hidden from the portfolio, managed from the site's terminal (`admin hide <repo>`).
//
//   GET  /api/hidden                     → { all: false, hidden: ["<sha256 of lowercase repo name>", ...] }
//        Public, so the site can filter. Only fingerprints are published, not the names you hid.
//   POST /api/hidden  { action, repo? }  with header  Authorization: Bearer <ADMIN_PASSWORD>
//        action "hide" | "show" | "list" | "hide-all" | "show-all" → { all, names: [...], hidden: [...] }
//        "hide-all" hides every repo (including future ones); "show-all" clears everything.
//
// Needs, in Vercel → Project → Settings → Environment Variables:
//   ADMIN_PASSWORD                          a long password only you know
//   KV_REST_API_URL + KV_REST_API_TOKEN     added automatically when you connect an Upstash Redis store
//   (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN also work)
import { denyUnlessAdmin, readBody, redis, send, sha256, store } from "./_lib/store.js";

const KEY = "portfolio:hidden-repos";
const ALL_KEY = "portfolio:hide-all";
const REPO_RE = /^[A-Za-z0-9._-]{1,100}$/; // GitHub repo name rules

export default async function handler(req, res) {
  const s = store();

  if (req.method === "GET") {
    if (!s) return send(res, 200, { all: false, hidden: [] }, "public, max-age=0, s-maxage=60");
    try {
      const [names, all] = await redis(s, ["SMEMBERS", KEY], ["GET", ALL_KEY]);
      return send(res, 200, { all: all === "1", hidden: (names || []).map((n) => sha256(String(n).toLowerCase())) }, "public, max-age=0, s-maxage=10, stale-while-revalidate=60");
    } catch {
      return send(res, 200, { all: false, hidden: [] }, "public, max-age=0, s-maxage=10");
    }
  }

  if (req.method !== "POST") { res.setHeader("Allow", "GET, POST"); return send(res, 405, { error: "Method not allowed" }); }
  try {
    if (await denyUnlessAdmin(req, res, s)) return;

    const { action, repo } = await readBody(req);
    if (action === "hide" || action === "show") {
      if (typeof repo !== "string" || !REPO_RE.test(repo)) return send(res, 400, { error: "That isn't a valid repo name." });
      // Store lowercase so MedHub, medhub and MEDHUB are the same repo.
      await redis(s, [action === "hide" ? "SADD" : "SREM", KEY, repo.toLowerCase()]);
    } else if (action === "hide-all") {
      await redis(s, ["SET", ALL_KEY, "1"]);
    } else if (action === "show-all") {
      await redis(s, ["DEL", ALL_KEY], ["DEL", KEY]);
    } else if (action !== "list") {
      return send(res, 400, { error: "Unknown action." });
    }
    const [names, all] = await redis(s, ["SMEMBERS", KEY], ["GET", ALL_KEY]);
    const sorted = (names || []).map(String).sort();
    return send(res, 200, { all: all === "1", names: sorted, hidden: sorted.map((n) => sha256(n)) });
  } catch (e) {
    return send(res, 502, { error: "Couldn't reach the store: " + (e?.message ?? e) });
  }
}
