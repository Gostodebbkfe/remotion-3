"""Prepara a narração do vídeo do motor boxer: decodifica, apara silêncio, normaliza,
grava WAV 48 kHz e escreve src/data/vo.json com tempos estimados por sílaba.

Uso (na raiz de videos/boxer/video): python3 scripts/prep_vo.py
"""

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

try:
    import imageio_ffmpeg

    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:
    FFMPEG = "ffmpeg"

ROOT = Path(__file__).resolve().parent.parent
VO_DIR = ROOT / "public" / "audio" / "vo"
OUT_JSON = ROOT / "src" / "data" / "vo.json"

SR = 48000
TARGET_RMS_DB = -17.0
FADE = 0.012
# Aceleração leve (mantém o tom, só encurta): devolve ~0,4 s para as pausas entre falas.
TEMPO = 1.055
KEYS = ["s1", "s2", "s3", "s4", "s5"]

TEXTS = {
    "s1": "No boxer, os pistões deitam.",
    "s2": "Dois a dois, frente a frente.",
    "s3": "Cada par divide um pino.",
    "s4": "Um sobe enquanto o outro desce.",
    "s5": "Baixo, curto e sem vibração.",
}


def load(path: Path) -> np.ndarray:
    raw = subprocess.run(
        [FFMPEG, "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def trim_bounds(x: np.ndarray):
    idx = np.flatnonzero(np.abs(x) > 10 ** (-42 / 20))
    if len(idx) == 0:
        return 0, len(x)
    return max(idx[0] - int(0.015 * SR), 0), min(idx[-1] + int(0.06 * SR), len(x))


def tighten_pauses(x: np.ndarray, threshold_db: float = -34.0, max_gap: float = 0.10) -> np.ndarray:
    """Encurta pausas INTERNAS longas para `max_gap`, mantendo o início e o fim intactos.

    A fala tem pausas de 0,1-0,3 s entre frases; cortar só o excesso preserva o ritmo natural
    e devolve tempo para a narração caber nos 10 s.
    """
    win = int(0.01 * SR)
    n = len(x) // win
    if n < 4:
        return x
    env = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1))
    thr = 10 ** (threshold_db / 20)
    voiced = env > thr
    if not voiced.any():
        return x
    first, last = int(np.argmax(voiced)), n - 1 - int(np.argmax(voiced[::-1]))
    out = [x[: first * win]]
    i = first
    while i < last:
        if voiced[i]:
            j = i
            while j < last and voiced[j]:
                j += 1
            out.append(x[i * win : j * win])
            i = j
        else:
            j = i
            while j < last and not voiced[j]:
                j += 1
            gap = x[i * win : j * win]
            keep = int(max_gap * SR)
            if len(gap) > keep:
                fi = int(0.012 * SR)
                fo = max(fi + 1, len(gap) - int(0.018 * SR))
                ramp_in = np.linspace(0, 1, fi, dtype=np.float32)
                ramp_out = np.linspace(1, 0, len(gap) - fo, dtype=np.float32)
                gap = gap.copy()
                gap[:fi] *= ramp_in
                gap[fo:] *= ramp_out
                gap = gap[:keep]
            out.append(gap)
            i = j
    out.append(x[last * win :])
    return np.concatenate(out)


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


VOWELS = "aeiouáàâãéêíóôõúüy"


def syllables(word: str) -> int:
    w = re.sub(r"[^a-záàâãéêíóôõúüç0-9]", "", word.lower())
    if not w:
        return 1
    return max(1, len(re.findall(f"[{VOWELS}]+", w)))


def main() -> None:
    if not all((VO_DIR / f"{k}.mp3").exists() for k in KEYS):
        sys.exit("faltam mp3 em public/audio/vo (s1..s5)")

    data = {}
    total = 0.0
    for key in KEYS:
        x = load(VO_DIR / f"{key}.mp3")
        a, b = trim_bounds(x)
        y = fade(normalize(tighten_pauses(x[a:b])))
        tmp = VO_DIR / f"{key}.tmp.wav"
        sf.write(tmp, y, SR, subtype="PCM_16")
        # atempo preserva o tom (phase vocoder) e só reduz a duração
        subprocess.run(
            [FFMPEG, "-y", "-v", "error", "-i", str(tmp), "-af", f"atempo={TEMPO}", "-ar", str(SR), "-ac", "1", str(VO_DIR / f"{key}.wav")],
            check=True,
        )
        tmp.unlink(missing_ok=True)
        y = load(VO_DIR / f"{key}.wav")
        seconds = len(y) / SR
        total += seconds
        text = TEXTS[key]
        words = text.split()
        weights = np.array([syllables(w) for w in words], dtype=float)
        cum = np.cumsum(weights) / weights.sum()
        starts = np.concatenate(([0.0], cum[:-1] * seconds))
        ends = cum * seconds
        data[key] = {
            "text": text,
            "seconds": round(seconds, 3),
            "words": [
                {"text": w, "start": round(float(s), 3), "end": round(float(e), 3)}
                for w, s, e in zip(words, starts, ends)
            ],
        }
        print(f"{key}: {seconds:5.2f}s  {text}")

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\nfala total: {total:.2f}s -> {OUT_JSON}")


if __name__ == "__main__":
    main()
