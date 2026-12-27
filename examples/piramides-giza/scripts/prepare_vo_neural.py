"""Troca a narração do espeak pela voz neural gravada em `voice/sX.mp3`.

Os clipes neurais (voz natural, gerada fora do sandbox) entram no lugar dos WAVs do
espeak. Como a voz neural não expõe eventos de palavra, os tempos por palavra são
herdados do espeak — que lê **exatamente o mesmo texto** (`scripts/voiceover.py` →
`scripts/out/vo-timings.json`) — e reescalados para a duração real de cada clipe:
a primeira palavra começa em 0, a última termina no fim do áudio aparado, e as
durações relativas de cada palavra são preservadas.

Uso:
    python scripts/voiceover.py         # só para gerar os tempos de referência
    python scripts/prepare_vo_neural.py # grava public/audio/vo/*.wav + src/data/vo.json
"""

import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import lfilter, resample_poly

ROOT = Path(__file__).resolve().parent.parent
CLIPS = ROOT / "voice"
VO = ROOT / "public" / "audio" / "vo"
TIMINGS = json.loads((ROOT / "scripts" / "out" / "vo-timings.json").read_text(encoding="utf-8"))
LINES = json.loads((CLIPS / "lines.json").read_text(encoding="utf-8"))
OUT_JSON = ROOT / "src" / "data" / "vo.json"
FFMPEG = ROOT / "node_modules" / "@remotion" / "compositor-linux-x64-gnu" / "ffmpeg"

SR = 48000
TARGET_RMS_DB = -17.0
FADE = 0.012


def decode(path: Path) -> np.ndarray:
    """Decodifica mp3/m4a/ogg com o ffmpeg do Remotion para 48 kHz mono float32."""
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        subprocess.run(
            [
                str(FFMPEG), "-v", "error", "-y", "-i", str(path),
                "-ac", "1", "-ar", str(SR), "-f", "wav", tmp.name,
            ],
            check=True,
        )
        x, sr = sf.read(tmp.name, dtype="float32", always_2d=False)
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != SR:
        g = np.gcd(int(sr), SR)
        x = resample_poly(x, SR // g, int(sr) // g).astype(np.float32)
    return x


def trim_bounds(x: np.ndarray) -> tuple[int, int]:
    idx = np.flatnonzero(np.abs(x) > 10 ** (-42 / 20))
    if len(idx) == 0:
        return 0, len(x)
    return max(idx[0] - int(0.02 * SR), 0), min(idx[-1] + int(0.10 * SR), len(x))


def shape(x: np.ndarray) -> np.ndarray:
    """Voz neural já é limpa: só um passa-alta leve (remove ruído de sala) e presença."""
    hp = lfilter([0.9956, -1.9912, 0.9956], [1.0, -1.9912, 0.9912], x)
    presence = lfilter([1.0, -2.0, 1.0], [1.0, -1.88, 0.885], hp) * 0.18
    return (hp + presence).astype(np.float32)


def normalize(x: np.ndarray) -> np.ndarray:
    speech = x[np.abs(x) > 10 ** (-45 / 20)]
    rms = np.sqrt(np.mean(speech**2)) if len(speech) else 1.0
    y = x * (10 ** (TARGET_RMS_DB / 20) / rms)
    peak = float(np.max(np.abs(y)))
    return y * (0.89 / peak) if peak > 0.89 else y


def fade(x: np.ndarray) -> np.ndarray:
    n = min(int(FADE * SR), len(x) // 2)
    ramp = np.linspace(0, 1, n, dtype=np.float32)
    x[:n] *= ramp
    x[-n:] *= ramp[::-1]
    return x


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    only = [a for a in sys.argv[1:] if a.startswith("s")]
    VO.mkdir(parents=True, exist_ok=True)
    out = {}
    for key, text in LINES.items():
        if only and key not in only:
            continue
        clip = next((CLIPS / f"{key}{ext}" for ext in (".mp3", ".wav", ".m4a") if (CLIPS / f"{key}{ext}").exists()), None)
        if clip is None:
            raise SystemExit(f"falta o clipe neural voice/{key}.mp3")

        x = normalize(shape(decode(clip)))
        a, b = trim_bounds(x)
        y = fade(x[a:b].copy())
        seconds = len(y) / SR
        sf.write(VO / f"{key}.wav", y, SR, subtype="PCM_16")

        ref = TIMINGS["lines"][key]["words"]
        origin = ref[0]["start"]
        span = max(ref[-1]["end"] - origin, 1e-3)
        scale = seconds / span
        words = [
            {
                "text": w["text"],
                "start": round(max((w["start"] - origin) * scale, 0), 3),
                "end": round(min((w["end"] - origin) * scale, seconds), 3),
            }
            for w in ref
        ]
        out[key] = {"text": text, "seconds": round(seconds, 3), "words": words}
        print(f"{key}: {seconds:.3f}s ({len(words)} palavras)  {text}")

    total = sum(v["seconds"] for v in out.values())
    print(f"total falado: {total:.2f}s")
    if len(out) < len(LINES):
        print(f"parcial ({len(out)}/{len(LINES)} falas) — src/data/vo.json NÃO foi reescrito")
        return
    OUT_JSON.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    budget = 90.0 - 0.45 - total
    print(f"respiro por cena: {max(0.4, budget / 11):.2f}s (timeline fecha em 90 s)")


main()
