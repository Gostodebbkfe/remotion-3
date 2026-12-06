"""Trilha do Short "A Muralha da China à noite" — 90 s, 92 BPM, Ré menor pentatônica (abre em Fá no "Hoje"), 100% sintetizada.

As seções seguem os cortes REAIS (src/data/vo.json → utils/timing.ts: FIRST_VO 0,45 s · LEAD 0,25 s · GAP 0,45 s):
  1 sentinela (noite, vento, pergunta) -> 2 código (taiko + gongo; "um tiro" = silêncio + baque) ->
  3 revezamento (galope, arpejos subindo a crista) -> 4 Qin (marcha pesada, "300 mil" dobra o tambor) ->
  5 Ming (groove sólido, sinos em "8.850") -> 6 arroz (chuva, brilho em "cristais") ->
  7 espaço (aireado, sem ritmo; "Não" = baque e vazio) -> 8 portão (tensão -> "Hoje" resolve em Fá; fecho em "sabe").
Momentos-chave (s): NOITE, CAVALEIROS (s1) · FOGO, TIRO, CINCO, DEZMIL (s2) · RAPIDO, HORAS (s3) · QIN, TRESZENTOS, TERRA (s4)
  · PEDRA, OITOOITOCINCO, RECONHECE (s5) · ARROZ, CRISTAIS, AGUA (s6) · ESPACO, NAO, YANG, LARGURA (s7)
  · ABRIU, MANCHUS, CAIU, HOJE, DEZ, SABE (s8).

Uso:
    python3 scripts/music.py          -> public/audio/music.wav
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sfx  # noqa: E402  (timbres de efeitos reutilizados na trilha; importar regenera os WAVs de sfx)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "music.wav"

SR = 48000
DUR = 90.0
N = int(SR * DUR)
BPM = 92
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(7)

vo = json.loads((ROOT / "src" / "data" / "vo.json").read_text(encoding="utf-8"))
KEYS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"]
FIRST_VO, LEAD, GAP = 0.45, 0.25, 0.45
_starts = []
_t = FIRST_VO
for k in KEYS:
    _starts.append(_t)
    _t += vo[k]["seconds"] + GAP
S = [0.0] + [max(0.0, st - LEAD) for st in _starts[1:]] + [DUR]


def word(key, idx, offset=0.0):
    """Tempo absoluto (s) da palavra `idx` da fala `key` (tempos medidos em vo.json)."""
    w = vo[key]["words"][min(idx, len(vo[key]["words"]) - 1)]
    return _starts[KEYS.index(key)] + w["start"] + offset


def word_text(key, idx):
    return vo[key]["words"][min(idx, len(vo[key]["words"]) - 1)]["text"]


NOITE = word("s1", 9)
CAVALEIROS = word("s1", 10)        # "No horizonte," (a horda aparece; galope)
FOGO = word("s2", 1)
Tiro = word("s2", 18)
CINCO = word("s2", 22)
DEZMIL = word("s2", 24)
RAPIDO = word("s3", 10)
HORAS = word("s3", 19)
QIN = word("s4", 17)
TRESZENTOS = word("s4", 26)
TERRA = word("s4", 30)
PEDRA = word("s5", 8)
OITOOITOCINCO = word("s5", 17)
RECONHECE = word("s5", 27)
ARROZ = word("s6", 11)
CRISTAIS = word("s6", 16)
AGUA = word("s6", 22)
ESPACO = word("s7", 5)
NAO = word("s7", 6)
YANG = word("s7", 11)
LARGURA = word("s7", 23)
ABRIU = word("s8", 6)
MANCHUS = word("s8", 12)
CAIU = word("s8", 16)
HOJE = word("s8", 19)
DEZ = word("s8", 22)
SABE = word("s8", 30)

ANCHORS = [
    ("NOITE", "s1", 9), ("CAVALEIROS", "s1", 10), ("FOGO", "s2", 1), ("Tiro", "s2", 18), ("CINCO", "s2", 22), ("DEZMIL", "s2", 24),
    ("RAPIDO", "s3", 10), ("HORAS", "s3", 19), ("QIN", "s4", 17), ("TRESZENTOS", "s4", 26), ("TERRA", "s4", 30),
    ("PEDRA", "s5", 8), ("OITOOITOCINCO", "s5", 17), ("RECONHECE", "s5", 27), ("ARROZ", "s6", 11), ("CRISTAIS", "s6", 16), ("AGUA", "s6", 22),
    ("ESPACO", "s7", 5), ("NAO", "s7", 6), ("YANG", "s7", 11), ("LARGURA", "s7", 23),
    ("ABRIU", "s8", 6), ("MANCHUS", "s8", 12), ("CAIU", "s8", 16), ("HOJE", "s8", 19), ("DEZ", "s8", 22), ("SABE", "s8", 30),
]
for name, k, i in ANCHORS:
    print(f"  {name:14s} = {word(k, i):6.2f}s  ({word_text(k, i)})")
print("cortes (s):", [round(x, 2) for x in S])

# ---------------------------------------------------------------- harmonia
# Ré menor pentatônica (D F G A C) é o material melódico; a harmonia vem destes acordes.
CH = {
    "Dm": [50, 57, 60, 65],       # D A C F
    "Dm9": [50, 57, 60, 64, 65],  # D A C E F — aireado (espaço)
    "Bb": [46, 50, 53, 58],
    "F": [53, 57, 60, 65],
    "C": [48, 52, 55, 60],
    "Gm": [43, 50, 55, 58],
    "A": [45, 49, 52, 57],
    "Fadd9": [53, 57, 60, 67],
}
ROOT_NOTE = {"Dm": 38, "Dm9": 38, "Bb": 34, "F": 41, "C": 36, "Gm": 31, "A": 33, "Fadd9": 41}
PENT = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84]  # D4 F4 G4 A4 C5 D5 F5 G5 A5 C6
PENT_LO = [50, 53, 55, 57, 60, 62, 65, 67]       # D3 ... G4
NIGHT = ["Dm", "Bb", "Gm", "A"]
MING = ["Bb", "F", "C", "Dm"]
ARROZ_PROG = ["Bb", "F", "Gm", "C"]
SPACE = ["Dm9", "Bb", "F", "Dm9"]
TENSE = ["Gm", "A", "Gm", "A"]
HOME = ["F", "C", "Dm", "Bb"]
FINAL = ["Fadd9", "F", "Bb", "Fadd9"]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def stereo(x, p=0.0):
    if x.ndim == 2:
        return x
    return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], axis=1)


def norm(x):
    """Os timbres de sfx.py só são normalizados em save(); aqui entram crus → normaliza para pico 1."""
    return x / (np.max(np.abs(x)) + 1e-9)


def place(bus, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(bus):
        return
    if sig.ndim == 1:
        sig = stereo(sig)
    n = min(len(sig), len(bus) - i)
    bus[i : i + n] += sig[:n] * gain


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)


def env(d, a, r):
    t = tt(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1)


def saw(f, d):
    t = tt(d)
    return 2 * ((f * t) % 1) - 1


def ir(length, decay, damp=6500):
    n = int(length * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal((n, 2)) * np.exp(-t / decay)[:, None]
    return lp(noise, damp)


def verb(x, h):
    """Reverb por convolução, canal a canal (IR estéreo)."""
    y = np.stack([fftconvolve(x[:, c], h[:, c])[: len(x)] for c in range(x.shape[1])], axis=1)
    return y / (np.max(np.abs(y)) + 1e-9) * (np.max(np.abs(x)) + 1e-9)


# ---------------------------------------------------------------- instrumentos
def zheng(m, d=1.3, bright=1.0):
    """Corda pinçada (guzheng/dizi-like): harmônicos decaindo rápido + pequeno deslize de afinação na ataque."""
    t = tt(d)
    f = hz(m)
    glide = 1 + 0.012 * np.exp(-t / 0.03)
    ph = 2 * np.pi * np.cumsum(f * glide) / SR
    y = np.sin(ph) * np.exp(-t / 0.42)
    y += 0.45 * bright * np.sin(2 * ph) * np.exp(-t / 0.22)
    y += 0.25 * bright * np.sin(3.01 * ph) * np.exp(-t / 0.12)
    y += 0.12 * np.sin(4.2 * ph) * np.exp(-t / 0.06)
    pick = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.006) * 0.25
    return (y + pick) * env(d, 0.002, 0.3)


def marimba(m, d=0.9, bright=1.0):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.28)
    y += 0.35 * bright * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t / 0.07)
    y += 0.15 * np.sin(2 * np.pi * f * 10.2 * t) * np.exp(-t / 0.03)
    return y * env(d, 0.002, 0.25)


def pluck(m, d=0.4):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2 * t) + 0.25 * np.sin(2 * np.pi * f * 3.01 * t)
    return y * np.exp(-t / 0.12) * env(d, 0.002, 0.1)


def pad(chord, d, cutoff=1500, gain=1.0):
    t = tt(d)
    y = np.zeros(len(t))
    for m in chord:
        f = hz(m)
        y += saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.5 + np.sin(2 * np.pi * f * 0.5 * t) * 0.3
    y = lp(y, cutoff)
    return y * env(d, 0.6, 0.9) * gain / len(chord)


def drone(m, d, gain=1.0):
    """Bordão grave contínuo (D1/D2) com leve batimento — a 'noite'."""
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t))
    return lp(y, 300) * env(d, 1.2, 1.5) * gain


def bass(m, d):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.15)
    return np.tanh(y * 1.3) * env(d, 0.01, 0.2)


def kick(g=1.0):
    t = tt(0.32)
    f = 120 * np.exp(-t / 0.05) + 42
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11) * g


def taiko(g=1.0, tone=1.0):
    """Tambor grave grande: mais corpo que o kick, com 'pele' (ruído curto) e cauda."""
    t = tt(0.55)
    f = (95 * tone) * np.exp(-t / 0.07) + 38
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2)
    y += 0.25 * np.sin(2 * np.pi * np.cumsum(f * 1.6) / SR) * np.exp(-t / 0.08)
    y += lp(rng.standard_normal(len(t)), 700) * np.exp(-t / 0.03) * 0.6
    return np.tanh(y * 1.2) * g


def tom(g=1.0, f0=140):
    t = tt(0.3)
    f = f0 * np.exp(-t / 0.06) + f0 * 0.6
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.1) * g


def shaker():
    t = tt(0.09)
    return hp(rng.standard_normal(len(t)), 5000) * np.exp(-t / 0.025) * 0.5


def clap():
    t = tt(0.2)
    n = hp(rng.standard_normal(len(t)), 1500) * np.exp(-t / 0.05)
    return n * (1 + 0.5 * (t < 0.03))


def bell(m, d=2.2):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.9)
    y += 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.4)
    y += 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.2)
    return y * env(d, 0.003, 0.5)


def gong(m=38, d=4.5, g=1.0):
    """Gongo: parciais inarmônicos, ataque lento (swell), cauda longa."""
    t = tt(d)
    f = hz(m)
    y = np.zeros(len(t))
    for r, a, tau in [(1.0, 1.0, 2.2), (1.47, 0.6, 1.6), (2.09, 0.4, 1.1), (2.78, 0.3, 0.8), (3.9, 0.2, 0.5)]:
        y += a * np.sin(2 * np.pi * f * r * t + 0.3 * np.sin(2 * np.pi * 3 * t)) * np.exp(-t / tau)
    swell = np.minimum(1, t / 0.06) * (1 + 0.5 * np.exp(-t / 0.25))
    return y * swell * env(d, 0.01, 1.2) * g / 2.5


def riser(d):
    t = tt(d)
    n = rng.standard_normal(len(t))
    y = hp(n, 800) * (t / d) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (t / d)) / SR) * 0.15 * (t / d)
    return (y * 0.8 + tone) * env(d, 0.05, 0.08)


def soft_hit(size=1.0):
    t = tt(1.6 * size)
    y = np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t / (0.25 * size)) + 40) / SR) * np.exp(-t / (0.5 * size))
    n = lp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.12) * 0.5
    return np.tanh((y + n) * 1.2)


# ---------------------------------------------------------------- arranjo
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


def melody(start, end, prog, step, pattern, gain, inst=zheng, scale=PENT, octave=0):
    """Frases pentatônicas: `pattern` são índices na escala, repetidos; a nota muda de oitava por compasso opcionalmente."""
    k = 0
    for t0 in np.arange(start, end - 0.02, step):
        n = scale[pattern[k % len(pattern)] % len(scale)] + octave
        place(leads, stereo(inst(n), (-0.35, 0.35)[k % 2]), t0, gain)
        k += 1


def arps(start, end, prog, step, pattern, gain, inst=marimba, octave=12):
    k = 0
    for t0 in np.arange(start, end - 0.02, step):
        name = chord_at(t0, prog, start)
        n = CH[name][pattern[k % len(pattern)] % 4] + octave
        place(leads, stereo(inst(n), (-0.35, 0.35)[k % 2]), t0, gain)
        k += 1


def basses(start, end, prog, pattern, gain, note=None):
    for t0 in np.arange(start, end - 0.02, BEAT / 2):
        k = int(round((t0 - start) / (BEAT / 2)))
        if not pattern[k % len(pattern)]:
            continue
        name = chord_at(t0, prog, start)
        place(low, stereo(bass(note if note is not None else ROOT_NOTE[name], BEAT * 0.45)), t0, gain)


def groove(start, end, kick_g, hat_g, clap_g=0.0):
    for t0 in np.arange(start, end - 0.02, BEAT):
        k = int(round((t0 - start) / BEAT))
        if k % 2 == 0 and kick_g > 0:
            place(drums, taiko(kick_g), t0, 1.0)
            kicks.append((t0, kick_g))
        if k % 2 == 1 and clap_g > 0:
            place(drums, clap(), t0, clap_g)
        for sub in (0.0, 0.5):
            place(drums, stereo(shaker(), 0.3 if sub else -0.2), t0 + sub * BEAT, hat_g * (1.0 if sub else 0.6))


def gallop_groove(start, end, g=0.6, hats=0.35):
    """Galope (dum · da-da) em cada tempo: taiko no tempo, dois toms em colcheia-e-meia."""
    for t0 in np.arange(start, end - 0.05, BEAT):
        place(drums, taiko(g), t0, 1.0)
        kicks.append((t0, g))
        for j, dt in enumerate((0.5 * BEAT, 0.75 * BEAT)):
            place(drums, stereo(tom(g * (0.8 if j == 0 else 0.65), 150), 0.25 if j else -0.25), t0 + dt, 1.0)
        for sub in (0.0, 0.25, 0.5, 0.75):
            place(drums, stereo(shaker(), 0.3 if int(sub * 4) % 2 else -0.2), t0 + sub * BEAT, hats * (0.6 if int(sub * 4) % 2 else 1.0))


def bells(at, notes, step=0.09, gain=0.2, pan0=-0.4, pan_step=0.27, d=1.8):
    for k, m in enumerate(notes):
        place(leads, stereo(bell(m, d), pan0 + pan_step * k), at + step * k, gain)


# 1) sentinela — noite: bordão em Ré, vento, pad fechado, frase de corda pinçada espaçada (pergunta);
#    em "No horizonte" o galope entra de longe e cresce até o corte
place(low, stereo(drone(38, S[1] + 0.3, 0.32)), 0.0, 1.0)
section_pads(0.0, S[1], ["Dm", "Dm", "Bb", "Dm"], 800, 0.6)
place(fx, stereo(norm(sfx.wind(5.0)), 0.2), 0.1, 0.32)
place(fx, stereo(norm(sfx.wind(4.0)), -0.3), 5.2, 0.26)
for t0, m in [(0.9, 69), (1.3, 65), (2.2, 62), (NOITE - 0.1, 74)]:
    place(leads, stereo(zheng(m, 1.8), 0.15), t0, 0.42)
place(leads, stereo(bell(86, 2.4), -0.3), NOITE, 0.16)
for t0, m in [(NOITE + 1.3, 67), (NOITE + 1.7, 69), (NOITE + 2.4, 72)]:
    place(leads, stereo(zheng(m, 1.4), -0.15), t0, 0.36)
# horda no horizonte: toms de galope bem baixos crescendo
_g = np.arange(CAVALEIROS, S[1] - 0.3, BEAT)
for k, t0 in enumerate(_g):
    g = 0.12 + 0.38 * (k / max(1, len(_g) - 1))
    place(drums, stereo(tom(g, 110), -0.2), t0, 1.0)
    place(drums, stereo(tom(g * 0.7, 110), 0.2), t0 + 0.5 * BEAT, 1.0)
    place(drums, stereo(tom(g * 0.8, 110), 0.1), t0 + 0.75 * BEAT, 1.0)
place(fx, riser(1.5), S[1] - 1.5, 0.3)

# 2) código — taiko + gongo; frases pentatônicas respondem; "um tiro" = baque + silêncio de meio compasso; "dez mil" = gongo
section_pads(S[1], S[2], ["Dm", "Dm", "Bb", "C"], 1200, 0.7)
groove(S[1] + BEAT, Tiro - 0.1, 0.55, 0.4)
basses(S[1] + BEAT, Tiro - 0.1, ["Dm", "Dm", "Bb", "C"], [1, 0, 0, 1, 0, 0, 1, 0], 0.5, note=38)
place(fx, stereo(gong(45, 4.0)), FOGO, 0.32)
place(fx, stereo(norm(sfx.fire_low())), FOGO - 0.1, 0.16)
melody(S[1] + 2 * BEAT, S[1] + 2 * BAR, None, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 0.34)
melody(S[1] + 2 * BAR + BEAT, Tiro - 0.4, None, BEAT / 2, [4, 5, 4, 3, 2, 3, 1, 0], 0.36)
place(fx, stereo(norm(sfx.boom())), Tiro, 0.55)
place(fx, stereo(soft_hit(0.9)), Tiro, 0.5)
groove(Tiro + 2 * BEAT, CINCO - 0.05, 0.6, 0.42)        # meia pausa depois do tiro, e volta
basses(Tiro + 2 * BEAT, CINCO - 0.05, ["Dm"], [1, 0, 1, 0, 1, 0, 1, 1], 0.5, note=38)
place(leads, stereo(bell(93, 1.4), 0.3), Tiro + 0.02, 0.18)
bells(CINCO, [74, 77, 81, 84, 86], step=0.16, gain=0.2)
for k in range(5):
    place(drums, taiko(0.5 + 0.1 * k), CINCO + 0.16 * k, 1.0)
    kicks.append((CINCO + 0.16 * k, 0.5))
place(fx, stereo(gong(38, 5.0)), DEZMIL, 0.5)
place(fx, stereo(soft_hit(1.1)), DEZMIL, 0.5)
place(low, stereo(bass(38, 2.0)), DEZMIL, 0.6)

# 3) revezamento — galope (dum · da-da) e arpejos que sobem a crista compasso a compasso; "horas" = sinos
section_pads(S[2], S[3], ["Dm", "Bb", "C", "Dm"], 1500, 0.75)
gallop_groove(S[2], S[3] - 0.3, 0.6, 0.35)
basses(S[2], S[3] - 0.3, ["Dm", "Bb", "C", "Dm"], [1, 0, 0, 1, 0, 0, 1, 0], 0.55)
for k in range(4):
    t0 = S[2] + k * BAR
    melody(t0, t0 + BAR - 0.05, None, BEAT / 2, [0, 1, 2, 3, 2, 3, 4, 5], 0.3 + 0.04 * k, octave=0 if k < 2 else 12)
place(fx, stereo(norm(sfx.ignite())), word("s3", 4), 0.3)
place(fx, stereo(norm(sfx.ignite())), word("s3", 8), 0.3)
place(fx, stereo(gong(50, 3.0)), RAPIDO, 0.3)
bells(HORAS - 0.1, [74, 77, 81, 86], step=0.12, gain=0.2)
place(fx, riser(1.4), S[3] - 1.4, 0.3)
for k in range(4):
    place(drums, taiko(0.6), S[3] - 2 * BEAT + k * BEAT / 2, 1.0)

# 4) Qin — marcha pesada (taiko em 1 e 3, baixo em colcheias), pad escuro; "300 mil" dobra o tambor; "terra socada" = baque
section_pads(S[3], S[4], NIGHT, 900, 0.85)
for t0 in np.arange(S[3], TRESZENTOS - 0.05, BEAT):
    k = int(round((t0 - S[3]) / BEAT))
    name = chord_at(t0, NIGHT, S[3])
    place(low, stereo(bass(ROOT_NOTE[name], BEAT * 0.7)), t0, 0.55)
    if k % 2 == 0:
        place(drums, taiko(0.6), t0, 1.0)
        kicks.append((t0, 0.5))
    else:
        place(drums, stereo(tom(0.4, 130), 0.2), t0 + BEAT / 2, 1.0)
melody(S[3] + BEAT, QIN - 0.2, None, BEAT, [0, 0, 2, 1, 0, 2, 3, 2], 0.3, scale=PENT_LO)
place(fx, stereo(gong(41, 4.0)), QIN, 0.5)
melody(QIN, TRESZENTOS - 0.1, None, BEAT / 2, [1, 2, 3, 2, 3, 4, 3, 2], 0.34, scale=PENT_LO)
for t0 in np.arange(TRESZENTOS, TERRA - 0.05, BEAT / 2):   # 300 mil homens: tambor em colcheias
    place(drums, taiko(0.7 if int(round((t0 - TRESZENTOS) / (BEAT / 2))) % 2 == 0 else 0.45), t0, 1.0)
    kicks.append((t0, 0.5))
place(fx, stereo(gong(38, 4.5)), TRESZENTOS, 0.6)
place(low, stereo(bass(38, 2.5)), TRESZENTOS, 0.6)
place(fx, stereo(norm(sfx.crumble())), TERRA, 0.3)
place(fx, stereo(soft_hit(0.9)), TERRA, 0.45)
place(fx, riser(1.4), S[4] - 1.4, 0.28)

# 5) Ming — groove sólido (taiko, chimbal, palma), acordes mais abertos (Bb–F–C–Dm), cordas pinçadas; sinos em "8.850"
section_pads(S[4], S[5], MING, 1800, 0.7)
place(fx, stereo(norm(sfx.rack(0.6))), S[4] + 0.2, 0.25)
groove(S[4] + BEAT, S[5] - 0.3, 0.6, 0.5, 0.2)
basses(S[4] + BEAT, S[5] - 0.3, MING, [1, 0, 1, 1, 0, 1, 1, 0], 0.55)
melody(S[4] + BEAT, PEDRA - 0.1, MING, BEAT / 2, [2, 3, 4, 3, 2, 1, 2, 3], 0.34)
melody(PEDRA + 0.2, OITOOITOCINCO - 0.2, MING, BEAT / 2, [4, 5, 6, 5, 4, 3, 2, 3], 0.36)
place(fx, stereo(norm(sfx.clank())), PEDRA, 0.25)
place(fx, stereo(norm(sfx.paper())), OITOOITOCINCO, 0.22)
bells(OITOOITOCINCO, [74, 77, 81, 84, 89], step=0.14, gain=0.2)
place(fx, stereo(gong(50, 3.5)), OITOOITOCINCO, 0.3)
melody(OITOOITOCINCO + 0.6, RECONHECE - 0.2, MING, BEAT / 2, [6, 7, 6, 5, 4, 5, 3, 2], 0.34)
place(fx, stereo(norm(sfx.shimmer())), RECONHECE, 0.3)
for k, m in enumerate([81, 84, 89]):
    place(leads, stereo(bell(m, 2.0), -0.3 + 0.3 * k), RECONHECE + 0.06 * k, 0.2)
place(fx, riser(1.5), S[5] - 1.5, 0.26)

# 6) arroz — chuva, textura leve: pad quente, arpejos de marimba em meios-tempos, brilho em "cristais", bolhas em "água"
section_pads(S[5], S[6], ARROZ_PROG, 1400, 0.7)
place(fx, stereo(norm(sfx.rain(5.0))), S[5] - 0.3, 0.22)
place(fx, stereo(norm(sfx.rain(5.0))), S[5] + 4.6, 0.22)
place(fx, stereo(norm(sfx.bubbles(1.4))), ARROZ, 0.22)
arps(S[5] + BEAT, CRISTAIS - 0.2, ARROZ_PROG, BEAT, [0, 2, 1, 3, 2, 3, 1, 2], 0.3)
for k, t0 in enumerate(np.arange(S[5] + BEAT, CRISTAIS - 0.2, BAR)):
    place(drums, taiko(0.3), t0, 1.0)
    place(drums, stereo(tom(0.25, 140), 0.2), t0 + 2 * BEAT, 1.0)
place(fx, stereo(norm(sfx.shimmer())), CRISTAIS, 0.32)
bells(CRISTAIS, [86, 89, 93, 96, 98], step=0.08, gain=0.16, d=1.2)
melody(CRISTAIS + 0.3, AGUA - 0.2, ARROZ_PROG, BEAT / 2, [7, 6, 7, 8, 6, 7, 5, 6], 0.3, inst=marimba)
place(fx, stereo(norm(sfx.bubbles(1.2, n=22, lo=700, hi=2000))), AGUA, 0.25)
place(fx, stereo(norm(sfx.shimmer())), word("s6", 25), 0.22)
place(fx, riser(1.2), S[6] - 1.2, 0.2)

# 7) espaço — aireado e sem ritmo; bordão grave; frase lenta de sinos; "Não" = baque + vazio; "Yang" = bipes; riser para o portão
section_pads(S[6], S[7], SPACE, 2300, 0.75)
place(low, stereo(drone(38, S[7] - S[6], 0.3)), S[6], 1.0)
place(fx, stereo(norm(sfx.wind(4.0))), S[6], 0.22)
for k, m in enumerate([74, 77, 81, 79]):
    place(leads, stereo(zheng(m, 2.6), -0.3 + 0.2 * k), S[6] + BEAT + k * BAR / 2, 0.36)
place(leads, stereo(bell(93, 2.6), 0.3), ESPACO, 0.2)
place(fx, stereo(soft_hit(1.2)), NAO, 0.55)
place(fx, stereo(gong(36, 4.0)), NAO, 0.4)
for k in range(2):
    place(fx, stereo(norm(sfx.radio_beep())), YANG + 0.55 * k, 0.32)
place(leads, stereo(zheng(86, 2.4), 0.2), YANG + 0.1, 0.32)
place(leads, stereo(zheng(81, 2.4), -0.2), word("s7", 16), 0.3)      # "não vi"
place(leads, stereo(pluck(84, 1.6), 0.0), LARGURA, 0.3)
place(fx, stereo(norm(sfx.shimmer())), LARGURA, 0.2)
place(fx, riser(1.8), S[7] - 1.8, 0.3)

# 8) portão — tensão (Gm/A, pulso grave, taiko espaçado) até "abriu" (gongo + range); manchus = galope;
#    "nunca caiu" = baque; "Hoje" resolve em Fá (groove, cordas, sinos); "sabe" = baque final + acorde longo
section_pads(S[7], HOJE, TENSE, 1000, 0.8)
for t0 in np.arange(S[7] + BEAT, HOJE - 0.1, BEAT):
    name = chord_at(t0, TENSE, S[7])
    place(low, stereo(bass(ROOT_NOTE[name], BEAT * 0.8)), t0, 0.5)
    if int(round((t0 - S[7]) / BEAT)) % 2 == 0:
        place(drums, taiko(0.5), t0, 1.0)
        kicks.append((t0, 0.4))
place(fx, stereo(gong(43, 4.5)), ABRIU, 0.55)
place(fx, stereo(norm(sfx.gate())), ABRIU - 0.2, 0.35)
melody(S[7] + BEAT, ABRIU - 0.2, None, BEAT, [0, 1, 0, 2, 1, 0, 1, 3], 0.3, scale=PENT_LO)
gallop_groove(MANCHUS - 0.1, CAIU - 0.2, 0.55, 0.3)
melody(MANCHUS, CAIU - 0.2, None, BEAT / 2, [3, 2, 1, 2, 0, 1, 2, 3], 0.32, scale=PENT_LO)
place(fx, stereo(soft_hit(1.0)), CAIU, 0.5)
place(fx, stereo(gong(38, 4.0)), word("s8", 18), 0.45)      # "foi aberta"
# hoje: resolução
place(fx, stereo(soft_hit(1.0)), HOJE, 0.5)
place(fx, stereo(norm(sfx.shimmer())), HOJE, 0.3)
section_pads(HOJE, DUR, FINAL, 2400, 0.85)
groove(HOJE + BEAT, SABE - 0.3, 0.55, 0.45, 0.25)
basses(HOJE + BEAT, SABE, FINAL, [1, 0, 1, 0, 1, 0, 1, 1], 0.5)
melody(HOJE + BEAT, DEZ - 0.1, FINAL, BEAT / 2, [2, 3, 4, 5, 4, 3, 2, 1], 0.36, scale=[65, 67, 69, 72, 74, 77, 79, 81, 84])
melody(DEZ, SABE - 0.3, FINAL, BEAT / 2, [5, 6, 7, 6, 5, 4, 3, 2], 0.36, scale=[65, 67, 69, 72, 74, 77, 79, 81, 84])
bells(DEZ, [81, 84, 86, 89], step=0.12, gain=0.2, d=1.6)
place(fx, stereo(norm(sfx.crowd(3.0))), HOJE + 0.3, 0.18)
for k, m in enumerate([77, 81, 84, 88, 91]):
    place(leads, stereo(bell(m, 2.8), -0.6 + 0.3 * k), SABE + 0.05 * k, 0.24)
place(fx, stereo(soft_hit(1.0)), SABE, 0.5)
place(fx, stereo(gong(41, 5.0)), SABE, 0.5)
place(fx, stereo(norm(sfx.shimmer())), SABE, 0.3)
place(low, stereo(np.sin(2 * np.pi * hz(29) * tt(5.0)) * env(5.0, 0.05, 3.0) * 0.6), SABE, 1.0)
place(pads, pad(CH["Fadd9"], DUR - SABE + 0.5, 2400, 1.0), SABE, 1.0)

# ---------------------------------------------------------------- mixagem
sc = np.ones(N)
tf = np.arange(N) / SR
for k, depth in kicks:
    i = int(k * SR)
    seg = tf[i : i + int(0.3 * SR)] - k
    sc[i : i + len(seg)] = np.minimum(sc[i : i + len(seg)], 1 - 0.45 * depth * np.exp(-seg / 0.09))
sc = lp(sc, 40)
pads *= sc[:, None]
low *= (sc**0.5)[:, None]

delay = int(BEAT * 0.75 * SR)
echo = np.zeros_like(leads)
echo[delay:, 0] = leads[:-delay, 1] * 0.28
echo[2 * delay :, 1] = leads[: -2 * delay, 0] * 0.18
leads = leads + lp(echo, 4000)

wet = verb(pads * 0.3 + leads * 0.45 + fx * 0.3, ir(2.6, 0.7)) * 0.8 + verb(drums * 0.08, ir(0.8, 0.18))
mix = drums * 0.7 + low * 0.9 + pads * 0.9 + leads * 0.85 + fx * 0.7 + wet
mix = hp(mix, 28)
mix *= (np.clip((DUR - tf) / 0.9, 0, 1) ** 1.5)[:, None]
mix = np.tanh(mix * 1.1)
mix *= 0.89 / np.max(np.abs(mix))
OUT.parent.mkdir(parents=True, exist_ok=True)
sf.write(OUT, mix.astype(np.float32), SR, subtype="PCM_16")
print(f"music: {OUT} ({DUR:.1f}s)")
