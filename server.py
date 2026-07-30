#!/usr/bin/env python3
"""Speaking Reps server — local only. Serves the UI, saves reps into speaking-reps/,
transcribes spoken reps with whisper.cpp, measures vocal stability with parselmouth.
Nothing leaves the machine."""

import json
import re
import shutil
import subprocess
import threading
import time
import urllib.parse
from datetime import date, datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

TOOL_DIR = Path(__file__).resolve().parent
REPS_DIR = TOOL_DIR.parent / "speaking-reps"
LOG_FILE = REPS_DIR / "log.jsonl"
MODEL = Path.home() / ".cache/whisper-models/ggml-small.en.bin"
FFMPEG = shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"
WHISPER = shutil.which("whisper-cli") or "/opt/homebrew/bin/whisper-cli"
PORT = 7777

# Ritual timing on tape: ~0.5s settle, ahh ≈ 0.5–5.5s, SPEAK cue at 5.5s
AHH_WINDOW = (1.0, 5.0)
SPEECH_START_MS = 6000

STATUS = {}
STATUS_LOCK = threading.Lock()

FILLER_RE = re.compile(r"\b(uh+|um+|erm|mm+)\b", re.IGNORECASE)
WORD_RE = re.compile(r"[A-Za-z']+")


def log_append(entry):
    REPS_DIR.mkdir(exist_ok=True)
    with open(LOG_FILE, "a") as f:
        f.write(json.dumps(entry) + "\n")


def read_log():
    if not LOG_FILE.exists():
        return []
    out = []
    for line in LOG_FILE.read_text().splitlines():
        line = line.strip()
        if line:
            try:
                out.append(json.loads(line))
            except json.JSONDecodeError:
                pass
    return out


def compute_streak(entries):
    """Consecutive days with >=1 rep, ending today or yesterday."""
    days = {e["date"] for e in entries if "date" in e}
    if not days:
        return 0
    d = date.today()
    if d.isoformat() not in days:
        d = d - timedelta(days=1)
        if d.isoformat() not in days:
            return 0
    streak = 0
    while d.isoformat() in days:
        streak += 1
        d = d - timedelta(days=1)
    return streak


def measure_ahh(wav_path):
    """Jitter/shimmer/F0 on the sustained-ahh window. Returns dict or None."""
    try:
        import parselmouth
        from parselmouth.praat import call
        snd = parselmouth.Sound(str(wav_path))
        if snd.duration < AHH_WINDOW[1] + 0.2:
            return None
        part = snd.extract_part(from_time=AHH_WINDOW[0], to_time=AHH_WINDOW[1])
        pp = call(part, "To PointProcess (periodic, cc)", 75, 500)
        n_points = call(pp, "Get number of points")
        if n_points < 20:  # not enough voiced signal — ahh probably skipped
            return None
        jitter = call(pp, "Get jitter (local)", 0, 0, 0.0001, 0.02, 1.3)
        shimmer = call([part, pp], "Get shimmer (local)", 0, 0, 0.0001, 0.02, 1.3, 1.6)
        pitch = part.to_pitch(time_step=0.01, pitch_floor=75, pitch_ceiling=500)
        f0 = call(pitch, "Get mean", 0, 0, "Hertz")
        return {
            "jitter_pct": round(jitter * 100, 3),
            "shimmer_pct": round(shimmer * 100, 3),
            "mean_f0_hz": round(f0, 1),
        }
    except Exception:
        return None


def transcribe(wav_path, base):
    """Run whisper.cpp, return list of segments [{from_ms, to_ms, text}]."""
    out_base = str(wav_path.with_suffix(""))
    subprocess.run(
        [WHISPER, "-m", str(MODEL), "-f", str(wav_path), "-oj", "-otxt",
         "-of", out_base, "-np"],
        capture_output=True, timeout=600, check=True,
    )
    data = json.loads(Path(out_base + ".json").read_text())
    segs = []
    for s in data.get("transcription", []):
        off = s.get("offsets", {})
        segs.append({"from_ms": off.get("from", 0), "to_ms": off.get("to", 0),
                     "text": s.get("text", "")})
    return segs


