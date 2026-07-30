// Renders site/og.png — the link preview card that shows up when the landing
// page is shared on LinkedIn, Instagram DMs, Twitter, Slack, iMessage.
//
// Kept as a script rather than a committed-and-forgotten image so the card can
// follow the page: when the headline or the cohort size changes, change it here
// and re-run rather than letting the preview drift out of date.
//
//   npm i sharp        (once — sharp is the only dependency)
//   node scripts/og.cjs
//
// Design language is the landing page's: drawing sheet, prussian blue, hairline
// grid, corner ticks, the layered ridge, serif headline.

const path = require("path");
const sharp = require("sharp");

const INK = "#14315c";
const INK_DEEP = "#0e2545";
const AZURE = "#2e64c7";
const DIM = "#6a7c9b";
const SNOW = "#fbfcfe";

// System fonts only — nothing to embed, and these rasterise identically enough
// on the machines this gets run from.
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const MONO = "Consolas, 'Courier New', monospace";

// The ridge from site/index.html, reused so the card and the page share a skyline.
const RIDGE =
  "M0,224 L84,196 L150,210 L232,166 L300,188 L378,142 L442,172 L520,122 " +
  "L588,152 L658,98 L722,132 L800,74 L858,112 L906,84 L980,34 L1046,92 " +
  "L1102,72 L1178,122 L1256,102 L1338,152 L1440,132";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="minor" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M22 0 L0 0 0 22" fill="none" stroke="${INK}" stroke-opacity=".05" stroke-width="1"/>
    </pattern>
    <pattern id="major" width="132" height="132" patternUnits="userSpaceOnUse">
      <path d="M132 0 L0 0 0 132" fill="none" stroke="${INK}" stroke-opacity=".09" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="1200" height="630" fill="${SNOW}"/>
  <rect width="1200" height="630" fill="url(#minor)"/>
  <rect width="1200" height="630" fill="url(#major)"/>

  <g transform="translate(0, 372) scale(0.833, 0.86)" opacity=".5">
    <path d="${RIDGE}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".38"/>
    <path d="${RIDGE}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".26" transform="translate(0,22)"/>
    <path d="${RIDGE}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".18" transform="translate(0,44)"/>
    <path d="${RIDGE}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".12" transform="translate(0,66)"/>
    <path d="M60,240 L232,178 L442,182 L658,110 L800,86 L906,94 L980,36"
      fill="none" stroke="${AZURE}" stroke-width="1.4" stroke-dasharray="3 6" opacity=".55"/>
    <path d="M980,24 l7,12 h-14 z" fill="${INK}" opacity=".75"/>
  </g>

  <rect x="20" y="20" width="1160" height="590" fill="none" stroke="${INK}" stroke-opacity=".18" stroke-width="1"/>
  <g stroke="${INK}" stroke-opacity=".55" stroke-width="1">
    <path d="M12 26 h16 M20 18 v16"/>
    <path d="M1172 26 h16 M1180 18 v16"/>
    <path d="M12 604 h16 M20 596 v16"/>
    <path d="M1172 604 h16 M1180 596 v16"/>
  </g>

  <text x="72" y="96" font-family="${SANS}" font-size="19" font-weight="700"
        letter-spacing="6.4" fill="${INK}">SPEAKING REPS</text>
  <text x="72" y="122" font-family="${SANS}" font-size="13"
        letter-spacing="2.9" fill="${DIM}">EVEREST · 8,848 M</text>

  <text x="1128" y="96" text-anchor="end" font-family="${MONO}" font-size="13"
        letter-spacing="2.6" fill="${DIM}">SEASON 01</text>
  <text x="1128" y="122" text-anchor="end" font-family="${MONO}" font-size="13"
        letter-spacing="2.6" fill="${INK}">200 PLACES</text>

  <line x1="72" y1="150" x2="1128" y2="150" stroke="${INK}" stroke-opacity=".18" stroke-width="1"/>

  <text x="72" y="272" font-family="${SERIF}" font-size="66" fill="${INK_DEEP}">Get sharper every time</text>
  <text x="72" y="344" font-family="${SERIF}" font-size="66" fill="${INK_DEEP}">you open your mouth.</text>

  <text x="72" y="404" font-family="${SANS}" font-size="23" fill="${INK}">One question a day. Two minutes out loud. Thirty days to the</text>
  <text x="72" y="438" font-family="${SANS}" font-size="23" fill="${INK}">summit — and the climber whose answers came out closest to yours.</text>

  <text x="72" y="562" font-family="${MONO}" font-size="14" letter-spacing="2.4" fill="${DIM}">FREE · VOICE ONLY · 200 CLIMB IN SEASON 01</text>
</svg>`;

const out = path.join(__dirname, "..", "site", "og.png");

sharp(Buffer.from(svg))
  .png({ compressionLevel: 9 })
  .toFile(out)
  .then((info) => {
    console.log(`wrote site/og.png — ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB`);
    if (info.size > 5 * 1024 * 1024) {
      // Some scrapers silently drop oversized previews.
      console.warn("warning: over 5 MB, some link scrapers will skip it");
    }
  })
  .catch((err) => {
    if (err.message && err.message.includes("Cannot find module")) {
      console.error("sharp isn't installed — run: npm i sharp");
    } else {
      console.error(err);
    }
    process.exit(1);
  });
