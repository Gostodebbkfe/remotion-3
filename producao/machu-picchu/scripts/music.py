"""Trilha do vídeo 9 — Machu Picchu (90 s, 84 bpm, pentatônica andina de ré: ré fá sol lá dó).
Quena (lead soprador), siku (pad de terças), charango (dedilhado) e bombo (pulso). Ducking sob a
narração (vo.json). Uso: python3 scripts/music.py -> public/audio/music.wav"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
ROOT = Path(__file__).resolve().parent.parent
DUR = 90.0
BPM = 84
BEAT = 60 / BPM
RNG = np.random.default_rng(7)

# pentatônica de ré (Hz)
D3, F3, G3, A3, C4 = 146.83, 174.61, 196.0, 220.0, 261.63
D4, F4, G4, A4, C5 = 293.66, 349.23, 392.0, 440.0, 523.25
D5, F5, G5, A5, C6 = 587.33, 698.46, 783.99, 880.0, 1046.5

N = int(DUR * SR)
t = np.arange(N) / SR
bus = np.zeros(N)


def place(sig, at, gain=1.0):
    i = int(at * SR)
    n = min(len(sig), N - i)
    if n > 0:
        bus[i : i + n] += sig[:n] * gain


def env_ar(d, a, r, curve=1.0):
    tt = np.arange(int(d * SR)) / SR
    e = np.minimum(tt / max(a, 1e-4), 1) * np.minimum((d - tt) / max(r, 1e-4), 1)
    return np.clip(e, 0, 1) ** curve


def quena(f, d, vib=5.2, breath=0.16):
    tt = np.arange(int(d * SR)) / SR
    ph = 2 * np.pi * f * tt + vib * 0.02 * np.sin(2 * np.pi * vib * tt)
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    x += breath * RNG.standard_normal(len(tt)) * (0.4 + 0.6 * np.sin(np.pi * np.clip(tt / d, 0, 1)))
    return x * env_ar(d, 0.06, 0.12, 0.8) * 0.32


def siku(f, d):
    tt = np.arange(int(d * SR)) / SR
    x = np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.003 * tt)
    x += 0.3 * np.sin(2 * np.pi * f * 2 * tt) * 0.4
    return x * env_ar(d, 0.25, 0.5, 0.9) * 0.11


def charango(f, d=0.5):
    tt = np.arange(int(d * SR)) / SR
    x = np.sign(np.sin(2 * np.pi * f * tt)) * 0.4 + np.sin(2 * np.pi * f * tt) * 0.6
    x += 0.25 * np.sin(2 * np.pi * f * 3 * tt)
    return x * np.exp(-tt * 9) * 0.14


def bombo(gain=1.0):
    d = 0.35
    tt = np.arange(int(d * SR)) / SR
    x = np.sin(2 * np.pi * (82 - 40 * np.clip(tt / 0.1, 0, 1)) * tt) * np.exp(-tt * 13)
    x += 0.3 * RNG.standard_normal(len(tt)) * np.exp(-tt * 60)
    return x * gain * 0.5


# ---------------------------------------------------------------- estrutura
# pad de abertura (névoa): terças longas siku
for at, f in ((0.0, D4), (0.0, F4), (4.0, C4), (4.0, D4), (8.0, A3), (8.0, C4)):
    place(siku(f, 5.5), at)

# tema A (quena): frases sobre o pulso
MELODY_A = [
    (0.0, D4, 1.0), (1.0, F4, 0.5), (1.5, G4, 0.5), (2.0, A4, 1.0), (3.0, G4, 1.0),
    (4.0, F4, 1.0), (5.0, D4, 1.0), (6.0, C4, 0.5), (6.5, D4, 1.5),
    (8.0, A4, 1.0), (9.0, C5, 0.5), (9.5, A4, 0.5), (10.0, G4, 1.0), (11.0, F4, 1.0),
    (12.0, D4, 2.0),
]
for at, f, d in MELODY_A:
    place(quena(f, d * BEAT * 1.9), 6.0 + at * BEAT * 1.9)

# charango dedilhado (arpejos) a partir de 20 s
CH = [D4, F4, A4, C5, A4, F4]
for k in range(int((DUR - 22) / (BEAT * 0.5))):
    at = 22 + k * BEAT * 0.5
    if at > DUR - 6:
        break
    f = CH[k % 6] * (2 if k % 16 >= 8 else 1)
    place(charango(f, 0.4), at, gain=0.55 + 0.25 * ((k // 8) % 2))

# bombo: pulso entra em 30 s, some no final
k = 0
while True:
    at = 30 + k * BEAT
    if at > DUR - 8:
        break
    place(bombo(1.0 if k % 4 else 1.35), at)
    k += 1

# tema B (resposta grave do siku + quena uma oitava acima) 46–70 s
MELODY_B = [
    (0.0, A4, 1.0), (1.0, C5, 1.0), (2.0, D5, 1.5), (3.5, C5, 0.5), (4.0, A4, 1.0),
    (5.0, G4, 1.0), (6.0, A4, 2.0), (8.0, F5, 1.0), (9.0, D5, 1.0), (10.0, C5, 1.0),
    (11.0, A4, 1.0), (12.0, G4, 2.0),
]
for at, f, d in MELODY_B:
    place(quena(f, d * BEAT * 1.9, vib=5.8), 46.0 + at * BEAT * 1.9)
    place(siku(f / 2, d * BEAT * 1.9 + 0.4), 46.0 + at * BEAT * 1.9)

# fecho: pad longo + eco de quena
for at, f in ((76.0, D4), (76.0, F4), (80.0, A3), (80.0, C4), (84.0, D4), (84.0, A4)):
    place(siku(f, 7.0), at)
place(quena(D5, 2.6, vib=4.6), 78.5, gain=0.7)
place(quena(A4, 3.2, vib=4.2), 83.0, gain=0.55)

# ---------------------------------------------------------------- ducking sob a narração
vo = json.loads((ROOT / "src" / "data" / "vo.json").read_text(encoding="utf-8"))
mask = np.zeros(N)
acc = 0.45  # FIRST_VO do prepare_vo_local / timing.ts
for key in ("s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"):
    line = vo.get(key)
    if not isinstance(line, dict):
        continue
    b = line["words"][-1]["end"]
    i0, i1 = int(max(0, acc - 0.15) * SR), int(min(DUR, acc + b + 0.25) * SR)
    mask[i0:i1] = 1
    acc += line["seconds"] + 0.45
# suaviza a máscara (janelas de 0,3 s)
k = int(0.3 * SR)
ker = np.hanning(k)
ker /= ker.sum()
mask = np.convolve(mask, ker, mode="same")
duck = 1 - 0.62 * mask
bus *= duck

# normaliza (RMS da trilha ~ -20 dBFS; o loudnorm final cuida do programa)
rms = np.sqrt(np.mean(bus**2)) or 1
bus *= 10 ** (-20 / 20) / rms
st = np.stack([bus * 0.98, bus * 1.02], axis=1)
sf.write(ROOT / "public" / "audio" / "music.wav", st, SR)
print("music.wav ok", DUR, "s · duck em", int(mask.sum() / SR), "s de fala")
