// Waitlist capture. Vercel serverless function.
//
//   POST { email, ref, company? }  → join the list
//   GET                            → { count, dots }: places left + the
//                                    city-level [lat, lon] pairs the basecamp
//                                    map is drawn from
//
// Storage is Upstash Redis over its REST API (add the Upstash integration on
// Vercel and the KV_REST_API_* vars are injected automatically).
//
// Rule this file exists to enforce: NEVER report success unless the write
// actually happened. A signup page that quietly discards addresses reports
// "no traction" when the truth is "no database", and that is the one failure
// mode that would make the whole experiment lie to you.

import { createHmac } from "node:crypto";

const REST_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const SITE = "https://speaking-reps.vercel.app";
const CARD_SECRET = process.env.CARD_SECRET || "";

const EMAILS = "waitlist:emails";
const META = "waitlist:meta";
const BY_REF = "waitlist:by-ref";
const PLACE = "waitlist:place";
const DOTS = "waitlist:dots";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The signup count is the number the whole traction verdict rests on, so make
// it expensive to inflate: far above what one person needs in an hour, far
// below what a script wants.
const RATE_LIMIT = 5;
const RATE_WINDOW = 3600;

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
  if (req.method === "GET") return places(req, res);

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  const body = typeof req.body === "string" ? safeParse(req.body) : req.body || {};
  const email = String(body.email ?? "").trim().toLowerCase();

  // Honeypot: a hidden field no human ever sees, let alone fills. Answer
  // exactly as if the email were malformed, so a scraper learns nothing.
  if (String(body.company ?? "").trim()) {
    return res.status(400).json({ ok: false, error: "Please enter a valid email." });
  }

  // Where the visitor came from, so channel conversion is measurable rather
  // than guessed at. Normalised because it becomes a Redis hash key and it
  // arrives from the query string, where anyone can put anything.
  const ref = normaliseRef(body.ref);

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
    const ip = clientIp(req);
    const rlKey = `waitlist:rl:${ip}`;
    const hits = await redis(["INCR", rlKey]);
    if (hits === 1) await redis(["EXPIRE", rlKey, RATE_WINDOW]);
    if (hits > RATE_LIMIT) {
      console.warn(`[waitlist] rate limited ${ip} at ${hits} attempts`);
      return res.status(429).json({
        ok: false,
        error: "Too many signups from here. Try again in an hour.",
      });
    }

    // Where in the world this climber is, for the basecamp map. Coarse on
    // purpose — see geoDot(). Echoed in the response either way so the page
    // can mark "you"; stored only for new signups.
    const dot = geoDot(req);
    const country = String(req.headers["x-vercel-ip-country"] || "").slice(0, 2) || null;

    // SADD returns 1 when newly added, 0 when already present.
    const added = await redis(["SADD", EMAILS, email]);
    const already = added === 0;
    let place = null;

    if (already) {
      // Hand back the number they already hold. Showing the current total
      // instead would give a returning visitor someone else's place.
      const raw = await redis(["HGET", META, email]);
      const meta = raw ? safeParse(raw) : {};
      place = typeof meta.place === "number" ? meta.place : null;
    } else {
      // INCR is atomic, so two people signing up in the same second cannot
      // collide on a place the way an add-then-count would.
      place = await redis(["INCR", PLACE]);
      await redis([
        "HSET",
        META,
        email,
        JSON.stringify({ ts: new Date().toISOString(), ref, place, country }),
      ]);
      await redis(["HINCRBY", BY_REF, ref, 1]);
      if (dot) {
        await redis(["RPUSH", DOTS, dot.join(",")]);
        // Bound the public payload; the map is a texture, not a ledger.
        await redis(["LTRIM", DOTS, -500, -1]);
      }
    }

    const count = await redis(["SCARD", EMAILS]);

    // Share plumbing. `behind` exists because people abandon queues they're
    // visibly last in (Buell, Management Science 2021) — the page shows who's
    // behind a climber and stays quiet when the answer is nobody. `ropes` is
    // how many signups arrived through their /c/NNN link: shares carry
    // ?ref=cNNN, so the existing by-ref hash already holds the answer.
    let share = null;
    let behind = 0;
    let ropes = 0;
    if (typeof place === "number") {
      const s = cardSig(place);
      share = {
        url: `${SITE}/c/${pad3(place)}${s ? `?s=${s}` : ""}`,
        card: `${SITE}/api/card?n=${place}${s ? `&s=${s}` : ""}`,
      };
      behind = Math.max(0, count - place);
      ropes = Number(await redis(["HGET", BY_REF, ctag(place)])) || 0;
    }

    return res.status(200).json({ ok: true, already, place, count, dot, behind, ropes, share });
  } catch (err) {
    console.error("[waitlist] store error", err);
    return res.status(500).json({
      ok: false,
      error: "Could not save right now — please try again shortly.",
    });
  }
}

// Public count for the "places left" plate. Emails never leave this function.
async function places(req, res) {
  // Fires on every page load and the number moves slowly, so let the edge
  // absorb it rather than paying a Redis round trip per visitor.
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  if (!REST_URL || !REST_TOKEN) return res.status(200).json({ ok: false });

  try {
    const count = await redis(["SCARD", EMAILS]);
    const raw = await redis(["LRANGE", DOTS, 0, -1]);
    const dots = (raw || [])
      .map((s) => String(s).split(",").map(Number))
      .filter((d) => d.length === 2 && d.every(Number.isFinite));
    return res.status(200).json({ ok: true, count, dots });
  } catch (err) {
    // The page falls back to its static plate, so a dead count is cosmetic.
    console.error("[waitlist] count error", err);
    return res.status(200).json({ ok: false });
  }
}

// The basecamp map plots city-level dots and nothing finer: coordinates come
// from Vercel's IP geolocation headers and are rounded to 0.1° (~11 km)
// before they're stored, and the public payload is bare [lat, lon] pairs with
// no identifiers attached. Missing headers (local dev, some proxies) mean no
// dot — the signup itself is never affected.
function geoDot(req) {
  const rawLat = req.headers["x-vercel-ip-latitude"];
  const rawLon = req.headers["x-vercel-ip-longitude"];
  if (!rawLat || !rawLon) return null;
  const lat = Number(rawLat);
  const lon = Number(rawLon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return [Math.round(lat * 10) / 10, Math.round(lon * 10) / 10];
}

function clientIp(req) {
  return (
    String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown"
  );
}

function pad3(n) {
  return String(n).padStart(3, "0");
}

// The ref tag a climber's share link carries, and the key their rope count
// lives under in waitlist:by-ref.
function ctag(n) {
  return "c" + pad3(n);
}

// Signature the card renderer and /c/ page verify, so a card can only be
// minted for a place someone actually holds. Empty when the secret env isn't
// set — the card endpoints treat that as open (local dev, fresh previews).
function cardSig(n) {
  if (!CARD_SECRET) return "";
  return createHmac("sha256", CARD_SECRET).update("c" + n).digest("hex").slice(0, 16);
}

function normaliseRef(raw) {
  const cleaned = String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 48);
  return cleaned || "direct";
}

function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}
