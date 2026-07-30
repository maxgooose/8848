// Renders the Instagram carousel slides from docs/14-social-content.md into
// media/ig-c1/*.png at 1080x1350 (Instagram's 4:5, the tallest the feed allows
// and so the most screen it will give you).
//
//   npm i sharp
//   node scripts/carousel.cjs
//
// Same design language as the landing page and the OG card: drawing sheet,
// prussian blue, hairline grid, corner ticks, serif for the statements and
// mono for anything instrumental.

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const W = 1080;
const H = 1350;
const M = 86; // margin

const INK = "#14315c";
const INK_DEEP = "#0e2545";
const AZURE = "#2e64c7";
const DIM = "#6a7c9b";
const GHOST = "#93a3bd";
const SNOW = "#fbfcfe";
const SHEET = "#ffffff";

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const MONO = "Consolas, 'Courier New', monospace";

const RIDGE =
  "M0,224 L84,196 L150,210 L232,166 L300,188 L378,142 L442,172 L520,122 " +
  "L588,152 L658,98 L722,132 L800,74 L858,112 L906,84 L980,34 L1046,92 " +
  "L1102,72 L1178,122 L1256,102 L1338,152 L1440,132";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// SVG has no text wrapping, so every line break below is deliberate.
function block(x, y, lines, { size, family = SERIF, fill = INK_DEEP, lh, weight = "normal", ls = 0, anchor = "start" }) {
  const step = lh || size * 1.16;
  return lines
    .map(
      (t, i) =>
        `<text x="${x}" y="${y + i * step}" font-family="${family}" font-size="${size}" font-weight="${weight}" ` +
        `letter-spacing="${ls}" fill="${fill}" text-anchor="${anchor}">${esc(t)}</text>`,
    )
    .join("\n  ");
}

// Shared furniture: grid, frame, corner ticks, brand mark, slide counter.
function frame(n, total, dark) {
  const line = dark ? "#ffffff" : INK;
  const markFill = dark ? "#ffffff" : INK;
  const countFill = dark ? "rgba(255,255,255,.55)" : GHOST;
  const gridOp = dark ? ".07" : ".05";
  const gridOp2 = dark ? ".11" : ".09";

  return `
  <defs>
    <pattern id="mn${n}" width="27" height="27" patternUnits="userSpaceOnUse">
      <path d="M27 0 L0 0 0 27" fill="none" stroke="${line}" stroke-opacity="${gridOp}" stroke-width="1"/>
    </pattern>
    <pattern id="mj${n}" width="162" height="162" patternUnits="userSpaceOnUse">
      <path d="M162 0 L0 0 0 162" fill="none" stroke="${line}" stroke-opacity="${gridOp2}" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="${dark ? INK_DEEP : SNOW}"/>
  <rect width="${W}" height="${H}" fill="url(#mn${n})"/>
  <rect width="${W}" height="${H}" fill="url(#mj${n})"/>
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${line}" stroke-opacity=".2" stroke-width="1"/>
  <g stroke="${line}" stroke-opacity=".5" stroke-width="1">
    <path d="M14 30 h20 M24 20 v20"/>
    <path d="M${W - 34} 30 h20 M${W - 24} 20 v20"/>
    <path d="M14 ${H - 30} h20 M24 ${H - 40} v20"/>
    <path d="M${W - 34} ${H - 30} h20 M${W - 24} ${H - 40} v20"/>
  </g>
  <text x="${M}" y="${M + 14}" font-family="${SANS}" font-size="17" font-weight="700"
        letter-spacing="5.6" fill="${markFill}">SPEAKING REPS</text>
  <text x="${W - M}" y="${H - M + 4}" text-anchor="end" font-family="${MONO}" font-size="17"
        letter-spacing="2.4" fill="${countFill}">${String(n).padStart(2, "0")} / ${total}</text>`;
}

// The readout card, redrawn rather than screenshotted so it stays crisp.
function card(y, body) {
  const x = M;
  const w = W - M * 2;
  return `
  <rect x="${x}" y="${y}" width="${w}" height="${body.h}" fill="${SHEET}" stroke="${INK}" stroke-opacity=".18"/>
  <line x1="${x}" y1="${y + 64}" x2="${x + w}" y2="${y + 64}" stroke="${INK}" stroke-opacity=".18"/>
  <text x="${x + 30}" y="${y + 40}" font-family="${SANS}" font-size="16" font-weight="700"
        letter-spacing="5" fill="${AZURE}">REP 07</text>
  <text x="${x + w - 30}" y="${y + 40}" text-anchor="end" font-family="${MONO}" font-size="15"
        letter-spacing="2.4" fill="${DIM}">SAMPLE</text>
  ${body.inner}`;
}

