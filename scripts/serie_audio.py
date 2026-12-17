"""Áudio do EP01 — ambência, efeitos e trilha (100% procedural, sem samples).

Uso (na raiz do repositório):
    python3 scripts/serie_audio.py

Saídas:
    public/audio/ambience/bed.wav      82 s — cama contínua (room tone + vento + zumbido)
    public/audio/sfx/*.wav             efeitos do roteiro (one-shots)
    public/audio/music/drone.wav       24 s — drone de suspense (entra na cena 5)
"""

import math
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
rng = np.random.default_rng(20261215)


def tt(d):
    return np.arange(int(d * SR)) / SR


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x)


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)


def env(d, a, r):
    t = tt(d)
    return np.minimum(1.0, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1)


def save(path, x, peak=0.89):
    path.parent.mkdir(parents=True, exist_ok=True)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    sf.write(path, x.astype(np.float32), SR, subtype="PCM_16")
    print(f"{path.relative_to(ROOT)}  {len(x)/SR:.2f}s  peak {20*math.log10(np.max(np.abs(x))+1e-12):.1f} dBFS")


def stereo(mono, delay_s=0.011):
    d = int(delay_s * SR)
    right = np.concatenate([np.zeros(d), mono[:-d]]) if d < len(mono) else mono.copy()
    return np.stack([mono, 0.92 * right + 0.08 * mono], axis=1)


def echo(x, taps=((0.13, 0.38), (0.27, 0.22), (0.41, 0.12))):
    out = x.copy()
    for dt, g in taps:
        d = int(dt * SR)
        if d < len(out):
            out[d:] += x[: len(out) - d] * g
    return out


def brown(n):
    w = rng.standard_normal(n)
    b = np.cumsum(w)
    b -= np.mean(b)
    return b / (np.max(np.abs(b)) + 1e-9)


# ---------------------------------------------------------------- ambience
def bed(dur=82.0):
    n = int(dur * SR)
    t = tt(dur)
    wind = lp(brown(n), 380) * (0.55 + 0.30 * np.sin(2 * np.pi * 0.05 * t + 1.2)
                                + 0.15 * np.sin(2 * np.pi * 0.013 * t))
    hiss = bp(rng.standard_normal(n), 600, 2400) * (0.10 + 0.06 * np.sin(2 * np.pi * 0.03 * t))
    hum = np.sin(2 * np.pi * 60 * t) * 0.035 + np.sin(2 * np.pi * 120 * t) * 0.015
    hum *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t)
    x = 0.9 * wind + 0.5 * hiss + hum
    x *= env(dur, 1.5, 2.0)
    return stereo(x)


# ---------------------------------------------------------------- one-shots
def estalo():
    d = 0.5
    n = int(d * SR)
    knock = lp(rng.standard_normal(n), 900) * env(d, 0.004, 0.35)
    thump = np.sin(2 * np.pi * 70 * tt(d)) * env(d, 0.006, 0.28) * 0.8
    return echo(knock * 0.7 + thump)


def alarme_tones(d=3.0, stop_at=None):
    t = tt(d)
    tone = np.where((t % 0.7) < 0.35, 475.0, 620.0)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(tone) / SR)) * 0.5
    x = lp(x, 950) * env(d, 0.05, 0.6)
    x = echo(x, taps=((0.17, 0.45), (0.34, 0.25), (0.55, 0.13)))
    if stop_at is not None:
        cut = int(stop_at * SR)
        x[cut:] = 0.0
        x[cut - 240 : cut] *= np.linspace(1, 0, 240)
    return x * 0.8


def vidro():
    d = 2.0
    n = int(d * SR)
    crash = bp(rng.standard_normal(n), 2400, 7000) * env(d, 0.003, 0.9)
    ring = np.zeros(n)
    for f, g, dec in ((3150, 0.5, 0.5), (4720, 0.35, 0.38), (5910, 0.25, 0.3)):
        ring += np.sin(2 * np.pi * f * tt(d)) * env(d, 0.004, dec) * g
    x = lp(crash + ring * 0.6, 6500)
    x = echo(x, taps=((0.19, 0.4), (0.38, 0.2)))
    return x


