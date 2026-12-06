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
BPM = 96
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
DEZ = word("s8", 11)   # "21 mil"
SABE = word("s8", 27)   # "sabe"

ANCHORS = [
    ("QUILOMETROS", "s1", 14), ("PORQUE", "s1", 17), ("COMO", "s1", 19),
    ("MONGOIS", "s2", 8), ("ATACAVAM", "s2", 9), ("PARAR", "s2", 17),
    ("PORTOES", "s3", 6), ("SEDA", "s3", 13), ("IMPOSTOS", "s3", 15),
    ("QIN", "s4", 5), ("TREZENTOS", "s4", 22), ("MUROS", "s4", 15),
    ("TERRA", "s5", 4), ("PILOES", "s5", 11), ("DURA", "s5", 21),
    ("PEDRA", "s6", 5), ("TIJOLO", "s6", 7), ("ARGAMASSA", "s6", 22), ("ARROZ", "s6", 28),
    ("CRISTAS", "s7", 3), ("BURROS", "s7", 20), ("FOGUEIRAS", "s7", 26),
    ("OITOOITOCINCO", "s8", 6), ("DEZMIL", "s8", 11), ("DEFENDER", "s8", 18), ("CONTROLAR", "s8", 22), ("SABE", "s8", 27),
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
MING = ["Bb", "F", "C", "Dm"]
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


# v2 — "A Muralha da China: como e por que foi construída" (todas as cenas de dia)
# Assinatura rítmica da OBRA: o pilão — um baque grave seco (thud + tom) em "um · dois · DESCANSO", com uma
# camada de "há" coletivo (sopro curto) no contratempo. Entra na cena 4 (Qin), comanda a 5 (hangtu), volta na 7.
def rammer(start, end, g=0.6, period=None, breathe=True):
    """Pilões: baque grave a cada `period` s (padrão = 1 compasso), com variação de intensidade; respiração entre."""
    period = period or BAR
    t0 = start
    k = 0
    while t0 < end - 0.05:
        gk = g * (0.85 + 0.15 * np.sin(k * 1.7))
        place(drums, stereo(norm(sfx.thud()) * gk, -0.15), t0, 1.0)
        place(drums, stereo(tom(gk * 0.5, 95), 0.15), t0 + 0.012, 1.0)
        place(drums, stereo(norm(sfx.thud()) * gk * 0.8, 0.15), t0 + BEAT * 0.5, 1.0)
        place(drums, stereo(tom(gk * 0.4, 110), -0.15), t0 + BEAT * 0.5 + 0.012, 1.0)
        kicks.append((t0, 0.55 * gk))
        kicks.append((t0 + BEAT * 0.5, 0.4 * gk))
        if breathe:
            # "há" coletivo: ruído soproso curto no contratempo do segundo baque
            n = int(0.22 * SR)
            br = hp(rng.standard_normal(n), 500) * np.hanning(n) ** 2 * 0.12 * gk
            place(drums, stereo(br, 0.0), t0 + BEAT * 0.5 + 0.06, 1.0)
        t0 += period
        k += 1


def crew_groove(start, end, g=0.5):
    """Groove de canteiro: pilão nos tempos 1 e 3, chimbal em colcheias, palma fraca no 2 e 4."""
    t0 = start
    while t0 < end - 0.05:
        place(drums, stereo(norm(sfx.thud()) * g, -0.1), t0, 1.0)
        kicks.append((t0, 0.5 * g))
        place(drums, stereo(norm(sfx.thud()) * g * 0.75, 0.1), t0 + 2 * BEAT, 1.0)
        kicks.append((t0 + 2 * BEAT, 0.4 * g))
        for j in range(8):
            place(drums, stereo(shaker(), 0.3 if j % 2 else -0.25), t0 + j * BEAT / 2, 0.3 * (1.0 if j % 2 else 0.6))
        place(drums, stereo(clap(), 0.0), t0 + BEAT, 0.35 * g)
        place(drums, stereo(clap(), 0.0), t0 + 3 * BEAT, 0.35 * g)
        t0 += BAR


# 1) pergunta — dia claro: vento leve na crista, pad aberto (Dm → Bb), frase de zheng em forma de pergunta (sobe,
#    fica em suspenso); "vinte e um mil quilômetros" = sinos ascendentes; "Por quê?" = baque + vazio; "E como?" = baque + vazio
section_pads(0.0, S[1], ["Dm", "Dm", "Bb", "Dm"], 1400, 0.6)
place(fx, stereo(norm(sfx.wind(5.0)), 0.2), 0.1, 0.26)
place(fx, stereo(norm(sfx.wind(4.5)), -0.3), 6.0, 0.22)
for t0, m in [(0.9, 69), (1.3, 65), (2.2, 62), (word("s1", 6) - 0.05, 74)]:
    place(leads, stereo(zheng(m, 1.8), 0.15), t0, 0.42)
bells(word("s1", 10) - 0.05, [74, 77, 81, 84], step=0.14, gain=0.2)          # "vinte e um mil quilômetros"
place(leads, stereo(bell(86, 2.4), -0.3), word("s1", 14), 0.16)               # "quilômetros"
place(fx, stereo(soft_hit(1.0)), word("s1", 17), 0.5)                           # "Por quê?" → baque
place(fx, stereo(norm(sfx.thud())), word("s1", 17), 0.4)
kicks.append((word("s1", 17), 0.6))
place(leads, stereo(zheng(67, 2.2), 0.0), word("s1", 17) + 0.08, 0.3)
place(fx, stereo(soft_hit(1.0)), word("s1", 19), 0.5)                           # "E como?" → baque
place(fx, stereo(norm(sfx.thud())), word("s1", 19), 0.4)
kicks.append((word("s1", 19), 0.6))
place(leads, stereo(zheng(69, 2.4), 0.0), word("s1", 19) + 0.08, 0.3)
place(fx, stereo(norm(sfx.whoosh(0.9))), S[1] - 0.9, 0.3)

# 2) estepe — do lado norte: galope distante (toms) crescendo com a horda, pad tenso (Dm–Gm), bordão grave;
#    "mongóis" = gongo; "Atacavam, saqueavam e sumiam" = 3 baques; "para parar" = taiko em quatro
_g = np.arange(S[1] + BEAT, word("s2", 9), BEAT)
for k, t0 in enumerate(_g):
    g = 0.1 + 0.42 * (k / max(1, len(_g) - 1))
    place(drums, stereo(tom(g, 105), -0.2), t0, 1.0)
    place(drums, stereo(tom(g * 0.7, 105), 0.2), t0 + 0.5 * BEAT, 1.0)
    place(drums, stereo(tom(g * 0.8, 105), 0.1), t0 + 0.75 * BEAT, 1.0)
section_pads(S[1], S[2], ["Dm", "Dm", "Gm", "A"], 1100, 0.7)
basses(S[1] + BEAT, word("s2", 9) - 0.05, ["Dm", "Dm", "Gm", "A"], [1, 0, 0, 1, 0, 0, 1, 0], 0.45, note=38)
place(fx, stereo(gong(43, 4.0)), word("s2", 8), 0.4)                           # "mongóis"
melody(S[1] + 2 * BEAT, word("s2", 8) - 0.3, None, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 0.3, scale=PENT_LO)
for i, acc in zip((9, 10, 12), (1.0, 0.85, 1.0)):                                # "Atacavam, saqueavam e sumiam"
    place(drums, stereo(taiko(0.75 * acc)), word("s2", i), 1.0)
    place(fx, stereo(norm(sfx.thud()) * 0.5), word("s2", i), 1.0)
    kicks.append((word("s2", i), 0.6))
for k in range(4):                                                               # "para parar esses cavaleiros"
    place(drums, taiko(0.55 + 0.1 * k), word("s2", 16) + k * BEAT, 1.0)
    kicks.append((word("s2", 16) + k * BEAT, 0.45))
place(fx, stereo(riser(1.2)), S[2] - 1.2, 0.26)

# 3) fronteira — o groove "do comércio": compasso binário tranquilo (taiko, chimbal), acordes Bb–F–C–Dm, arpejos de
#    marimba (caravana); "portões" = portão (sfx.gate) + gongo; "Rota da Seda" = sinos; "impostos" = moedas (clank+paper);
#    "quem entrava e quem saía" = pergunta/resposta em duas vozes
section_pads(S[2], S[3], ["Bb", "F", "C", "Dm"], 1600, 0.7)
groove(S[2] + BEAT, S[3] - 0.3, 0.5, 0.42, 0.12)
basses(S[2] + BEAT, S[3] - 0.3, ["Bb", "F", "C", "Dm"], [1, 0, 0, 1, 0, 0, 1, 0], 0.5)
place(fx, stereo(norm(sfx.gate())), word("s3", 6) - 0.1, 0.35)                  # "portões"
place(fx, stereo(gong(50, 3.5)), word("s3", 6), 0.3)
arps(S[2] + BEAT, word("s3", 9) - 0.2, ["Bb", "F", "C", "Dm"], BEAT, [0, 2, 1, 3, 2, 3, 1, 2], 0.28)
bells(word("s3", 11), [74, 77, 81, 86], step=0.12, gain=0.2)                    # "Rota da Seda"
place(fx, stereo(norm(sfx.clank())), word("s3", 15), 0.28)                       # "impostos" (moedas)
place(fx, stereo(norm(sfx.paper())), word("s3", 15) + 0.08, 0.2)
place(fx, stereo(norm(sfx.clank(0.6))), word("s3", 15) + 0.18, 0.2)
melody(word("s3", 17) - 0.1, word("s3", 20) - 0.1, None, BEAT / 2, [2, 3, 4, 3], 0.34)          # "quem entrava" (pergunta)
melody(word("s3", 20), word("s3", 22) + 0.3, None, BEAT / 2, [3, 2, 1, 0], 0.34, inst=marimba)  # "e quem saía" (resposta)
place(fx, stereo(riser(1.4)), S[3] - 1.4, 0.28)

# 4) Qin — marcha pesada com o pilão (entra aqui e fica como assinatura), pad escuro (Dm–Bb–Gm–A), bordão em Ré;
#    "221 antes de Cristo" = gongo; "Qin Shi Huang" = taiko duplo; "unificou" = acorde longo; "300 mil homens" = dobra o
#    pilão (meio compasso) + gongo; "soldados, camponeses e condenados" = 3 baques; "muros antigos" = baque + crumble
section_pads(S[3], S[4], ["Dm", "Bb", "Gm", "A"], 900, 0.8)
place(low, stereo(drone(38, S[4] - S[3], 0.3)), S[3], 1.0)
rammer(S[3] + BAR, word("s4", 22) - 0.05, 0.55, period=BAR)
basses(S[3] + BEAT, word("s4", 22) - 0.05, ["Dm", "Bb", "Gm", "A"], [1, 0, 0, 1, 0, 0, 1, 0], 0.45, note=38)
place(fx, stereo(gong(41, 4.0)), word("s4", 1), 0.5)                             # "221"
for k in range(2):                                                               # "Qin Shi Huang"
    place(drums, taiko(0.8), word("s4", 5) + k * BEAT / 2, 1.0)
    kicks.append((word("s4", 5) + k * BEAT / 2, 0.6))
place(pads, pad(CH["Dm"], 2.5, 1800, 1.0), word("s4", 8), 0.6)                   # "unificou" — acorde
place(fx, stereo(gong(38, 4.5)), word("s4", 22), 0.55)                          # "300 mil"
rammer(word("s4", 22), word("s4", 25) - 0.05, 0.75, period=BAR / 2, breathe=False)  # dobra o pilão
for i in (25, 26, 28):                                                           # "soldados, camponeses, condenados"
    place(drums, stereo(taiko(0.7)), word("s4", i), 1.0)
    kicks.append((word("s4", i), 0.55))
place(fx, stereo(norm(sfx.crumble())), word("s4", 15), 0.32)                     # "muros antigos"
place(fx, stereo(norm(sfx.thud())), word("s4", 15), 0.5)
melody(word("s4", 19), word("s4", 22) - 0.2, None, BEAT / 2, [0, 2, 3, 4, 3, 2], 0.3, scale=PENT_LO)
place(fx, stereo(riser(1.4)), S[4] - 1.4, 0.28)

# 5) hangtu — o pilão é o protagonista: baques em "terra socada", "pilões", "camada por camada", "formas de madeira";
#    groove de canteiro por baixo; "dura como pedra" = gongo grave + silêncio de meio compasso (a pedra)
section_pads(S[4], S[5], ["Dm", "Dm", "Bb", "C"], 1200, 0.7)
place(fx, stereo(norm(sfx.rack(0.6))), S[4] + 0.15, 0.25)                       # formas de madeira
crew_groove(S[4] + BEAT, word("s5", 20) - 0.3, 0.5)
basses(S[4] + BEAT, word("s5", 20) - 0.3, ["Dm", "Dm", "Bb", "C"], [1, 0, 1, 0, 1, 0, 1, 1], 0.5, note=38)
for i, acc in ((4, 1.0), (5, 0.9), (11, 1.0), (12, 0.8), (13, 0.8), (17, 0.9), (18, 0.7)):
    place(drums, stereo(norm(sfx.thud()) * acc), word("s5", i), 1.0)
    place(drums, stereo(tom(0.5 * acc, 95), 0.1), word("s5", i) + 0.012, 1.0)
    kicks.append((word("s5", i), 0.6))
place(fx, stereo(norm(sfx.rack(0.5))), word("s5", 17), 0.24)                     # "formas" — tábuas
arps(S[4] + BEAT, word("s5", 20) - 0.3, ["Dm", "Dm", "Bb", "C"], BEAT / 2, [0, 2, 1, 3, 2, 1, 3, 2], 0.22, inst=marimba, octave=0)
place(fx, stereo(gong(36, 5.0)), word("s5", 21), 0.6)                           # "dura" — a pedra
place(fx, stereo(soft_hit(1.2)), word("s5", 21), 0.5)
place(low, stereo(bass(38, 2.0)), word("s5", 21), 0.5)
melody(word("s5", 21) + 0.3, word("s5", 23) + 0.4, None, BEAT / 2, [3, 2, 0], 0.3, scale=PENT_LO, inst=pluck)
place(fx, stereo(riser(1.3)), S[5] - 1.3, 0.26)

# 6) Ming — groove sólido e brilhante (taico, chimbal, palma), acordes abertos Bb–F–C–Dm, cordas pinçadas;
#    "pedra e tijolo" = clank (tijolo) + baque; "base de pedra" = tom grave; "miolo" = pad interno; "tijolo cozido" = clank;
#    "argamassa de cal" = textura (bubbles suaves); "sopa de arroz glutinoso" = shimmer + sinos; riser para a serra
section_pads(S[5], S[6], MING, 1800, 0.7)
groove(S[5] + BEAT, S[6] - 0.3, 0.6, 0.5, 0.2)
basses(S[5] + BEAT, S[6] - 0.3, MING, [1, 0, 1, 1, 0, 1, 1, 0], 0.55)
melody(S[5] + BEAT, word("s6", 5) - 0.1, MING, BEAT / 2, [2, 3, 4, 3, 2, 1, 2, 3], 0.34)
place(fx, stereo(norm(sfx.clank())), word("s6", 7), 0.3)                         # "tijolo"
place(fx, stereo(norm(sfx.thud())), word("s6", 5), 0.5)                          # "pedra"
place(drums, stereo(tom(0.6, 80)), word("s6", 8), 1.0)                           # "base"
place(pads, pad(CH["Bb"], 2.0, 900, 0.9), word("s6", 11), 0.5)                   # "miolo" — pad fechado
place(fx, stereo(norm(sfx.clank(0.6))), word("s6", 16), 0.3)                     # "tijolo cozido"
place(fx, stereo(norm(sfx.bubbles(1.2, n=18, lo=300, hi=900))), word("s6", 22), 0.2)   # "argamassa"
place(fx, stereo(norm(sfx.shimmer())), word("s6", 26), 0.3)                      # "sopa de arroz"
bells(word("s6", 26), [81, 84, 86, 89], step=0.1, gain=0.18, d=1.6)
melody(word("s6", 8), word("s6", 15) - 0.1, MING, BEAT / 2, [4, 5, 6, 5, 4, 3, 2, 3], 0.34)
place(fx, stereo(riser(1.4)), S[6] - 1.4, 0.28)

# 7) serra — a subida: groove de canteiro com o pilão (a obra nas cristas), arpejos que sobem compasso a compasso;
#    "nas costas e em cestas" = respiração (há); "de mão em mão" = resposta entre pãs; "burros" = 2 baques curtos (trote);
#    "torres de vigia" = sino; "fogueiras" = ignite + crackle + gongo
section_pads(S[6], S[7], ["Dm", "Bb", "C", "Dm"], 1500, 0.72)
crew_groove(S[6] + BEAT, word("s7", 22) - 0.2, 0.55)
basses(S[6] + BEAT, word("s7", 22) - 0.2, ["Dm", "Bb", "C", "Dm"], [1, 0, 0, 1, 0, 0, 1, 0], 0.5)
rammer(S[6] + BEAT, word("s7", 9) - 0.1, 0.35, period=BAR, breathe=False)
for k in range(4):
    t0 = S[6] + BEAT + k * BAR
    melody(t0, t0 + BAR - 0.05, None, BEAT / 2, [0, 1, 2, 3, 2, 3, 4, 5], 0.28 + 0.04 * k, octave=0 if k < 2 else 12)
for i in (12, 15):                                                               # "costas", "cestas" — há
    n = int(0.3 * SR)
    place(fx, stereo(hp(rng.standard_normal(n), 400) * np.hanning(n) ** 2 * 0.25), word("s7", i) + 0.1, 1.0)
for i, pan in ((16, -0.5), (18, 0.5)):                                           # "mão em mão" — chamada/resposta
    place(leads, stereo(zheng(74 if i == 16 else 77, 0.6), pan), word("s7", i), 0.3)
place(drums, stereo(tom(0.5, 150), 0.0), word("s7", 20), 1.0)                    # "burros" — trote
place(drums, stereo(tom(0.4, 150), 0.0), word("s7", 20) + 0.17, 1.0)
place(leads, stereo(bell(86, 2.0), 0.3), word("s7", 22), 0.2)                    # "torres de vigia"
place(fx, stereo(norm(sfx.ignite())), word("s7", 26), 0.4)                       # "fogueiras"
place(fx, stereo(norm(sfx.crackle(2.0))), word("s7", 26) + 0.2, 0.2)
place(fx, stereo(gong(50, 4.0)), word("s7", 26), 0.4)
place(fx, stereo(riser(1.6)), S[7] - 1.6, 0.3)

# 8) fecho — plano geral: o pilão uma última vez (dois compassos), depois a resolução em Fá (groove, cordas, sinos);
#    "8.850" = sinos; "21 mil" = gongo + taiko; "defender" = baque; "controlar" = baque; "Agora você sabe" = baque final,
#    acorde longo Fadd9 e sino
section_pads(S[7], word("s8", 17), ["Dm", "Bb", "F", "C"], 1700, 0.72)
rammer(S[7] + BEAT, S[7] + 1 + 2 * BAR, 0.5, period=BAR)
groove(S[7] + BEAT + 2 * BAR, word("s8", 17) - 0.3, 0.55, 0.45, 0.15)
basses(S[7] + BEAT, word("s8", 17) - 0.3, ["Dm", "Bb", "F", "C"], [1, 0, 0, 1, 0, 0, 1, 0], 0.5)
bells(word("s8", 6), [74, 77, 81, 84], step=0.12, gain=0.2)                      # "8.850"
place(fx, stereo(gong(38, 5.0)), word("s8", 11), 0.55)                          # "21 mil"
place(drums, stereo(taiko(0.8)), word("s8", 11), 1.0)
kicks.append((word("s8", 11), 0.6))
melody(S[7] + BEAT, word("s8", 17) - 0.2, None, BEAT / 2, [2, 3, 4, 3, 2, 1, 2, 3], 0.3)
section_pads(word("s8", 17), DUR, FINAL, 2400, 0.85)                            # "Para defender" — resolução
for i in (18, 22):                                                               # "defender", "controlar"
    place(fx, stereo(soft_hit(1.0)), word("s8", i), 0.5)
    place(fx, stereo(norm(sfx.thud())), word("s8", i), 0.45)
    kicks.append((word("s8", i), 0.6))
    place(pads, pad(CH["F" if i == 18 else "C"], 2.2, 2200, 1.0), word("s8", i), 0.5)
groove(word("s8", 17) + BEAT, SABE - 0.3, 0.55, 0.45, 0.25)
basses(word("s8", 17) + BEAT, SABE, FINAL, [1, 0, 1, 0, 1, 0, 1, 1], 0.5)
melody(word("s8", 17) + BEAT, DEZ - 0.1, FINAL, BEAT / 2, [2, 3, 4, 5, 4, 3, 2, 1], 0.36, scale=[65, 67, 69, 72, 74, 77, 79, 81, 84])
melody(DEZ, SABE - 0.3, FINAL, BEAT / 2, [5, 6, 7, 6, 5, 4, 3, 2], 0.36, scale=[65, 67, 69, 72, 74, 77, 79, 81, 84])
bells(DEZ, [81, 84, 86, 89], step=0.12, gain=0.2, d=1.6)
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
