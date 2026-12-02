"""Sintetiza a trilha instrumental original para o vídeo do Cristo Redentor (114 s, 102 BPM, Fá maior / Ré menor).
Livre de direitos autorais, estruturada exatamente sobre os 9 cortes reais da narração.
"""

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "music.wav"

SR = 48000
DUR = 114.0
N = int(SR * DUR)
BPM = 102
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(19)

# Cortes reais derivados de src/utils/timing.ts (segundos)
S = [0.0, 12.164, 22.977, 31.811, 44.267, 55.808, 69.604, 85.908, 97.155]
FINAL_CHIME = 105.6

CH = {
    "F": [53, 57, 60, 65],
    "Dm": [50, 53, 57, 62],
    "Bb": [46, 50, 53, 58],
    "C": [48, 52, 55, 60],
    "Gm": [43, 50, 55, 58],
    "A": [45, 49, 52, 57],
    "Fadd9": [53, 57, 60, 67],
}
ROOT_NOTE = {"F": 41, "Dm": 38, "Bb": 34, "C": 36, "Gm": 31, "A": 33, "Fadd9": 41}
MAJOR = ["F", "Dm", "Bb", "C"]
WARM = ["Bb", "C", "F", "Dm"]
TENSE = ["Dm", "Gm", "Bb", "A"]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def stereo(x, p=0.0):
    return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], axis=1)


def place(bus, sig, at, gain=1.0):
    i = int(at * SR)
    if i < 0 or i >= len(bus):
        return
    if sig.ndim == 1:
        sig = stereo(sig)
    j = min(i + len(sig), len(bus))
    bus[i:j] += sig[: j - i] * gain


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)


def env(d, a, r):
    t = tt(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1)


def saw(f, d):
    t = tt(d)
    p = (rng.random() + t * f) % 1.0
    return 2 * p - 1


def ir(length, decay, damp=6500):
    t = tt(length)
    h = rng.standard_normal((len(t), 2)) * np.exp(-t / decay)[:, None]
    h = lp(h, damp)
    h[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))[:, None]
    return h / np.sqrt(np.sum(h**2))


def verb(x, h):
    return np.stack([fftconvolve(x[:, c], h[:, c])[: len(x)] for c in range(2)], axis=1)


def marimba(m, d=0.9, bright=1.0):
    t = tt(d)
    f = hz(m)
    y = (
        np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35)
        + 0.35 * bright * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.06)
        + 0.12 * np.sin(2 * np.pi * f * 9.9 * t) * np.exp(-t / 0.02)
    )
    return y * (1 - np.exp(-t / 0.0015)) * 0.4


def pluck(m, d=0.42):
    t = tt(d)
    f = hz(m)
    y = sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (7 + 4 * k)) for k in range(1, 9))
    return y * (1 - np.exp(-t / 0.002)) * 0.32


def pad(chord, d, cutoff=1500, gain=1.0):
    out = np.zeros((int(d * SR), 2))
    for i, m in enumerate(chord):
        for v in (-0.08, 0.08):
            out += stereo(saw(hz(m + v), d), -0.6 + 1.2 * i / max(1, len(chord) - 1))
    return lp(out / (2 * len(chord)), cutoff) * env(d, 0.5, 0.8)[:, None] * gain


def bass(m, d):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2 * t)
    return np.tanh(y * 1.3) * env(d, 0.01, 0.12) * 0.48


def kick(g=1.0):
    t = tt(0.4)
    f = 48 + 100 * np.exp(-t / 0.03)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2)
    return np.tanh(y * 1.5) * 0.78 * g


def shaker():
    t = tt(0.09)
    return hp(rng.standard_normal(len(t)), 6000, 4) * np.exp(-t / 0.025) * 0.32


def clap():
    t = tt(0.3)
    n = rng.standard_normal(len(t))
    e = sum(np.where(t >= o, np.exp(-(t - o) / 0.006), 0) for o in (0.0, 0.01, 0.02)) + np.where(t >= 0.02, np.exp(-(t - 0.02) / 0.1), 0) * 0.5
    return sosfilt(butter(2, [1000, 5000], "band", fs=SR, output="sos"), n * e) * 0.65


