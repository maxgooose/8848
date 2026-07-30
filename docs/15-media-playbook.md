# What worked for others — the media playbook

Written 2026-07-30, from a three-track research pass: launches comparable to ours
(2023–2026), the platform landscape as of this month, and waitlist mechanics
with actual evidence behind them. This doc sits above the other two:
`13-waitlist-gtm.md` holds the traction thresholds and the Reddit plan,
`14-social-content.md` holds the copy. This one says **where the effort goes and
what gets built**, based on what measurably worked for other people. Amendments
to both older docs are at the end.

Numbers marked *[uncertain]* come from single or low-authority sources.

---

## 0. Found today: the funnel is off

Checked the live site before writing any of this:

| Check | Result |
|---|---|
| `speaking-reps.vercel.app` | Live (200) |
| POST a signup | **Rejected — "Signups aren't switched on yet"** (no Upstash store connected) |
| `og.png` | **404** — every shared link renders as a grey box |
| GET `/api/waitlist` (counter + map) | Not deployed — production runs an old build |
| `world.js` | 404 (untracked locally, never deployed) |

Every register this repo is trying to earn is currently being refused at the
door. Nothing in this doc matters until this is fixed — it's one session:
add the Upstash integration on Vercel, commit the untracked files
(`package.json`, `scripts/worldmap.cjs`, `site/world.js`), redeploy `site/`,
enable Web Analytics in the dashboard, then submit a real email and watch it
land in Redis. (Today's probe was rejected by the 503, so the list is still
clean — zero test data to remove.)

---

## 1. Where: platform verdicts, July 2026

The question asked was "TikTok, X, Insta?" — the evidence answers:

| Platform | Verdict | Why |
|---|---|---|
| **TikTok** | **Primary.** | The US divest saga ended (JV closed Jan 2026); the zero-follower test pool survived — every video still gets ~200–300 impressions regardless of followers, ~276 avg views/post in month one *[uncertain]*. Choppier than 2024–25, but still the best cold-start lottery on the internet. |
| **YouTube Shorts** | **Free re-post. Add it.** | Same vertical file, re-exported clean. Compounds for weeks (search-driven, re-tested over time) where TikTok views die in 48h. Catch: no clickable links anywhere near a Short — it builds awareness, not clicks. `14-social-content.md` skips Shorts entirely; that's leaving free distribution on the table. |
| **Instagram** | **Secondary, demoted.** | Now the *worst* cold start of the big three: 0-follower reels rarely clear ~200 views, and trial reels (the non-follower discovery feature) reportedly require 1,000+ followers *[uncertain, two independent guides]*. Watermarked cross-posts get cut 40–60% — export clean, always. Carousels earn ~2× the engagement of reels once any audience exists. Post there because it's free, expect little for two weeks. |
| **X** | **Demoted to near-zero.** | Build-in-public on X recruits other founders, not users — the 2026 consensus is it's an echo chamber for consumer apps, free-account reach is severely handicapped without Premium, and Threads passed X in mobile DAU (141.5M vs 125M). Skip, or pay for Premium and treat it as press/peer surface only. |
| **LinkedIn** | **Keep — personal profile only.** | Personal profiles still get real free reach (company pages lost ~60–66% since 2024). June 2026 update actively deprioritizes generic/AI-sounding posts — the specific, first-person drafts in `14 §4` are exactly what survives. The interview/career angle is our best professional-audience fit. |
| **Reddit** | **Keep — highest intent per visitor.** | Still the channel where the conversion *rate* will be best. 2026 changes: shadowbans replaced with explicit, appealable suspensions; enforcement runs on account quality + participation ratio (~9:1). Of 49 founder-relevant subs studied, 61% effectively ban promo — the plan in `13 §2` (post the insight, link on request, one sub/day) is exactly right. Disclosure ("I built this") now *raises* trust. |
| **UpScrolled / new Digg** | Opportunistic. | Post-TikTok-transition breakout (2.5M users by Feb 2026) and the relaunched Digg (public beta Jan 2026): small, early-adopter-dense, land-grab windows where a founder account gets noticed. One cross-post a week, not a strategy. |

**The honest funnel math** (why mechanics matter more than posting volume):
14 daily TikToks at baseline ≈ 4–8k impressions → tens of link clicks →
**single-digit signups**, unless a video pops. One documented case: 4.7M TikTok
views converted to ~2k signups (0.04%). The daily posting *is* the lottery
ticket — real odds, the test pool makes them real — but the floor is raised by
what happens after the click (§3), not by posting more.

---

