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
import { createHash, timingSafeEqual } from "node:crypto";

const KEY = "portfolio:hidden-repos";
const ALL_KEY = "portfolio:hide-all";
const FAIL_KEY = (ip) => `portfolio:admin-fail:${ip}`;
const MAX_FAILS = 5;            // wrong passwords allowed per IP…
const FAIL_WINDOW_S = 15 * 60;  // …per 15 minutes
const REPO_RE = /^[A-Za-z0-9._-]{1,100}$/; // GitHub repo name rules

const sha256 = (s) => createHash("sha256").update(s).digest("hex");

function store() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

/** Run Redis commands through Upstash's REST API (no client library needed). */
async function redis(s, ...commands) {
  const r = await fetch(`${s.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${s.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(5000),
  });
  if (!r.ok) throw new Error(`store ${r.status}`);
  const out = await r.json();
  const bad = out.find((x) => x.error);
  if (bad) throw new Error(bad.error);
  return out.map((x) => x.result);
}

function send(res, status, body, cache = "no-store") {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(body));
}

const ipOf = (req) => String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "unknown").split(",")[0].trim();

function passwordOk(given) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || real.length < 12 || typeof given !== "string") return false;
  // Compare digests so the check takes the same time whatever was typed.
  return timingSafeEqual(Buffer.from(sha256(given)), Buffer.from(sha256(real)));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch { return {}; } }
  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > 4096) break; }
  try { return JSON.parse(raw || "{}"); } catch { return {}; }
}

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
  if (!s || !process.env.ADMIN_PASSWORD) return send(res, 503, { error: "Not set up yet: connect an Upstash Redis store and set ADMIN_PASSWORD in Vercel." });

  const ip = ipOf(req);
  try {
    const [fails] = await redis(s, ["GET", FAIL_KEY(ip)]);
    if (Number(fails) >= MAX_FAILS) return send(res, 429, { error: "Too many wrong passwords. Try again in 15 minutes." });

    const auth = String(req.headers.authorization || "");
    if (!passwordOk(auth.startsWith("Bearer ") ? auth.slice(7) : "")) {
      await redis(s, ["INCR", FAIL_KEY(ip)], ["EXPIRE", FAIL_KEY(ip), FAIL_WINDOW_S]);
      return send(res, 401, { error: "Wrong password." });
    }
    await redis(s, ["DEL", FAIL_KEY(ip)]);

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
