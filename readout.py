#!/usr/bin/env python3
"""The narrative readout — ROADMAP S8. The make-or-break milestone.

whisper + parselmouth give honest numbers; this turns them into the thing worth
screenshotting: where the mind sprints, where it stalls, one line that could
not describe anyone else, and tomorrow's drill.

Needs an Anthropic credential (ANTHROPIC_API_KEY, or an `ant auth login`
profile). Without one — or without the `anthropic` package — every entry point
returns None and the booth keeps working on instruments alone.

CLI, for re-running on saved reps (this is how the reveal video gets filmed
from reps that already exist):

    python readout.py 2026-07-30-181203-spoken           # writes into meta.json
    python readout.py 2026-07-30-181203-spoken --force   # redo an existing readout
"""

import json
import re
import sys
from pathlib import Path

TOOL_DIR = Path(__file__).resolve().parent
REPS_DIR = TOOL_DIR.parent / "speaking-reps"

MODEL = "claude-opus-5"
SPEECH_START_MS = 6000
MIN_WORDS = 30  # below this there is nothing honest to say

WORD_RE = re.compile(r"[A-Za-z']+")

# The reader is mid-rep, one screen, on a phone. Short beats complete.
SCHEMA = {
    "type": "object",
    "properties": {
        "sprints": {
            "type": "string",
            "description": (
                "Where their thinking sped up. 2-3 sentences, under 60 words, "
                "grounded in a quoted fragment or a named moment."
            ),
        },
        "stalls": {
            "type": "string",
            "description": (
                "Where it fell apart. 2-3 sentences, under 60 words, grounded "
                "the same way. Contrast with the sprint."
            ),
        },
        "signature": {
            "type": "string",
            "description": (
                "One line, under 18 words. The screenshot line — so specific "
                "to this person that it would be false of anyone else."
            ),
        },
        "drill": {
            "type": "string",
            "description": (
                "Tomorrow's drill: one sentence, doable out loud in under two "
                "minutes, aimed squarely at today's stall."
            ),
        },
    },
    "required": ["sprints", "stalls", "signature", "drill"],
    "additionalProperties": False,
}

SYSTEM = """You are the analysis engine inside Speaking Reps, a daily speaking practice. A person just spoke aloud for about two minutes on a prompted topic. You receive their transcript, a per-segment timeline (each segment's approximate pace and the silence that preceded it), and instrument readings.

Write the narrative readout: where their mind sprints, where it stalls, one signature line, one drill.

What makes a readout worth reading:
- Every claim is checkable: quote their own words (3-8 word fragments, in quotes), name the moment ("around the ninety-second mark"), or cite a reading. Never invent evidence.
- The unit of analysis is the TOPIC or MODE of thought, not the metric. "You accelerate when you describe mechanisms you've built" is analysis. "Your pace was 168 wpm" is a dashboard — they can already see the dashboard.
- Contrast is the product. Find the moment they were most fluent and the moment they flattened, and say what changed between them: concrete vs abstract, story vs opinion, rehearsed vs live thinking.
- Warm roast register: precise, a little amused, on their side. Never scolding, never flattering, never hedged ("perhaps", "it seems") — commit to the observation.
- The drill follows directly from the stall. Never generic advice; never "practice more".
- Address them as "you". No greeting, no restating the question, no summary of what they did.
- If the transcript is too thin or garbled to support real analysis, say exactly that in plain language in all four fields rather than stretching — a made-up insight poisons the whole product."""


def _seg_timeline(segs, ritual):
    """Enriched per-segment timeline: start, gap before, local pace, text."""
    speech = [s for s in segs if s["to_ms"] > (SPEECH_START_MS + 500 if ritual else 0)]
    out = []
    prev_end = None
    for s in speech:
        text = s["text"].strip()
        if not text:
            continue
        dur_s = max((s["to_ms"] - s["from_ms"]) / 1000.0, 0.2)
        words = len(WORD_RE.findall(text))
        gap = None
        if prev_end is not None:
            g = (s["from_ms"] - prev_end) / 1000.0
            if g >= 0.4:
                gap = round(g, 1)
        out.append({
            "t": round(s["from_ms"] / 1000.0, 1),
            **({"silence_before_s": gap} if gap else {}),
            "approx_wpm": round(words / dur_s * 60) if words else 0,
            "text": text,
        })
        prev_end = s["to_ms"]
    # keep the prompt bounded; a 2-minute rep is nowhere near this
    return out[:120]