def bell(m, d=2.2):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t + 1.6 * np.exp(-t / 0.5) * np.sin(2 * np.pi * f * 3.5 * t))
    return y * np.exp(-t / 0.8) * (1 - np.exp(-t / 0.002)) * 0.26


def soft_hit(size=1.0):
    t = tt(2.0)
    boom = np.sin(2 * np.pi * np.cumsum(40 + 70 * np.exp(-t / 0.08)) / SR) * np.exp(-t / (0.5 * size))
    air = lp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.12) * 0.3
    return np.tanh((boom + air) * 1.2) * 0.65


drums = np.zeros((N, 2))
low = np.zeros((N, 2))
pads = np.zeros((N, 2))
leads = np.zeros((N, 2))
fx = np.zeros((N, 2))
kicks = []


def chord_at(t, prog, start):
    return prog[int((t - start) // BAR) % len(prog)]


def section_pads(start, end, prog, cutoff, gain):
    t0 = start
    while t0 < end - 0.05:
        d = min(BAR, end - t0)
        name = chord_at(t0, prog, start)
        place(pads, pad(CH[name], d + 0.6, cutoff, gain), t0, 1.0)
        t0 += BAR


def arps(start, end, prog, step, pattern, gain, inst=marimba, octave=12):
    k = 0
    for t0 in np.arange(start, end - 0.02, step):
        name = chord_at(t0, prog, start)
        n = CH[name][pattern[k % len(pattern)] % 4] + octave
        place(leads, stereo(inst(n), (-0.35, 0.35)[k % 2]), t0, gain)
        k += 1


def basses(start, end, prog, pattern, gain):
    for t0 in np.arange(start, end - 0.02, BEAT / 2):
        k = int(round((t0 - start) / (BEAT / 2)))
        if not pattern[k % len(pattern)]:
            continue
        name = chord_at(t0, prog, start)
        place(low, stereo(bass(ROOT_NOTE[name], BEAT * 0.45)), t0, gain)


def groove(start, end, kick_g, hat_g, clap_g=0.0):
    for t0 in np.arange(start, end - 0.02, BEAT):
        k = int(round((t0 - start) / BEAT))
        if k % 2 == 0 and kick_g > 0:
            place(drums, kick(kick_g), t0, 1.0)
            kicks.append((t0, kick_g))
        if k % 2 == 1 and clap_g > 0:
            place(drums, clap(), t0, clap_g)
        for sub in (0.0, 0.5):
            place(drums, stereo(shaker(), 0.3 if sub else -0.2), t0 + sub * BEAT, hat_g * (1.0 if sub else 0.6))


# Cena 1: Gancho curioso e alerta da pedra maciça
section_pads(S[0], S[1], ["F", "Dm", "Gm", "C"], 1150, 0.72)
arps(S[0] + 0.4, S[1], ["F", "Dm", "Gm", "C"], BEAT, [0, 2, 1, 3], 0.38)
groove(S[0] + BAR, S[1], 0.0, 0.45)

# Cena 2: Logística — pulso mecânico do trenzinho de cremalheira
section_pads(S[1], S[2], MAJOR, 1550, 0.7)
arps(S[1], S[2], MAJOR, BEAT / 2, [0, 1, 2, 3, 2, 1, 2, 3], 0.38)
groove(S[1], S[2], 0.65, 0.55, 0.25)
basses(S[1], S[2], MAJOR, [1, 0, 1, 0, 1, 0, 1, 0], 0.55)

# Cena 3: Fundação no granito — firmeza grave
section_pads(S[2], S[3], WARM, 1450, 0.75)
arps(S[2], S[3], WARM, BEAT / 2, [0, 2, 3, 2], 0.36)
groove(S[2], S[3], 0.75, 0.5, 0.3)
basses(S[2], S[3], WARM, [1, 0, 0, 1, 1, 0, 0, 0], 0.62)

# Cena 4: Esqueleto oco subindo — arpejo ascendente luminoso
section_pads(S[3], S[4], MAJOR, 1900, 0.72)
arps(S[3], S[4], MAJOR, BEAT / 2, [0, 1, 2, 3, 0, 2, 3, 1], 0.4)
groove(S[3], S[4], 0.7, 0.55, 0.32)
basses(S[3], S[4], MAJOR, [1, 0, 1, 1, 0, 1, 1, 0], 0.58)

# Cena 5: Braços em balanço no vento — leve tensão que resolve em equilíbrio
section_pads(S[4], S[5], TENSE, 1350, 0.78)
arps(S[4], S[5], TENSE, BEAT / 2, [0, 3, 1, 2], 0.34, inst=pluck)
groove(S[4], S[5], 0.65, 0.5, 0.25)
basses(S[4], S[5], TENSE, [1, 0, 0, 1, 0, 1, 0, 0], 0.56)

# Cena 6: Mosaico de pedra-sabão — textura cristalina (marimba + sinos suaves)
section_pads(S[5], S[6], WARM, 2000, 0.72)
arps(S[5], S[6], WARM, BEAT / 2, [0, 2, 3, 1, 3, 2, 1, 2], 0.38)
groove(S[5], S[6], 0.6, 0.52, 0.28)
basses(S[5], S[6], WARM, [1, 0, 1, 0, 0, 1, 1, 0], 0.55)

# Cena 7: Tempestade de raios -> proteção do SPDA
section_pads(S[6], S[7], TENSE, 1100, 0.85)
arps(S[6], S[7], TENSE, BEAT / 2, [0, 1, 3, 2], 0.32, inst=pluck)
groove(S[6], S[7], 0.75, 0.55, 0.3)
basses(S[6], S[7], TENSE, [1, 0, 1, 0, 1, 0, 1, 1], 0.62)

# Cena 8: Escadaria interna e cuidado — retorno acolhedor em Fá maior
section_pads(S[7], S[8], MAJOR, 1850, 0.7)
arps(S[7], S[8], MAJOR, BEAT / 2, [0, 1, 2, 3, 2, 1], 0.36)
groove(S[7], S[8], 0.58, 0.48, 0.25)
basses(S[7], S[8], MAJOR, [1, 0, 0, 1, 0, 1, 0, 0], 0.52)

# Cena 9: Consagração final panorâmica no pôr do sol
place(fx, stereo(soft_hit(1.15)), S[8], 0.5)
section_pads(S[8], DUR, ["Bb", "C", "Fadd9", "Fadd9"], 2400, 0.92)
arps(S[8], FINAL_CHIME, ["Bb", "C", "Fadd9", "Fadd9"], BEAT / 2, [0, 1, 2, 3, 2, 3, 1, 2], 0.36)
basses(S[8], FINAL_CHIME, ["Bb", "C", "Fadd9", "Fadd9"], [1, 0, 0, 0, 1, 0, 0, 0], 0.55)
for k, m in enumerate([77, 81, 84, 88, 93]):
    place(leads, stereo(bell(m, 3.0), -0.5 + 0.25 * k), FINAL_CHIME + 0.06 * k, 0.25)
place(fx, stereo(soft_hit(1.0)), FINAL_CHIME, 0.42)

# Sidechain suave + reverb + masterização limpa
sc = np.ones(N)
tf = np.arange(N) / SR
for k, depth in kicks:
    i = int(k * SR)
    seg = tf[i : i + int(0.3 * SR)] - k
    sc[i : i + len(seg)] = np.minimum(sc[i : i + len(seg)], 1 - 0.42 * depth * np.exp(-seg / 0.09))
sc = lp(sc, 40)
pads *= sc[:, None]
low *= (sc**0.5)[:, None]

delay = int(BEAT * 0.75 * SR)
echo = np.zeros_like(leads)
echo[delay:, 0] = leads[:-delay, 1] * 0.26
echo[2 * delay :, 1] = leads[: -2 * delay, 0] * 0.16
leads = leads + lp(echo, 4000)

wet = verb(pads * 0.3 + leads * 0.45 + fx * 0.3, ir(2.6, 0.7)) * 0.78 + verb(drums * 0.08, ir(0.8, 0.18))
mix = drums * 0.68 + low * 0.88 + pads * 0.88 + leads * 0.82 + fx * 0.68 + wet
mix = hp(mix, 28)
mix *= (np.clip((DUR - tf) / 1.4, 0, 1) ** 1.5)[:, None]
mix = np.tanh(mix * 1.08)
mix *= 0.89 / np.max(np.abs(mix))
OUT.parent.mkdir(parents=True, exist_ok=True)
sf.write(OUT, mix.astype(np.float32), SR, subtype="PCM_16")
print(f"music: {OUT} ({DUR:.1f}s)")
