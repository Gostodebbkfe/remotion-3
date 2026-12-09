"""SFX do vídeo 9 (Machu Picchu): vento de crista, chuva, água (canal/fontes/drenos), pedra, sismo,
floresta, passos, cliques e badges. Tudo sintetizado (numpy/scipy), 48 kHz estéreo.
Uso: python3 scripts/sfx.py  ->  public/audio/sfx/<nome>.wav"""
from __future__ import annotations

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, filtfilt

SR = 48000
RNG = np.random.default_rng(9)
OUT = Path(__file__).resolve().parent.parent / "public" / "audio" / "sfx"
OUT.mkdir(parents=True, exist_ok=True)


def tt(d: float) -> np.ndarray:
    return np.arange(int(d * SR)) / SR


def lp(x, fc, order=2):
    b, a = butter(order, fc / (SR / 2), "low")
    return filtfilt(b, a, x)


def hp(x, fc, order=2):
    b, a = butter(order, fc / (SR / 2), "high")
    return filtfilt(b, a, x)


def bp(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], "band")
    return filtfilt(b, a, x)


def env(d, a, r, curve=1.0):
    t = tt(d)
    e = np.minimum(t / max(a, 1e-4), 1) * np.minimum((d - t) / max(r, 1e-4), 1)
    return np.clip(e, 0, 1) ** curve


def sweep_bp(x, centers, q=1.6, block=512):
    """Bandpass com centro variando no tempo (blocos de 512 amostras)."""
    out = np.zeros_like(x)
    n = len(x)
    for i in range(0, n, block):
        c = centers[min(i + block // 2, n - 1)]
        lo, hi = max(60.0, c / q), min(SR / 2 - 200, c * q)
        b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], "band")
        y = filtfilt(b, a, x)
        out[i : i + block] = y[i : i + block]
    return out


def noise(d):
    return RNG.standard_normal(int(d * SR))


def save(name, x, peak=0.89):
    x = np.asarray(x, dtype=float)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    m = np.max(np.abs(x)) or 1
    sf.write(OUT / f"{name}.wav", x * (peak / m), SR)
    print(f"  sfx/{name}.wav  {len(x) / SR:.2f}s")


def whoosh_soft(d=0.8):
    t = tt(d)
    x = sweep_bp(noise(d), 250 + 2200 * np.sin(np.pi * t / d) ** 2)
    return x * env(d, 0.25 * d, 0.35 * d)


def wind(d=3.5):
    t = tt(d)
    x = lp(noise(d), 420) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.31 * t + 1))
    x += 0.4 * lp(noise(d), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.17 * t))
    return x * env(d, 0.8, 1.0)


def rumble_low(d=1.6):
    t = tt(d)
    x = np.sin(2 * np.pi * 44 * t) + 0.6 * np.sin(2 * np.pi * 29 * t + 0.7)
    x *= 0.7 + 0.3 * np.sin(2 * np.pi * 7 * t)
    x += 0.5 * lp(noise(d), 120)
    return x * env(d, 0.2, 0.6)


def rain(d=3.0, gain=1.0):
    t = tt(d)
    x = hp(noise(d), 900) * 0.5
    x += bp(noise(d), 2500, 9000) * 0.35
    gate = RNG.random(int(d * 14) + 2) > 0.72
    drops = gate[(t * 14).astype(int)]
    x *= 0.75 + 0.25 * drops
    return x * env(d, 0.5, 0.7) * gain


def quake(d=2.6):
    t = tt(d)
    x = lp(noise(d), 95) * 1.2
    x += np.sin(2 * np.pi * (26 - 7 * t / d) * t) * 0.9
    x *= 0.7 + 0.3 * np.sin(2 * np.pi * 5.5 * t)
    for at in (0.05, 0.9, 1.7):  # estalos de rocha
        i = int(at * SR)
        n = min(int(0.06 * SR), len(x) - i)
        x[i : i + n] += hp(noise(0.06), 1500)[:n] * 0.8 * np.linspace(1, 0, n)
    return x * env(d, 0.15, 0.8)


def badge():
    d = 0.5
    t = tt(d)
    x = np.sin(2 * np.pi * 587.33 * t) * np.exp(-t * 14)
    x += 0.7 * np.sin(2 * np.pi * 880 * (t - 0.09)) * np.exp(-np.maximum(t - 0.09, 0) * 12) * (t > 0.09)
    x += 0.2 * hp(noise(d), 4000) * np.exp(-t * 60)
    return x * env(d, 0.005, 0.2)


def stone_set(d=0.5):
    t = tt(d)
    x = np.sin(2 * np.pi * (75 - 30 * np.clip(t / 0.12, 0, 1)) * t) * np.exp(-t * 16)
    x += 0.6 * bp(noise(d), 250, 900) * np.exp(-t * 22)
    return x * env(d, 0.004, 0.25)


def shimmer(d=1.2):
    t = tt(d)
    x = np.zeros_like(t)
    for i, f in enumerate((587.33, 698.46, 783.99, 880.0, 1046.5)):
        at = i * 0.14
        x += (t > at) * np.sin(2 * np.pi * f * (t - at)) * np.exp(-np.maximum(t - at, 0) * 6) * 0.5
        x += (t > at) * 0.2 * np.sin(2 * np.pi * f * 2 * (t - at)) * np.exp(-np.maximum(t - at, 0) * 9)
    return x * env(d, 0.02, 0.5)