def analyze_speech(segs, ritual):
    """WPM/fillers/freezes over the post-ahh window (or whole tape if no ritual)."""
    if ritual:
        speech = [s for s in segs if s["to_ms"] > SPEECH_START_MS + 500]
    else:
        speech = segs
    text = " ".join(s["text"].strip() for s in speech).strip()
    words = WORD_RE.findall(text)
    fillers = FILLER_RE.findall(text)
    likes = re.findall(r"\blike\b", text, re.IGNORECASE)
    if speech:
        start = max(speech[0]["from_ms"], SPEECH_START_MS if ritual else speech[0]["from_ms"])
        dur_s = max((speech[-1]["to_ms"] - start) / 1000.0, 1.0)
    else:
        dur_s = 0
    wpm = round(len(words) / dur_s * 60) if dur_s else 0

    # immediate word repetitions ("I I", "the the") — restart smell
    repeats = len(re.findall(r"\b([A-Za-z']+)\s+\1\b", text, re.IGNORECASE))
    # pace drift: second-half wpm vs first-half wpm (>1 = speeding up)
    drift = None
    if len(speech) >= 4 and dur_s > 20:
        mid = (speech[0]["from_ms"] + speech[-1]["to_ms"]) / 2
        halves = ([s for s in speech if s["from_ms"] < mid],
                  [s for s in speech if s["from_ms"] >= mid])
        rates = []
        for h in halves:
            if not h:
                rates.append(None)
                continue
            t = (h[-1]["to_ms"] - h[0]["from_ms"]) / 1000.0
            w = len(WORD_RE.findall(" ".join(x["text"] for x in h)))
            rates.append(w / t * 60 if t > 3 else None)
        if rates[0] and rates[1]:
            drift = round(rates[1] / rates[0], 2)

    return {
        "transcript": text,
        "word_count": len(words),
        "speech_seconds": round(dur_s, 1),
        "wpm": wpm,
        "fillers": len(fillers),
        "likes": len(likes),
        "repeats": repeats,
        "pace_drift": drift,
    }


from freezes import freeze_metrics  # intensity-calibrated per rep, see freezes.py
from readout import narrative_readout  # S8: the LLM pass; None-safe without a key