## 2. What they posted (and what we copy)

Across every case that worked, the same five formats repeat. Nobody's breakout
was an animation. It's screen recordings, faces, and slideshows.

**1. Faceless screen-recordings of the real prototype — the Daze model — is
our template.** Daze posted one screen-recorded demo of its prototype's most
visual moment per day, faceless, same file to TikTok + IG: 26.4M TikTok +
29.8M IG views and a **156k waitlist before launch**, then $5.7M from a16z.
Ours maps directly: the booth ritual (the five-second hum), the meter landing
(+312 m), the readout appearing, the mountain SVG. This is `14 §2`'s T3/T4
validated with the strongest pre-launch evidence of any case found.

**2. Design the screenshot first.** Umax copied Madden rating screens so every
result was inherently postable ($100k month one). RizzGPT's screens were built
to fit the TikTok slideshow format. Tolan's growth was users screen-recording
emotional chat moments. The readout card already is our screenshot — its four
numbers and two verdict lines are the frame every video should end on.

**3. Founder documenting the build — works, second billing.** Monet's founder:
first storytelling TikTok did 570k views in a day; her stated formula is
document progress + build community → 30k users. Gigi (AI dating, France) ran
8+ accounts with the founder posting 1–3×/day → #2 French App Store. Talking
head costs nothing and compounds trust; the faceless demos carry the reach.

**4. Slideshows are an underrated native format.** Gigi ran a slideshow-only
account that routinely cleared 50k views; the "Go Viral" app hit $50k MRR via
faceless aesthetic slideshows with the CTA on slide 4, not at the end.
**We already have ten rendered slides in `media/ig-c1/`** — they are a TikTok
photo-mode post, not just an IG carousel. Same asset, second surface, zero work.

**5. Character content only if the character is the product's obsession.**
Duolingo's owl works because its fixation (your daily streak) *is* the core
loop; imitators fail when the mascot is decoration. Our version, if ever, is a
sherpa obsessed with you speaking daily — but this is a later play, not a
launch play.

**The honesty line is enforced, not aspirational.** NGL faked engagement and
paid a $4.5M FTC settlement. Cluely's rage-bait got reach and a permanently
polarized brand. Lapse forced invites to #1 and lost ~70% of downloads within
two months. Every "fake it" spike collapsed. `14 §0`'s rule — never imply the
product works today, keep the `Sample` label on screen — is the correct read
of the evidence, not excess caution.

**Creators and clipping: later.** Cal AI's engine was 150–250 nano/micro
creators on retainers sourced by thousands of manual DMs — powerful, but a
paid, post-launch play. Clipping marketplaces run ~$1–5 CPM and the consensus
is they buy awareness, not signups ("$30,000 to one influencer → one signup").
Nothing here for a pre-launch free app; revisit at Season 02 with revenue.

---

## 3. Registers come from mechanics, not views

What separated waitlists that compounded from pages that leaked:

- **Position in line is the artifact.** Robinhood (~1M pre-launch emails):
  email → your exact place → referral link → watch yourself move up. Mailbox
  (2013) showed the queue ticking publicly and people screenshotted their
  number unprompted. We already mint `Climber 042 / 200` — it's the same
  mechanic, currently trapped in a success message that only the signer sees.
- **Show "N climbers behind you."** Peer-reviewed (Buell, Management Science
  2021): being visibly last in a queue roughly doubles abandonment; showing
  people behind them eliminates the effect. One `SCARD` minus `place`.
- **Reward invites, never require them.** Lapse is the documented backlash
  case. The working 2020s ladder swaps Harry's physical prizes for digital
  status: 1 referral = you and your friend are guaranteed the same rope,
  3 = founding-climber badge on your card, 5 = first booth access (Season 0).
- **Scarcity must map to a real constraint.** Superhuman and Clubhouse worked
  while the velvet rope had a reason; post-2021 users are cynical about pure
  velvet rope. Ours is genuinely real — matching quality needs a full cohort —
  so *say that* on the page. And the FTC treats fake counters and invented
  activity as deceptive practice: the count stays the real Redis number, always
  (it already is; keep it that way).
- **Sharing is DM-first now.** The bulk of Gen Z link-sharing happens in DMs
  and group chats, not public posts. The share CTA after signup should open
  WhatsApp with a prefilled line ("bet you can't talk for two minutes straight
  — I'm climber #042") before it offers anything public. Cards need their key
  content centered (chat previews crop to ~1:1).
- **Season/cohort framing has no consumer-app precedent — that's an
  opportunity.** Closest analogues: buildspace's numbered seasons (durable
  community rhythm) and Gas's school-by-school waves (density → the map).
  Nobody has run "Season 01, 200 places" for a consumer app. Novel packaging,
  provided the cap is never faked and the wait to first call stays short —
  waitlist→activation falls off a cliff past ~a month of waiting.
