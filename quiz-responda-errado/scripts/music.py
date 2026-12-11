"""Trilha do quiz "Responda Certo" — sintetizada por código (sem samples, livre de direitos).

Timeline (30 fps, 1350 frames = 45 s):
  hook     0.000 s
  rounds   5.467 / 12.467 / 19.467 / 26.467 s  (7 s cada)
  reveals  10.3 / 17.3 / 24.3 / 31.3 s
  finale  33.467 s

Uso: python scripts/music.py -> public/audio/music.wav
"""

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "music.wav"

SR = 48000
DUR = 41.4667
N = int(SR * DUR)
BPM = 128
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(2026)

HOOK = 0.0
ROUNDS = [5.4667, 12.4667, 19.4667, 26.4667]
REVEALS = [10.3, 17.3, 24.3, 31.3]
FINALE = 33.4667

# A menor: Am - F - C - G
CHORDS = {
    "Am": ([57, 60, 64], 33),
    "F": ([53, 57, 60], 29),
    "C": ([55, 60, 64], 36),
    "G": ([55, 59, 62], 31),
}
PROG = ["Am", "F", "C", "G"]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def env(d, a, decay):
    t = tt(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(decay, 1e-4))


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x)


def stereo(x, pan=0.0):
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1)


def place(bus, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(bus) or i < 0:
        return
    if sig.ndim == 1:
        sig = stereo(sig)
    j = min(i + len(sig), len(bus))
    bus[i:j] += sig[: j - i] * gain


def kick(gain=1.0, dur=0.42):
    t = tt(dur)
    f = 48 + 150 * np.exp(-t / 0.028)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.22)
    click = hp(rng.normal(0, 1, len(t)), 1800) * np.exp(-t / 0.006) * 0.35
    return (body + click) * gain


def clap(gain=1.0, dur=0.3):
    t = tt(dur)
    n = bp(rng.normal(0, 1, len(t)), 900, 3600)
    e = np.zeros_like(t)
    for d, a in ((0.0, 1.0), (0.011, 0.7), (0.023, 0.5), (0.037, 0.35)):
        e += np.exp(-np.clip(t - d, 0, None) / 0.055) * (t >= d) * a
    return n * e * gain * 0.55


def hat(gain=1.0, dur=0.06, open_=False):
    d = 0.22 if open_ else dur
    t = tt(d)
    n = hp(rng.normal(0, 1, len(t)), 7500, 4)
    return n * np.exp(-t / (0.075 if open_ else 0.018)) * gain * 0.16


def bass(gain=1.0, dur=0.5, note=33):
    t = tt(dur)
    f = hz(note)
    saw = 2 * ((t * f) % 1) - 1
    sub = np.sin(2 * np.pi * f * t)
    x = lp(saw * 0.45 + sub * 0.8, 380, 2)
    return x * env(dur, 0.004, 0.26) * gain * 0.5


def pluck(note, gain=1.0, dur=0.36):
    t = tt(dur)
    f = hz(note)
    x = np.zeros_like(t)
    for k, a in ((1, 1.0), (2, 0.42), (3, 0.2), (4, 0.09)):
        x += a * np.sin(2 * np.pi * f * k * t + 0.3 * k)
    x = lp(x, 3200)
    return x * np.exp(-t / 0.16) * gain * 0.22


def pad(notes, gain=1.0, dur=BAR * 1.02):
    t = tt(dur)
    x = np.zeros_like(t)
    for n in notes:
        for det in (-0.06, 0.0, 0.07):
            f = hz(n) * 2 ** (det / 12)
            x += (2 * ((t * f) % 1) - 1) * 0.16
    x = lp(x, 1500)
    e = np.minimum(1, t / 0.35) * np.clip((dur - t) / 0.4, 0, 1)
    return x * e * gain * 0.09


def impact(gain=1.0, dur=1.6):
    t = tt(dur)
    f = 42 + 70 * np.exp(-t / 0.13)
    ph = 2 * np.pi * np.cumsum(f) / SR
    boom = np.sin(ph) * np.exp(-t / 0.55)
    noise = lp(rng.normal(0, 1, len(t)), 900) * np.exp(-t / 0.22) * 0.5
    return (boom + noise) * gain * 0.85


def riser(gain=1.0, dur=2.4):
    t = tt(dur)
    n = rng.normal(0, 1, len(t))
    # filtro passa-banda varrendo para cima
    out = np.zeros_like(n)
    block = 512
    for b in range(0, len(n), block):
        p = b / len(n)
        c = 300 * (2 ** (p * 4.2))
        if b + block > len(n):
            out[b:] = bp(n[b:], c, c * 1.8)
            break
        out[b : b + block] = bp(n[b : b + block], c, c * 1.8)
    tone = np.sin(2 * np.pi * (200 * 2 ** (t / dur * 3)) * t) * 0.12
    return (out * 0.5 + tone) * (t / dur) ** 1.6 * gain * 0.5


def whoosh(gain=1.0, dur=0.5):
    t = tt(dur)
    n = rng.normal(0, 1, len(t))
    out = np.zeros_like(n)
    block = 256
    for b in range(0, len(n), block):
        p = b / len(n)
        c = 700 + 4200 * p
        out[b : b + block] = bp(n[b : b + block], c * 0.8, c * 1.5)
    e = np.exp(-((t - dur * 0.62) ** 2) / (2 * (dur * 0.17) ** 2))
    return out * e * gain * 0.45


