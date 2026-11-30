"""Trilha original de Natal (20 s) — tudo sintetizado por código, sem samples.
Instrumentos: celesta, sinos de trenó, pad de cordas, baixo, bumbo suave, chocalho.

Arranjo em 4 seções que acompanham as cenas do vídeo:
  0,0 s  introdução mágica (flocos, celesta)
  3,6 s  o Papai Noel aparece (tema entra, sinos leves)
  7,6 s  o passeio de trenó (groove de sinos + baixo)
 12,4 s  a entrega do presente (clímax, sinos abertos)
 16,2 s  "Feliz Natal" (resolução em D add9, sino final)

Uso:  python scripts/music.py   ->  audio/music.wav
"""

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parent.parent

import argparse

_ap = argparse.ArgumentParser()
_ap.add_argument("--dur", type=float, default=20.0, help="duracao em segundos")
_ap.add_argument("--cuts", type=str, default="0,3.6,7.6,12.4,16.2,20", help="cortes das cenas (s)")
_ap.add_argument("--out", type=str, default="public/audio/music.wav")
_args = _ap.parse_args()

OUT = ROOT / _args.out

SR = 48000
DUR = _args.dur
N = int(SR * DUR)
BPM = 104
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(2024)

# cortes das cenas (segundos) — vem de --cuts
S = [float(v) for v in _args.cuts.split(",")]
assert len(S) == 6, "informe 6 cortes"

# acordes em D maior
CH = {
    "D": [50, 57, 62, 66],
    "Bm": [47, 54, 59, 62],
    "G": [43, 50, 55, 59],
    "A": [45, 52, 57, 61],
    "Dadd9": [50, 57, 62, 66, 69],
}
ROOT_NOTE = {"D": 38, "Bm": 35, "G": 31, "A": 33}
PROG = ["D", "Bm", "G", "A"]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def stereo(x, p=0.0):
    if np.ndim(x) == 2:
        return x
    return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], axis=1)


def place(bus, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(bus) or i < 0:
        return
    if sig.ndim == 1:
        sig = stereo(sig)
    j = min(i + len(sig), len(bus))
    bus[i:j] += sig[: j - i] * gain


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)


def env(d, a, r):
    t = tt(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1)


def ir(length, decay, damp=6500):
    t = tt(length)
    h = rng.standard_normal((len(t), 2)) * np.exp(-t / decay)[:, None]
    h = lp(h, damp)
    h[: int(0.015 * SR)] *= np.linspace(0, 1, int(0.015 * SR))[:, None]
    return h / np.sqrt(np.sum(h**2))


def verb(x, h):
    return np.stack([fftconvolve(x[:, c], h[:, c])[: len(x)] for c in range(2)], axis=1)


# ---------------------------------------------------------------- instrumentos
def celesta(m, d=1.1, gain=1.0):
    t = tt(d)
    f = hz(m)
    y = (
        np.sin(2 * np.pi * f * t) * np.exp(-t / 0.42)
        + 0.30 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.18)
        + 0.12 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t / 0.10)
        + 0.05 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.05)
    )
    return y * (1 - np.exp(-t / 0.002)) * 0.30 * gain


def sleighbell(d=0.30, gain=1.0):
    """grupo de pequenos impactos de metal: o classico 'tlin-tlin' do treno."""
    t = tt(d)
    n = rng.standard_normal(len(t))
    hit = np.zeros(len(t))
    for offset in (0.0, 0.021, 0.043, 0.066, 0.092):
        i = int(offset * SR)
        tt_local = t[i:]
        hit[i:] += np.exp(-tt_local / 0.055) * (0.6 + 0.4 * rng.random())
    y = bp(n, 3200, 12000) * hit
    ring = np.sin(2 * np.pi * 5300 * t) * np.exp(-t / 0.05) * 0.25
    ring += np.sin(2 * np.pi * 7700 * t) * np.exp(-t / 0.04) * 0.18
    return (y + bp(ring, 2500, 12000)) * 0.34 * gain


def pad(chord, d, cutoff=1600, gain=1.0):
    out = np.zeros((int(d * SR), 2))
    t = tt(d)
    for i, m in enumerate(chord):
        for v in (-0.07, 0.07):
            f = hz(m + v)
            phase = (rng.random() + t * f) % 1.0
            out += stereo((2 * phase - 1) * 0.5, -0.55 + 1.1 * i / max(1, len(chord) - 1))
    out = lp(out / (2 * len(chord)), cutoff)
    e = np.minimum(1, t / 0.55) * np.clip((d - t) / 0.9, 0, 1)
    return out * e[:, None] * gain


def bass(m, d):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * f * 2 * t)
    return np.tanh(y * 1.2) * env(d, 0.01, 0.16) * 0.42


