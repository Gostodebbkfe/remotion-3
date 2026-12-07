"""Trilha do vídeo 7 — Petra (Jordânia) (90 s, gerada por código; ~92 bpm, ré menor).

Motivo de "tambor militar + bronze" (tom grave em colcheias, acento no tempo 2; no acento entra um bronze curto com a
nota do motivo ré3 → lá3) sobre um bordão grave em ré com quinta aberta (o vale entre as colinas) — gancho; volta nas
cenas 3, 4 e 7.
  s2 lago: gotas sintéticas em arpejo lento (pentatônica de ré menor), pad aberto, vento; em "drenar" entra o ré0 e em
     "despejar" baques regulares (o concreto);
  s3 obra: o tambor é a trilha (ostinato que acelera com o anel subindo) + martelos em contratempo; bronze em
     "travertino" e "ferro";
  s4 arcos: o bronze conta os três andares (3 golpes), bloco grave de cordas em "o peso desce", tambor em "cinza
     vulcânica", bronze longo em "só endurece";
  s5 velário: acorde longo e aberto em sol maior, cama de vento, sinos em "mil marinheiros", cama de multidão em
     "sombra para cinquenta mil";
  s6 hipogeu: acordes menores em blocos descendentes (dórico: ré → si♭ → sol → ré grave), ré0 no baixo, bronze grave em
     "leões", 3 bronzes curtos em "a arena é um palco";
  s7 ruína: o tambor desacelera até parar (pedreira), cluster + trancos no terremoto de 1349, tema de "descoberta" (si♭ →
     fá → dó) nos palácios, o tambor volta firme em "o norte aguenta";
  s8 hoje: o motivo do tambor vira bronze/sino em sol maior, baque em "ninguém mais luta", silêncio em "Agora você sabe" e
     um último acorde.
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

# ---------------------------------------------------------------- grade: cortes REAIS (scene-plan.ts com vo.json) + vo.json
KEYS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"]
FIRST_VO, LEAD, GAP = 0.45, 0.25, 0.45   # mesmas constantes de src/utils/timing.ts
vo = json.loads((ROOT / "src" / "data" / "vo.json").read_text(encoding="utf-8"))
VO_START: dict[str, float] = {}
_t = FIRST_VO
for _k in KEYS:
    VO_START[_k] = _t
    _t += vo[_k]["seconds"] + GAP
CUTS_F = [0] + [int(round((VO_START[k] - LEAD) * 30)) for k in KEYS[1:]] + [2700]
S = [c / 30 for c in CUTS_F]


def word(key, idx, offset=0.0):
    """Tempo absoluto (s) da palavra `idx` da fala `key`."""
    w = vo[key]["words"][min(idx, len(vo[key]["words"]) - 1)]
    return VO_START[key] + w["start"] + offset


ANCHORS = [
    ("ANEL", "s1", 16), ("DESABOU", "s1", 18), ("COMO", "s1", 27),
    ("LAGO", "s2", 3), ("DRENAR", "s2", 12), ("CONCRETO", "s2", 18),
    ("OBRA", "s3", 4), ("TIVOLI", "s3", 12), ("FERRO", "s3", 23),
    ("ARCOS", "s4", 6), ("PILARES", "s4", 13), ("ENDURECE", "s4", 26),
    ("VELARIO", "s5", 9), ("MARINHEIROS", "s5", 14), ("SOMBRA", "s5", 15),
    ("MUNDO", "s6", 4), ("LEOES", "s6", 14), ("PALCO", "s6", 23),
    ("PEDREIRA", "s7", 6), ("1349", "s7", 13), ("PALACIOS", "s7", 29), ("NORTE", "s7", 33),
    ("HOJE", "s8", 0), ("NINGUEM", "s8", 16), ("AGORA", "s8", 20), ("SABE", "s8", 22),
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
    "G": [43, 55, 59, 62],         # sol maior — velário / fecho
    "Gadd9": [43, 55, 59, 62, 69],
    "Dm9": [50, 53, 57, 60, 64],   # ré menor com 6ª e 9ª (lago)
    "Dlow": [38, 45, 50, 57],      # ré menor uma oitava abaixo — o peso
    "Bb": [46, 53, 58, 62],        # si♭ maior — hipogeu / palácios
    "Gm": [43, 50, 58, 62],        # sol menor — hipogeu
}
SCALE_AM_PENT = [69, 72, 74, 76, 79, 81, 84, 86]   # A4 C5 D5 E5 G5 A5 C6 D6 (gotas, contagem)
SCALE_G = [67, 71, 74, 76, 79, 83, 86, 88]         # sol maior (bronzes/sinos do velário e do fecho)
SCALE_D_PENT = [62, 65, 67, 69, 72, 74, 77, 79]    # ré4 fá4 sol4 lá4 dó5 ré5 fá5 sol5 (gotas do lago)
MOTIF = (50, 57)                                   # ré3 → lá3: a "quina" do tambor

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



def war_drum(accent=0.0, d=0.32, pitch=1.0):
    """Tambor militar: tom grave (125 → 55 Hz) de corpo curto; o acento acrescenta ataque de vassourinha."""
    t = tt(d)
    y = np.sin(2 * np.pi * np.cumsum((55 + 70 * np.exp(-t / 0.04)) * pitch) / SR) * np.exp(-t / (0.09 + 0.08 * accent))
    y += 0.35 * np.sin(2 * np.pi * np.cumsum((160 + 90 * np.exp(-t / 0.03)) * pitch) / SR) * np.exp(-t / 0.05)
    hit = hp(lp(rng.standard_normal(len(t)), 3000), 400) * np.exp(-t / 0.012) * (0.3 + 0.9 * accent)
    return np.tanh((y * 1.2 + hit)) * env(d, 0.001, 0.08)


def bronze(m, d=1.4, gain=1.0):
    """Bronze (gongo/címbalo curto): parciais inarmônicos + serras detunadas em banda, decaimento médio."""
    t = tt(d)
    f = hz(m)
    y = np.zeros(len(t))
    for r, g, tau in [(1.0, 1.0, 0.5), (2.76, 0.5, 0.25), (5.4, 0.3, 0.12), (1.47, 0.4, 0.3)]:
        y += g * np.sin(2 * np.pi * f * r * t) * np.exp(-t / tau)
    y += 0.25 * (saw(f * 1.003, d) + saw(f * 0.997, d)) * np.exp(-t / 0.18)
    y = hp(lp(y, 5000), 180)
    return y * env(d, 0.002, 0.4) * gain * 0.6


def wind_bed(d, gain=1.0):
    """Cama de vento (velário): ruído em 250–1.200 Hz com rajadas lentas."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    gust = 0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 0.17 * t + 0.4)) * np.abs(np.sin(2 * np.pi * 0.061 * t + 1.9))
    y = lp(hp(n, 250), 1200) * gust[:, None]
    return y * env(d, 1.0, 1.2)[:, None] * gain * 2.5


