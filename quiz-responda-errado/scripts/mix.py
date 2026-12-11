"""Monta a trilha final do vídeo (música + efeitos + narração) com ducking.

Espelha a timeline de src/Quiz.tsx, mas com o mix controlado em código para
permitir ajustes finos sem re-renderizar o vídeo.

Uso:
    python scripts/mix.py out/mix.wav
"""

import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
FPS = 30

HOOK_FRAMES = 164
ROUND_FRAMES = 210
ROUND_COUNT = 4
FINALE_FRAMES = 240
TOTAL_FRAMES = HOOK_FRAMES + ROUND_FRAMES * ROUND_COUNT + FINALE_FRAMES

LOCAL = {"options": 8, "countdown": 55, "reveal": 145, "banner": 157}

BASE = 0.62
DUCK_TO = 0.22
VO_GAIN = 1.0


def load(path, n):
    x, sr = sf.read(path, always_2d=True)
    if sr != SR:
        idx = np.linspace(0, len(x) - 1, int(len(x) * SR / sr))
        x = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], axis=1)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    if len(x) < n:
        x = np.pad(x, ((0, n - len(x)), (0, 0)))
    return x[:n]


def main(out_path):
    n = int(round(TOTAL_FRAMES / FPS * SR))
    music = load(ROOT / "public/audio/music.wav", n)

    def sfx(name):
        return load(ROOT / f"public/audio/sfx/{name}.wav", int(SR * 2.5))

    cues = []  # (frame, nome, ganho)

    def place(frame, name, gain):
        cues.append((frame, name, gain))

    for i in range(ROUND_COUNT):
        rs = HOOK_FRAMES + i * ROUND_FRAMES
        for k in range(3):
            place(rs + LOCAL["options"] + k * 7, "pop", 0.38)
        for k in range(3):
            place(rs + LOCAL["countdown"] + k * 30, "tick", 0.34)
        place(rs + LOCAL["reveal"], "buzzer", 0.42)
        place(rs + LOCAL["reveal"] + 2, "ding", 0.26)
        place(rs + LOCAL["banner"], "stamp", 0.42)

    fin = HOOK_FRAMES + ROUND_COUNT * ROUND_FRAMES
    place(fin - 42, "riser", 0.4)
    place(fin, "stamp", 0.5)
    place(fin + 2, "score", 0.34)

    vo = json.loads((ROOT / "src/data/narration.json").read_text())

    # --- fala
    voice = np.zeros((n, 2))
    for clip in vo:
        path = ROOT / "public" / clip["src"]
        data, _ = sf.read(path, always_2d=True)
        if data.shape[1] == 1:
            data = np.repeat(data, 2, axis=1)
        start = int(round(clip["startFrame"] / FPS * SR))
        end = min(n, start + len(data))
        voice[start:end] += data[: end - start] * VO_GAIN

    # --- ducking da trilha (ataque 3f, release 9f), igual ao Quiz.tsx
    duck = np.zeros(n)
    for clip in vo:
        s = clip["startFrame"]
        d = clip["durationInFrames"]
        a0, a1 = int((s - 3) / FPS * SR), int((s + 2) / FPS * SR)
        r0, r1 = int((s + d) / FPS * SR), int((s + d + 9) / FPS * SR)
        seg = np.zeros(n)
        a0, a1, r0, r1 = max(0, a0), max(0, a1), max(0, r0), max(0, r1)
        if a1 > a0:
            seg[a0:a1] = np.linspace(0, 1, a1 - a0)
        seg[a1:r0] = 1
        if r1 > r0:
            seg[r0:r1] = np.linspace(1, 0, r1 - r0)
        duck = np.maximum(duck, seg)

    gain = BASE + (DUCK_TO - BASE) * duck
    mix = music * gain[:, None]

    # --- efeitos
    for frame, name, g in cues:
        sig = sfx(name)
        start = int(round(frame / FPS * SR))
        end = min(n, start + len(sig))
        if start < n:
            mix[start:end] += sig[: end - start] * g

    mix += voice

    # --- master: soft clip + normalização de pico
    peak = np.max(np.abs(mix))
    mix = np.tanh(mix / max(peak, 1e-9) * 1.1) / np.tanh(1.1)
    mix *= 0.89
    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out_path, mix.astype(np.float32), SR, subtype="PCM_24")
    print(f"{out_path} {len(mix)/SR:.2f}s peak {20*np.log10(np.abs(mix).max()):.2f} dB")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "out/mix.wav")