def kick(g=1.0):
    t = tt(0.35)
    f = 46 + 90 * np.exp(-t / 0.035)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    return np.tanh(y * 1.4) * 0.55 * g


def shaker():
    t = tt(0.07)
    return hp(rng.standard_normal(len(t)), 7000, 4) * np.exp(-t / 0.02) * 0.22


def shimmer(d=1.6, gain=1.0):
    """brilho magico de flocos de neve."""
    t = tt(d)
    out = np.zeros(len(t))
    for k, m in enumerate([86, 90, 93, 98, 102]):
        f = hz(m)
        start = int((0.02 * k + 0.01 * rng.random()) * SR)
        seg = np.sin(2 * np.pi * f * (t[start:] - t[start])) * np.exp(-(t[start:] - t[start]) / (0.5 - 0.06 * k))
        out[start:] += seg * 0.12
    air = hp(rng.standard_normal(len(t)), 5000) * np.exp(-t / 0.3) * 0.05
    return (out + air) * gain


def soft_hit(size=1.0):
    t = tt(1.8)
    boom = np.sin(2 * np.pi * np.cumsum(44 + 60 * np.exp(-t / 0.07)) / SR) * np.exp(-t / (0.45 * size))
    air = lp(rng.standard_normal(len(t)), 2200) * np.exp(-t / 0.1) * 0.22
    return np.tanh((boom + air) * 1.1) * 0.5


def riser(d):
    t = tt(d)
    p = t / d
    n = hp(rng.standard_normal((len(t), 2)), 500)
    tone = np.sin(2 * np.pi * np.cumsum(196 * 2 ** (p * 2)) / SR) * 0.12
    ramp = (p**2)[:, None]
    return (n * ramp * 0.22 + np.stack([tone, tone], axis=1) * ramp) * 0.7


# ---------------------------------------------------------------- arranjo
pads = np.zeros((N, 2))
leads = np.zeros((N, 2))
low = np.zeros((N, 2))
drums = np.zeros((N, 2))
fx = np.zeros((N, 2))
kicks = []

MELODY = [
    # (tempo, midi) — tema original de 4 compassos, repetido uma oitava acima
    (0.00, 69), (0.58, 66), (0.87, 69), (1.15, 74),
    (1.73, 71), (2.02, 69), (2.31, 71), (2.60, 74),
    (3.17, 67), (3.46, 71), (3.75, 74), (4.04, 79),
    (4.61, 69), (4.90, 73), (5.19, 76), (5.48, 81),
]


