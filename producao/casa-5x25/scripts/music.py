"""Trilha do vídeo casa 5×25 (90 s, 96 bpm, pentatônica de dó: dó ré mi sol lá).
Violão-like pluck (motivo de obra), pad suave, baixo redondo e shaker/tabor leves.
Ducking sob a narração (vo.json). Uso: python3 scripts/music.py -> public/audio/music.wav"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
ROOT = Path(__file__).resolve().parent.parent
DUR = 90.0
BPM = 96
BEAT = 60 / BPM
RNG = np.random.default_rng(11)

C3, D3, E3, G3, A3 = 130.81, 146.83, 164.81, 196.0, 220.0
C4, D4, E4, G4, A4 = 261.63, 293.66, 329.63, 392.0, 440.0
SCALE = [C4, D4, E4, G4, A4]

t = np.arange(int(DUR * SR)) / SR
mix = np.zeros_like(t)


def env_adsr(n: int, a=0.01, d=0.08, s=0.6, r=0.25, sus=0.7) -> np.ndarray:
    e = np.zeros(n)
    ai, di, ri = int(a * SR), int(d * SR), int(r * SR)
    ai, di = max(1, ai), max(1, di)
    ri = min(max(1, ri), n - 1)
    e[:ai] = np.linspace(0, 1, ai)
    e[ai:ai + di] = np.linspace(1, sus, di)
    if ai + di < n - ri:
        e[ai + di:n - ri] = sus * np.linspace(1, s, n - ri - ai - di)
    e[n - ri:] = np.linspace(e[n - ri - 1] if n - ri - 1 >= 0 else 0, 0, ri)
    return e


def pluck(freq: float, at: float, dur: float, amp=0.5, bright=1.0) -> None:
    global mix
    n = int(dur * SR)
    i0 = int(at * SR)
    if i0 >= len(mix):
        return
    n = min(n, len(mix) - i0)
    tt = np.arange(n) / SR
    e = np.exp(-tt * 5.5) * env_adsr(n, a=0.004, d=0.05, r=0.12)
    wave = np.sin(2 * np.pi * freq * tt) + 0.45 * bright * np.sin(2 * np.pi * freq * 2 * tt) + 0.18 * np.sin(2 * np.pi * freq * 3.01 * tt)
    mix[i0:i0 + n] += amp * e * wave


def pad(freqs: list[float], at: float, dur: float, amp=0.16) -> None:
    global mix
    n = int(dur * SR)
    i0 = int(at * SR)
    if i0 >= len(mix):
        return
    n = min(n, len(mix) - i0)
    tt = np.arange(n) / SR
    e = env_adsr(n, a=0.5, d=0.3, s=0.8, r=0.8)
    w = sum(np.sin(2 * np.pi * f * tt + RNG.uniform(0, 6.28)) + 0.3 * np.sin(2 * np.pi * f * 2 * tt) for f in freqs)
    mix[i0:i0 + n] += amp * e * w / len(freqs)


def bass(freq: float, at: float, dur: float, amp=0.34) -> None:
    global mix
    n = int(dur * SR)
    i0 = int(at * SR)
    if i0 >= len(mix):
        return
    n = min(n, len(mix) - i0)
    tt = np.arange(n) / SR
    e = env_adsr(n, a=0.01, d=0.1, s=0.75, r=0.15)
    mix[i0:i0 + n] += amp * e * (np.sin(2 * np.pi * freq * tt) + 0.2 * np.sin(2 * np.pi * freq * 2 * tt))


def shaker(at: float, amp=0.09) -> None:
    global mix
    n = int(0.09 * SR)
    i0 = int(at * SR)
    if i0 + n >= len(mix):
        return
    noise = RNG.normal(0, 1, n)
    k = np.exp(-np.arange(n) / (0.02 * SR))
    mix[i0:i0 + n] += amp * k * noise


def tambor(at: float, amp=0.3) -> None:
    global mix
    n = int(0.22 * SR)
    i0 = int(at * SR)
    if i0 + n >= len(mix):
        return
    tt = np.arange(n) / SR
    f = 150 * np.exp(-tt * 9) + 55
    mix[i0:i0 + n] += amp * np.exp(-tt * 14) * np.sin(2 * np.pi * np.cumsum(f) / SR)


# motivo de abertura (compasso 1-2): chamada de canteiro
MOTIF = [(0.0, C4), (0.5, E4), (1.0, G4), (1.5, E4), (2.0, A4), (3.0, G4)]
for b, f in MOTIF:
    pluck(f, b * BEAT, 1.2 * BEAT, amp=0.42)

bars = int(DUR / (4 * BEAT))
PROG = [  # baixo/pad por compasso (dó fá sol dó...)
    ([C3, G3], [C4, E4, G4]), ([C3, G3], [C4, D4, G4]), ([A3, E4], [C4, E4, A4]), ([G3, D4], [D4, G4, A4]),
]
for bar in range(bars):
    t0 = (8.0 / BEAT + bar) * BEAT * 0 + (bar * 4 * BEAT)
    if t0 > DUR - 4 * BEAT:
        break
    roots, chord = PROG[bar % 4]
    pad(chord, t0, 4 * BEAT, amp=0.13 if bar % 8 < 4 else 0.16)
    bass(roots[0] / 2, t0, 2 * BEAT)
    bass(roots[1] / 2, t0 + 2 * BEAT, 2 * BEAT)
    for beat in range(4):
        shaker(t0 + beat * BEAT + BEAT / 2, amp=0.06)
        if beat in (0, 2):
            tambor(t0 + beat * BEAT, amp=0.22)
    # motivo de violão: arpejo da escala sobre o acorde
    for k, step in enumerate([0, 2, 4, 3, 2, 1]):
        pluck(chord[step % 3] * (2 if k == 4 else 1), t0 + k * (BEAT * 0.66), 0.9 * BEAT, amp=0.3, bright=0.8 + 0.1 * k)

# virada antes do payoff final (cena 8) e cadência de fechamento
vf = DUR - 6.5
for k, f in enumerate([C4, D4, E4, G4, A4]):
    pluck(f, vf + k * 0.22, 0.7, amp=0.36)
pad([C4, E4, G4], DUR - 4.2, 4.2, amp=0.2)
bass(C3 / 2, DUR - 4.2, 4.0, amp=0.4)
pluck(C4, DUR - 3.6, 3.2, amp=0.4)
pluck(G4, DUR - 2.6, 2.4, amp=0.3)

# ducking sob a narração
try:
    vo = json.loads((ROOT / "src" / "data" / "vo.json").read_text(encoding="utf-8"))
    duck = np.ones_like(t)
    st = 0.45  # FIRST_VO (timing.ts); falas encadeadas com GAP 0,4 s
    for k in ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"]:
        line = vo[k]
        i0 = int(max(0, st - 0.15) * SR)
        i1 = int(min(DUR, st + line["seconds"] + 0.25) * SR)
        if i1 > i0:
            duck[i0:i1] = 0.42
        st += line["seconds"] + 0.4
    sm = int(0.12 * SR)
    kern = np.ones(sm) / sm
    duck = np.convolve(duck, kern, mode="same")
    mix *= duck
except FileNotFoundError:
    pass

peak = np.max(np.abs(mix))
mix = mix / peak * 0.62
fade = int(1.2 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)
sf.write(ROOT / "public" / "audio" / "music.wav", mix, SR)
print("music.wav ok", round(float(np.max(np.abs(mix))), 3))