def dig(d=0.7):
    t = tt(d)
    x = bp(noise(d), 400, 1600) * (0.6 + 0.4 * (np.sin(2 * np.pi * 11 * t) > 0))
    return x * env(d, 0.05, 0.25)


def slide(d=1.8):
    t = tt(d)
    x = sweep_bp(noise(d), 1400 - 1100 * np.clip(t / d, 0, 1))
    x += 0.7 * lp(noise(d), 140)
    return x * env(d, 0.3, 0.6)


def water_flow(d=2.5, hi=2400):
    t = tt(d)
    x = bp(noise(d), 500, hi)
    x *= 0.75 + 0.25 * np.sin(2 * np.pi * (9 + 3 * np.sin(2 * np.pi * 0.4 * t)) * t)
    return x * env(d, 0.35, 0.6)


def chisel(d=0.35):
    t = tt(d)
    x = hp(noise(d), 2500) * np.exp(-t * 90)
    x += 0.5 * np.sin(2 * np.pi * 2650 * t) * np.exp(-t * 55)
    x += 0.3 * np.sin(2 * np.pi * 3920 * t) * np.exp(-t * 70)
    return x * env(d, 0.002, 0.15)


def fountain(d=2.0):
    t = tt(d)
    x = water_flow(d, hi=4200)
    x += 0.25 * np.sin(2 * np.pi * 1750 * t + 2 * np.sin(2 * np.pi * 6 * t)) * 0.3
    return x * env(d, 0.3, 0.5)


def drain(d=1.4):
    t = tt(d)
    x = sweep_bp(noise(d), 1800 - 1300 * np.clip(t / d, 0, 1), q=1.8)
    x += 0.4 * np.sin(2 * np.pi * (300 - 180 * np.clip(t / d, 0, 1)) * t) * 0.4
    return x * env(d, 0.15, 0.5)


def storm(d=3.0):
    t = tt(d)
    x = rain(d, gain=1.5)
    x += 0.8 * lp(noise(d), 110) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * t))
    i = int(0.5 * SR)
    n = int(0.5 * SR)
    x[i : i + n] += lp(noise(0.5), 300)[:n] * np.linspace(1, 0, n) * 1.6
    return x * env(d, 0.4, 0.8)


def steps_away(d=2.2):
    x = np.zeros(int(d * SR))
    for i in range(6):
        at = int((0.1 + i * 0.34) * SR)
        n = int(0.12 * SR)
        g = 1.0 - i * 0.15
        step = lp(noise(0.12), 500 - i * 40) * np.exp(-tt(0.12) * 30) * g
        x[at : at + n] += step[: min(n, len(x) - at)]
    return x * env(d, 0.02, 0.5)


def birds(d=2.4):
    t = tt(d)
    x = np.zeros_like(t)
    for at, f0, f1 in ((0.1, 2600, 3800), (0.7, 3200, 2400), (1.3, 2800, 4100), (1.8, 3500, 2900)):
        m = (t > at) & (t < at + 0.28)
        f = f0 + (f1 - f0) * np.clip((t - at) / 0.28, 0, 1)
        x += m * np.sin(2 * np.pi * f * (t - at)) * 0.5 * np.sin(np.pi * np.clip((t - at) / 0.28, 0, 1))
    return x * env(d, 0.05, 0.6)


def leaves(d=1.6):
    t = tt(d)
    x = hp(noise(d), 2600) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.3 * t + 0.4))
    return x * env(d, 0.4, 0.6) * 0.7


def camera_click(d=0.3):
    x = np.zeros(int(d * SR))
    for at in (0.02, 0.16):
        i = int(at * SR)
        n = int(0.012 * SR)
        x[i : i + n] += hp(noise(0.012), 1800) * np.linspace(1, 0, n)
    return x


def crowd(d=2.5):
    t = tt(d)
    x = bp(noise(d), 250, 1100) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.7 * t + 1))
    x += 0.4 * bp(noise(d), 900, 2600) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.9 * t))
    return x * env(d, 0.6, 0.9) * 0.6


def final(d=2.2):
    t = tt(d)
    x = np.sin(2 * np.pi * 146.83 * t) * np.exp(-t * 3) * 0.8  # ré grave
    x += 0.6 * np.sin(2 * np.pi * 220 * t) * np.exp(-t * 3.4)
    x += 0.5 * np.sin(2 * np.pi * 293.66 * t) * np.exp(-t * 3.8)
    x += 0.35 * shimmer(d)
    x += 0.5 * lp(noise(d), 130) * np.exp(-t * 6)
    return x * env(d, 0.02, 0.9)


for fn in (whoosh_soft, wind, rumble_low, rain, quake, badge, stone_set, shimmer, dig, slide, water_flow, chisel, fountain, drain, storm, steps_away, birds, leaves, camera_click, crowd, final):
    save(fn.__name__.replace("_", "-"), fn())
print("sfx ok:", len(list(OUT.glob('*.wav'))), "wavs")
