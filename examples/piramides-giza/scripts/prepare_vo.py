"""Normaliza a narração, apara o silêncio e exporta durações + tempos por palavra.

Lê public/audio/vo/raw/<fala>.wav + scripts/out/vo-timings.json (gerados por
scripts/voiceover.py) e grava public/audio/vo/<fala>.wav e src/data/vo.json.
Os tempos das palavras ficam relativos ao áudio já aparado, então o início de cada
fala na timeline marca a 1ª sílaba.

A voz do espeak-ng é sintética e um pouco dura; o processamento abaixo (passa-alta
para tirar o ruído grave, presença leve, compressor suave e fade curto) deixa a
narração inteligível e com volume constante, sem alterar a duração de forma audível.

Uso:
    python scripts/prepare_vo.py
"""

import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import lfilter, resample_poly

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "public" / "audio" / "vo" / "raw"
VO = ROOT / "public" / "audio" / "vo"
TIMINGS = json.loads((ROOT / "scripts" / "out" / "vo-timings.json").read_text(encoding="utf-8"))
OUT_JSON = ROOT / "src" / "data" / "vo.json"

SR = 48000
TARGET_RMS_DB = -17.0
FADE = 0.012


def load(path: Path) -> np.ndarray:
    x, sr = sf.read(str(path), dtype="float32", always_2d=False)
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
    return max(idx[0] - int(0.015 * SR), 0), min(idx[-1] + int(0.08 * SR), len(x))


def eq(x: np.ndarray) -> np.ndarray:
    """Passa-alta ~90 Hz (rumor do motor) + presença suave ~3 kHz."""
    hp = lfilter([0.9805, -1.961, 0.9805], [1.0, -1.9606, 0.9613], x)
    presence = lfilter([1.0, -2.0, 1.0], [1.0, -1.85, 0.86], hp) * 0.35
    return (hp + presence).astype(np.float32)


def compress(x: np.ndarray, threshold_db: float = -22.0, ratio: float = 2.4) -> np.ndarray:
    """Compressor estático por amostra (envelope em blocos de 10 ms) — reduz picos e
    deixa a narração uniforme sem bombeamento."""
    block = int(0.010 * SR)
    n = len(x) // block
    if n == 0:
        return x
    env = np.abs(x[: n * block]).reshape(n, block).max(axis=1)
    env = np.maximum(env, 1e-6)
    gain = np.ones(n)
    over = env > 10 ** (threshold_db / 20)
    gain[over] = (10 ** (threshold_db / 20) / env[over]) ** (1 - 1 / ratio)
    gain = np.convolve(gain, np.ones(5) / 5, mode="same")
    g = np.repeat(gain, block)
    if len(g) < len(x):
        g = np.concatenate([g, np.full(len(x) - len(g), gain[-1])])
    return (x * g[: len(x)]).astype(np.float32)


def normalize(x: np.ndarray) -> np.ndarray:
    speech = x[np.abs(x) > 10 ** (-45 / 20)]
    rms = np.sqrt(np.mean(speech**2)) if len(speech) else 1.0
    y = x * (10 ** (TARGET_RMS_DB / 20) / rms)
    peak = np.max(np.abs(y))
    return y * (0.89 / peak) if peak > 0.89 else y


def fade(x: np.ndarray) -> np.ndarray:
    n = min(int(FADE * SR), len(x) // 2)
    ramp = np.linspace(0, 1, n, dtype=np.float32)
    x[:n] *= ramp
    x[-n:] *= ramp[::-1]
    return x


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    out = {}
    for key, line in TIMINGS["lines"].items():
        x = normalize(compress(eq(load(RAW / f"{key}.wav"))))
        a, b = trim_bounds(x)
        y = fade(x[a:b].copy())
        sf.write(VO / f"{key}.wav", y, SR, subtype="PCM_16")
        offset = a / SR
        out[key] = {
            "text": line["text"],
            "seconds": round(len(y) / SR, 3),
            "words": [
                {"text": w["text"], "start": round(max(w["start"] - offset, 0), 3), "end": round(max(w["end"] - offset, 0), 3)}
                for w in line["words"]
            ],
        }
        print(f"{key}: {out[key]['seconds']:.3f}s (aparado {offset * 1000:.0f} ms no início)")
    print(f"total: {sum(v['seconds'] for v in out.values()):.2f}s")
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")


main()
