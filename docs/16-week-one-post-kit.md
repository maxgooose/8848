# Week one — the post kit

Written 2026-07-30. Everything here is paste-ready: asset → caption → platform
order. Scripts live in `14-social-content.md`; this is the execution sheet.
Daily budget: ~30 min = film/post one thing, cross-post it, reply to everything.

**Gate before day 1:** storage + `ANTHROPIC_API_KEY` + Analytics on in the
Vercel dashboard, one real signup verified. Posting into a dead funnel wastes
the only first impression each channel gives you.

---

## 0. One-time setup (15 min, before the first post)

**Accounts** (same handle everywhere, e.g. `speakingreps`): TikTok, Instagram,
YouTube (Shorts), LinkedIn = personal profile, Reddit = your existing account.

**Bios** — same text, per-channel link:

> One call a day. Two minutes out loud. Thirty days up the mountain — and on
> summit day, you meet the climber who thinks like you. Season 01 · 200 places ↓

- TikTok link: `https://speaking-reps.vercel.app/test?ref=tiktok-bio`
- IG link: `…/test?ref=ig-bio` · YouTube channel link: `…/test?ref=yt`
- **The bio link points at `/test`, not the homepage** — a stranger who speaks
  for 90 seconds converts at quiz rates, not landing-page rates. The verdict
  page carries the Season 01 form.

**Cross-post rule:** film/export once, clean (no watermark), then upload
natively: TikTok → YouTube Shorts → IG Reels, same day, same file, captions
adjusted only where noted. Watermarked re-uploads get suppressed on IG.

**Reply rule:** every comment gets a reply within the day — comment velocity
is ranking fuel on every platform, and questions are free market research.

---

## Day 1 — the concept film (asset exists)

**Asset:** `media/reel-t1.mp4` (21 s, rendered).

**TikTok caption:**
> an app that calls you once a day. you talk for two minutes. every answer
> climbs you up a mountain — and at the top you meet the one person who thinks
> like you. building it in public — Season 01 is 200 places, link in bio.
> #buildinpublic #publicspeaking #selfimprovement #startup

**Shorts title:** "the app that calls you once a day" — same file, caption:
"Season 01 · 200 places · link in channel". **IG Reels:** same file, caption =
TikTok's minus hashtags, plus "link in bio".

**Reddit (r/SideProject, promo-friendly):**
> **Title:** I'm building an app that calls you daily to make you a sharper
> speaker — at the end it introduces you to the person who thinks most like you
>
> **Body:** One question a day, two minutes out loud. It reads back where your
> thinking speeds up and where it stalls (not "you said um 6 times"). Every rep
> climbs you up a virtual Everest — 8,848 m ≈ 30 days — and on summit day
> you're matched with the climber whose answers came out closest to yours.
> There's a free 90-second version in the browser: two questions, one concrete,
> one abstract, and a verdict on the gap between them. Tear the page apart —
> copy, idea, all of it: https://speaking-reps.vercel.app/test?ref=r-sideproject

## Day 2 — the slideshow (asset exists)

**Asset:** `media/ig-c1/01.png … 10.png`.
- **TikTok:** upload as photo-mode slideshow, all 10 in order, pick a calm
  trending sound. Caption: "what 30 days of talking out loud does to you —
  slide 9 is the whole point. Season 01 · link in bio #publicspeaking #selfimprovement"
- **IG:** same 10 as a carousel. Caption leads with slide 9's line: "At the
  summit, you meet the climber whose answers came out closest to yours. The
  other eight slides are how you get there. Link in bio — 200 places."
  First comment: the `/test?ref=ig-carousel` link.
- **LinkedIn (personal):** post **LI-1** verbatim from `14 §4`. Link in first
  comment: `…/test?ref=li-01`.

## Day 3 — the two-minute test, on camera (film it: ~15 min)

Screen-record yourself taking `/test` on your phone. Cut: question appears →
you talking (2× speed) → the bell + question switch → verdict card lands.
End-frame holds the verdict 2 s.

**Caption:** "45 seconds on something you built. then it switches on you.
the verdict at the end read me a little too well — it's free, link in bio.
#speakingpractice #ai"

The switch moment is the hook — put it in the first 1.5 s as a cold-open
("wait for the bell"), then replay in order.

## Day 4 — the ritual (film it: ~10 min)

Screen-record the booth's 5-second hum → SPEAK cue (script **T4** in `14 §2`,
beats are written). On-screen text: "you have to hum for five seconds before
it lets you talk." Caption: "it's not a gimmick — it's a baseline. the gap
between calm-voice and thinking-voice is the entire product. #buildinpublic"

## Day 5 — the reveal (film it once a rep + key exist)

Script **T5**: record a real rep end-to-end, cut to the readout appearing —
sprints, stalls, the signature line. The payoff frame is the signature line,
held. Caption: "I built the thing that tells you which topics make you fluent.
it noticed [your actual signature line, shortened]. Season 01 — link in bio."
*(If the readout isn't live yet, post a **T3** build-day instead — script in
`14 §2`, 60 seconds to film.)*

## Day 6 — the insight, talking head (film it: ~10 min)

Script **T2** verbatim — "every speaking app counts your ums… that's like
fixing a limp by counting steps." ⚠️ The 0:19 line must be true of *you* by
then — do reps first, quote your own readout. Reddit the same day:
**r/publicspeaking**, the insight post from `13 §2` (no link in body; drop
`…/test?ref=r-publicspeaking` only when asked).

## Day 7 — reply day + the counter

No new film. Reply to every comment everywhere. IG story: screenshot of the
places-left plate or the basecamp map with the link sticker
(`/test?ref=ig-story`). If any post moved, comment on your own with a
follow-up detail — bumps it back into distribution.

---

## Numbers to log nightly (2 min, into LOG.md)

Views per post · profile taps if visible · `HGETALL waitlist:by-ref` deltas ·
Analytics visitors per ref. The verdict at day 14 reads **emails ÷ visitors
per channel** against `13 §0` — not view counts.

Expect 8 of 10 posts to do nothing. That's the format working normally.
