# Concept

## Core loop

1. App gives a randomly generated topic.
2. User speaks about it aloud (voice only, no video).
3. AI analyzes two layers:
   - **Voice:** jitter, pauses, pacing, filler words, where delivery breaks down vs. flows.
   - **Mind:** where thinking lags, where it sprints, which topics unlock fluency, which stall it.
4. User gets a coaching report + earns meters of altitude.
5. At 8,848m (the summit) they're matched with the most personality-similar climber, derived from everything they said during the climb.

~300m/day ≈ a one-month season.

## Design principles (mechanics, not visuals)

- **Meters reward consistency, not skill.** Bonuses for improvement. Never punish weak speakers with slower progress — they're the core user.
- **The report is the product.** "You said um 12 times" is a toy. "Your pace doubles and fillers vanish when you talk about things you've built; your pitch flattens on abstract topics" is magic. Everything depends on shipping the second one.
- **The summit is sacred.** Free, always. It's the marketing moment. Monetize deeper analytics, extra matches, faster seasons — never the match itself.
- **Post-summit:** seasons. Next mountain (K2…), next theme, next match. One-and-done is a churn machine.
- **User owns the reveal.** Nothing derived from their voice is shown to a match without explicit consent. Voice is biometric-adjacent data (GDPR) — deletion must be real, profiling must be transparent.

## Positioning

Self-improvement first; the match is the summit surprise.
- Single-player value from user #1 — no cold-start.
- Self-improvement monetizes before a matching pool exists.
- App Store: speech/confidence keywords are winnable; the dating category is a Match Group ad graveyard.
- Early matches from a small pool will be mediocre — as a surprise they overdeliver, as the headline promise they break it.
- Let users rebrand it as dating for you.

## Matching

- "Most similar mindset" derived from content + values expressed across the whole climb, not one sample.
- Density problem: most-similar-of-500-scattered-users is nobody. Either launch geographically tight (campus/city) or frame geography-free as "meet your mind-twin" (connection first — voice supports async long-distance naturally).

## Brand

- **Name: 8848** (over PikBlu). Numeric, mysterious, lands the moment they see the mountain. TODO: trademark check — "8848" is used by an apparel brand and a defunct luxury phone brand (8848 Altitude); app-category conflict unlikely but verify.
- **Visuals:** minimal, engineering-drawing Everest look, dark blue thin lines. (Design direction owned by founder — already has something in mind; this repo doesn't decide it.)
- Summit Day anniversary hook: May 29 (Hillary/Tenzing, 1953).