def process_audio(base, topic, elapsed, ritual):
    rid = base
    try:
        src = REPS_DIR / f"{base}.webm"
        wav = REPS_DIR / f"{base}.wav"
        subprocess.run(
            [FFMPEG, "-y", "-loglevel", "error", "-i", str(src),
             "-ar", "16000", "-ac", "1", str(wav)],
            capture_output=True, timeout=300, check=True,
        )
        segs = transcribe(wav, base)
        speech = analyze_speech(segs, ritual)
        speech.update(freeze_metrics(wav, ritual))
        stability = measure_ahh(wav) if ritual else None
        # The narrative pass. Failure is silent by design: instruments always
        # land, and `python readout.py <id>` can redo this any time.
        readout = narrative_readout(topic, segs, speech, stability, ritual)
        meta = {
            "id": rid, "mode": "spoken", "topic": topic,
            "date": date.today().isoformat(),
            "time": datetime.now().strftime("%H:%M"),
            "elapsed_s": elapsed, "ritual": ritual,
            **speech, "stability": stability, "readout": readout,
            "files": {"audio": f"{base}.webm", "wav": f"{base}.wav",
                      "transcript": f"{base}.txt"},
        }
        (REPS_DIR / f"{base}.meta.json").write_text(json.dumps(meta, indent=2))
        log_append({"date": meta["date"], "time": meta["time"], "mode": "spoken",
                    "topic": topic, "elapsed_s": elapsed, "wpm": speech["wpm"],
                    "fillers": speech["fillers"], "pauses": speech["pauses"],
                    "latency_s": speech["latency_s"],
                    "jitter_pct": (stability or {}).get("jitter_pct"),
                    "file": f"{base}.webm"})
        with STATUS_LOCK:
            STATUS[rid] = {"state": "done", **meta}
    except Exception as e:
        with STATUS_LOCK:
            STATUS[rid] = {"state": "error", "error": str(e)[:300]}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def _json(self, obj, code=200):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path in ("/", "/index.html"):
            body = (TOOL_DIR / "index.html").read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        elif parsed.path == "/health":
            self._json({"app": "speaking-reps", "model": MODEL.exists()})
        elif parsed.path == "/status":
            rid = urllib.parse.parse_qs(parsed.query).get("id", [""])[0]
            with STATUS_LOCK:
                st = STATUS.get(rid)
            if st is None:
                meta_f = REPS_DIR / f"{rid}.meta.json"
                if meta_f.exists():
                    st = {"state": "done", **json.loads(meta_f.read_text())}
                else:
                    st = {"state": "unknown"}
            self._json(st)
        elif parsed.path == "/trends":
            entries = read_log()
            by_day = {}
            for e in entries:
                d = e.get("date")
                if not d:
                    continue
                day = by_day.setdefault(d, {"reps": 0, "wpm": [], "jitter": [],
                                            "fillers": [], "pauses": []})
                day["reps"] += 1
                if e.get("mode") == "spoken":
                    if e.get("wpm"):
                        day["wpm"].append(e["wpm"])
                    if e.get("jitter_pct") is not None:
                        day["jitter"].append(e["jitter_pct"])
                    if e.get("fillers") is not None:
                        day["fillers"].append(e["fillers"])
                    if e.get("pauses") is not None:
                        day["pauses"].append(e["pauses"])
            avg = lambda xs: round(sum(xs) / len(xs), 2) if xs else None
            days = [{"date": d, "reps": v["reps"], "avg_wpm": avg(v["wpm"]),
                     "avg_jitter": avg(v["jitter"]), "avg_fillers": avg(v["fillers"]),
                     "avg_pauses": avg(v["pauses"])}
                    for d, v in sorted(by_day.items())[-28:]]
            self._json({"days": days, "total_reps": len(entries),
                        "climbed_m": len(entries) * 50, "summit_m": 8848})
        elif parsed.path == "/recent":
            entries = read_log()
            today = date.today().isoformat()
            self._json({
                "reps": entries[-12:][::-1],
                "today_count": sum(1 for e in entries if e.get("date") == today),
                "streak": compute_streak(entries),
            })
        else:
            self._json({"error": "not found"}, 404)

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)
        length = int(self.headers.get("Content-Length", 0))
        if length > 300_000_000:
            self._json({"error": "too large"}, 413)
            return
        body = self.rfile.read(length)
        REPS_DIR.mkdir(exist_ok=True)

        if parsed.path == "/save-audio":
            topic = qs.get("topic", ["untitled"])[0][:200]
            elapsed = float(qs.get("elapsed", [0])[0])
            ritual = qs.get("ritual", ["1"])[0] == "1"
            base = datetime.now().strftime("%Y-%m-%d-%H%M%S") + "-spoken"
            (REPS_DIR / f"{base}.webm").write_bytes(body)
            with STATUS_LOCK:
                STATUS[base] = {"state": "processing"}
            threading.Thread(target=process_audio,
                             args=(base, topic, elapsed, ritual),
                             daemon=True).start()
            self._json({"id": base, "state": "processing"})

        elif parsed.path == "/save-typed":
            data = json.loads(body)
            topic = str(data.get("topic", "untitled"))[:200]
            text = str(data.get("text", ""))
            elapsed = float(data.get("elapsed", 0)) or 1.0
            words = WORD_RE.findall(text)
            wpm = round(len(words) / (elapsed / 60.0))
            base = datetime.now().strftime("%Y-%m-%d-%H%M%S") + "-typed"
            md = (f"# Typed rep — {date.today().isoformat()} "
                  f"{datetime.now().strftime('%H:%M')}\n\n"
                  f"**Topic:** {topic}\n"
                  f"**Elapsed:** {round(elapsed)}s · **Words:** {len(words)} "
                  f"· **Typed WPM:** {wpm}\n\n---\n\n{text}\n")
            (REPS_DIR / f"{base}.md").write_text(md)
            entry = {"date": date.today().isoformat(),
                     "time": datetime.now().strftime("%H:%M"),
                     "mode": "typed", "topic": topic,
                     "elapsed_s": round(elapsed, 1), "wpm": wpm,
                     "words": len(words), "file": f"{base}.md"}
            log_append(entry)
            self._json({"state": "done", **entry, "word_count": len(words)})
        else:
            self._json({"error": "not found"}, 404)


if __name__ == "__main__":
    REPS_DIR.mkdir(exist_ok=True)
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"Speaking Reps → http://127.0.0.1:{PORT}  (reps: {REPS_DIR})")
    server.serve_forever()
