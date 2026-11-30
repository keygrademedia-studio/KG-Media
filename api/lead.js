// Vercel serverless function: POST /api/lead
// Receives the "Free test edit" form, validates it and emails it to you via Resend (resend.com).
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY    required  API key from resend.com
//   LEAD_TO_EMAIL     required  where leads arrive, e.g. your Gmail
//   LEAD_FROM_EMAIL   optional  e.g. "Keygrade Leads <leads@keygrademedia.com>" (domain verified in Resend).
//                               Default "Keygrade Leads <onboarding@resend.dev>" only delivers to your Resend account email.
//   LEAD_WEBHOOK_URL  optional  Slack or Discord webhook for an instant ping
//   ALLOWED_ORIGINS   optional  comma-separated, e.g. "https://keygrademedia.com,https://www.keygrademedia.com"

"use strict";

const LIMITS = { name: 100, email: 200, market: 60, volume: 20, footage_link: 500, instagram: 200, notes: 2000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort per-instance rate limit (5 requests / 10 min per IP).
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function send(res, code, body) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  const chunks = [];
  let size = 0;
  for await (const c of req) { size += c.length; if (size > 20000) throw new Error("too large"); chunks.push(c); }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, 405, { ok: false, error: "Method not allowed." }); }

  const allowed = (process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const origin = req.headers.origin || "";
  if (allowed.length && origin && !allowed.includes(origin)) return send(res, 403, { ok: false, error: "Origin not allowed." });

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  if (limited(ip)) return send(res, 429, { ok: false, error: "Too many requests. Try again in a few minutes." });

  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { ok: false, error: "Invalid request." }); }
  if (!body || typeof body !== "object") return send(res, 400, { ok: false, error: "Invalid request." });

  // Honeypot: bots fill hidden fields. Pretend success.
  if (body.company_website) return send(res, 200, { ok: true });

  const wantsPrivate = body.private_reel === "yes" || body.private_reel === true;
  const d = {};
  for (const [k, max] of Object.entries(LIMITS)) d[k] = String(body[k] ?? "").trim().slice(0, max);

  if (!d.name) return send(res, 400, { ok: false, error: "Add your name." });
  if (!EMAIL_RE.test(d.email)) return send(res, 400, { ok: false, error: "Add a valid email." });
  if (d.footage_link) {
    try { const u = new URL(d.footage_link); if (!/^https?:$/.test(u.protocol)) throw 0; }
    catch { return send(res, 400, { ok: false, error: "The footage link should start with https://" }); }
  }

  const key = process.env.RESEND_API_KEY, to = process.env.LEAD_TO_EMAIL;
  if (!key || !to) { console.error("lead: RESEND_API_KEY or LEAD_TO_EMAIL missing"); return send(res, 500, { ok: false, error: "The form isn't connected yet." }); }
  const from = process.env.LEAD_FROM_EMAIL || "Keygrade Leads <onboarding@resend.dev>";

  const rows = [
    ["Name", d.name], ["Email", d.email], ["Market", d.market], ["Listings / month", d.volume],
    ["Footage", d.footage_link], ["Instagram / site", d.instagram], ["Notes", d.notes], ["Private reel", wantsPrivate ? "YES, send the private sample reel" : "no"]
  ];
  const text = rows.map(([k, v]) => `${k}: ${v || "—"}`).join("\n");
  const html = `<h2 style="font-family:sans-serif">New free test edit request</h2><table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">${
    rows.map(([k, v]) => `<tr><td style="padding:6px 16px 6px 0;color:#666;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;white-space:pre-wrap">${
      k === "Footage" && v ? `<a href="${esc(v)}">${esc(v)}</a>` : esc(v || "—")}</td></tr>`).join("")
  }</table>`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: d.email, subject: `${wantsPrivate ? "[Private reel] " : ""}Free test edit: ${d.name} · ${d.market} · ${d.volume}/mo`, text, html })
    });
    if (!r.ok) { console.error("lead: resend", r.status, await r.text()); return send(res, 502, { ok: false, error: "We couldn't send that right now." }); }
  } catch (e) {
    console.error("lead: resend error", e);
    return send(res, 502, { ok: false, error: "We couldn't send that right now." });
  }

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    const msg = `New test edit request: ${d.name} (${d.market}, ${d.volume}/mo) ${d.email} ${d.instagram}`;
    try { await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: msg, content: msg }) }); }
    catch (e) { console.error("lead: webhook", e); }
  }

  return send(res, 200, { ok: true });
};
