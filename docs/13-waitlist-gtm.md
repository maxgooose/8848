# Waitlist GTM — the traction test

Written 2026-07-28. This is the **pre-product** plan: getting strangers to the
landing page and seeing whether the pitch earns an email. `MARKETING.md` is the
post-product plan (share artifacts, seasons, creator series) — don't run that
yet, none of it exists.

Channels chosen: **Reddit/forums + TikTok**. No paid, no campus, not yet.

---

## 0. What counts as traction — decide this before launching

Write the verdict against these numbers, not against how it felt.

| Signal | Kill | Weak | Real |
|---|---|---|---|
| Visitor → email, cold traffic | < 2% | 2–5% | **> 6%** |
| Visitor → email, high-intent subreddit | < 4% | 4–10% | **> 12%** |
| Emails in week 1 | < 25 | 25–75 | **> 100** |
| Unprompted "when does this open" replies/DMs | 0 | 1–3 | **5+** |

The rate matters more than the count — 40 signups from 200 Reddit visitors is a
real signal; 40 from 8,000 TikTok views is a dead one. This is why the page
ships with analytics and `?ref=` tracking; a raw email total can't tell those
two apart.

**Honest caveat, carried from `VALIDATION.md`:** this tests whether the *pitch*
lands. It does not test whether the readout feels uncannily specific, which is
still the real risk. A great waitlist number does not de-risk the product — it
only means it's worth building the thing that will.

---

## 1. Tracking (do this before a single post)

Every link gets a ref tag; the API stores it per signup in `waitlist:by-ref`.

```
/?ref=r-publicspeaking     /?ref=r-toastmasters
/?ref=r-getdisciplined     /?ref=r-sideproject
/?ref=tiktok-bio           /?ref=tiktok-c1
```

At the end of week 1: `HGETALL waitlist:by-ref` gives signups per channel,
analytics gives visitors per channel. Divide. That ratio is the whole
experiment.

---

## 2. Reddit

Reddit is high-intent and free, and it will remove you instantly if the post
reads like an ad. The rule that actually works: **post the insight, not the
product.** The link belongs in a comment or the profile, and only where rules
allow it.

**Tiered by fit:**

- **Exact fit** — r/publicspeaking, r/Toastmasters, r/socialskills. Small, but
  everyone there already has the problem. Read each sidebar; some ban links
  outright.
- **Habit angle** — r/getdisciplined, r/DecidingToBeBetter. Frame as a daily
  two-minute rep, not as speech coaching.
- **Builder subs (promo allowed)** — r/SideProject, r/InternetIsBeautiful,
  r/SomebodyMakeThis, r/startups feedback threads. Lower intent, but you can
  link freely and they'll critique the page, which is useful on its own.
- **Language learners** — r/languagelearning, r/EnglishLearning. Speaking
  practice is a known daily pain there.

⚠️ **Skip r/socialanxiety and similar support subs for promotion.** They ban
self-promo, and marketing a paid-later product into a vulnerable-user support
space is the kind of thing that gets remembered. Fine to read for language, not
to post in.

**Post shape that survives:**

> I got tired of speaking apps that just count your "ums" — it's a symptom, not
> the problem. So I built a thing that calls me once a day with one question, I
> answer out loud for two minutes, and it tells me which *subjects* make me
> fluent and which ones flatten me. Turns out I'm twice as fast talking about
> things I've built and go monotone on anything abstract. Has anyone else found
> the topic matters more than the technique?

Genuine question, real detail, no link in the body. Answer every comment. Drop
the link when someone asks — and someone will.

**Cadence:** one sub per day, max. Same post copy-pasted across five subs in an
hour is the fastest way to get shadowbanned.

---

## 3. TikTok

Highest ceiling, most work, and the format wants the mind-twin hook — which is
now on the page.

**Three formats worth testing, in this order:**

1. **The readout reveal** (best odds). Screen-record a real session, then cut to
   the readout landing. The payoff is a specific line about *you* — "you go
   monotone on abstractions" — not a score. This is the Co-Star/Wrapped
   mechanic: people screenshot a machine being uncomfortably right about them.
2. **Build in public.** "day 3 of building an app that calls you once a day and
   at the end introduces you to the person who thinks most like you." Cheap to
   make, compounds, and the concept does the work.
3. **Day 1 vs day 30.** The most reliable self-improvement format there is —
   but you need 30 days of your own audio first. Start recording now so this is
   available later; don't wait on it to launch.

**Rules:** hook in the first 1.5 seconds, on-screen text always (most watch
muted), link in bio with `?ref=tiktok-bio`, post daily for two weeks before
judging anything. Expect 8 of 10 to do nothing.

---

## 4. Week 1 schedule

| Day | Do |
|---|---|
| Tue (today) | Storage wired, deploy, test a real signup end-to-end, set up ref links |
| Wed | Post #1 — r/SideProject (promo-friendly, shakes out page feedback). Fix what they flag |
| Thu | TikTok #1 (build-in-public). Post #2 — r/publicspeaking |
| Fri | TikTok #2 (readout reveal). Post #3 — r/getdisciplined |
| Sat–Sun | TikTok daily. Reply to every comment from the week |
| Mon | Post #4 — r/Toastmasters or r/languagelearning |
| Tue | **Read the numbers against §0 and write the verdict in LOG.md** |

---

## 5. What to do with the verdict

- **Real** → build the voice loop (ROADMAP weeks 1–2). You now have a warm list
  to onboard as the 20–50 testers `VALIDATION.md` asks for.
- **Weak** → the idea may be fine and the pitch wrong. Change the headline, not
  the product, and re-run one channel.
- **Kill** → a month saved. Write down which specific number failed, so future
  you doesn't relitigate it from memory.
