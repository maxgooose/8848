// Renders the T1 concept reel from docs/14-social-content.md into
// media/reel-t1.mp4 — 1080x1920, 30 fps, ~21 s, silent (trending audio gets
// added in-app; on-screen text carries the video because most watch muted).
//
//   node scripts/reel.cjs            → media/reel-t1.mp4
//   node scripts/reel.cjs --stills   → media/reel-frames/*.png (5 beat checks)
//
// Same drawing-sheet language as the page, the OG card and the carousel:
// per-frame SVG rasterized by sharp, piped straight into ffmpeg. No screen
// recording, no external tools — the brand renders its own footage.

const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const sharp = require("sharp");
const FFMPEG = require("ffmpeg-static");

const W = 1080;
const H = 1920;
const FPS = 30;
const M = 86;

const INK = "#14315c";
const INK_DEEP = "#0e2545";
const AZURE = "#2e64c7";
const DIM = "#6a7c9b";
const GHOST = "#93a3bd";
const SNOW = "#fbfcfe";

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const MONO = "Consolas, 'Courier New', monospace";

const RIDGE_PTS = "0,224 84,196 150,210 232,166 300,188 378,142 442,172 520,122 588,152 658,98 722,132 800,74 858,112 906,84 980,34 1046,92 1102,72 1178,122 1256,102 1338,152 1440,132"
  .split(" ").map((p) => p.split(",").map(Number));
const ROUTE_PTS = "60,240 232,178 442,182 658,110 800,86 906,94 980,36"
  .split(" ").map((p) => p.split(",").map(Number));

function polyLen(pts) {
  let L = 0;
  for (let i = 1; i < pts.length; i++)
    L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}
function polyPath(pts) {
  return "M" + pts.map((p) => p.join(",")).join(" L");
}
const RIDGE_LEN = polyLen(RIDGE_PTS);
const ROUTE_LEN = polyLen(ROUTE_PTS);

// ── timing ──────────────────────────────────────────────────────────────────
const BEATS = {
  hook: [0.0, 2.8],     // "an app that calls you once a day"
  ring: [2.8, 6.2],     // your phone rings / one question / two minutes
  climb: [6.2, 11.4],   // ridge draws itself, meter counts
  read: [11.4, 15.4],   // the readout line (SAMPLE label stays on)
  summit: [15.4, 18.8], // inverted: the mind-twin line
  cta: [18.8, 21.4],    // season 01 · 200 places
};
const DUR = BEATS.cta[1];

const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
// progress through a window, eased entry over `inS` seconds
function win(t, [a, b], inS = 0.45) {
  if (t < a || t >= b) return 0;
  return easeOut(clamp((t - a) / inS, 0, 1));
}
// linear progress across a whole window
function span(t, [a, b]) {
  return clamp((t - a) / (b - a), 0, 1);
}
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function lines(x, y, arr, { size, family = SERIF, fill = INK_DEEP, lh, weight = "normal", ls = 0, anchor = "start", op = 1, dy = 0 }) {
  const step = lh || size * 1.18;
  return arr
    .map((tx, i) =>
      `<text x="${x}" y="${y + i * step + dy}" font-family="${family}" font-size="${size}" font-weight="${weight}" letter-spacing="${ls}" fill="${fill}" fill-opacity="${op}" text-anchor="${anchor}">${esc(tx)}</text>`)
    .join("\n");
}

function furniture(dark, gridFade) {
  const line = dark ? "#ffffff" : INK;
  return `
  <defs>
    <pattern id="mn" width="27" height="27" patternUnits="userSpaceOnUse">
      <path d="M27 0 L0 0 0 27" fill="none" stroke="${line}" stroke-opacity="${dark ? 0.07 : 0.05 * gridFade}" stroke-width="1"/>
    </pattern>
    <pattern id="mj" width="162" height="162" patternUnits="userSpaceOnUse">
      <path d="M162 0 L0 0 0 162" fill="none" stroke="${line}" stroke-opacity="${dark ? 0.11 : 0.09 * gridFade}" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="${dark ? INK_DEEP : SNOW}"/>
  <rect width="${W}" height="${H}" fill="url(#mn)"/>
  <rect width="${W}" height="${H}" fill="url(#mj)"/>
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${line}" stroke-opacity="${0.2 * gridFade}" stroke-width="1"/>
  <g stroke="${line}" stroke-opacity="${0.5 * gridFade}" stroke-width="1">
    <path d="M14 30 h20 M24 20 v20"/><path d="M${W - 34} 30 h20 M${W - 24} 20 v20"/>
    <path d="M14 ${H - 30} h20 M24 ${H - 40} v20"/><path d="M${W - 34} ${H - 30} h20 M${W - 24} ${H - 40} v20"/>
  </g>`;
}

