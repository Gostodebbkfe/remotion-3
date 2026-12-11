"""Limpa a narração TTS e grava os tempos em src/data/narration.json.

- corta silêncio nas pontas
- normaliza o pico
- aplica high-pass suave
- converte para 48 kHz / 16-bit
- mede a duração em frames (30 fps) e posiciona cada fala na timeline
"""

import json
import math
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "audio" / "vo"
OUT = SRC / "clips"
SR = 48000
FPS = 30

HOOK_FRAMES = 164
ROUND_FRAMES = 210
ROUND_COUNT = 4
REVEAL_LOCAL = 145

# (id, arquivo bruto, frame global de início, texto)
PLAN = [
    ("hook", "raw-hook.wav", 2, "Responda certo se for capaz! Quatro perguntas fáceis, três segundos cada."),
    ("q1", "raw-q1.wav", None, "Quanto é dois mais dois?"),
    ("a1", "raw-a1.wav", None, "Quatro! Mais um ponto."),
    ("q2", "raw-q2.wav", None, "Qual animal faz mia?"),
    ("a2", "raw-a2.wav", None, "O gato! Mais um ponto."),
    ("q3", "raw-q3.wav", None, "Quantos lados tem um triângulo?"),
    ("a3", "raw-a3.wav", None, "Três! Mais um ponto."),
    ("q4", "raw-q4.wav", None, "Qual é a capital do Brasil?"),
    ("a4", "raw-a4.wav", None, "Brasília! Mais um ponto."),
    ("finale", "raw-finale.wav", None, "Fechou o gabarito! Se você acertou tudo, são quatro pontos. Comenta sua pontuação e me segue pra revanche."),
]

FINALE_START = HOOK_FRAMES + ROUND_FRAMES * ROUND_COUNT


def start_frame(idx: int, vo_id: str) -> int:
    if vo_id == "hook":
        return 2
    if vo_id == "finale":
        return FINALE_START + 6
    round_i = (idx - 1) // 2
    base = HOOK_FRAMES + round_i * ROUND_FRAMES
    if vo_id.startswith("q"):
        return base + 3
    return base + REVEAL_LOCAL + 4


def compress(x, sr, thr_db=-20.0, ratio=3.0, attack=0.004, release=0.12):
    """Compressor simples com envelope attack/release — deixa a fala presente no celular."""
    env = np.abs(x)
    ea = np.exp(-1.0 / (sr * attack))
    er = np.exp(-1.0 / (sr * release))
    e = 0.0
    smooth = np.empty_like(env)
    for i in range(len(env)):
        v = env[i]
        coif = ea if v > e else er
        e = coif * e + (1 - coif) * v
        smooth[i] = e
    thr = 10 ** (thr_db / 20)
    gain = np.ones_like(env)
    mask = smooth > thr
    gain[mask] = (thr + (smooth[mask] - thr) / ratio) / smooth[mask]
    return x * gain


def clean(path: Path):
    x, sr = sf.read(path, always_2d=True)
    x = x.mean(axis=1)
    if sr != SR:
        n = int(round(len(x) * SR / sr))
        x = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)
    # high-pass 85 Hz
    sos = butter(2, 85, "high", fs=SR, output="sos")
    x = sosfilt(sos, x).astype(np.float32)
    # trim
    thr = 10 ** (-45 / 20) * (np.abs(x).max() + 1e-9)
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx):
        a = max(0, idx[0] - int(0.04 * SR))
        b = min(len(x), idx[-1] + int(0.10 * SR))
        x = x[a:b]
    # fade in/out curtos
    f = int(0.012 * SR)
    if len(x) > 2 * f:
        x[:f] *= np.linspace(0, 1, f)
        x[-f:] *= np.linspace(1, 0, f)
    x = x / (np.abs(x).max() + 1e-9)
    x = compress(x, SR)
    x = x / (np.abs(x).max() + 1e-9) * 0.92
    return x


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    entries = []
    for i, (vo_id, raw, frame, text) in enumerate(PLAN):
        x = clean(SRC / raw)
        sf.write(OUT / f"{vo_id}.wav", x, SR, subtype="PCM_16")
        dur_frames = math.ceil(len(x) / SR * FPS) + 1
        start = start_frame(i, vo_id) if frame is None else frame
        entries.append(
            {
                "id": vo_id,
                "src": f"audio/vo/clips/{vo_id}.wav",
                "startFrame": start,
                "durationInFrames": dur_frames,
                "text": text,
            }
        )
        print(f"{vo_id:7s} {len(x)/SR:5.2f}s {dur_frames:4d}f  start {start:5d}  end {start+dur_frames:5d}")

    # checagem de sobreposição e de folga
    entries.sort(key=lambda e: e["startFrame"])
    for a, b in zip(entries, entries[1:]):
        gap = b["startFrame"] - (a["startFrame"] + a["durationInFrames"])
        flag = "OK" if gap >= 0 else "SOBREPOSTO"
        print(f"  {a['id']:7s} -> {b['id']:7s} folga {gap:4d}f {flag}")

    (ROOT / "src" / "data" / "narration.json").write_text(
        json.dumps(entries, ensure_ascii=False, indent=2) + "\n"
    )
    print("narration.json ok")


if __name__ == "__main__":
    main()