const SLIDES = [];

// 01 — the mountain, full bleed
SLIDES.push({
  render: (n, t) => `${frame(n, t)}
  <g transform="translate(-60, 640) scale(0.79, 1.5)" opacity=".55">
    <path d="${RIDGE}" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".4"/>
    <path d="${RIDGE}" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".27" transform="translate(0,22)"/>
    <path d="${RIDGE}" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".18" transform="translate(0,44)"/>
    <path d="${RIDGE}" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".11" transform="translate(0,66)"/>
    <path d="M60,240 L232,178 L442,182 L658,110 L800,86 L906,94 L980,36"
      fill="none" stroke="${AZURE}" stroke-width="1.6" stroke-dasharray="3 7" opacity=".6"/>
  </g>
  ${block(M, 470, ["Speak your way", "up the mountain."], { size: 92, lh: 108 })}
  ${/* clear of the 92px descenders above and the ridge below */ ""}
  ${block(M, 660, ["Everest · 8,848 m · thirty days"], { size: 26, family: MONO, fill: DIM, ls: 1.5 })}`,
});

// 02 — the format
SLIDES.push({
  render: (n, t) => `${frame(n, t)}
  ${block(M, 470, ["Your phone rings", "once a day."], { size: 92, lh: 108 })}
  ${block(M, 640, ["One question.", "Two minutes out loud.", "That's the whole thing."], { size: 34, family: SANS, fill: INK, lh: 52 })}`,
});

// 03 — what it isn't
SLIDES.push({
  render: (n, t) => `${frame(n, t)}
  ${block(M, 520, ["Not a lesson.", "Not a course.", "A rep."], { size: 88, lh: 116, fill: INK_DEEP })}
  <line x1="${M}" y1="820" x2="${M + 190}" y2="820" stroke="${AZURE}" stroke-width="2"/>`,
});

// 04 — the numbers
SLIDES.push({
  render: (n, t) => {
    const y = 570;
    const cells = [
      ["2:14", "SPOKEN"],
      ["168", "PACE /M"],
      ["1.4s", "LONGEST PAUSE"],
      ["4", "FILLERS"],
    ];
    const cw = (W - M * 2) / 4;
    const inner =
      `<text x="${M + 30}" y="${y + 118}" font-family="${SERIF}" font-style="italic" font-size="30" fill="${DIM}">&#8220;Describe something you built,</text>` +
      `<text x="${M + 30}" y="${y + 158}" font-family="${SERIF}" font-style="italic" font-size="30" fill="${DIM}">and the part that broke.&#8221;</text>` +
      `<line x1="${M}" y1="${y + 196}" x2="${W - M}" y2="${y + 196}" stroke="${INK}" stroke-width="1.5"/>` +
      cells
        .map(
          ([v, k], i) =>
            `<text x="${M + cw * i + cw / 2}" y="${y + 258}" text-anchor="middle" font-family="${MONO}" font-size="42" fill="${INK_DEEP}">${v}</text>` +
            `<text x="${M + cw * i + cw / 2}" y="${y + 292}" text-anchor="middle" font-family="${SANS}" font-size="13" letter-spacing="1.8" fill="${DIM}">${k}</text>` +
            (i ? `<line x1="${M + cw * i}" y1="${y + 196}" x2="${M + cw * i}" y2="${y + 320}" stroke="${INK}" stroke-opacity=".1"/>` : ""),
        )
        .join("");
    return `${frame(n, t)}
  ${block(M, 480, ["It measures how you spoke —"], { size: 40, family: SANS, fill: INK })}
  ${card(y, { h: 320, inner })}`;
  },
});

