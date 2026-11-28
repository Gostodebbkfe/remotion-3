"""Prepara a narração: decodifica, apara silêncio, normaliza e grava WAV + tempos por palavra.

Uso (na raiz de videos/lua/video):
    python scripts/prep_vo.py

- Lê public/audio/vo/sX.mp3 (gerados por generate_speech no agente / edge-tts / ElevenLabs).
- Grava public/audio/vo/sX.wav (48 kHz, mono, 16 bits) já aparado e normalizado (−17 dB RMS).
- Escreve src/data/vo.json com duração e palavras; os tempos das palavras são estimados por
  sílaba dentro da fala (a fala é curta e o TTS é uniforme, o erro fica ≤ ~0,1 s por palavra).
"""

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

try:
    import imageio_ffmpeg

    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:  # ffmpeg do sistema
    FFMPEG = "ffmpeg"

ROOT = Path.cwd()
VO_DIR = ROOT / "public" / "audio" / "vo"
OUT_JSON = ROOT / "src" / "data" / "vo.json"

SR = 48000
TARGET_RMS_DB = -17.0
FADE = 0.012
KEYS = ["s1", "s2", "s3", "s4", "s5"]


def load(path: Path) -> np.ndarray:
    raw = subprocess.run(
        [FFMPEG, "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def trim_bounds(x: np.ndarray) -> tuple[int, int]:
    idx = np.flatnonzero(np.abs(x) > 10 ** (-42 / 20))
    if len(idx) == 0:
        return 0, len(x)
    return max(idx[0] - int(0.015 * SR), 0), min(idx[-1] + int(0.06 * SR), len(x))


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
DIGITS = {"3": "três", "8": "oito", "27": "vinte e sete"}


def syllables(word: str) -> int:
    w = re.sub(r"[^a-záàâãéêíóôõúüç0-9]", "", word.lower())
    if not w:
        return 1
    if w.isdigit():
        return max(1, len(re.findall(r"[aeiouáàâãéêíóôõú]+", DIGITS.get(w, "número")))) + 1
    groups = re.findall(f"[{VOWELS}]+", w)
    return max(1, len(groups))


def main() -> None:
    if not all((VO_DIR / f"{k}.mp3").exists() for k in KEYS):
        sys.exit("faltam mp3 em public/audio/vo (s1..s5)")

    data = {}
    total = 0.0
    for key in KEYS:
        x = load(VO_DIR / f"{key}.mp3")
        a, b = trim_bounds(x)
        y = fade(normalize(x[a:b]))
        out = VO_DIR / f"{key}.wav"
        import soundfile as sf

        sf.write(out, y, SR, subtype="PCM_16")

        seconds = len(y) / SR
        total += seconds

        # palavras do texto definitivo (as falas são fixas)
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


TEXTS = {
    "s1": "A Lua mostra a mesma cara.",
    "s2": "Só que ela gira.",
    "s3": "No ritmo da volta.",
    "s4": "A gravidade travou o relógio.",
    "s5": "E ela se afasta três vírgula oito por ano.",
}

if __name__ == "__main__":
    main()
