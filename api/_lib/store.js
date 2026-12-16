// Shared by the /api functions. Files under api/_lib are not deployed as endpoints.
import { createHash, timingSafeEqual } from "node:crypto";

export const sha256 = (s) => createHash("sha256").update(s).digest("hex");

/** Upstash Redis REST credentials (added by Vercel when you connect an Upstash store). */
export function store() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

/** Run Redis commands through Upstash's REST API (no client library needed). */
export async function redis(s, ...commands) {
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

export function send(res, status, body, cache = "no-store") {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(body));
}

export const ipOf = (req) => String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "unknown").split(",")[0].trim();

export async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch { return {}; } }
  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > 16384) break; }
  try { return JSON.parse(raw || "{}"); } catch { return {}; }
}

function passwordOk(given) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || real.length < 12 || typeof given !== "string") return false;
  // Compare digests so the check takes the same time whatever was typed.
  return timingSafeEqual(Buffer.from(sha256(given)), Buffer.from(sha256(real)));
}

const FAIL_KEY = (ip) => `portfolio:admin-fail:${ip}`;
const MAX_FAILS = 5;            // wrong passwords allowed per IP…
const FAIL_WINDOW_S = 15 * 60;  // …per 15 minutes

/**
 * Check the admin password (Authorization: Bearer …) with a lockout after repeated misses.
 * Returns null when allowed; otherwise sends the error response and returns true.
 */
export async function denyUnlessAdmin(req, res, s) {
  if (!s || !process.env.ADMIN_PASSWORD) { send(res, 503, { error: "Not set up yet: connect an Upstash Redis store and set ADMIN_PASSWORD in Vercel." }); return true; }
  const ip = ipOf(req);
  const [fails] = await redis(s, ["GET", FAIL_KEY(ip)]);
  if (Number(fails) >= MAX_FAILS) { send(res, 429, { error: "Too many wrong passwords. Try again in 15 minutes." }); return true; }
  const auth = String(req.headers.authorization || "");
  if (!passwordOk(auth.startsWith("Bearer ") ? auth.slice(7) : "")) {
    await redis(s, ["INCR", FAIL_KEY(ip)], ["EXPIRE", FAIL_KEY(ip), FAIL_WINDOW_S]);
    send(res, 401, { error: "Wrong password." });
    return true;
  }
  await redis(s, ["DEL", FAIL_KEY(ip)]);
  return null;
}
