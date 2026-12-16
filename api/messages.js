// Copies of contact-form messages, readable from the site's terminal (`admin messages`).
// Web3Forms still emails every message; this keeps a copy you can check from the site.
//
//   POST /api/messages  { name, email, message }                  public, rate-limited → { ok: true }
//   POST /api/messages  { action: "list" | "read" | "delete", id? } with Authorization: Bearer <ADMIN_PASSWORD>
//        list   → { total, unread, messages: [{ id, at, name, email, preview, read }] }   (newest 20)
//        read   → { message: { id, at, name, email, message, read } }                    (marks it read)
//        delete → { ok: true, total }
//
// Uses the same Upstash store and ADMIN_PASSWORD as /api/hidden. Keeps the newest 500 messages.
import { randomUUID } from "node:crypto";
import { denyUnlessAdmin, ipOf, readBody, redis, send, sha256, store } from "./_lib/store.js";

const MSGS = "portfolio:messages";       // hash: id → JSON
const ORDER = "portfolio:message-ids";   // sorted set: id by time
const KEEP = 500;
const PER_IP = 5;                        // saved messages per IP…
const PER_IP_WINDOW_S = 60 * 60;         // …per hour
const LIMITS = { name: 100, email: 200, message: 5000 };

const clean = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max) : "");

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, 405, { error: "Method not allowed" }); }
  const s = store();
  const body = await readBody(req);

  try {
    // ── Admin ──
    if (body.action) {
      if (await denyUnlessAdmin(req, res, s)) return;

      if (body.action === "list") {
        const [ids, total] = await redis(s, ["ZREVRANGE", ORDER, 0, 19], ["ZCARD", ORDER]);
        const raw = ids?.length ? (await redis(s, ["HMGET", MSGS, ...ids]))[0] : [];
        const all = raw.map((j) => { try { return JSON.parse(j); } catch { return null; } }).filter(Boolean);
        const messages = all.map(({ id, at, name, email, message, read }) => ({ id, at, name, email, read: !!read, preview: message.replace(/\s+/g, " ").slice(0, 70) }));
        return send(res, 200, { total: Number(total) || 0, unread: messages.filter((m) => !m.read).length, messages });
      }

      const id = typeof body.id === "string" && /^[0-9a-f-]{36}$/.test(body.id) ? body.id : null;
      if (!id) return send(res, 400, { error: "Missing message id." });

      if (body.action === "read") {
        const [json] = await redis(s, ["HGET", MSGS, id]);
        if (!json) return send(res, 404, { error: "That message no longer exists." });
        const msg = JSON.parse(json);
        if (!msg.read) { msg.read = true; await redis(s, ["HSET", MSGS, id, JSON.stringify(msg)]); }
        return send(res, 200, { message: msg });
      }
      if (body.action === "delete") {
        const [, , total] = await redis(s, ["HDEL", MSGS, id], ["ZREM", ORDER, id], ["ZCARD", ORDER]);
        return send(res, 200, { ok: true, total: Number(total) || 0 });
      }
      return send(res, 400, { error: "Unknown action." });
    }

    // ── Save a copy from the contact form ──
    if (!s) return send(res, 202, { ok: false, stored: false }); // not set up: the email still goes out
    const name = clean(body.name, LIMITS.name), email = clean(body.email, LIMITS.email), message = clean(body.message, LIMITS.message);
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || message.length < 10) return send(res, 400, { error: "Invalid message." });

    const rate = `portfolio:msg-rate:${sha256(ipOf(req))}`;
    const [count] = await redis(s, ["INCR", rate], ["EXPIRE", rate, PER_IP_WINDOW_S]);
    if (Number(count) > PER_IP) return send(res, 429, { error: "Too many messages. Try again later." });

    const id = randomUUID(), at = new Date().toISOString();
    await redis(s,
      ["HSET", MSGS, id, JSON.stringify({ id, at, name, email, message, read: false })],
      ["ZADD", ORDER, Date.now(), id]);

    // Keep only the newest KEEP messages.
    const [old] = await redis(s, ["ZRANGE", ORDER, 0, -(KEEP + 1)]);
    if (old?.length) await redis(s, ["HDEL", MSGS, ...old], ["ZREM", ORDER, ...old]);

    return send(res, 200, { ok: true });
  } catch (e) {
    return send(res, 502, { error: "Couldn't reach the store: " + (e?.message ?? e) });
  }
}