def section_pads(start, end, prog, cutoff, gain):
    t0 = start
    while t0 < end - 0.05:
        idx = int((t0 - start) // BAR) % len(prog)
        d = min(BAR, end - t0)
        place(pads, pad(CH[prog[idx]], d + 0.7, cutoff, gain), t0, 1.0)
        t0 += BAR


def basses(start, end, pattern, gain, step=None):
    step = step or BEAT / 2
    for t0 in np.arange(start, end - 0.02, step):
        k = int(round((t0 - start) / step))
        if not pattern[k % len(pattern)]:
            continue
        idx = int((t0 - start) // BAR) % len(PROG)
        place(low, stereo(bass(ROOT_NOTE[PROG[idx]], step * 0.9)), t0, gain)


def bells(start, end, step, gain, jitter=0.0):
    for i, t0 in enumerate(np.arange(start, end - 0.02, step)):
        place(drums, stereo(sleighbell(0.26, 1.0), 0.25 if i % 2 else -0.25), t0 + jitter * rng.random(), gain)


def groove(start, end, kick_g, hat_g, bell_g):
    for i, t0 in enumerate(np.arange(start, end - 0.02, BEAT)):
        if i % 2 == 0 and kick_g > 0:
            place(drums, kick(kick_g), t0, 1.0)
            kicks.append((t0, kick_g))
        for sub in (0.0, 0.5):
            place(drums, stereo(shaker(), 0.3 if sub else -0.2), t0 + sub * BEAT, hat_g * (1.0 if sub else 0.55))
        if bell_g > 0:
            place(drums, stereo(sleighbell(0.26, 1.0), 0.2 if i % 2 else -0.2), t0 + BEAT * 0.5, bell_g)


# 1) introducao magica: celesta solta, pad suave, flocos
section_pads(S[0], S[1], ["D"], 900, 0.55)
for t0, m in [(0.12, 74), (0.34, 78), (0.58, 81), (1.10, 86), (1.62, 81), (2.10, 78), (2.60, 74), (3.05, 78)]:
    place(leads, stereo(celesta(m, 1.6), 0.35 if int(t0 * 10) % 2 else -0.35), t0, 0.5)
place(fx, stereo(shimmer(1.5), 0.2), 0.1, 0.55)
place(fx, stereo(riser(1.2), 0.0), max(0.0, S[1] - 1.2), 0.20)

# 2) o Papai Noel aparece: tema no sino + sinos de treno leves
section_pads(S[1], S[2], ["D", "Bm"], 1500, 0.65)
bells(S[1], S[2], BEAT, 0.34)
basses(S[1], S[2], [1, 0, 0, 1, 0, 0, 1, 0], 0.42)
for k, (t0, m) in enumerate(MELODY[:8]):
    place(leads, stereo(celesta(m, 1.4), -0.4 + 0.1 * (k % 4)), S[1] + 0.10 + t0 * 0.62, 0.55)
    place(leads, stereo(celesta(m - 12, 1.2), 0.3), S[1] + 0.10 + t0 * 0.62, 0.22)

# 3) passeio de treno: groove, sinos em 8os, baixo pulsante
section_pads(S[2], S[3], PROG, 1800, 0.60)
groove(S[2], S[3] - 0.15, 0.55, 0.75, 0.34)
basses(S[2], S[3], [1, 0, 1, 1, 0, 1, 1, 0], 0.5)
for k in range(8):
    t0 = S[2] + 0.08 + k * BEAT * 1.0
    if t0 > S[3] - 0.2:
        break
    m = [74, 78, 81, 78, 76, 81, 78, 74][k]
    place(leads, stereo(celesta(m, 1.2), -0.45 + 0.13 * (k % 4)), t0, 0.45)
place(fx, stereo(riser(1.0), 0.4), S[3] - 1.0, 0.26)

# 4) entrega do presente: climax alegre
place(fx, stereo(soft_hit(1.0)), S[3], 0.55)
section_pads(S[3], S[4], ["G", "A", "D"], 2400, 0.7)
groove(S[3], S[4] - 0.2, 0.6, 0.8, 0.4)
basses(S[3], S[4], [1, 1, 0, 1, 1, 0, 1, 1], 0.55)
for t0, m in [(0.0, 86), (0.29, 83), (0.58, 86), (0.87, 90), (1.44, 81), (1.73, 85), (2.02, 88), (2.31, 93)]:
    place(leads, stereo(celesta(m, 1.5), 0.2 if int(t0 * 3) % 2 else -0.2), S[3] + 0.06 + t0, 0.42)
place(fx, stereo(shimmer(1.4), -0.3), S[3] + 0.15, 0.6)

# 5) Feliz Natal: resolucao, sino final, cauda com reverb
place(fx, stereo(soft_hit(1.4)), S[4], 0.5)
place(pads, pad(CH["Dadd9"], DUR - S[4], 2600, 0.85), S[4], 1.0)
place(low, stereo(np.sin(2 * np.pi * hz(38) * tt(3.8)) * env(3.8, 0.06, 2.0) * 0.45), S[4], 1.0)
for k, m in enumerate([86, 90, 93, 98]):
    place(leads, stereo(celesta(m, 2.0), -0.5 + 0.33 * k), S[4] + 0.04 + 0.06 * k, 0.4)
place(fx, stereo(shimmer(1.6), 0.35), S[4] + 0.2, 0.5)

# ---------------------------------------------------------------- mixagem
sc = np.ones(N)
tf = np.arange(N) / SR
for k, depth in kicks:
    i = int(k * SR)
    seg = tf[i : i + int(0.3 * SR)] - k
    sc[i : i + len(seg)] = np.minimum(sc[i : i + len(seg)], 1 - 0.4 * depth * np.exp(-seg / 0.09))
pads *= (lp(sc, 40))[:, None]
low *= (np.sqrt(sc))[:, None]

# eco curto nos leads
delay = int(BEAT * 0.75 * SR)
echo = np.zeros_like(leads)
echo[delay:, 0] = leads[:-delay, 1] * 0.26
echo[2 * delay :, 1] = leads[: -2 * delay, 0] * 0.16
leads = leads + lp(echo, 4200)

h = ir(2.2, 0.85)
wet = verb(leads * 0.9 + pads * 0.5 + fx * 0.8 + drums * 0.35, h)
mix = leads * 0.9 + pads * 0.75 + low * 0.85 + drums * 0.7 + fx * 0.9 + wet * 0.55

# fade final e normalizacao
t = tf
fade_out = np.clip((DUR - t) / 1.2, 0, 1)
fade_in = np.clip(t / 0.25, 0, 1)
mix *= (fade_in * fade_out)[:, None]
mix = np.tanh(mix * 1.05)
mix *= 0.92 / np.max(np.abs(mix))

OUT.parent.mkdir(parents=True, exist_ok=True)
sf.write(OUT, mix.astype(np.float32), SR)
print(f"ok {OUT}  {len(mix)/SR:.2f}s  pico {np.max(np.abs(mix)):.3f}")