// the range, scaled to fill the width, sitting in the lower third
function range(t, dark) {
  const p = span(t, BEATS.climb);
  const drawn = t >= BEATS.climb[1] ? 1 : ease(p);
  if (t < BEATS.climb[0]) return "";
  const line = dark ? "#ffffff" : INK;
  const route = dark ? "#9db9e8" : AZURE;
  const sc = (W / 1440) * 1.0;
  const y0 = 1180;
  const layers = [0, 22, 44, 66, 88]
    .map((dyy, i) =>
      `<path d="${polyPath(RIDGE_PTS)}" transform="translate(0,${dyy})" fill="none" stroke="${line}" stroke-width="1.6" opacity="${[0.38, 0.26, 0.18, 0.12, 0.07][i]}" stroke-dasharray="${RIDGE_LEN}" stroke-dashoffset="${RIDGE_LEN * (1 - drawn)}"/>`)
    .join("");
  const routeDrawn = clamp((drawn - 0.25) / 0.75, 0, 1);
  const summitOp = drawn > 0.96 ? 1 : 0;
  return `
  <g transform="translate(0,${y0}) scale(${sc})">
    ${layers}
    <path d="${polyPath(ROUTE_PTS)}" fill="none" stroke="${route}" stroke-width="1.6" stroke-dasharray="3 7" opacity="${0.65 * routeDrawn}" stroke-dashoffset="${ROUTE_LEN * (1 - routeDrawn)}"/>
    <g fill="none" stroke="${route}" stroke-width="1.6" opacity="${0.7 * routeDrawn}">
      <path d="M228,174 l10,10 M238,174 l-10,10"/>
      <path d="M654,106 l10,10 M664,106 l-10,10"/>
      <path d="M796,82 l10,10 M806,82 l-10,10"/>
    </g>
    <path d="M980,22 l9,15 h-18 z" fill="${line}" opacity="${0.8 * summitOp}"/>
  </g>`;
}

