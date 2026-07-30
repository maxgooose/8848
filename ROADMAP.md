# Roadmap — 30-minute sessions

Rule: one task per day. If a task takes two sessions, that's fine — commit partial work. Never skip the LOG line.

## Week 0 — decisions (no code)

- [ ] S1: Read all docs once. Decide stack. Default: Next.js + Vercel (known tooling from Nested), MediaRecorder for capture, an ASR API for transcription, an LLM for analysis. Write the decision at the bottom of this file.
- [ ] S2: Write 50 random topics (mix: personal stories, abstract questions, opinions, "explain X"). Save as `data/topics.json`. Variety matters — the analysis needs to see the mind in different gears.
- [ ] S3: Draft the analysis prompt on paper: what the report must say (pace/pause/filler metrics + where the mind lags vs. sprints + one concrete drill). Test it manually: record yourself once on your phone, transcribe, paste into an LLM, iterate the prompt.

## Weeks 1–2 — the voice loop

- [ ] S4: Scaffold app, runs locally, one page.
- [ ] S5: Record button → audio blob captured + playable (MediaRecorder).
- [ ] S6: Wire transcription API (needs word-level timestamps for pause/pace metrics).
- [ ] S7: Compute delivery metrics from timestamps: words/min, pause count + longest pause, filler count.
- [x] S8: Wire LLM analysis with the S3 prompt → structured report JSON. *(2026-07-30: `readout.py` — sprints/stalls/signature/drill over segment timeline + instruments; booth renders it; CLI re-runs it on saved reps. Needs `ANTHROPIC_API_KEY` to fire.)*
- [ ] S9: Report screen (ugly is fine — content first).
- [ ] S10: Random topic served from `topics.json`; session flow topic → record → report.
- [ ] S11–S14: Use it yourself daily. Each session: fix the weakest part of the report. This is the make-or-break loop — repeat until one report makes you want to screenshot it.

## Week 3 — minimal stickiness + deploy

- [ ] S15: Local persistence of sessions + meters counter (+300m/session, +bonus for improvement).
- [ ] S16: Deploy (Vercel). Auth: the absolute minimum that lets a tester in.
- [ ] S17: Tiny altitude display (number + thin line — no mountain art yet).
- [ ] S18: Test on your own phone end-to-end; fix mobile recording quirks (iOS Safari MediaRecorder behavior).

## Week 4 — testers

- [ ] S19: List 20–50 candidate testers (friends, classmates, Nested users). Write the one-line pitch.
- [ ] S20: Onboard first 5 personally. Watch them use it.
- [ ] S21+: Daily: check who returned, ask one tester what the report got wrong.
- [ ] Decision session: score against `docs/VALIDATION.md` kill criteria. Write verdict in LOG.

## Later (only if Phase 1 passes)

- Wizard-of-Oz matching → summit reveal test
- Share-card image generation
- Seasons / Summit Day mechanics
- Trademark check on "8848"

---

## Decisions log

- 2026-07-20: Repo created. Positioning locked: self-improvement first, match as summit surprise. Name: 8848.
- Stack: _(fill in S1)_
