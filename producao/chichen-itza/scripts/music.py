"""Trilha do vídeo 5 — Chichén Itzá (90 s, gerada por código; ~92 bpm, lá menor).

Motivo de "cinzel de pedra" (toque curto de madeira/pedra em colcheias, acento no tempo 2, com a nota do motivo no acento)
sobre um bojo grave de "coração" em lá com quinta aberta (a planície) — gancho; volta nas cenas 3, 4 e 7.
  s2 água: gotas sintéticas em arpejo lento (pentatônica menor) e pad aberto;
  s3 obra: o cinzel é a trilha (ostinato que acelera com a pirâmide subindo);
  s4 calendário: marimba cristalina conta os degraus (4 corridas → 365: um acorde), o coração volta;
  s5 equinócio: acorde maior longo e aberto em ré;
  s6 encaixadas: acordes menores em blocos descendentes (cada camada mais grave), rumor do cenote no baixo;
  s7 selva: o cinzel volta desacelerando até parar (abandono); tema de "descoberta" em 1843 (cordas), depois
     martelos de restauro em ostinato;
  s8 hoje: o motivo do cinzel vira um sino celeste em sol maior, silêncio em "Agora você sabe" e um último acorde.
Música a 0,5 e ducking para 0,17 sob a voz (Soundtrack.tsx), como nas versões anteriores.

Uso: HOME=/home/user python3 scripts/music.py  -> public/audio/music.wav
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "music.wav"

SR = 48000
DUR = 90.0
N = int(SR * DUR)
BPM = 92
BEAT = 60 / BPM          # 0,652 s
BAR = BEAT * 4           # 4/4 = 2,609 s
EIGHTH = BEAT / 2

rng = np.random.default_rng(5)

# ---------------------------------------------------------------- grade: cortes REAIS (scene-plan.ts) + vo.json
CUTS_F = [0, 291, 608, 969, 1367, 1610, 1910, 2358, 2700]
S = [c / 30 for c in CUTS_F]
KEYS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"]
VO_START = {"s1": 0.45, "s2": 9.96, "s3": 20.53, "s4": 32.54, "s5": 45.82, "s6": 53.92, "s7": 63.93, "s8": 78.84}
vo = json.loads((ROOT / "src" / "data" / "vo.json").read_text(encoding="utf-8"))


def word(key, idx, offset=0.0):
    """Tempo absoluto (s) da palavra `idx` da fala `key`."""
    w = vo[key]["words"][min(idx, len(vo[key]["words"]) - 1)]
    return VO_START[key] + w["start"] + offset


ANCHORS = [
    ("PIRAMIDE", "s1", 9), ("COMO", "s1", 17), ("PORQUE", "s1", 20),
    ("CENOTES", "s1", 5), ("CHICHEN", "s2", 11), ("CIDADE", "s2", 24),
    ("RODA", "s3", 10), ("ENTULHO", "s3", 18), ("CAL", "s3", 23),
    ("CALENDARIO", "s4", 4), ("NOVE", "s4", 6), ("365", "s4", 15), ("SECOES", "s4", 21), ("PAINELIS", "s4", 24),
    ("EQUINOXIO", "s5", 2), ("SERPENTE", "s5", 12), ("CABECAS", "s5", 19),
    ("OUTRA", "s6", 3), ("TRONO", "s6", 19), ("CENOTE6", "s6", 22),
    ("ABANDONADA", "s7", 5), ("SELVA", "s7", 8), ("1843", "s7", 16), ("RESTAURACAO", "s7", 25),
    ("HOJE", "s8", 0), ("NINGUEM", "s8", 17), ("MIL", "s8", 21), ("AGORA", "s8", 25), ("SABE", "s8", 27),
]
for name, k, i in ANCHORS:
    print(f"  {name:12s} = {word(k, i):6.2f}s  ({vo[k]['words'][min(i, len(vo[k]['words']) - 1)]['text']})")
print("cortes (s):", [round(x, 3) for x in S])


# ---------------------------------------------------------------- utilidades
def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def stereo(x, p=0.0):
    if x.ndim == 2:
        return x
    return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], axis=1)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def place(bus, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(bus) or i < 0:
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


def square(f, d, duty=0.5):
    t = tt(d)
    return np.where((f * t) % 1 < duty, 1.0, -1.0)


def ir(length, decay, damp=6500):
    n = int(length * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal((n, 2)) * np.exp(-t / decay)[:, None]
    h = lp(noise, damp)
    return h / np.sqrt(np.sum(h ** 2, axis=0, keepdims=True))   # energia unitária: a convolução preserva o RMS


def verb(x, h):
    out = np.zeros_like(x)
    for c in range(2):
        out[:, c] = np.convolve(x[:, c], h[:, c])[: len(x)]
    return out


# ---------------------------------------------------------------- instrumentos
def strings_block(chord, d, cutoff=1200, gain=1.0):
    """Cordas em bloco: serras detunadas, ataque lento."""
    t = tt(d)
    y = np.zeros(len(t))
    for m in chord:
        f = hz(m)
        y += saw(f, d) + saw(f * 1.006, d) + saw(f * 0.994, d) + 0.5 * np.sin(2 * np.pi * f * t)
    y = lp(y, cutoff)
    return y * env(d, 0.28, 0.5) * gain / (len(chord) * 2.5)


def pad(chord, d, cutoff=1500, gain=1.0):
    t = tt(d)
    y = np.zeros(len(t))
    for m in chord:
        f = hz(m)
        y += saw(f, d) * 0.5 + saw(f * 1.004, d) * 0.5 + np.sin(2 * np.pi * f * 0.5 * t) * 0.3
    y = lp(y, cutoff)
    return y * env(d, 0.6, 0.9) * gain / len(chord)


def drone(m, d, gain=1.0):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t))
    return lp(y, 300) * env(d, 1.2, 1.5) * gain


def bass(m, d):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.15)
    return np.tanh(y * 1.3) * env(d, 0.01, 0.2)


def marimba(m, d=0.9, bright=1.0):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.28)
    y += 0.35 * bright * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t / 0.07)
    y += 0.15 * np.sin(2 * np.pi * f * 10.2 * t) * np.exp(-t / 0.03)
    return y * env(d, 0.002, 0.25)


def bell(m, d=2.2, gain=1.0):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.9)
    y += 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.4)
    y += 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.2)
    return y * env(d, 0.003, 0.5) * gain


def soft_hit(size=1.0):
    t = tt(1.6 * size)
    y = np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t / (0.25 * size)) + 40) / SR) * np.exp(-t / (0.5 * size))
    n = lp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.12) * 0.5
    return np.tanh((y + n) * 1.2)


def riser(d):
    t = tt(d)
    n = rng.standard_normal(len(t))
    y = hp(n, 800) * (t / d) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (t / d)) / SR) * 0.15 * (t / d)
    return (y * 0.8 + tone) * env(d, 0.05, 0.08)


def hammer(accent=0.0, d=0.16, tone=1.0):
    """Martelo de restauro: parciais inarmônicos curtos (pedra/ferro) + clique; `accent` 0..1 adiciona corpo."""
    t = tt(d)
    y = np.zeros(len(t))
    for f, g, tau in [(2640 * tone, 1.0, 0.035), (3980 * tone, 0.6, 0.025), (5310 * tone, 0.35, 0.018), (1870 * tone, 0.5, 0.05), (620, 0.9, 0.09)]:
        y += np.sin(2 * np.pi * f * t) * g * np.exp(-t / tau)
    y *= 0.45 + 0.55 * accent if accent > 0 else 1.0
    y += accent * np.sin(2 * np.pi * np.cumsum(180 * np.exp(-t / 0.02) + 90) / SR) * np.exp(-t / 0.07) * 0.8
    hit = hp(rng.standard_normal(len(t)), 3500) * np.exp(-t / 0.004) * 1.4
    return np.tanh((y * 0.45 + hit)) * env(d, 0.0005, 0.06)


def chisel(accent=0.0, d=0.14, pitch=0.0):
    """Cinzel de pedra: toque curto de madeira/pedra (parciais ~1,2 kHz, ~2,8 kHz) + clique; acento adiciona corpo grave."""
    t = tt(d)
    y = np.zeros(len(t))
    k = 2 ** (pitch / 12)
    for f, g, tau in [(1180 * k, 1.0, 0.028), (2760 * k, 0.5, 0.014), (5400 * k, 0.2, 0.008), (420, 0.6 + 0.8 * accent, 0.06)]:
        y += np.sin(2 * np.pi * f * t) * g * np.exp(-t / tau)
    hit = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.003) * 1.2
    return np.tanh((y * 0.5 + hit) * (0.6 + 0.6 * accent)) * env(d, 0.0005, 0.05)


def heartbeat(gain=1.0):
    """Duplo baque grave do 'coração' (tum-tá)."""
    def thump():
        t = tt(0.5)
        return np.tanh(np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t / 0.06) + 42) / SR) * np.exp(-t / 0.14) * 1.4)
    a = thump()
    b = thump() * 0.7
    out = np.zeros(int(0.9 * SR))
    out[: len(a)] += a
    i = int(0.28 * SR)
    out[i : i + len(b)] += b
    return out * gain


def drop(m, d=0.9):
    """Gota sintética: seno com pitch assentando + ressonância cristalina."""
    t = tt(d)
    f = hz(m)
    f_t = f * (1 + 0.25 * np.exp(-t / 0.03))
    y = np.sin(2 * np.pi * np.cumsum(f_t) / SR) * np.exp(-t / 0.22)
    y += 0.3 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / 0.08)
    return y * env(d, 0.002, 0.3)


# ---------------------------------------------------------------- harmonia (MIDI)
CH = {
    "Am": [57, 60, 64, 69],        # lá menor
    "Am9": [57, 60, 64, 67, 71],   # aberto
    "C": [48, 55, 60, 64],
    "D": [50, 57, 62, 66],         # ré maior — equinócio
    "Dadd9": [50, 57, 62, 64, 66],
    "Em": [52, 55, 59, 64],
    "Dm": [50, 53, 57, 62],
    "Alow": [45, 48, 52, 57],      # lá menor uma oitava abaixo — camada mais profunda
    "F": [53, 57, 60, 65],
    "G": [43, 55, 59, 62],         # sol maior — fecho
    "Gadd9": [43, 55, 59, 62, 69],
}
SCALE_AM_PENT = [69, 72, 74, 76, 79, 81, 84, 86]   # A4 C5 D5 E5 G5 A5 C6 D6 (gotas, contagem)
SCALE_G = [67, 71, 74, 76, 79, 83, 86, 88]         # sol maior (sinos do fecho)
MOTIF = (57, 64)                                   # lá3 → mi4: a "quina" do cinzel

# ---------------------------------------------------------------- barramentos
drums = np.zeros((N, 2))   # cinzéis, martelos, coração
low = np.zeros((N, 2))     # bordão / baixo
pads = np.zeros((N, 2))    # pads e blocos de cordas
leads = np.zeros((N, 2))   # marimba, gotas, sinos
fx = np.zeros((N, 2))      # riser, vento


def bars(start, end):
    """Inícios de compasso a partir de `start` (a grade reinicia em cada corte)."""
    return np.arange(start, end - 0.02, BAR)


def section_pads(start, end, prog, cutoff, gain, fn=pad, d=BAR):
    for t0 in bars(start, end):
        name = prog[int((t0 - start) // BAR) % len(prog)]
        place(pads, fn(CH[name], min(d + 0.8, end - t0 + 0.6), cutoff, gain), t0, 1.0)


def heart(start, end, gain):
    for t0 in np.arange(start, end - 0.3, BAR / 2):
        place(drums, stereo(heartbeat()), t0, gain)


def chisel_motif(start, end, gain, step0=EIGHTH, step1=None, motif=MOTIF):
    """Cinzel em colcheias com acento no tempo 2 (padrão de 8: forte no 4º tempo-de-8 = '2'); no acento entra a nota
    do motivo (lá3 / mi4 alternando). step0→step1 = aceleração/desaceleração linear. Para em `end`."""
    t0 = start
    k = 0
    while t0 < end - 0.02:
        beat_in_bar = (k % 8) // 2
        off = k % 2
        acc = 0.0 if off else (1.0 if beat_in_bar == 1 else (0.5 if beat_in_bar in (0, 2) else 0.3))
        place(drums, stereo(chisel(acc, pitch=(-4 if off else 0)), -0.2 if off else 0.2), t0, gain * (0.3 if off else 1.0))
        if beat_in_bar == 1 and not off:
            place(leads, stereo(marimba(motif[(k // 8) % 2], 0.7)), t0, gain * 0.9)
        k += 1
        frac = (t0 - start) / max(end - start, 1e-6)
        t0 += step0 if step1 is None else step0 + (step1 - step0) * min(1.0, frac)


def hammers(start, end, gain):
    """Martelos de restauro em colcheias, acento no tempo 2 (como o cinzel — a mesma mão, outro século)."""
    k = 0
    for t0 in np.arange(start, end - 0.02, EIGHTH):
        beat_in_bar = (k % 8) // 2
        off = k % 2
        acc = 0.0 if off else (0.9 if beat_in_bar == 1 else (0.45 if beat_in_bar == 0 else 0.2))
        place(drums, stereo(hammer(acc), -0.2 if off else 0.2), t0, gain * (0.35 if off else 1.0))
        k += 1


def runs(start, n_runs, per_run, step, gain, scale, octave=-12):
    """Marimba 'contando': n_runs corridas de per_run notas ascendentes (pentatônica), cada uma terminando num acento."""
    for r in range(n_runs):
        base = scale[r % 2] + octave
        for j in range(per_run):
            t0 = start + r * BAR + j * step
            m = scale[(r + j) % len(scale)] + octave if j < per_run - 1 else scale[(r + per_run - 1) % len(scale)] + octave + 12
            place(leads, stereo(marimba(m, 0.8, 1.0), -0.4 + 0.8 * j / per_run), t0, gain * (0.55 + 0.45 * j / per_run))
        place(leads, stereo(marimba(base + 24, 1.4, 1.2), 0.0), start + r * BAR + per_run * step, gain * 1.1)


def drops(start, end, step, gain, scale=SCALE_AM_PENT, pattern=(0, 2, 4, 3, 1, 5, 4, 2, 6, 3)):
    k = 0
    for t0 in np.arange(start, end - 0.2, step):
        m = scale[pattern[k % len(pattern)] % len(scale)]
        place(leads, stereo(drop(m), -0.6 + 1.2 * ((k * 7) % 10) / 9), t0, gain * (0.6 + 0.4 * ((k * 3) % 5) / 4))
        k += 1


# ================================================================ 1) gancho — a planície, o coração, o cinzel
place(low, stereo(drone(33, S[1] + 0.4, 0.9)), 0.0)                       # lá1 + mi (quinta implícita nos harmônicos)
place(pads, stereo(pad([45, 52], S[1], 700, 0.8)), 0.0)                   # quinta aberta lá2–mi3 (a planície)
heart(0.6, S[1] - 0.2, 0.5)
chisel_motif(word("s1", 9), S[1] - 0.25, 0.55)                             # "pirâmide de 30 metros"
place(fx, stereo(riser(1.6)), S[1] - 1.7, 0.5)
place(drums, stereo(soft_hit(1.2)), word("s1", 17), 0.7)                   # "Como?" — baque
place(leads, stereo(bell(76, 1.6, 0.6)), word("s1", 20), 0.5)              # "E por que" — sino curto

# ================================================================ 2) água — gotas em pentatônica, pad aberto
place(low, stereo(drone(33, S[2] - S[1] + 0.3, 0.7)), S[1])
place(pads, stereo(pad(CH["Am9"], S[2] - S[1], 1100, 0.9)), S[1])
drops(word("s2", 2), S[2] - 0.6, BEAT * 1.5, 0.5)                          # "a água vinha dos cenotes"
drops(word("s2", 11), S[2] - 0.6, BEAT * 0.75, 0.35, pattern=(0, 3, 1, 4, 2, 5, 3, 6))  # "Chichén Itzá" — mais denso
place(fx, stereo(riser(1.4)), S[2] - 1.5, 0.4)

# ================================================================ 3) obra — o cinzel é a trilha (acelera com a pirâmide)
place(low, stereo(drone(33, S[3] - S[2] + 0.3, 0.8)), S[2])
place(pads, stereo(pad([45, 52, 57], S[3] - S[2], 900, 0.7)), S[2])
chisel_motif(S[2] + 0.1, word("s3", 17), 0.5, EIGHTH, EIGHTH * 1.25)      # pedreira: ritmo de trabalho, desacelera levemente
chisel_motif(word("s3", 17), S[3] - 0.25, 0.6, EIGHTH * 1.25, EIGHTH * 0.72)  # "por dentro, por fora, por cima" — acelera
place(drums, stereo(soft_hit(1.0)), word("s3", 23), 0.6)                   # "cal branca" — assentamento
place(leads, stereo(marimba(81, 1.6, 1.1)), word("s3", 23), 0.5)

# ================================================================ 4) calendário — marimba conta, 365 = acorde
place(low, stereo(drone(33, S[4] - S[3] + 0.3, 0.7)), S[3])
place(pads, stereo(pad(CH["Am"], S[4] - S[3], 1000, 0.6)), S[3])
runs(word("s4", 6), 4, 8, EIGHTH / 2, 0.5, SCALE_AM_PENT)                  # "nove terraços, quatro escadas de 91 degraus" — 4 corridas
place(pads, stereo(strings_block(CH["C"], 3.2, 1600, 1.0)), word("s4", 15), 0.6)   # "365" — um acorde (dó maior, brilho)
for k, m in enumerate([72, 76, 79, 84]):
    place(leads, stereo(bell(m, 2.4, 0.7), -0.4 + 0.25 * k), word("s4", 15) + k * 0.06, 0.55)
runs(word("s4", 21), 2, 6, EIGHTH / 2, 0.4, SCALE_AM_PENT)                 # "dezoito seções, cinquenta e dois painéis"
heart(word("s4", 15), S[4] - 0.2, 0.3)

# ================================================================ 5) equinócio — acorde longo e aberto em ré
place(low, stereo(drone(38, S[5] - S[4] + 0.5, 0.7)), S[4])               # ré2
place(pads, stereo(pad(CH["Dadd9"], S[5] - S[4], 1300, 1.0)), S[4])
place(pads, stereo(strings_block(CH["D"], 6.0, 1500, 0.9)), word("s5", 6))      # "desenha na escada norte"
place(pads, stereo(strings_block([62, 66, 69, 74], 3.5, 1700, 0.9)), word("s5", 17))  # "serpente de luz" — sobe uma oitava
place(leads, stereo(bell(86, 2.6, 0.6)), word("s5", 12), 0.6)
for k in range(5):
    place(leads, stereo(bell(74 + k * 3 if k < 3 else 86, 1.2, 0.5), -0.3 + 0.15 * k), word("s5", 6) + k * 0.42, 0.45)  # harmônicos: os triângulos

# ================================================================ 6) encaixadas — blocos menores descendentes
for i, name in enumerate(["Am", "Em", "Dm", "Alow"]):
    place(pads, stereo(strings_block(CH[name], BAR + 0.8, 950, 1.0)), S[5] + i * BAR, 0.9)
place(low, stereo(drone(33, S[6] - S[5] + 0.3, 0.7)), S[5])
place(fx, stereo(riser(2.0)), word("s6", 17) - 0.2, 0.45)                  # "trono de jaguar" — subida
place(leads, stereo(bell(69, 2.4, 0.8)), word("s6", 19), 0.6)              # "vermelho"
place(low, stereo(drone(31, 3.6, 1.1)), word("s6", 21))                    # "Embaixo, um cenote" — sol1, muito grave
place(pads, stereo(pad([43, 50], 3.4, 500, 0.9)), word("s6", 21))

# ================================================================ 7) selva — o cinzel para; 1843; restauro
chisel_motif(S[6] + 0.1, word("s7", 5) + 0.4, 0.55, EIGHTH, EIGHTH * 2.6)     # "Por volta de 1200... abandonada" — desacelera até parar
place(drums, stereo(soft_hit(1.4)), word("s7", 5) + 0.5, 0.6)
place(low, stereo(drone(33, word("s7", 16) - S[6], 0.6)), S[6])
place(pads, stereo(pad(CH["Am"], word("s7", 16) - S[6], 800, 0.6)), S[6])   # "A selva cobriu tudo"
drops(word("s7", 7), word("s7", 16), BEAT * 2.0, 0.3, pattern=(0, 3, 2, 5, 1, 4))   # gotas raras na mata
for i, name in enumerate(["F", "C", "G", "Am"]):                              # "Em 1843, desenhos a mostraram ao mundo" — descoberta
    place(pads, stereo(strings_block(CH[name], BAR + 0.9, 1500, 1.0)), word("s7", 16) + i * BAR, 0.95)
for k, m in enumerate([77, 76, 74, 72]):
    place(leads, stereo(bell(m, 2.2, 0.7), -0.2 + 0.15 * k), word("s7", 16) + k * BAR, 0.55)
hammers(word("s7", 24), S[7] - 0.25, 0.55)                                   # "nos anos 1920, começou a restauração"
place(pads, stereo(pad(CH["C"], S[7] - word("s7", 24), 1100, 0.7)), word("s7", 24))
place(fx, stereo(riser(1.5)), S[7] - 1.6, 0.45)

# ================================================================ 8) hoje — o cinzel vira sino em sol; silêncio; último acorde
t_agora = word("s8", 25)                                                     # "Agora você sabe" → silêncio
place(low, stereo(drone(31, t_agora - S[7] + 0.2, 0.8)), S[7])              # sol1
place(pads, stereo(pad(CH["Gadd9"], t_agora - S[7], 1200, 0.9)), S[7])
k = 0
for t0 in np.arange(S[7] + 0.4, t_agora - 0.3, BEAT):                        # o motivo do cinzel, em sinos, em sol maior
    beat_in_bar = (k % 4)
    if beat_in_bar == 1:
        place(leads, stereo(bell(SCALE_G[[1, 3][(k // 4) % 2]], 2.0, 0.8)), t0, 0.75)
    else:
        place(leads, stereo(bell(SCALE_G[0] + (12 if beat_in_bar == 3 else 0), 1.2, 0.5), 0.3), t0, 0.4)
    k += 1
place(drums, stereo(soft_hit(1.3)), word("s8", 21), 0.7)                     # "Ela aguentou mil anos"
# último acorde: depois da narração (89,3 s) — sol maior aberto + sino
t_end = max(word("s8", 27) + 0.9, DUR - 0.75)
place(pads, stereo(pad(CH["Gadd9"], DUR - t_end + 0.3, 1400, 1.0)), t_end)
for j, m in enumerate([79, 83, 86]):
    place(leads, stereo(bell(m, 1.6, 0.8), -0.3 + 0.3 * j), t_end + j * 0.05, 0.7)
place(low, stereo(drone(31, DUR - t_end + 0.2, 0.9)), t_end)

# ================================================================ mixagem
delay = int(BEAT * 0.75 * SR)
echo = np.zeros_like(leads)
echo[delay:, 0] = leads[:-delay, 1] * 0.22
echo[2 * delay :, 1] = leads[: -2 * delay, 0] * 0.12
leads = leads + lp(echo, 4000)

wet = verb(pads * 0.3 + leads * 0.45 + fx * 0.3, ir(2.6, 0.7)) * 0.8 + verb(drums * 0.08, ir(0.8, 0.18))
# camadas sustentadas (bordão/pads) ficam bem abaixo dos ataques: são camas, não solistas
mix = drums * 0.75 + low * 0.32 + pads * 0.36 + leads * 0.8 + fx * 0.6 + wet * 0.7
mix = hp(mix, 28)

# silêncio sob "Agora você sabe": corta tudo entre t_agora e o último acorde (fade de 60 ms nas bordas)
tf = np.arange(N) / SR
gate = np.ones(N)
i0, i1 = int(t_agora * SR), int(t_end * SR)
gate[i0:i1] = 0.0
gate = lp(gate, 60)
mix *= gate[:, None]
mix *= (np.clip((DUR - tf) / 0.35, 0, 1))[:, None]
# compressor de joelho suave (3:1 acima de -18 dBFS, envelope de 30 ms): nada de um único acorde ditar o nível
def compress(x, thr_db=-18.0, ratio=3.0, att=0.03):
    envl = np.sqrt(np.maximum(lp(x ** 2, 1 / (2 * np.pi * att)).sum(axis=1) / 2, 0))   # o filtro pode sub-ajustar para <0 no corte do gate
    env_db = 20 * np.log10(envl + 1e-9)
    over = np.maximum(env_db - thr_db, 0)
    g = 10 ** (-over * (1 - 1 / ratio) / 20)
    return x * g[:, None]


mix = compress(mix)
# saturação suave nos transientes (cinzel/martelo): ganha ~3 dB de RMS sem estalar
mix = np.tanh(mix * 1.6) / 1.6
rms = np.sqrt(np.mean(mix ** 2))
mix *= 10 ** (-14.5 / 20) / (rms + 1e-9)   # alvo -14,5 dBFS (nível de referência das versões anteriores)
pk = np.max(np.abs(mix))
if pk > 0.89:
    mix *= 0.89 / pk
OUT.parent.mkdir(parents=True, exist_ok=True)
sf.write(OUT, mix.astype(np.float32), SR, subtype="PCM_16")
print(f"music: {OUT} ({DUR:.1f}s) · silêncio {t_agora:.2f}→{t_end:.2f}s")