// 05 — where the mind sprints
SLIDES.push({
  render: (n, t) => {
    const y = 555;
    const inner =
      `<text x="${M + 30}" y="${y + 116}" font-family="${SANS}" font-size="16" font-weight="700" letter-spacing="4" fill="${AZURE}">WHERE YOUR MIND SPRINTS</text>` +
      // Lines run to roughly the card's inner width (~65ch at 27px) — breaking
      // them shorter leaves the right half of the card visibly dead.
      block(M + 30, y + 168, [
        "You accelerate the moment you describe a system you made.",
        "Concrete nouns, no hedging, pauses under half a second.",
        "",
        "This is your strongest register — and you've never used",
        "it in an interview.",
      ], { size: 27, family: SANS, fill: INK, lh: 40 });
    return `${frame(n, t)}
  ${block(M, 465, ["— and where your thinking sped up."], { size: 40, family: SANS, fill: INK })}
  ${card(y, { h: 372, inner })}`;
  },
});

// 06 — where it stalls
SLIDES.push({
  render: (n, t) => {
    const y = 555;
    const inner =
      `<text x="${M + 30}" y="${y + 116}" font-family="${SANS}" font-size="16" font-weight="700" letter-spacing="4" fill="${DIM}">WHERE IT STALLS</text>` +
      block(M + 30, y + 168, [
        "Abstractions flatten you.",
        "",
        "On “what does success mean” your pace halved, your pitch",
        "went monotone, and you restarted the same sentence three",
        "times before abandoning it.",
      ], { size: 27, family: SANS, fill: INK, lh: 40 });
    return `${frame(n, t)}
  ${block(M, 465, ["And where it fell apart."], { size: 40, family: SANS, fill: INK })}
  ${card(y, { h: 372, inner })}`;
  },
});

// 07 — the ledger
SLIDES.push({
  render: (n, t) => `${frame(n, t)}
  ${block(M, 560, ["+312 m"], { size: 150, family: MONO, fill: INK_DEEP })}
  ${block(M, 660, ["Every rep moves you up."], { size: 40, family: SANS, fill: INK })}
  <line x1="${M}" y1="720" x2="${W - M}" y2="720" stroke="${INK}" stroke-width="1.5"/>`,
});

// 08 — the climb so far
SLIDES.push({
  render: (n, t) => `${frame(n, t)}
  ${block(M, 540, ["1,847"], { size: 170, family: MONO, fill: INK_DEEP })}
  ${block(M, 610, ["of 8,848 m"], { size: 44, family: MONO, fill: DIM })}
  <rect x="${M}" y="700" width="${W - M * 2}" height="10" fill="${SHEET}" stroke="${INK}" stroke-opacity=".18"/>
  <rect x="${M}" y="700" width="${(W - M * 2) * 0.209}" height="10" fill="${AZURE}" opacity=".85"/>
  ${block(M, 770, ["Twenty-one percent of the way up."], { size: 30, family: SANS, fill: DIM })}`,
});

// 09 — the summit (dark, the turn)
SLIDES.push({
  render: (n, t) => `${frame(n, t, true)}
  ${block(M, 480, ["At the summit,", "you meet the climber", "whose answers came", "out closest to yours."], { size: 76, lh: 100, fill: "#ffffff" })}
  <path d="M${M} 940 l14 24 h-28 z" fill="#ffffff" opacity=".8"/>
  ${block(M + 44, 962, ["8,848 M"], { size: 24, family: MONO, fill: "rgba(255,255,255,.65)", ls: 2.4 })}`,
});

// 10 — the ask
SLIDES.push({
  render: (n, t) => `${frame(n, t)}
  ${block(M, 500, ["Season 01.", "200 places."], { size: 92, lh: 112 })}
  ${block(M, 640, ["Free. Voice only. Starts when the cohort fills."], { size: 30, family: SANS, fill: INK })}
  <rect x="${M}" y="720" width="360" height="76" fill="${INK}"/>
  <text x="${M + 180}" y="${768}" text-anchor="middle" font-family="${SANS}" font-size="17" font-weight="700"
        letter-spacing="4.4" fill="#ffffff">LINK IN BIO</text>`,
});

const outDir = path.join(__dirname, "..", "media", "ig-c1");
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  for (let i = 0; i < SLIDES.length; i++) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  ${SLIDES[i].render(i + 1, SLIDES.length)}
</svg>`;
    const file = path.join(outDir, `${String(i + 1).padStart(2, "0")}.png`);
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
  }
  console.log(`wrote ${SLIDES.length} slides to media/ig-c1/ — ${W}x${H}`);
})().catch((err) => {
  if (err.message && err.message.includes("Cannot find module")) {
    console.error("sharp isn't installed — run: npm i sharp");
  } else {
    console.error(err);
  }
  process.exit(1);
});
