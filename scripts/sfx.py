"""Efeitos sonoros originais, sintetizados (sem samples).

Gera em audio/sfx/:
  snow-whoosh.wav  vento suave com flocos (transicao)
  sleigh-zoom.wav  passagem de treno veloz
  magic-chime.wav  brilho magico (presente aparece)
  gift-pop.wav     brilho curto ao entregar o presente
  joy-bell.wav     sino grande do "Feliz Natal"
  sparkle.wav      faisca curta para palavras-chave

Uso: python scripts/sfx.py
"""

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "sfx"
SR = 48000
rng = np.random.default_rng(7)


def tt(d):
    return np.arange(int(d * SR)) / SR


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)


def stereo(x, p=0.0):
    if np.ndim(x) == 2:
        return x
    return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], axis=1)


def reverb(x, decay=0.9, damp=7000):
    t = tt(1.8)
    h = rng.standard_normal((len(t), 2)) * np.exp(-t / decay)[:, None]
    h = lp(h, damp)
    h[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
    h /= np.sqrt(np.sum(h**2))
    return np.stack([fftconvolve(x[:, c], h[:, c])[: len(x)] for c in range(2)], axis=1)


def save(name, x, peak=0.85):
    x = stereo(x)
    x = x / max(1e-9, np.max(np.abs(x))) * peak
    OUT.mkdir(parents=True, exist_ok=True)
    sf.write(OUT / f"{name}.wav", x.astype(np.float32), SR)
    print(f"{name:14s} {len(x)/SR:.2f}s")


def snow_whoosh(d=1.5):
    t = tt(d)
    p = t / d
    n = rng.standard_normal((len(t), 2))
    # varredura de filtro por blocos (vento que abre e fecha)
    out = np.zeros_like(n)
    block = 1024
    for b in range(0, len(t), block):
        fc = float(np.clip(400 + 3000 * p[min(b, len(p) - 1)], 80, SR * 0.4))
        sos = butter(2, fc, "low", fs=SR, output="sos")
        out[b : b + block] = sosfilt(sos, n[b : b + block], axis=0)
    env = np.sin(np.pi * p) ** 1.5
    return (out * env[:, None] + n * 0.05 * env[:, None]) * 0.6


def sleigh_zoom(d=1.2):
    t = tt(d)
    p = t / d
    # jingles rapidos que aceleram e passam de um lado ao outro
    out = np.zeros((len(t), 2))
    times = np.sort(rng.random(26) ** 1.6) * d
    for i, t0 in enumerate(times):
        idx = int(t0 * SR)
        seg_t = t[idx:]
        jingle = (
            np.sin(2 * np.pi * 4200 * seg_t) * 0.5 + np.sin(2 * np.pi * 6100 * seg_t) * 0.35
        ) * np.exp(-seg_t / 0.045)
        pan = -0.8 + 1.6 * (t0 / d)
        out[idx:] += stereo(jingle, pan)[: len(seg_t)]
    # vento da passagem
    wind = bp(rng.standard_normal((len(t), 2)), 300, 2600) * (np.sin(np.pi * p) ** 2)[:, None]
    return out * 0.5 + wind * 0.5


def magic_chime(d=1.9):
    t = tt(d)
    out = np.zeros(len(t))
    for k, m in enumerate([84, 88, 91, 96, 100, 103]):
        start = int((0.05 * k) * SR)
        seg_t = t[start:]
        out[start:] += np.sin(2 * np.pi * hz(m) * seg_t) * np.exp(-seg_t / (0.7 - 0.08 * k)) * 0.22
        out[start:] += np.sin(2 * np.pi * hz(m) * 2.01 * seg_t) * np.exp(-seg_t / 0.2) * 0.08
    air = hp(rng.standard_normal(len(t)), 6000) * np.exp(-t / 0.25) * 0.05
    return stereo(out + air, 0.25)


def gift_pop(d=0.7):
    t = tt(d)
    click = np.sin(2 * np.pi * np.cumsum(900 + 500 * np.exp(-t / 0.01)) / SR) * np.exp(-t / 0.05)
    sparkle = hp(rng.standard_normal(len(t)), 5000) * np.exp(-t / 0.12) * 0.4
    bell = np.sin(2 * np.pi * hz(93) * t) * np.exp(-t / 0.25) * 0.3
    return stereo(click * 0.5 + sparkle + bell, -0.15)


def joy_bell(d=2.4):
    t = tt(d)
    f = hz(74)
    partials = [(1.0, 1.0, 1.5), (2.0, 0.5, 0.9), (2.98, 0.3, 0.6), (4.2, 0.18, 0.35), (5.4, 0.1, 0.25)]
    y = np.zeros(len(t))
    for mult, amp, decay in partials:
        y += np.sin(2 * np.pi * f * mult * t) * amp * np.exp(-t / decay)
    strike = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.02) * 0.3
    return stereo(y * 0.35 + strike, 0.0)


def sparkle(d=0.5):
    t = tt(d)
    out = np.zeros(len(t))
    for k, m in enumerate([96, 100, 103]):
        start = int(0.03 * k * SR)
        seg_t = t[start:]
        out[start:] += np.sin(2 * np.pi * hz(m) * seg_t) * np.exp(-seg_t / 0.12) * 0.3
    return stereo(out, 0.3)


if __name__ == "__main__":
    save("snow-whoosh", reverb(snow_whoosh(1.5), 0.8) * 0.8 + snow_whoosh(1.5) * 0.4)
    save("sleigh-zoom", reverb(sleigh_zoom(1.2), 0.6) * 0.5 + sleigh_zoom(1.2) * 0.65)
    save("magic-chime", reverb(magic_chime(1.9), 1.1) * 0.7 + magic_chime(1.9) * 0.5)
    save("gift-pop", gift_pop(0.7))
    save("joy-bell", reverb(joy_bell(2.4), 1.2) * 0.6 + joy_bell(2.4) * 0.6)
    save("sparkle", sparkle(0.5))