- **The voice-toy lane is open.** Faces (Umax), music taste (Receiptify,
  ~3M visits/month years later), text feeds (Wordware's roast: 8.1M toy users
  → 400k+ product signups *[first-party]*), death dates (Death Clock) have all
  had their viral artifact. **No breakout voice-analysis toy exists.**
  BoldVoice's Accent Oracle (30-second "we'll guess your accent" web test) and
  Vocal Image's free voice tests (4M+ uses) prove the funnel shape works in
  our exact category — nobody has taken it big. A "speak for 60 seconds, get
  your thinking-style card" toy is simultaneously our demo, our screenshot
  factory, and a converter that works at quiz rates instead of bio-link rates.
  Constraints that are non-negotiable: verdicts are warm roast, never deficit
  scores (Umax's harm coverage is the cautionary tale); audio is analyzed and
  discarded, never stored, and the page says so (the Tea breach is what
  happens otherwise).

---

## 4. What we build, ranked

Sized in this repo's 30-minute sessions. Order matters: each item multiplies
the ones after it.

- [ ] **B0 — Turn the funnel on** (1 session, blocking). Upstash integration
  on Vercel, commit untracked files, redeploy `site/`, enable Web Analytics,
  one real end-to-end signup verified in Redis. Until this is done, every
  visitor is a refused register. *(2026-07-30: current build deployed; still
  owed — Upstash integration + `ANTHROPIC_API_KEY` in the dashboard, Web
  Analytics toggle, then the end-to-end signup.)*
- [x] **B1 — The Climber Card** (2–3 sessions). On signup, render a share
  card — climber number, Season 01, their ✕ on the basecamp map, drawing-sheet
  style — plus a per-climber URL (`/c/042`) whose `og:image` *is* the card
  (HMAC-sign the number so it can't be spoofed) and which redirects humans to
  the page with `?ref=c042`, so shares attribute themselves. Success state
  gains: "N climbers behind you" + a WhatsApp-prefill share button first,
  native share sheet second. This is Robinhood's position + Wrapped's identity
  object + the Next.js Conf ticket plumbing, on infrastructure we already have
  (`place`, geo dots, `scripts/og.cjs` as the seed).
- [x] **B2 — Refer-to-climb, light** (2 sessions). Referral code per email,
  credited on a referred signup that passes the existing honeypot/rate-limit/
  unique-email gates. Digital ladder only: 1 = same rope guaranteed, 3 =
  founding badge on the card, 5 = Season 0 booth access. No forced invites,
  no physical prizes, no queue theater. At 200 places and status-only rewards,
  fraud incentive is low; a disposable-email blocklist is enough.
- [x] **B3 — The narrative readout (= ROADMAP S8)** (1–2 sessions). The LLM
  pass that turns the existing Whisper transcript + metrics into "where your
  mind sprints / where it stalls." Already the make-or-break milestone in
  `README.md:19`; it is *also* the unlock for the reveal video (T5, our
  highest-odds format) and the prerequisite for B4. Product work and media
  work are the same task here.
- [x] **B4 — The two-minute test** (4–6 sessions, the swing). The booth,
  public: one question, 60–120 seconds into the browser mic, and back comes a
  thinking-style card — warm roast verdict, named register, "your summit match
  is probably someone who…" tease. Email to keep the card and take a Season 01
  place. Runs the real B3 analysis, so it's honest by construction. Rate-cap
  runs per IP/day (each run costs ASR + LLM), discard audio, say so on the
  page. Every toy result is content; every share of it is a funnel.
- [ ] **B5 — Content ops from existing assets** (0 build). Post `media/ig-c1/`
  as a TikTok slideshow and an IG carousel; film T1/T2/T4 from `14 §2`;
  re-export every video clean for Shorts and Reels; swap the bio `?ref=` per
  video as `14 §5` describes.

---

## 5. Amendments to the two older docs

To `13-waitlist-gtm.md`: thresholds and Reddit plan stand unchanged. One note —
with baseline organic math (§1), the week-1 email counts effectively test
"did anything pop or did the mechanics multiply." That's what a traction test
is; just read the *rates* per channel, as §0 already insists.

To `14-social-content.md §6` (the two-week calendar):
- Add a Shorts column: every TikTok re-exported clean, same day. Zero new work.
- Day 4 and day 8 (carousel days): post the same slides to TikTok photo-mode.
- LinkedIn days: unchanged, personal profile.
- Drop any X posting unless Premium is on; those slots go to UpScrolled/Digg
  cross-posts.
- The calendar's day 1 now has a prerequisite: **B0 ships first.**

---

## 6. Sources (main ones)

Platforms: [TechCrunch — TikTok JV explainer](https://techcrunch.com/2026/01/23/heres-whats-you-should-know-about-the-us-tiktok-deal/) ·
[eMarketer — post-transition reach](https://www.emarketer.com/content/trust-tiktok-s-growth-algorithm-sways-after-us-transition) ·
[Publer — trial reels gate](https://publer.com/blog/instagram-trial-reels-guide/) ·
[TubeBuddy — Shorts links](https://www.tubebuddy.com/blog/youtube-shorts-link-changes/) ·
[Indie Hackers — build-in-public decline](https://www.indiehackers.com/post/lifestyle/is-this-the-end-of-build-in-public-heres-why-top-indie-hackers-are-suddenly-disappearing-IhSJQBnXNuNwSuNTuz4t) ·
[SEJ — Reddit ends shadowbans](https://www.searchenginejournal.com/reddit-finally-ends-shadowbans-replaces-account-suspensions/144902/) ·
[Al Jazeera — UpScrolled](https://www.aljazeera.com/news/2026/1/29/whats-upscrolled-the-app-gaining-popularity-after-tiktoks-us-takeover)

Cases: [TechCrunch — Daze pre-launch](https://techcrunch.com/2024/10/21/daze-a-creative-ai-powered-messaging-app-for-gen-z-is-blowing-up-prelaunch) ·
[Tubefilter — Daze waitlist](https://www.tubefilter.com/2024/10/22/daze-messaging-app-pre-launch-tiktok-sign-ups/) ·
[Whop — Umax/Blake Anderson](https://whop.com/blog/looksmaxxing-blake-anderson/) ·
[RevenueCat — Tolan](https://www.revenuecat.com/blog/growth/ajay-mehta-sub-club-podcast-2025) ·
[Starter Story — Cal AI](https://www.starterstory.com/cal-ai-breakdown) ·
[Lenny's — Nikita Bier](https://www.lennysnewsletter.com/p/how-to-consistently-go-viral-nikita-bier) ·
[Shortimize — Gigi](https://www.shortimize.com/blog/gigi-ai-dating-a-masterclass-in-consumer-tiktok-marketing) ·
[TechCrunch — Lapse rise](https://techcrunch.com/2023/09/26/photo-sharing-app-lapse-hits-top-of-the-app-store-by-forcing-you-to-invite-your-friends/) / [fall](https://techcrunch.com/2023/11/27/lapse-a-photo-app-that-forced-users-to-invite-friends-is-running-out-of-steam/) ·
[FTC — NGL settlement](https://www.ftc.gov/news-events/news/press-releases/2024/07/ftc-order-will-ban-ngl-labs-its-founders-offering-anonymous-messaging-apps-kids-under-18-halt) ·
[NoGood — Duolingo](https://nogood.io/blog/duolingo-social-media-strategy/) ·
[BoldVoice — Accent Oracle](https://start.boldvoice.com/accent-oracle) ·
[Wordware — roast numbers](https://blog.wordware.ai/twitter-roast-ai-with-llm-orchestration)

Mechanics: [Prefinery — Robinhood](https://www.prefinery.com/blog/referral-programs/prelaunch-campaign/robinhood/) ·
[Buell — last-place aversion (HBS)](https://www.hbs.edu/ris/Publication%20Files/18-053_84131e4f-b25f-48a9-9a81-63b3fd1c815e.pdf) ·
[Tim Ferriss — Harry's playbook](https://tim.blog/2014/07/21/harrys-prelaunchr-email/) ·
[Growth.design — Wrapped](https://growth.design/case-studies/spotify-wrapped-psychology) ·
[Startup Spells — Duolingo screenshot tracking](https://startupspells.com/p/duolingo-screenshot-tracking-viral-strategy) ·
[Vercel — OG image generation](https://vercel.com/blog/introducing-vercel-og-image-generation-fast-dynamic-social-card-images) ·
[FTC — dark patterns report](https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-rise-sophisticated-dark-patterns-designed-trick-trap-consumers) ·
[ScaleMath — waitlist conversion decay](https://scalemath.com/blog/what-is-a-good-waitlist-conversion-rate/)
