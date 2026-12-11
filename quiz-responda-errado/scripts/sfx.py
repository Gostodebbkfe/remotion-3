"""Efeitos sonoros do quiz (sintetizados, sem samples).

Uso: python scripts/sfx.py -> public/audio/sfx/*.wav
"""

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "sfx"
SR = 48000
rng = np.random.default_rng(77)


def tt(d):
    return np.arange(int(d * SR)) / SR


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x)


def save(name, x, peak=0.8):
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    OUT.mkdir(parents=True, exist_ok=True)
    sf.write(OUT / f"{name}.wav", x.astype(np.float32), SR, subtype="PCM_16")
    print(name, f"{len(x)/SR:.2f}s")


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# 1. pop de opção entrando
t = tt(0.16)
f = 320 + 520 * np.exp(-t / 0.045)
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.05)
pop += hp(rng.normal(0, 1, len(t)), 3000) * np.exp(-t / 0.008) * 0.25
save("pop", pop, 0.6)

# 2. tick do contador (woodblock)
t = tt(0.12)
tick = np.sin(2 * np.pi * 1180 * t) * np.exp(-t / 0.016)
tick += np.sin(2 * np.pi * 2360 * t) * np.exp(-t / 0.008) * 0.4
tick += bp(rng.normal(0, 1, len(t)), 2200, 5200) * np.exp(-t / 0.006) * 0.3
save("tick", tick, 0.55)

# 3. buzzer de revelação (errou / certo = 0 ponto)
d = 0.55
t = tt(d)
saw = 2 * ((t * 155) % 1) - 1
saw2 = 2 * ((t * 233) % 1) - 1
buzz = lp(saw + 0.6 * saw2, 2400)
buzz *= np.minimum(1, t / 0.01) * np.clip((d - t) / 0.06, 0, 1)
buzz = np.tanh(buzz * 2.2) * 0.5
# queda de tom no fim
drop = np.exp(-t / 0.5) * 0.5 * np.sin(2 * np.pi * 90 * t)
save("buzzer", buzz + drop, 0.62)

# 4. ding de resposta certa (sino)
def bell(freq, dur, decay=0.5):
    t = tt(dur)
    x = np.zeros_like(t)
    for k, a in ((1, 1.0), (2.0, 0.35), (3.0, 0.16), (4.2, 0.08), (5.4, 0.04)):
        x += a * np.sin(2 * np.pi * freq * k * t)
    return x * np.exp(-t / decay)


t = tt(1.5)
ding = bell(1046.5, 1.5, 0.42) * 0.8
ding += np.roll(bell(1568.0, 1.5, 0.3), int(0.06 * SR)) * 0.6
ding += np.roll(bell(2093.0, 1.5, 0.22), int(0.11 * SR)) * 0.35
save("ding", ding / 2, 0.72)

# 5. swoosh de corte
d = 0.42
t = tt(d)
n = rng.normal(0, 1, len(t))
out = np.zeros_like(n)
for b in range(0, len(n), 256):
    p = b / len(n)
    c = 500 + 5000 * p
    out[b : b + 256] = bp(n[b : b + 256], c * 0.7, c * 1.6)
out *= np.exp(-((t - d * 0.55) ** 2) / (2 * (d * 0.2) ** 2))
save("swoosh", out, 0.5)

# 6. impact/stamp do banner
d = 0.9
t = tt(d)
f = 40 + 90 * np.exp(-t / 0.09)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.3)
noise = lp(rng.normal(0, 1, len(t)), 1400) * np.exp(-t / 0.1) * 0.7
save("stamp", boom + noise, 0.75)

# 7. contagem final (subida curta)
d = 1.2
t = tt(d)
x = np.zeros_like(t)
for i, nt in enumerate([69, 72, 76, 81]):
    s = int(i * 0.1 * SR)
    e = min(len(t), s + int(0.9 * SR))
    tt2 = np.arange(e - s) / SR
    x[s:e] += np.sin(2 * np.pi * hz(nt) * tt2) * np.exp(-tt2 / 0.3) * 0.4
save("score", x, 0.55)

# 8. silêncio de tensão antes da revelação (riser curto)
d = 1.0
t = tt(d)
n = rng.normal(0, 1, len(t))
out = np.zeros_like(n)
for b in range(0, len(n), 256):
    p = b / len(n)
    c = 400 + 3200 * p
    out[b : b + 256] = bp(n[b : b + 256], c * 0.8, c * 1.4)
out *= (t / d) ** 1.8
save("riser", out, 0.45)
