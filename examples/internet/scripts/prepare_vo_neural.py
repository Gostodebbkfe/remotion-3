"""Prepara a narração neural (voz da plataforma, arquivos em `voice/sX.mp3`).

Para cada fala:
  1. decodifica o MP3 para 48 kHz mono com o ffmpeg do Remotion;
  2. apara o silêncio das pontas (-42 dB), aplica fades de 12 ms e normaliza o RMS para -17 dBFS;
  3. grava `public/audio/vo/sX.wav` (o que o Remotion toca);
  4. estima os tempos por palavra e grava `src/data/vo.json`.

A voz neural não devolve eventos de palavra (e o espeak-ng não existe no sandbox), então os
tempos são ESTIMADOS a partir da fala aparada: cada palavra pesa pelo número de sílabas e
os sinais de pontuação viram pausas (0,22 s em . ? ! · 0,12 s em , ; :). A soma das
palavras + pausas é reescalada para a duração real do áudio, então a última palavra termina
exatamente no fim do clipe — legendas e ações ficam sincronizadas dentro de ~100 ms.

Uso:
    python scripts/prepare_vo_neural.py
"""

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parent.parent
CLIPS = ROOT / "voice"
OUT = ROOT / "public" / "audio" / "vo"
LINES = json.loads((CLIPS / "lines.json").read_text(encoding="utf-8"))
VO_JSON = ROOT / "src" / "data" / "vo.json"
FFMPEG = ROOT / "node_modules" / "@remotion" / "compositor-linux-x64-gnu" / "ffmpeg"

SR = 48000
TARGET_RMS_DB = -17.0
FADE = 0.012
SILENCE_DB = -42.0

VOWELS = "aáàâãeéêiíoóôõuúy"
PAUSE = {".": 0.22, "?": 0.22, "!": 0.22, ":": 0.22, ",": 0.12, ";": 0.12}


def decode(path: Path) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        subprocess.run(
            [str(FFMPEG), "-v", "error", "-y", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "wav", tmp.name],
            check=True,
        )
        x, sr = sf.read(tmp.name, dtype="float32", always_2d=False)
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != SR:
        g = np.gcd(int(sr), SR)
        x = resample_poly(x, SR // g, int(sr) // g).astype(np.float32)
    return np.ascontiguousarray(x, dtype=np.float32)


def trim_bounds(x: np.ndarray) -> tuple[int, int]:
    idx = np.flatnonzero(np.abs(x) > 10 ** (SILENCE_DB / 20))
    if len(idx) == 0:
        return 0, len(x)
    return int(idx[0]), int(idx[-1]) + 1


def syllables(word: str) -> int:
    """Estimativa grosseira de sílabas em português: grupos de vogais."""
    w = re.sub(r"[^a-záàâãéêíóôõúüç]", "", word.lower())
    if not w:
        return 1
    groups, prev = 0, False
    for ch in w:
        is_v = ch in VOWELS
        if is_v and not prev:
            groups += 1
        prev = is_v
    return max(1, groups)


def word_timings(text: str, duration: float) -> list[dict]:
    words = text.split()
    weights = [syllables(w) ** 0.9 for w in words]
    pauses = []
    for i, w in enumerate(words):
        tail = w[-1] if w[-1] in PAUSE else ""
        pauses.append(0.0 if i == len(words) - 1 else PAUSE.get(tail, 0.0))
    speech = max(0.05, duration - sum(pauses))
    total = sum(weights)
    out, cursor = [], 0.0
    for i, w in enumerate(words):
        d = speech * weights[i] / total
        out.append({"text": w, "start": round(cursor, 3), "end": round(cursor + d, 3)})
        cursor += d + pauses[i]
    return out


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    result = {}
    for key in sorted(LINES, key=lambda k: int(k[1:])):
        src = CLIPS / f"{key}.mp3"
        if not src.exists():
            print(f"!! falta {src}")
            return 1
        x = decode(src)
        a, b = trim_bounds(x)
        x = x[a:b].copy()
        # fades nas pontas
        n = len(x)
        f = min(int(FADE * SR), n // 4)
        x[:f] *= np.linspace(0, 1, f)
        x[n - f :] *= np.linspace(1, 0, f)
        rms = float(np.sqrt(np.mean(x**2))) or 1e-6
        x *= 10 ** ((TARGET_RMS_DB - 20 * np.log10(rms)) / 20)
        peak = float(np.max(np.abs(x)))
        if peak > 0.95:
            x *= 0.95 / peak
        sf.write(OUT / f"{key}.wav", x, SR, subtype="PCM_16")
        seconds = len(x) / SR
        result[key] = {
            "text": LINES[key],
            "seconds": round(seconds, 3),
            "words": word_timings(LINES[key], seconds),
        }
        print(f"{key}: {seconds:5.2f} s · {len(result[key]['words']):2d} palavras · pico {float(np.max(np.abs(x))):.2f}")

    VO_JSON.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total = sum(v["seconds"] for v in result.values())
    print(f"\ntotal narrado: {total:.2f} s · arquivo {VO_JSON.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