def reverb(x, wet=0.18, dur=0.9):
    t = tt(dur)
    ir = rng.normal(0, 1, len(t)) * np.exp(-t / 0.25)
    ir = lp(ir, 5200)
    ir[0] += 0.6
    ir /= np.max(np.abs(ir))
    y = fftconvolve(x, ir[:, None], mode="full")[: len(x)] if x.ndim == 2 else fftconvolve(x, ir)[: len(x)]
    return x * (1 - wet) + y * wet


# ---------------------------------------------------------------------------
bus = np.zeros((N, 2))
side = np.ones(N)  # envelope de sidechain do kick (1 = sem ducking)

# grade de bateria: rounds + finale com groove, hook com meio-tempo
def grid_groove(start, end, fill_last=True):
    """Coloca kick/clap/hat/bass no intervalo [start, end)."""
    t = start
    n = 0
    while t < end - 1e-6:
        beat_in_bar = n % 4
        place(bus, stereo(kick(1.0)), t, 0.85)
        # sidechain
        i = int(t * SR)
        seg = np.arange(int(0.28 * SR)) / SR
        env_sc = 1 - 0.75 * np.exp(-seg / 0.09)
        j = min(i + len(seg), N)
        side[i:j] = np.maximum(side[i:j], env_sc[: j - i])
        if beat_in_bar in (1, 3):
            place(bus, stereo(clap(1.0), -0.1), t, 0.85)
        # hats 16th
        for s in range(4):
            ts = t + s * BEAT / 4
            if ts >= end:
                break
            place(bus, stereo(hat(1.0 if s % 2 == 0 else 0.62, open_=(s == 2 and beat_in_bar % 2 == 1)), 0.25), ts, 0.9)
        # bass 8ths (padrão com oitava)
        for s in range(2):
            ts = t + s * BEAT / 2
            if ts >= end:
                break
            chord = PROG[(n // 4) % 4]
            root = CHORDS[chord][1]
            note = root + (12 if s == 1 and beat_in_bar % 2 == 1 else 0)
            place(bus, stereo(bass(1.0, BEAT * 0.55, note), 0.0), ts, 0.8)
        t += BEAT
        n += 1


# --- HARMONIA: pads + arpejo contínuos do hook ao fim
t_cursor = 0.0
bar_i = 0
while t_cursor < DUR:
    chord = PROG[bar_i % 4]
    notes, _ = CHORDS[chord]
    g = 0.75 if t_cursor < FINALE else 1.0
    place(bus, pad(notes, g), t_cursor, 1.0)
    # arpejo em 16avos
    seq = [0, 2, 1, 3, 2, 1, 0, 2]
    for s in range(16):
        ts = t_cursor + s * BEAT / 4
        if ts >= DUR:
            break
        oct_ = 12 if s % 8 in (3, 7) else 0
        nt = notes[seq[s % len(seq)] % len(notes)] + 12 + oct_
        v = 0.75 if ts < FINALE else 0.95
        place(bus, stereo(pluck(nt, v), -0.35 if s % 2 else 0.35), ts, 0.5)
    t_cursor += BAR
    bar_i += 1

# --- BATERIA
grid_groove(HOOK + 0.0, ROUNDS[0], fill_last=False)  # hook curto
for i, rs in enumerate(ROUNDS):
    end = ROUNDS[i + 1] if i + 1 < len(ROUNDS) else FINALE
    # pausa dramática de 1 beat antes de cada revelação
    rev = REVEALS[i]
    grid_groove(rs, rev - BEAT, fill_last=True)
    # retomada forte 2 beats depois da revelação
    grid_groove(rev + BEAT * 1.3, end, fill_last=True)
grid_groove(FINALE, DUR, fill_last=False)

# --- MOMENTOS
place(bus, impact(1.0), HOOK, 1.0)
for rs in ROUNDS:
    place(bus, whoosh(0.8), rs - 0.16, 0.55)
    place(bus, kick(0.8, 0.5), rs, 0.35)
for rv in REVEALS:
    place(bus, impact(0.55, 1.1), rv, 0.34)
place(bus, riser(1.0, FINALE - (REVEALS[-1] + 1.6)), REVEALS[-1] + 1.6, 0.5)
place(bus, impact(1.15, 2.2), FINALE, 0.95)

# --- MIXAGEM
bus *= side[:, None]  # sidechain global
bus = reverb(bus, wet=0.16)
# brilho suave no topo
bus[:, 0] = hp(bus[:, 0], 28)
bus[:, 1] = hp(bus[:, 1], 28)
# cauda final
tt_end = np.arange(int(1.2 * SR)) / SR
bus[-len(tt_end) :] *= np.clip((len(tt_end) - np.arange(len(tt_end))) / len(tt_end), 0, 1)[:, None] ** 0.6
bus /= np.max(np.abs(bus)) + 1e-9
bus = np.tanh(bus * 1.25) / np.tanh(1.25)
bus *= 0.86
OUT.parent.mkdir(parents=True, exist_ok=True)
sf.write(OUT, bus.astype(np.float32), SR, subtype="PCM_16")
print(f"ok {OUT} {bus.shape[0]/SR:.2f}s peak={np.max(np.abs(bus)):.3f}")
