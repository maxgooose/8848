// Waitlist capture. Vercel serverless function — POST { email, ref }.
//
// Storage is Upstash Redis over its REST API (add the Upstash integration on
// Vercel and the KV_REST_API_* vars are injected automatically).
//
// Rule this file exists to enforce: NEVER report success unless the write
// actually happened. A signup page that quietly discards addresses reports
// "no traction" when the truth is "no database", and that is the one failure
// mode that would make the whole experiment lie to you.

const REST_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const EMAILS = "waitlist:emails";
const META = "waitlist:meta";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function redis(command) {
  const res = await fetch(REST_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}: ${await res.text()}`);
  const data = await res.json();
  if (data.error) throw new Error(`Upstash: ${data.error}`);
  return data.result;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  const body = typeof req.body === "string" ? safeParse(req.body) : req.body || {};
  const email = String(body.email ?? "").trim().toLowerCase();
  // Where the visitor came from, so channel conversion is measurable rather
  // than guessed at. Free-text from the query string, so keep it short.
  const ref = String(body.ref ?? "direct").slice(0, 64);

  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: "Please enter a valid email." });
  }

  if (!REST_URL || !REST_TOKEN) {
    console.error(
      "[waitlist] REJECTED a real signup — no store configured. Add the Upstash " +
        "Redis integration on Vercel and redeploy. Email was: " + email,
    );
    return res.status(503).json({
      ok: false,
      error: "Signups aren't switched on yet — try again in a few minutes.",
    });
  }

  try {
    // SADD returns 1 when newly added, 0 when already present.
    const added = await redis(["SADD", EMAILS, email]);
    const already = added === 0;

    if (!already) {
      await redis([
        "HSET",
        META,
        email,
        JSON.stringify({ ts: new Date().toISOString(), ref }),
      ]);
      await redis(["HINCRBY", "waitlist:by-ref", ref, 1]);
    }

    const count = await redis(["SCARD", EMAILS]);
    return res.status(200).json({ ok: true, already, count });
  } catch (err) {
    console.error("[waitlist] store error", err);
    return res.status(500).json({
      ok: false,
      error: "Could not save right now — please try again shortly.",
    });
  }
}

function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}