function drawFrame(t) {
  const dark = t >= BEATS.summit[0] && t < BEATS.cta[0];
  const gridFade = t < 0.8 ? easeOut(t / 0.8) : 1;
  let s = furniture(dark, gridFade);
  const line = dark ? "#ffffff" : INK;

  // wordmark, always on once faded in
  s += `<text x="${M}" y="${M + 16}" font-family="${SANS}" font-size="19" font-weight="700" letter-spacing="6" fill="${line}" fill-opacity="${gridFade}">SPEAKING REPS</text>`;
  s += `<text x="${W - M}" y="${M + 16}" text-anchor="end" font-family="${MONO}" font-size="15" letter-spacing="2.5" fill="${dark ? "rgba(255,255,255,.55)" : GHOST}">8848 M</text>`;

  // ── hook ──
  const oH = win(t, [BEATS.hook[0] + 0.2, BEATS.ring[0] + 0.4]);
  if (oH > 0) {
    s += lines(M, 420, ["AN APP THAT CALLS YOU", "ONCE A DAY"], { size: 30, family: MONO, fill: AZURE, ls: 7, lh: 48, op: oH, dy: (1 - oH) * 14 });
  }

  // ── ring ──
  if (t >= BEATS.ring[0] && t < BEATS.climb[0] + 0.8) {
    const o1 = win(t, [BEATS.ring[0], BEATS.climb[0] + 0.8]);
    const o2 = win(t, [BEATS.ring[0] + 1.1, BEATS.climb[0] + 0.8]);
    s += lines(M, 560, ["Your phone rings.", "One question."], { size: 84, op: o1, dy: (1 - o1) * 16 });
    s += lines(M, 790, ["Two minutes,", "out loud."], { size: 84, fill: INK, op: o2, dy: (1 - o2) * 16 });
  }

  // ── climb ──
  if (t >= BEATS.climb[0] && t < BEATS.summit[0]) {
    const p = ease(span(t, BEATS.climb));
    const o = win(t, BEATS.climb);
    const alt = Math.round(1847 * p);
    s += lines(M, 500, ["Every answer moves you", "up a mountain."], { size: 76, op: o, dy: (1 - o) * 16 });
    s += lines(M, 700, [`${fmt(alt)} OF 8,848 M`], { size: 34, family: MONO, fill: INK_DEEP, ls: 4, op: o });
    s += `<rect x="${M}" y="726" width="${W - 2 * M}" height="8" fill="none" stroke="${INK}" stroke-opacity=".25"/>`;
    s += `<rect x="${M}" y="726" width="${(W - 2 * M) * (alt / 8848)}" height="8" fill="${AZURE}" opacity=".85"/>`;
    const oPlus = win(t, [BEATS.climb[0] + 2.2, BEATS.summit[0]]);
    if (oPlus > 0) s += lines(M, 790, ["+312 m today · thirty days, roughly"], { size: 26, family: MONO, fill: DIM, ls: 2, op: oPlus });
  }

  // ── read ──
  if (t >= BEATS.read[0] && t < BEATS.summit[0]) {
    const o = win(t, BEATS.read);
    const y = 900;
    s += `<g opacity="${o}">
      <rect x="${M}" y="${y}" width="${W - 2 * M}" height="230" fill="#ffffff" stroke="${INK}" stroke-opacity=".2"/>
      <text x="${M + 26}" y="${y + 44}" font-family="${SANS}" font-size="17" font-weight="700" letter-spacing="5" fill="${AZURE}">WHERE YOUR MIND SPRINTS</text>
      <text x="${W - M - 22}" y="${y + 44}" text-anchor="end" font-family="${MONO}" font-size="15" letter-spacing="2" fill="${GHOST}">SAMPLE</text>
      ${lines(M + 26, y + 96, ["You accelerate the moment you", "describe a system you made —", "and flatten on anything abstract."], { size: 34, lh: 48, fill: INK_DEEP })}
    </g>`;
  }

  // ── summit (inverted) ──
  if (dark) {
    const o = win(t, BEATS.summit);
    s += lines(M, 640, ["At the summit,", "you meet the climber", "whose answers came out", "closest to yours."], { size: 78, fill: "#ffffff", lh: 100, op: o, dy: (1 - o) * 16 });
  }

  // ── cta ──
  if (t >= BEATS.cta[0]) {
    const o = win(t, BEATS.cta);
    s += lines(W / 2, 700, ["Season 01."], { size: 96, anchor: "middle", op: o });
    s += lines(W / 2, 790, ["200 PLACES · FREE · VOICE ONLY"], { size: 28, family: MONO, fill: AZURE, ls: 5, anchor: "middle", op: o });
    s += lines(W / 2, 1000, ["link in bio"], { size: 30, family: MONO, fill: DIM, ls: 4, anchor: "middle", op: win(t, [BEATS.cta[0] + 0.7, DUR]) });
  }

  s += range(t, dark);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${s}</svg>`;
}

async function frame(t) {
  return sharp(Buffer.from(drawFrame(t)), { density: 96 }).png().toBuffer();
}

async function stills() {
  const dir = path.join(__dirname, "..", "media", "reel-frames");
  fs.mkdirSync(dir, { recursive: true });
  for (const t of [1.6, 4.6, 9.0, 13.4, 17.0, 20.4]) {
    fs.writeFileSync(path.join(dir, `t${t.toFixed(1)}.png`), await frame(t));
    console.log(`still t=${t}s`);
  }
}

async function render() {
  const out = path.join(__dirname, "..", "media", "reel-t1.mp4");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const total = Math.round(DUR * FPS);
  const ff = spawn(FFMPEG, [
    "-y", "-loglevel", "error",
    "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19",
    "-movflags", "+faststart", out,
  ], { stdio: ["pipe", "inherit", "inherit"] });

  for (let i = 0; i < total; i++) {
    const buf = await frame(i / FPS);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % FPS === 0) process.stdout.write(`\r${(i / FPS).toFixed(0)}s / ${DUR.toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on("close", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exit ${c}`)))));
  console.log(`\nwrote ${out} (${total} frames @ ${FPS}fps)`);
}

(process.argv.includes("--stills") ? stills() : render()).catch((e) => {
  console.error(e);
  process.exit(1);
});