def _payload(topic, segs, speech, stability, ritual):
    metrics = {
        "speech_seconds": speech.get("speech_seconds"),
        "overall_wpm": speech.get("wpm"),
        "fillers_uh_um": speech.get("fillers"),
        "the_word_like": speech.get("likes"),
        "immediate_word_repeats": speech.get("repeats"),
        "pace_second_half_vs_first": speech.get("pace_drift"),
        "freezes_over_1_5s": speech.get("pauses"),
        "longest_freeze_s": speech.get("longest_pause_s"),
        "first_word_latency_s": speech.get("latency_s"),
    }
    if stability:
        metrics["baseline_ahh"] = {
            "jitter_pct": stability.get("jitter_pct"),
            "shimmer_pct": stability.get("shimmer_pct"),
            "note": "vocal steadiness measured before speaking — the calm reference",
        }
    return json.dumps({
        "question": topic,
        "instruments": {k: v for k, v in metrics.items() if v is not None},
        "timeline": _seg_timeline(segs, ritual),
    }, ensure_ascii=False)


def narrative_readout(topic, segs, speech, stability, ritual):
    """LLM pass over one rep. Returns the readout dict, or None (no credential,
    package missing, thin transcript, refusal, or any API failure)."""
    if speech.get("word_count", 0) < MIN_WORDS:
        return None
    try:
        import anthropic
    except ImportError:
        return None

    user = _payload(topic, segs, speech, stability, ritual)
    try:
        client = anthropic.Anthropic()
        try:
            # Server-side fallback: if a safety classifier ever declines
            # (false positives happen), the request re-runs on the recommended
            # fallback model instead of dying.
            resp = client.beta.messages.create(
                model=MODEL,
                max_tokens=8000,
                betas=["server-side-fallback-2026-07-01"],
                fallbacks="default",
                system=SYSTEM,
                messages=[{"role": "user", "content": user}],
                output_config={"format": {"type": "json_schema", "schema": SCHEMA}},
            )
        except TypeError:
            # older SDK without `fallbacks` — plain call
            resp = client.messages.create(
                model=MODEL,
                max_tokens=8000,
                system=SYSTEM,
                messages=[{"role": "user", "content": user}],
                output_config={"format": {"type": "json_schema", "schema": SCHEMA}},
            )
        if resp.stop_reason == "refusal":
            return None
        text = next((b.text for b in resp.content if b.type == "text"), None)
        if not text:
            return None
        out = json.loads(text)
        return out if all(k in out for k in SCHEMA["required"]) else None
    except Exception:
        return None


# ── CLI: (re)run the readout on a saved rep ─────────────────────────────────

def _load_segments(base):
    """Segments from whisper's json output for this rep."""
    f = REPS_DIR / f"{base}.json"
    if not f.exists():
        return None
    data = json.loads(f.read_text())
    segs = []
    for s in data.get("transcription", []):
        off = s.get("offsets", {})
        segs.append({"from_ms": off.get("from", 0), "to_ms": off.get("to", 0),
                     "text": s.get("text", "")})
    return segs


def main(argv):
    args = [a for a in argv if not a.startswith("-")]
    force = "--force" in argv
    if not args:
        print(__doc__)
        return 2
    base = Path(args[0]).name.replace(".meta.json", "").replace(".json", "")
    meta_f = REPS_DIR / f"{base}.meta.json"
    if not meta_f.exists():
        print(f"no such rep: {meta_f}")
        return 1
    meta = json.loads(meta_f.read_text())
    if meta.get("readout") and not force:
        print("readout already exists (use --force to redo):\n")
        print(json.dumps(meta["readout"], indent=2, ensure_ascii=False))
        return 0
    segs = _load_segments(base)
    if segs is None:
        print(f"no whisper segments at {REPS_DIR / (base + '.json')}")
        return 1
    ro = narrative_readout(meta.get("topic", ""), segs, meta,
                           meta.get("stability"), meta.get("ritual", True))
    if ro is None:
        print("no readout — check credential (ANTHROPIC_API_KEY), `pip install "
              "anthropic`, and that the rep has at least ~30 words.")
        return 1
    meta["readout"] = ro
    meta_f.write_text(json.dumps(meta, indent=2, ensure_ascii=False))
    for k in ("sprints", "stalls", "signature", "drill"):
        print(f"\n— {k.upper()} —\n{ro[k]}")
    print(f"\nwritten into {meta_f.name}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