def crowd_bed(d, gain=1.0):
    """Cama de multidão: ruído em 300–1.400 Hz com modulações lentas."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    mod = 0.55 + 0.2 * np.sin(2 * np.pi * 0.31 * t + 0.2) + 0.15 * np.sin(2 * np.pi * 0.77 * t + 1.4)
    return lp(hp(n, 300), 1400) * mod[:, None] * env(d, 0.6, 0.8)[:, None] * gain * 2.0


def drum_motif(start, end, gain, step0=EIGHTH, step1=None, motif=MOTIF):
    """Tambor em colcheias com acento no tempo 2; no acento entra o bronze com a nota do motivo (ré3 / lá3 alternando).
    step0→step1 = aceleração/desaceleração linear. Para em `end`."""
    t0 = start
    k = 0
    while t0 < end - 0.02:
        beat_in_bar = (k % 8) // 2
        off = k % 2
        acc = 0.0 if off else (1.0 if beat_in_bar == 1 else (0.5 if beat_in_bar in (0, 2) else 0.3))
        place(drums, stereo(war_drum(acc, pitch=1.0 if not off else 1.15), -0.2 if off else 0.2), t0, gain * (0.3 if off else 1.0))
        if beat_in_bar == 1 and not off:
            place(leads, stereo(bronze(motif[(k // 8) % 2], 1.2)), t0, gain * 0.8)
        k += 1
        frac = (t0 - start) / max(end - start, 1e-6)
        t0 += step0 if step1 is None else step0 + (step1 - step0) * min(1.0, frac)


def offbeat_hammers(start, end, gain):
    """Martelos em contratempo (no "e" de cada tempo), acentos alternados."""
    k = 0
    for t0 in np.arange(start + EIGHTH * 0.5, end - 0.02, BEAT):
        place(drums, stereo(hammer(0.9 if k % 2 == 0 else 0.4), 0.25), t0, gain)
        k += 1


# ---------------------------------------------------------------- barramentos
drums = np.zeros((N, 2))   # tambor, martelos, baques
low = np.zeros((N, 2))     # bordão / baixo
pads = np.zeros((N, 2))    # pads e blocos de cordas
leads = np.zeros((N, 2))   # bronzes, gotas, sinos
fx = np.zeros((N, 2))      # riser, vento, multidão


def bars(start, end):
    """Inícios de compasso a partir de `start` (a grade reinicia em cada corte)."""
    return np.arange(start, end - 0.02, BAR)


def drops(start, end, step, gain, scale=SCALE_D_PENT, pattern=(0, 2, 4, 3, 1, 5, 4, 2, 6, 3)):
    k = 0
    for t0 in np.arange(start, end - 0.2, step):
        m = scale[pattern[k % len(pattern)] % len(scale)]
        place(leads, stereo(drop(m), -0.6 + 1.2 * ((k * 7) % 10) / 9), t0, gain * (0.6 + 0.4 * ((k * 3) % 5) / 4))
        k += 1


# ================================================================ 1) gancho — o vale, o tambor, o bronze
place(low, stereo(drone(38, S[1] + 0.4, 0.9)), 0.0)                         # ré1 + lá (quinta aberta: o vale entre as colinas)
place(pads, stereo(pad([38, 45], S[1], 700, 0.8)), 0.0)
drum_motif(word("s1", 4), S[1] - 0.25, 0.55)                                  # "o maior anfiteatro do mundo"
place(fx, stereo(riser(1.6)), S[1] - 1.7, 0.5)
place(drums, stereo(soft_hit(1.2)), word("s1", 18), 0.7)                      # "desabou" — baque
place(leads, stereo(bronze(69, 1.6, 0.7)), word("s1", 21), 0.6)               # "aguenta" — bronze
place(drums, stereo(soft_hit(1.0)), word("s1", 27), 0.6)                      # "Como?"

# ================================================================ 2) lago — gotas em pentatônica de ré, pad aberto; o concreto entra com o bojo
place(low, stereo(drone(38, S[2] - S[1] + 0.3, 0.6)), S[1])
place(pads, stereo(pad(CH["Dm9"], S[2] - S[1], 1100, 0.9)), S[1])
place(fx, stereo(wind_bed(word("s2", 12) - S[1], 0.3)), S[1])                 # brisa no lago
drops(word("s2", 2), word("s2", 12), BEAT * 1.5, 0.5)                          # "Tudo começa num lago... de Nero"
place(low, stereo(drone(26, word("s2", 25) - word("s2", 12) + 0.8, 0.9)), word("s2", 12))   # "drenar" — ré0 muito grave
k = 0
for t0 in np.arange(word("s2", 14), S[2] - 0.4, BEAT):                        # "despejar... concreto" — baques regulares
    place(drums, stereo(soft_hit(0.8)), t0, 0.5 if k % 2 == 0 else 0.35)
    k += 1
place(pads, stereo(pad([38, 45, 50], S[2] - word("s2", 18), 900, 0.7)), word("s2", 18))
place(fx, stereo(riser(1.4)), S[2] - 1.5, 0.4)

# ================================================================ 3) obra — o tambor é a trilha (acelera com o anel subindo); martelos em contratempo
place(low, stereo(drone(38, S[3] - S[2] + 0.3, 0.8)), S[2])
place(pads, stereo(pad([38, 45, 50], S[3] - S[2], 900, 0.7)), S[2])
drum_motif(S[2] + 0.1, word("s3", 12), 0.5, EIGHTH, EIGHTH * 1.2)            # "dez anos de obra... travertino" — ritmo de trabalho
drum_motif(word("s3", 12), S[3] - 0.25, 0.6, EIGHTH * 1.2, EIGHTH * 0.72)   # "de Tívoli... pedra em pedra" — acelera
offbeat_hammers(word("s3", 13), S[3] - 0.3, 0.4)
place(leads, stereo(bronze(62, 1.4, 0.8)), word("s3", 10), 0.6)                # "travertino" — bronze
place(leads, stereo(bronze(57, 1.4, 0.8)), word("s3", 23), 0.6)                # "ferro" — bronze
place(drums, stereo(soft_hit(1.0)), word("s3", 27), 0.6)                       # "pedra em pedra" — assentamento

# ================================================================ 4) arcos — o bronze conta os três andares; o peso desce; "só endurece"
place(low, stereo(drone(38, S[4] - S[3] + 0.3, 0.7)), S[3])
place(pads, stereo(pad(CH["Dm"], S[4] - S[3], 1000, 0.6)), S[3])
for j, m in enumerate([50, 57, 62]):                                            # "oitenta arcos por andar" — 3 andares
    place(leads, stereo(bronze(m, 1.2, 0.8), -0.3 + 0.3 * j), word("s4", 6) + j * 0.3, 0.7)
place(pads, stereo(strings_block(CH["Dlow"], 3.0, 900, 1.0)), word("s4", 11))   # "o peso desce pelos pilares" — bloco grave
place(pads, stereo(strings_block(CH["F"], 3.0, 1300, 0.9)), word("s4", 19))     # "abóbadas de concreto"
for j in range(3):                                                               # "cinza vulcânica" — tambor grave repetido
    place(drums, stereo(war_drum(0.9, pitch=0.7)), word("s4", 23) + j * BEAT, 0.6)
place(leads, stereo(bronze(62, 2.0, 0.9)), word("s4", 25), 0.7)                 # "só endurece"
place(fx, stereo(riser(1.2)), S[4] - 1.3, 0.35)

# ================================================================ 5) velário — acorde longo e aberto em sol; vento; sinos; multidão
place(low, stereo(drone(31, S[5] - S[4] + 0.5, 0.7)), S[4])                    # sol1
place(pads, stereo(pad(CH["Gadd9"], S[5] - S[4], 1300, 1.0)), S[4])
place(fx, stereo(wind_bed(S[5] - S[4], 0.5)), S[4])
place(pads, stereo(strings_block(CH["G"], 5.0, 1500, 0.9)), word("s5", 6))     # "mastros erguem o velário"
for j, m in enumerate([67, 71, 74, 79]):                                         # "mil marinheiros" — arpejo de sinos
    place(leads, stereo(bell(m, 2.0, 0.7), -0.3 + 0.2 * j), word("s5", 13) + j * 0.16, 0.55)
place(fx, stereo(crowd_bed(word("s5", 22) - word("s5", 15) + 0.5, 0.35)), word("s5", 15))   # "sombra para cinquenta mil"
place(drums, stereo(soft_hit(1.1)), word("s5", 15), 0.55)

# ================================================================ 6) hipogeu — blocos menores descendentes, ré0 no baixo, bronze grave no leão
for i, name in enumerate(["Dm", "Bb", "Gm", "Dlow"]):
    place(pads, stereo(strings_block(CH[name], BAR + 0.8, 950, 1.0)), S[5] + i * BAR, 0.9)
place(low, stereo(drone(26, S[6] - S[5] + 0.3, 0.7)), S[5])                     # ré0 — o subsolo
for j in range(6):                                                               # "dois andares de túneis" — tambor abafado lento
    place(drums, stereo(war_drum(0.4, pitch=0.8)), word("s6", 5) + j * BEAT * 1.5, 0.5)
place(fx, stereo(riser(2.0)), word("s6", 11), 0.4)                              # "guinchos fazem subir"
place(leads, stereo(bronze(45, 2.0, 1.0)), word("s6", 14), 0.8)                 # "leões" — bronze grave
place(low, stereo(drone(24, 3.2, 1.1)), word("s6", 14))                          # dó0 — o rugido no baixo
for j, m in enumerate([62, 65, 69]):                                             # "A arena é um palco com armadilha" — 3 bronzes curtos
    place(leads, stereo(bronze(m, 0.9, 0.7)), word("s6", 19) + j * 0.42, 0.6)

# ================================================================ 7) ruína — o tambor para; terremoto; palácios; o norte aguenta
drum_motif(S[6] + 0.1, word("s7", 7) + 0.3, 0.55, EIGHTH, EIGHTH * 2.6)        # "Os jogos acabam... pedreira" — desacelera até parar
place(drums, stereo(soft_hit(1.4)), word("s7", 7) + 0.4, 0.6)
place(low, stereo(drone(38, word("s7", 12) - S[6], 0.6)), S[6])
place(pads, stereo(pad(CH["Dm"], word("s7", 12) - S[6], 800, 0.6)), S[6])
for j in range(4):                                                               # "arrancam o ferro" — bronzes agudos curtos
    place(leads, stereo(bronze(81, 0.4, 0.5), -0.3 + 0.2 * j), word("s7", 7) + j * 0.33, 0.45)
t_quake = word("s7", 13)                                                        # "1349"
place(low, stereo(drone(26, word("s7", 23) - t_quake + 0.6, 1.2)), t_quake)     # ré0 — terremoto
place(pads, stereo(strings_block([38, 39, 45, 46], word("s7", 23) - t_quake + 0.4, 700, 1.0)), t_quake, 0.8)   # cluster
for j in range(5):                                                               # trancos do solo
    place(drums, stereo(war_drum(1.0, pitch=0.7)), t_quake + j * 0.55, 0.7)
for i, (name, w) in enumerate([("Bb", 24), ("F", 27), ("C", 30)]):              # "A pedra vai para os palácios" — tema de descoberta
    place(pads, stereo(strings_block(CH[name], BAR + 0.9, 1500, 1.0)), word("s7", w), 0.95)
drum_motif(word("s7", 32), S[7] - 0.25, 0.6)                                    # "O norte aguenta" — o tambor volta firme
place(leads, stereo(bronze(62, 1.6, 0.9)), word("s7", 34), 0.7)                 # "aguenta"
place(fx, stereo(riser(1.5)), S[7] - 1.6, 0.45)

# ================================================================ 8) hoje — o tambor vira bronze/sino em sol; silêncio; último acorde
t_agora = word("s8", 20)                                                        # "Agora você sabe" → silêncio
place(low, stereo(drone(31, t_agora - S[7] + 0.2, 0.8)), S[7])                  # sol1
place(pads, stereo(pad(CH["Gadd9"], t_agora - S[7], 1200, 0.9)), S[7])
k = 0
for t0 in np.arange(S[7] + 0.4, t_agora - 0.3, BEAT):                          # o motivo do tambor, em bronze/sino, em sol maior
    beat_in_bar = k % 4
    if beat_in_bar == 1:
        place(leads, stereo(bronze(SCALE_G[[1, 3][(k // 4) % 2]], 1.6, 0.8)), t0, 0.7)
    else:
        place(leads, stereo(bell(SCALE_G[0] + (12 if beat_in_bar == 3 else 0), 1.2, 0.5), 0.3), t0, 0.4)
    k += 1
place(drums, stereo(soft_hit(1.3)), word("s8", 16), 0.7)                        # "Ninguém mais luta aqui"
t_end = max(word("s8", 22), DUR - 1.3)   # o último acorde entra em "sabe" (a fala deste vídeo termina a 89,1 s)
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
