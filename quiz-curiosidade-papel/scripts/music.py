"""Trilha do Quiz do Senku — 60 s, 140 BPM, competição/arcade (sintetizada).

Estrutura: abertura (0-4) / nível 1 (4-19) / nível 2 (19-37) / nível 3 (37-55) / final (55-60).
A intensidade cresce a cada nível; no final entra uma fanfarra.

Uso: python3 scripts/music.py -> public/audio/music.wav
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

from quiz_timeline import DURATION, FINALE_START, FPS, QUESTIONS, TRANSITIONS, sec

OUT = Path(__file__).resolve().parent.parent / "public" / "audio" / "music.wav"

SR = 48000
N = int(SR * DURATION)
BPM = 140
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(2027)

INTRO_END = sec(QUESTIONS[0]["start"])
L1_END = sec([q for q in QUESTIONS if q["level"] == 1][-1]["end"])
L2_END = sec([q for q in QUESTIONS if q["level"] == 2][-1]["end"])
L3_END = sec(FINALE_START)
FIN = sec(FINALE_START)


def hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d: float) -> np.ndarray:
    return np.arange(int(d * SR)) / SR


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x)


def stereo(x: np.ndarray, pan: float = 0.0) -> np.ndarray:
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1)


def place(bus: np.ndarray, sig: np.ndarray, at: float, gain: float = 1.0, pan: float = 0.0) -> None:
    i = int(at * SR)
    if i >= len(bus) or i < 0:
        return
    if sig.ndim == 1:
        sig = stereo(sig, pan)
    j = min(i + len(sig), len(bus))
    bus[i:j] += sig[: j - i] * gain


# ---------------------------------------------------------------- instrumentos
def kick(gain=1.0, dur=0.4):
    t = tt(dur)
    f = 48 + 130 * np.exp(-t / 0.035)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    click = hp(rng.normal(0, 1, len(t)), 1800) * np.exp(-t / 0.008) * 0.35
    return (body + click) * gain


def snare(gain=1.0, dur=0.22):
    t = tt(dur)
    noise = bp(rng.normal(0, 1, len(t)), 1200, 7000) * np.exp(-t / 0.07)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.5
    return (noise + tone) * gain


def hat(gain=1.0, dur=0.06, open_=False):
    t = tt(dur if not open_ else 0.2)
    n = hp(rng.normal(0, 1, len(t)), 6000)
    return n * np.exp(-t / (0.09 if open_ else 0.018)) * gain


def crash(gain=1.0, dur=1.4):
    t = tt(dur)
    n = hp(rng.normal(0, 1, len(t)), 3500)
    return n * np.exp(-t / 0.42) * gain


def bass(note, gain=1.0, dur=0.3):
    t = tt(dur)
    f = hz(note)
    saw = 2 * ((t * f) % 1) - 1
    sub = np.sin(2 * np.pi * f * t)
    e = np.minimum(1, t / 0.006) * np.exp(-t / 0.16)
    return lp(saw * 0.6 + sub * 0.8, 380) * e * gain


def pluck(note, gain=1.0, dur=0.22, bright=1.0):
    t = tt(dur)
    f = hz(note)
    sq = np.sign(np.sin(2 * np.pi * f * t))
    e = np.minimum(1, t / 0.004) * np.exp(-t / 0.075)
    x = sq * e
    return lp(x, 2400 * bright) * gain


def bell(note, gain=1.0, dur=0.6):
    t = tt(dur)
    f = hz(note)
    x = (
        np.sin(2 * np.pi * f * t) * 0.6
        + np.sin(2 * np.pi * f * 2.01 * t) * 0.25
        + np.sin(2 * np.pi * f * 3.02 * t) * 0.12
    )
    return x * np.exp(-t / 0.22) * gain


def stab(notes, gain=1.0, dur=0.5):
    t = tt(dur)
    x = np.zeros(len(t))
    for n in notes:
        x += np.sign(np.sin(2 * np.pi * hz(n) * t)) * 0.4
    x = lp(x, 1800)
    return x * np.exp(-t / 0.14) * gain


def riser(gain=1.0, dur=1.6):
    t = tt(dur)
    n = rng.normal(0, 1, len(t))
    fc = 400 + 5200 * (t / dur) ** 2
    out = np.zeros(len(t))
    block = 2048
    for i in range(0, len(t) - block, block):
        seg = n[i : i + block]
        out[i : i + block] = bp(seg, fc[i], fc[i] * 2.2)
    return out * (t / dur) ** 1.6 * gain


def reverb(x: np.ndarray, wet: float = 0.16, dur: float = 0.8) -> np.ndarray:
    t = tt(dur)
    ir = rng.normal(0, 1, len(t)) * np.exp(-t / 0.22)
    ir = lp(ir, 5200)
    ir /= np.max(np.abs(ir)) + 1e-9
    if x.ndim == 1:
        w = np.convolve(x, ir)[: len(x)]
        return x * (1 - wet) + w * wet
    out = np.stack([reverb(x[:, c], wet, dur) for c in range(x.shape[1])], axis=1)
    return out


# ---------------------------------------------------------------- arranjo
# Am - F - C - G  (tons do acorde em tríade + oitava)
CHORDS = {
    "Am": (57, [57, 60, 64, 69]),
    "F": (53, [53, 57, 60, 65]),
    "C": (48, [48, 52, 55, 60]),
    "G": (55, [55, 59, 62, 67]),
}
PROG = ["Am", "F", "C", "G"]

drums = np.zeros((N, 2))
music = np.zeros((N, 2))

# ---- batida por seção
def groove(start: float, end: float, intensity: float) -> None:
    """intensity 1..3 (níveis)."""
    bar_i = 0
    t = start
    while t < end - 0.05:
        chord = PROG[bar_i % 4]
        root, tones = CHORDS[chord]
        bar_end = min(t + BAR, end)

        # kick: 1 e 3 (+ sincope no nível 3)
        for b in (0, 2):
            if t + b * BEAT < bar_end:
                place(drums, kick(0.95), t + b * BEAT)
        if intensity >= 3 and t + 2.5 * BEAT < bar_end:
            place(drums, kick(0.6), t + 2.5 * BEAT)

        # caixa nos contratempos
        for b in (1, 3):
            if t + b * BEAT < bar_end:
                place(drums, snare(0.45 if intensity < 3 else 0.55), t + b * BEAT, pan=0.1)

        # hats
        step = BEAT / 4 if intensity >= 2 else BEAT / 2
        k = 0
        while t + k * step < bar_end:
            g = 0.16 if k % 2 else 0.25
            place(drums, hat(g * (1 if intensity < 3 else 1.2), open_=(k % 8 == 7)), t + k * step, pan=-0.25)
            k += 1

        # baixo em colcheias
        k = 0
        while t + k * BEAT / 2 < bar_end:
            note = root if k % 2 == 0 else root + 12
            place(music, bass(note, 0.5, dur=0.24), t + k * BEAT / 2)
            k += 1

        # arpejo
        pat = [0, 1, 2, 3, 2, 1, 3, 2] if intensity < 3 else [0, 1, 2, 3, 1, 2, 3, 1]
        step = BEAT / 2 if intensity < 3 else BEAT / 4
        k = 0
        while t + k * step < bar_end:
            n = tones[pat[k % len(pat)]] + (12 if intensity >= 2 else 0) + (12 if intensity >= 3 else 0)
            place(music, pluck(n, 0.24, dur=0.18, bright=1.2), t + k * step, pan=0.3 * (1 if k % 2 else -1))
            k += 1

        # stabs de acorde
        if intensity >= 2:
            place(music, stab(tones, 0.14, dur=0.4), t + 1.5 * BEAT, pan=0.15)

        bar_i += 1
        t += BAR


groove(INTRO_END, L1_END, 1)
groove(L1_END, L2_END, 2)
groove(L2_END, L3_END, 3)

# ---- abertura: batida enxuta + arpejo subindo
for i, at in enumerate(np.arange(0, INTRO_END - 0.1, BEAT)):
    place(drums, snare(0.25 + i * 0.05), at, pan=0.1)
    place(music, pluck(CHORDS["Am"][1][i % 4] + 12, 0.18), at, pan=0.2)
place(drums, kick(0.9), 0.0)
place(drums, kick(0.9), 1.0)
place(drums, kick(0.9), 2.0)
place(music, riser(0.5, 1.8), INTRO_END - 2.0)

# ---- chamadas de nível: prato + riser + rolo de caixa
for tr in TRANSITIONS:
    at = sec(tr["start"])
    place(drums, crash(0.40, 2.2), at)
    place(drums, kick(1.0, 0.5), at)
    place(music, riser(0.45, 1.3), at - 0.75)
    for i in range(8):
        t_roll = at + i * (tr["frames"] / FPS - 0.4) / 8
        place(drums, snare(0.16 + i * 0.045), t_roll, pan=0.12)

# ---- fanfarra do final
fin_notes = [57, 60, 64, 69, 72, 76]
for i, n in enumerate(fin_notes):
    place(music, bell(n, 0.30, dur=1.2), FIN + i * 0.055, pan=0.2)
place(music, stab([57, 60, 64, 69], 0.35, 2.2), FIN)
place(music, bass(45, 0.6, 2.2), FIN)
place(drums, kick(1.0, 0.6), FIN)
place(drums, crash(0.5, 2.4), FIN)
place(drums, snare(0.4), FIN + 0.428 * 2)
place(music, bell(81, 0.28, 1.8), FIN + 0.86)

# ---- "impactos" nos reveals de nível (reforço), sem competir com a voz
for q in QUESTIONS:
    if q["index"] in (1, 4, 8):
        place(music, bell(CHORDS[PROG[(q["index"] // 3) % 4]][1][0] + 24, 0.12, 0.8), sec(q["start"]))

# ---- pad sustentado no final (o vídeo termina em 60 s)
def pad(notes, dur):
    t = tt(dur)
    x = np.zeros(len(t))
    for n in notes:
        for det in (-0.12, 0.0, 0.13):
            x += np.sin(2 * np.pi * hz(n + det) * t) * 0.16
    e = np.minimum(1, t / 0.06) * np.minimum(1, (dur - t) / 0.9)
    return lp(x, 3200) * np.clip(e, 0, 1)


place(music, pad([57, 60, 64, 69, 72], 4.7), FIN + 0.02, 0.5)
for i in range(16):
    at = FIN + i * (BEAT / 2)
    if at > 59.6:
        break
    n = [69, 72, 76, 81][i % 4]
    place(music, pluck(n, 0.16, 0.2, 1.2), at, pan=0.25 * (1 if i % 2 else -1))
for i in range(10):
    place(drums, hat(0.14), FIN + i * BEAT / 2, pan=-0.2)
place(drums, snare(0.35), FIN + BEAT * 2, pan=0.1)

mix = drums * 0.9 + music * 0.85
mix = reverb(mix, wet=0.14)
mix = hp(mix, 45)
mix = lp(mix, 15500)

# fade global no final (mas o vídeo acaba seco no último beat)
fade = int(0.18 * SR)
mix[-fade:] *= np.linspace(1, 0.7, fade)[:, None]

mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.72
sf.write(OUT, mix.astype(np.float32), SR, subtype="PCM_16")
print(f"ok {OUT} {len(mix)/SR:.2f}s  pico {20*np.log10(np.max(np.abs(mix))+1e-9):.1f} dBFS")
