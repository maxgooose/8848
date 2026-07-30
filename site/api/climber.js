// /c/042 — the page a climber shares. Vercel rewrites /c/:n here.
//
// Link scrapers don't run JavaScript but do read meta tags, and most won't
// follow a 3xx before scraping — so this must answer 200 with the card as its
// og:image, then bounce humans to the homepage carrying ?ref=cNNN. That ref
// lands in waitlist:by-ref, which is what makes every share self-attributing.

import { createHmac } from "node:crypto";

const SITE = "https://speaking-reps.vercel.app";
const COHORT = 200;
const SECRET = process.env.CARD_SECRET || "";

function expectedSig(n) {
  if (!SECRET) return "";
  return createHmac("sha256", SECRET).update("c" + n).digest("hex").slice(0, 16);
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

export default function handler(req, res) {
  const rawN = String(req.query.n ?? "");
  const sig = String(req.query.s ?? "");
  const n = /^\d{1,4}$/.test(rawN) ? parseInt(rawN, 10) : 0;
  const valid = n >= 1 && (!SECRET || expectedSig(n) === sig);

  const pad = String(n).padStart(3, "0");
  const dest = valid ? `/?ref=c${pad}` : "/?ref=card";

  const title = valid
    ? `Climber ${pad} / ${COHORT} — Speaking Reps, Season 01`
    : "Speaking Reps — Season 01";
  const image = valid
    ? `${SITE}/api/card?n=${n}&s=${encodeURIComponent(sig)}`
    : `${SITE}/og.png`;
  const desc =
    "One call a day. Two minutes out loud. Thirty days to 8,848 m — and at " +
    "the summit, the climber whose answers came out closest to yours.";

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  // The page for a valid number never changes; let the edge keep it.
  res.setHeader(
    "Cache-Control",
    valid ? "public, s-maxage=86400, stale-while-revalidate=604800" : "public, s-maxage=3600"
  );
  res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Speaking Reps">
<meta property="og:url" content="${SITE}${esc(dest)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(image)}">
<meta http-equiv="refresh" content="0;url=${esc(dest)}">
</head>
<body>
<p><a href="${esc(dest)}">Speaking Reps — Season 01</a></p>
<script>location.replace(${JSON.stringify(dest)});</script>
</body>
</html>`);
}
