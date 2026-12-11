"""Efeitos sonoros do Quiz do Senku (sintetizados, sem samples).

Uso: python3 scripts/sfx.py -> public/audio/sfx/*.wav
"""
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

OUT = Path(__file__).resolve().parent.parent / "public" / "audio" / "sfx"
SR = 48000
rng = np.random.default_rng(99)


def tt(d):
    return np.arange(int(d * SR)) / SR


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def save(name, x, peak=0.85):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    OUT.mkdir(parents=True, exist_ok=True)
    sf.write(OUT / f"{name}.wav", x.astype(np.float32), SR, subtype="PCM_16")
    print(f"{name:12s} {len(x)/SR:.2f}s")


# 1. clique do cronômetro
t = tt(0.09)
f = 1050 + 260 * np.exp(-t / 0.01)
tick = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.018)
tick += bp(rng.normal(0, 1, len(t)), 2500, 8000) * np.exp(-t / 0.004) * 0.4
save("tick", tick, 0.55)

# 2. clique urgente (últimos segundos)
t = tt(0.12)
f = 1500 + 300 * np.exp(-t / 0.01)
last = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03)
last += bp(rng.normal(0, 1, len(t)), 3000, 9000) * np.exp(-t / 0.006) * 0.5
save("tick-last", last, 0.7)

# 3. tempo esgotado (buzz curto) — o "som de erro"
t = tt(0.45)
buzz = np.sign(np.sin(2 * np.pi * 150 * t)) * 0.6 + np.sign(np.sin(2 * np.pi * 225 * t)) * 0.4
buzz = lp(buzz, 1400) * np.minimum(1, t / 0.005) * np.exp(-t / 0.18)
save("timeup", buzz, 0.6)

# 4. acerto (arpejo brilhante)
t_len = 0.7
acc = np.zeros(int(t_len * SR))
for i, n in enumerate([72, 76, 79, 84]):
    tt_i = tt(0.5)
    b = (
        np.sin(2 * np.pi * hz(n) * tt_i) * 0.6
        + np.sin(2 * np.pi * hz(n) * 2.01 * tt_i) * 0.25
        + np.sin(2 * np.pi * hz(n) * 3.0 * tt_i) * 0.1
    ) * np.exp(-tt_i / 0.16)
    at = int(i * 0.055 * SR)
    acc[at : at + len(b)] += b[: max(0, len(acc) - at)]
save("correct", acc, 0.75)

# 5. pop do cartão entrando
t = tt(0.16)
f = 300 + 700 * np.exp(-t / 0.04)
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.05)
save("pop", pop, 0.6)

# 6. whoosh de transição
t = tt(0.55)
n = rng.normal(0, 1, len(t))
fc = 2600 - 2000 * (t / 0.55)
w = np.zeros(len(t))
blk = 1024
for i in range(0, len(t) - blk, blk):
    w[i : i + blk] = bp(n[i : i + blk], max(200, fc[i] * 0.5), max(600, fc[i]))
w *= np.sin(np.pi * t / 0.55) ** 1.3
save("whoosh", w, 0.45)

# 7. selo da resposta
t = tt(0.5)
f = 90 * np.ones(len(t))
imp = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.10)
imp += bp(rng.normal(0, 1, len(t)), 900, 5000) * np.exp(-t / 0.02) * 0.6
save("stamp", imp, 0.7)

# 8. subida de nível (riser + impacto)
dur = 1.5
t = tt(dur)
n = rng.normal(0, 1, len(t))
r = np.zeros(len(t))
blk = 1024
for i in range(0, len(t) - blk, blk):
    fc = 300 + 5000 * (i / len(t)) ** 2
    r[i : i + blk] = bp(n[i : i + blk], fc, fc * 2.4)
r *= (t / dur) ** 1.7
tail = tt(0.9)
boom = np.sin(2 * np.pi * (70 + 40 * np.exp(-tail / 0.05)) * tail) * np.exp(-tail / 0.22)
out = np.zeros(int((dur + 0.9) * SR))
out[: len(r)] += r * 0.55
at = int(dur * SR)
out[at : at + len(boom)] += boom * 0.85
save("stinger", out, 0.85)

# 9. vitória (fanfarra curta)
notes = [(60, 0.0), (64, 0.11), (67, 0.22), (72, 0.33), (76, 0.47), (79, 0.60)]
v = np.zeros(int(2.4 * SR))
for n, at in notes:
    d = 0.9
    tt_i = tt(d)
    b = (
        np.sin(2 * np.pi * hz(n) * tt_i) * 0.5
        + np.sign(np.sin(2 * np.pi * hz(n) * tt_i)) * 0.25
        + np.sin(2 * np.pi * hz(n) * 2 * tt_i) * 0.18
    ) * np.exp(-tt_i / 0.30)
    i = int(at * SR)
    v[i : i + len(b)] += b[: max(0, len(v) - i)]
tt_c = tt(2.0)
crash = hp(rng.normal(0, 1, len(tt_c)), 4000) * np.exp(-tt_c / 0.5) * 0.35
v[int(0.33 * SR) : int(0.33 * SR) + len(crash)] += crash
save("victory", v, 0.8)

# 10. bolinha do progresso
t = tt(0.1)
f = 800 + 900 * np.exp(-t / 0.025)
dot = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03)
save("dot", dot, 0.5)
