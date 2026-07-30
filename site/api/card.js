// Climber card — the share artifact. 1200x630 PNG, drawing-sheet language.
//
//   GET /api/card?n=42&s=<hmac>  → "Climber 042 / 200" card
//   GET /api/card                → generic Season 01 card
//
// Edge runtime because @vercel/og renders text without native deps or system
// fonts (the lambda has neither Georgia nor a monospace we'd want). The card
// for a given number never changes, so valid cards cache immutably at the CDN.
//
// The number is HMAC-signed by the waitlist API. A bad signature doesn't
// error — it falls back to the generic card, so a tampered link still
// advertises the climb, just not a place its sender doesn't hold.

import { ImageResponse } from "@vercel/og";

export const config = { runtime: "edge" };

const W = 1200;
const H = 630;
const COHORT = 200;

const INK = "#14315c";
const INK_DEEP = "#0e2545";
const AZURE = "#2e64c7";
const DIM = "#6a7c9b";
const SNOW = "#fbfcfe";

// Same ridge as the page, drawn into a full-bleed background the renderer
// rasterizes as one image: grid, sheet frame, corner ticks, ridge, route.
// No <text> in here — SVG text would need fonts the rasterizer doesn't have.
const RIDGE =
  "M0,224 L84,196 L150,210 L232,166 L300,188 L378,142 L442,172 L520,122 " +
  "L588,152 L658,98 L722,132 L800,74 L858,112 L906,84 L980,34 L1046,92 " +
  "L1102,72 L1178,122 L1256,102 L1338,152 L1440,132";
const ROUTE = "M60,240 L232,178 L442,182 L658,110 L800,86 L906,94 L980,36";

function tick(x, y) {
  return (
    `<path d="M${x - 6},${y} h12 M${x},${y - 6} v12" ` +
    `stroke="${INK}" stroke-width="1" opacity=".55"/>`
  );
}

function bgSvg() {
  const ridgeLayers = [0, 22, 44, 66, 88]
    .map(
      (dy, i) =>
        `<path d="${RIDGE}" transform="translate(0,${dy})" fill="none" ` +
        `stroke="${INK}" stroke-width="1.2" opacity="${[0.38, 0.26, 0.18, 0.12, 0.07][i]}"/>`
    )
    .join("");
  const grid = [];
  for (let x = 22; x < W; x += 22)
    grid.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${INK}" stroke-opacity="${x % 132 === 0 ? 0.085 : 0.045}" stroke-width="1"/>`
    );
  for (let y = 22; y < H; y += 22)
    grid.push(
      `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${INK}" stroke-opacity="${y % 132 === 0 ? 0.085 : 0.045}" stroke-width="1"/>`
    );
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">` +
    `<rect width="${W}" height="${H}" fill="${SNOW}"/>` +
    grid.join("") +
    // the range, scaled to the sheet, sitting on the bottom edge
    `<g transform="translate(0,368) scale(0.8333)" opacity=".5">` +
    ridgeLayers +
    `<path d="${ROUTE}" fill="none" stroke="${AZURE}" stroke-width="1.2" stroke-dasharray="2 5" opacity=".55"/>` +
    `<g fill="none" stroke="${AZURE}" stroke-width="1.2" opacity=".6">` +
    `<path d="M228,174 l8,8 M236,174 l-8,8"/>` +
    `<path d="M654,106 l8,8 M662,106 l-8,8"/>` +
    `<path d="M796,82 l8,8 M804,82 l-8,8"/>` +
    `</g>` +
    `<path d="M980,24 l7,12 h-14 z" fill="${INK}" opacity=".75"/>` +
    `</g>` +
    // sheet frame + ticks
    `<rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="${INK}" stroke-opacity=".18" stroke-width="1"/>` +
    tick(14, 14) +
    tick(W - 14, 14) +
    tick(14, H - 14) +
    tick(W - 14, H - 14) +
    `</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

async function sigOk(n, sig, secret) {
  if (!secret) return true; // not configured (local/preview before env) — open
  if (!sig) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode("c" + n)
  );
  const hex = [...new Uint8Array(mac)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hex.slice(0, 16) === sig;
}

const div = (style, ...children) => ({
  type: "div",
  props: { style, children: children.length === 1 ? children[0] : children },
});

let fontsPromise;
function loadFonts(origin) {
  fontsPromise ||= Promise.all([
    fetch(origin + "/fonts/serif-600.woff").then((r) => r.arrayBuffer()),
    fetch(origin + "/fonts/mono-400.woff").then((r) => r.arrayBuffer()),
  ]);
  return fontsPromise;
}

export default async function handler(req) {
  const url = new URL(req.url);
  const rawN = url.searchParams.get("n") || "";
  const sig = url.searchParams.get("s") || "";
  const n = /^\d{1,4}$/.test(rawN) ? parseInt(rawN, 10) : 0;

  const valid =
    n >= 1 && n <= 9999 && (await sigOk(n, sig, process.env.CARD_SECRET || ""));

  const [serif, mono] = await loadFonts(url.origin);
  const pad = String(n).padStart(3, "0");

  const headline = valid
    ? div(
        { display: "flex", alignItems: "baseline" },
        div({ fontFamily: "serif", fontSize: 118, color: INK_DEEP }, "Climber " + pad),
        div(
          { fontFamily: "serif", fontSize: 64, color: DIM, marginLeft: 18 },
          "/ " + COHORT
        )
      )
    : div(
        { display: "flex", alignItems: "baseline" },
        div({ fontFamily: "serif", fontSize: 118, color: INK_DEEP }, "Season 01.")
      );

  const subline = valid
    ? "SEASON 01 · EVEREST · 8,848 M"
    : COHORT + " PLACES · FREE · VOICE ONLY";

  const card = div(
    {
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      backgroundImage: bgSvg(),
      backgroundSize: `${W}px ${H}px`,
    },
    div(
      {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        marginTop: 92,
      },
      div(
        {
          fontFamily: "mono",
          fontSize: 22,
          letterSpacing: 12,
          color: INK,
        },
        "SPEAKING REPS"
      ),
      div({ display: "flex", marginTop: 30 }, headline),
      div(
        {
          fontFamily: "mono",
          fontSize: 21,
          letterSpacing: 5,
          color: DIM,
          marginTop: 34,
        },
        "ONE CALL A DAY · TWO MINUTES OUT LOUD"
      ),
      div(
        {
          fontFamily: "mono",
          fontSize: 21,
          letterSpacing: 5,
          color: AZURE,
          marginTop: 14,
        },
        subline
      )
    )
  );

  return new ImageResponse(card, {
    width: W,
    height: H,
    fonts: [
      { name: "serif", data: serif, weight: 600, style: "normal" },
      { name: "mono", data: mono, weight: 400, style: "normal" },
    ],
    headers: {
      "cache-control": valid
        ? "public, max-age=31536000, s-maxage=31536000, immutable"
        : "public, max-age=3600, s-maxage=86400",
    },
  });
}