def metal():
    d = 1.6
    n = int(d * SR)
    hit = bp(rng.standard_normal(n), 900, 3500) * env(d, 0.004, 0.25)
    ring = np.zeros(n)
    for f, g in ((217, 0.6), (316, 0.4), (523, 0.3), (819, 0.2)):
        ring += np.sin(2 * np.pi * f * tt(d)) * env(d, 0.005, 1.1) * g
    x = lp(hit * 0.8 + ring, 2800)
    return echo(x, taps=((0.21, 0.35), (0.44, 0.18)))


def passos(d=4.5, n_steps=6, step=0.62, fade="in"):
    out = np.zeros(int(d * SR))
    for i in range(n_steps):
        start = int((0.25 + i * step) * SR)
        sd = 0.16
        n = int(sd * SR)
        thump = np.sin(2 * np.pi * (95 - i * 3) * tt(sd)) * env(sd, 0.004, 0.11)
        scuff = lp(rng.standard_normal(n), 1400) * env(sd, 0.01, 0.10) * 0.5
        g = (i + 1) / n_steps if fade == "in" else 1.0 - 0.85 * i / n_steps
        seg = (thump + scuff) * g
        end = min(start + n, len(out))
        out[start:end] += seg[: end - start]
    out = lp(out, 2200)
    return echo(out, taps=((0.16, 0.18),))


def cortina():
    d = 0.7
    fabric = lp(rng.standard_normal(int(d * SR)), 1800) * env(d, 0.02, 0.4) * 0.6
    thump = np.sin(2 * np.pi * 85 * tt(d)) * env(d, 0.008, 0.3) * 0.9
    return fabric + thump


def respiracao():
    d = 6.0
    out = np.zeros(int(d * SR))
    for cyc in range(4):
        base = int(cyc * 1.5 * SR)
        for phase, dur, lo, hi in ((0.0, 0.55, 300, 950), (0.65, 0.75, 220, 750)):
            n = int(dur * SR)
            noise = bp(rng.standard_normal(n), lo, hi)
            e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.4
            seg = noise * e * (0.9 if phase == 0 else 0.7)
            end = min(base + int(phase * SR) + n, len(out))
            s0 = base + int(phase * SR)
            out[s0:end] += seg[: end - s0]
    return lp(out, 1600)


# ---------------------------------------------------------------- trilha
def drone(dur=24.0):
    t = tt(dur)
    x = np.zeros(len(t))
    for f, g in ((55.0, 1.0), (55.45, 0.9), (110.0, 0.45), (164.81, 0.22), (82.41, 0.3)):
        x += np.sin(2 * np.pi * f * t) * g
    lfo = 0.55 + 0.45 * np.sin(2 * np.pi * 0.07 * t - 1.4)
    x *= lfo
    texture = lp(brown(len(t)), 420) * 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.045 * t))
    air = bp(rng.standard_normal(len(t)), 900, 2600) * 0.05 * lfo
    x = x / 3.0 + texture + air
    x *= env(dur, 2.5, 3.0)
    return stereo(x, delay_s=0.017)


def main():
    save(ROOT / "public/audio/ambience/bed.wav", bed())
    save(ROOT / "public/audio/sfx/estalo.wav", estalo())
    save(ROOT / "public/audio/sfx/alarme-distante.wav", alarme_tones(3.0))
    save(ROOT / "public/audio/sfx/alarme-cortado.wav", alarme_tones(2.6, stop_at=1.15))
    save(ROOT / "public/audio/sfx/vidro-distante.wav", vidro())
    save(ROOT / "public/audio/sfx/metal-distante.wav", metal())
    save(ROOT / "public/audio/sfx/passos-calcada.wav", passos(4.5, 6, 0.62, "in"))
    save(ROOT / "public/audio/sfx/passos-correndo.wav", passos(4.0, 9, 0.30, "out"))
    save(ROOT / "public/audio/sfx/cortina-baque.wav", cortina())
    save(ROOT / "public/audio/sfx/respiracao.wav", respiracao())
    save(ROOT / "public/audio/music/drone.wav", drone())


if __name__ == "__main__":
    main()
