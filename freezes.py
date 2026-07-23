"""Freeze detection v3 — intensity-calibrated per rep.

Instead of a fixed dB threshold (v1, inflated freezes on quiet recordings) or a
peak-relative one (v2, undercounted when the threshold fell under the room
floor), this measures each rep's own speech level and room noise floor from the
intensity contour and places the silence line between them. Reps whose
signal-to-noise ratio is too poor to separate speech from room (mic too far,
gain riding) are marked unmeasurable instead of being given a fabricated count.
"""

SPEECH_T0 = 6.0        # ritual tape: speech starts after the 5s ahh
FRAME = 0.05           # intensity frame step, seconds
MIN_FREEZE = 1.5       # seconds
MIN_SNR = 12.0         # dB between speech level and floor to trust the measure


def freeze_metrics(wav_path, ritual):
    try:
        import numpy as np
        import parselmouth
        snd = parselmouth.Sound(str(wav_path))
        t0 = SPEECH_T0 if ritual else 0.0
        if snd.duration <= t0 + 2.0:
            return _unmeasurable(None)
        part = snd.extract_part(from_time=t0, to_time=snd.duration)
        inten = part.to_intensity(minimum_pitch=75, time_step=FRAME)
        vals = inten.values[0]
        if len(vals) < 40:
            return _unmeasurable(None)
        speech_lvl = float(np.percentile(vals, 80))
        floor = float(np.percentile(vals, 5))
        snr = speech_lvl - floor
        if snr < MIN_SNR:
            return _unmeasurable(snr)
        thr = max(floor + 4.0, speech_lvl - 18.0)
        below = vals < thr

        runs = []           # (start_idx, length) of contiguous below-threshold runs
        start = None
        for i, b in enumerate(below):
            if b and start is None:
                start = i
            elif not b and start is not None:
                runs.append((start, i - start))
                start = None
        trailing = None
        if start is not None:
            trailing = (start, len(below) - start)   # runs to EOF = pre-stop quiet

        latency = 0.0
        pauses = []
        for s, ln in runs:
            dur = ln * FRAME
            if s <= 2 and ritual:                    # leading silence after SPEAK cue
                latency = round(dur, 1)
            elif dur >= MIN_FREEZE:
                pauses.append(round(dur, 1))
        return {
            "pauses": len(pauses),
            "longest_pause_s": max(pauses) if pauses else 0,
            "latency_s": latency,
            "snr_db": round(snr, 1),
            "speech_db": round(speech_lvl, 1),
            "floor_db": round(floor, 1),
            "measurable": True,
        }
    except Exception:
        return _unmeasurable(None)


def _unmeasurable(snr):
    return {"pauses": None, "longest_pause_s": None, "latency_s": None,
            "snr_db": round(snr, 1) if snr is not None else None,
            "speech_db": None, "floor_db": None, "measurable": False}
