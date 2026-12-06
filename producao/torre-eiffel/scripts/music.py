"""Trilha do Short "A Torre Eiffel" — 90 s, 96 bpm, valsa parisiense em 3/4 (lá menor → ré maior no topo → sol no fecho),
100% sintetizada (numpy/scipy). Plano aprovado em roteiro.md §4.

Motivo central = MARTELO DE REBITE: percussão metálica curta em colcheias com acento no tempo 2 ("um-PA-pá" da valsa
virado ritmo de obra). Entra suave no gancho (s1) sobre pad aberto em lá menor + baixo de valsa; some no protesto (s3,
cordas graves em blocos, o baixo "erra" a nota); volta como clank binário na fábrica (s5); é A trilha na montagem (s6,
ostinato que acelera enquanto a torre sobe, depois os dois martelos alternados em "dois martelavam"); acorde maior longo
em ré no topo (s7, vento + shimmer); bipes de telégrafo viram o motivo no fecho (s8, sol maior), silêncio em "Agora você
sabe" e um último acorde.

Cortes REAIS (vo.json → utils/timing.ts: FIRST_VO 0,45 s · LEAD 0,25 s · GAP 0,45 s). Âncoras por palavra medida.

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
import sfx  # noqa: E402  (timbres de efeitos reutilizados; importar regenera os WAVs de sfx — idempotente)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "music.wav"

SR = 48000
DUR = 90.0
N = int(SR * DUR)
BPM = 96
BEAT = 60 / BPM          # 0,625 s
BAR = BEAT * 3           # valsa 3/4 = 1,875 s
EIGHTH = BEAT / 2
rng = np.random.default_rng(11)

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


ANCHORS = [
    ("PARIS", "s1", 2), ("TREZENTOS", "s1", 7), ("VINTE", "s1", 10), ("COMO", "s1", 15), ("PORQUE", "s1", 19),
    ("EXPOSICAO", "s2", 3), ("CONCURSO", "s2", 11), ("ARCO", "s2", 16), ("EIFFEL", "s2", 24),
    ("INUTIL", "s3", 4), ("RESPONDEU", "s3", 8), ("CONTRATO", "s3", 17), ("DESMONTADA", "s3", 23),
    ("BASES", "s4", 2), ("SENA", "s4", 11), ("CAPSULAS", "s4", 17), ("NIVEL", "s4", 24),
    ("FABRICA", "s5", 5), ("PECAS", "s5", 8), ("FURO", "s5", 16), ("MILIMETRO", "s5", 25),
    ("MONTAGEM", "s6", 1), ("GUINDASTES", "s6", 13), ("REBITE", "s6", 21), ("AQUECIA", "s6", 26), ("MARTELAVAM", "s6", 30),
    ("TOPO", "s7", 5), ("TREZENTOS7", "s7", 6), ("VENTO", "s7", 16), ("BALANCA", "s7", 25),
    ("PRAZO", "s8", 3), ("ANTENA", "s8", 11), ("TELEGRAFO", "s8", 14), ("HOJE", "s8", 17), ("AGORA", "s8", 24), ("SABE", "s8", 26),
]
for name, k, i in ANCHORS:
    print(f"  {name:12s} = {word(k, i):6.2f}s  ({word_text(k, i)})")
print("cortes (s):", [round(x, 3) for x in S], "-> frames", [round(x * 30) for x in S])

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


def square(f, d, duty=0.5):
    t = tt(d)
    return np.where((f * t) % 1 < duty, 1.0, -1.0)


def ir(length, decay, damp=6500):
    n = int(length * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal((n, 2)) * np.exp(-t / decay)[:, None]
    return lp(noise, damp)


def verb(x, h):
    y = np.stack([fftconvolve(x[:, c], h[:, c])[: len(x)] for c in range(x.shape[1])], axis=1)
    return y / (np.max(np.abs(y)) + 1e-9) * (np.max(np.abs(x)) + 1e-9)


# ---------------------------------------------------------------- instrumentos
def accordion(m, d=1.0, bright=1.0):
    """Acordeão esquemático (musette): duas palhetas detunadas (vibrato ~5,5 Hz) de onda quadrada suave + fundamental."""
    t = tt(d)
    f = hz(m)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t + m)
    ph1 = 2 * np.pi * np.cumsum(f * vib * 1.003) / SR
    ph2 = 2 * np.pi * np.cumsum(f * vib * 0.997) / SR
    y = square(f * vib, d, 0.45) * 0.35 + 0.5 * np.sin(ph1) + 0.5 * np.sin(ph2) + 0.15 * bright * np.sin(2 * ph1)
    y = lp(y, 2400)
    return y * env(d, 0.04, 0.12)


def strings_block(chord, d, cutoff=1200, gain=1.0):
    """Cordas graves em bloco: serras detunadas, ataque lento."""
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


def bell(m, d=2.2):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.9)
    y += 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.4)
    y += 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.2)
    return y * env(d, 0.003, 0.5)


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
    """Martelo de rebite: parciais inarmônicos curtos (ferro) + clique; `accent` 0..1 adiciona corpo grave e volume."""
    t = tt(d)
    y = np.zeros(len(t))
    for f, g, tau in [(2640 * tone, 1.0, 0.035), (3980 * tone, 0.6, 0.025), (5310 * tone, 0.35, 0.018), (1870 * tone, 0.5, 0.05), (620, 0.9, 0.09)]:
        y += np.sin(2 * np.pi * f * t) * g * np.exp(-t / tau)
    y *= 0.45 + 0.55 * accent if accent > 0 else 1.0
    y += accent * np.sin(2 * np.pi * np.cumsum(180 * np.exp(-t / 0.02) + 90) / SR) * np.exp(-t / 0.07) * 0.8
    hit = hp(rng.standard_normal(len(t)), 3500) * np.exp(-t / 0.004) * 1.4
    return np.tanh((y * 0.45 + hit)) * env(d, 0.0005, 0.06)


def hiss_chuff(d=0.9):
    """Sopro de ar comprimido (compressor): ruído em banda com ataque rápido e cauda."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    body = hp(lp(n, 7000), 1800) * (np.exp(-t / 0.22) * (1 - np.exp(-t / 0.01)))[:, None]
    return body * 0.8 * env(d, 0.005, 0.3)[:, None]


def osc_beep(f, d=0.13):
    t = tt(d)
    return np.sin(2 * np.pi * f * t) * np.clip(t / 0.01, 0, 1) * np.clip((d - t) / 0.02, 0, 1)


# ---------------------------------------------------------------- harmonia (MIDI)
CH = {
    "Am": [57, 60, 64, 69],      # A C E A
    "Am9": [57, 60, 64, 67, 71], # aberto
    "Dm": [50, 57, 62, 65],      # D A D F
    "E": [52, 56, 59, 64],       # E G# B E
    "F": [53, 57, 60, 65],
    "C": [48, 55, 60, 64],
    "G7": [55, 59, 62, 65],
    "Bb": [46, 53, 58, 62],
    "Gm": [43, 50, 55, 58],
    "A": [45, 52, 57, 61],
    "D": [50, 57, 62, 66],       # ré maior (Picardy) — topo
    "Dadd9": [50, 57, 62, 64, 66],
    "G": [43, 55, 59, 62],       # sol maior — fecho
    "Gadd9": [43, 55, 59, 62, 69],
}
ROOT_NOTE = {k: v[0] for k, v in CH.items()}
SCALE_C = [67, 69, 72, 74, 76, 79, 81, 84]        # G4 A4 C5 D5 E5 G5 A5 C6  (valsa em dó/lá menor)
SCALE_AM = [64, 67, 69, 72, 74, 76, 79, 81]        # E4 G4 A4 C5 D5 E5 G5 A5
SCALE_F = [65, 69, 72, 74, 77, 81, 84, 86]         # F4 A4 C5 D5 F5 A5 C6 D6  (marimba da planta)
SCALE_G = [67, 71, 74, 76, 79, 83, 86, 88]         # G4 B4 D5 E5 G5 B5 D6 E6  (fecho em sol)

# ---------------------------------------------------------------- barramentos
drums = np.zeros((N, 2))   # martelos, clanks, baques, hiss
low = np.zeros((N, 2))     # baixo de valsa / bordão
pads = np.zeros((N, 2))    # pads e blocos de cordas
leads = np.zeros((N, 2))   # acordeão, marimba, sinos
fx = np.zeros((N, 2))      # vento, riser, telégrafo, shimmer
kicks = []                 # (t, profundidade) → ducking dos pads


def chord_at(t, prog, start):
    return prog[int((t - start) // BAR) % len(prog)]


def bars(start, end):
    """Inícios de compasso (3/4) a partir de `start` (a grade reinicia em cada corte)."""
    return np.arange(start, end - 0.02, BAR)


def section_pads(start, end, prog, cutoff, gain, fn=pad, d=BAR):
    for t0 in bars(start, end):
        name = chord_at(t0, prog, start)
        place(pads, fn(CH[name], min(d + 0.6, end - t0 + 0.6), cutoff, gain), t0, 1.0)


def valse_bass(start, end, prog, gain, wrong_at=(), beat_len=BEAT):
    """'Um-pá-pá': tempo 1 = fundamental (baixo), tempos 2 e 3 = acorde médio (palheta). `wrong_at` = tempos (s) em que
    o baixo 'erra' a nota (meio tom abaixo) — o protesto."""
    for t0 in bars(start, end):
        name = chord_at(t0, prog, start)
        root = ROOT_NOTE[name]
        wrong = any(abs(t0 - w) < BEAT * 0.6 for w in wrong_at)
        place(low, stereo(bass(root - (1 if wrong else 0), beat_len * 0.9)), t0, gain)
        for b in (1, 2):
            tb = t0 + b * beat_len
            if tb >= end:
                continue
            acc = np.zeros(int(beat_len * 0.55 * SR))
            for m in CH[name][1:3]:
                acc += square(hz(m + 12), beat_len * 0.55, 0.45) * 0.5 + np.sin(2 * np.pi * hz(m + 12) * tt(beat_len * 0.55)) * 0.5
            acc = lp(acc, 1800) * env(beat_len * 0.55, 0.01, 0.2) / 2
            place(low, stereo(acc, 0.15 if b == 1 else -0.15), tb, gain * 0.55)


def hammer_ostinato(start, end, gain, step=EIGHTH, accel_to=None, accent2=True, pan=0.0):
    """Martelos em colcheias; acento no tempo 2 (accent2). `accel_to` = passo final (aceleração linear)."""
    t0 = start
    k = 0
    while t0 < end - 0.02:
        beat_in_bar = (k % 6) // 2      # 0,1,2 → tempos 1,2,3
        off = k % 2                      # colcheia: 0 = no tempo, 1 = fora
        acc = 0.0
        if not off:
            acc = 0.9 if (beat_in_bar == 1 and accent2) else (0.45 if beat_in_bar == 0 else 0.2)
        else:
            acc = 0.08
        g = gain * (0.35 if off else 1.0)
        place(drums, stereo(hammer(acc), pan + (0.25 if off else -0.25)), t0, g)
        k += 1
        frac = k * step / max(end - start, 1e-6)
        cur = step if accel_to is None else step + (accel_to - step) * min(1.0, frac)
        t0 += cur


def clank_binary(start, end, gain, pattern=(1, 0, 1, 0, 1, 1)):
    k = 0
    for t0 in np.arange(start, end - 0.02, EIGHTH):
        if pattern[k % len(pattern)]:
            place(drums, stereo(norm(sfx.clank(0.5)), (-0.3, 0.3)[k % 2]), t0, gain * (0.7 + 0.3 * (k % 6 == 4)))
        k += 1


def melody(start, end, step, pattern, gain, inst=accordion, scale=SCALE_C, octave=0, rest=()):
    k = 0
    for t0 in np.arange(start, end - 0.02, step):
        if k % len(pattern) in rest:
            k += 1
            continue
        n = scale[pattern[k % len(pattern)] % len(scale)] + octave
        place(leads, stereo(inst(n, step * 1.9), (-0.3, 0.3)[k % 2]), t0, gain)
        k += 1


def arps(start, end, step, pattern, gain, inst=marimba, scale=SCALE_F, octave=12, p0=-0.5, p_step=0.2):
    k = 0
    for t0 in np.arange(start, end - 0.02, step):
        n = scale[pattern[k % len(pattern)] % len(scale)] + octave
        place(leads, stereo(inst(n), p0 + p_step * (k % 5)), t0, gain)
        k += 1


def strings_riser(start, end, prog, gain):
    """Cordas em ostinato ascendente: um bloco por compasso, subindo pela progressão."""
    section_pads(start, end, prog, 1500, gain, fn=strings_block, d=BAR)


# ================================================================ 1) gancho — Paris 1889
PARIS, TREZENTOS, VINTE, COMO, PORQUE = word("s1", 2), word("s1", 7), word("s1", 10), word("s1", 15), word("s1", 19)
place(pads, pad(CH["Am9"], S[1] - S[0] + 0.5, 1300, 0.9), 0.0, 1.0)                       # pad aberto em lá menor
valse_bass(S[0] + 0.3, COMO - 0.2, ["Am", "Dm", "E", "Am"], 0.5)
hammer_ostinato(PARIS, TREZENTOS - 0.1, 0.22)                                                # motivo apresentado, suave
hammer_ostinato(TREZENTOS, COMO - 0.3, 0.42)                                                 # cresce em "300 metros"
for k, m in enumerate([81, 84, 88]):
    place(leads, stereo(bell(m, 2.4), -0.4 + 0.4 * k), TREZENTOS + 0.05 * k, 0.22)        # "300 metros" = brilho
place(fx, stereo(soft_hit(0.8)), VINTE, 0.5)                                                 # "20 anos" = baque
kicks.append((VINTE, 0.5))
place(fx, stereo(riser(1.1)), COMO - 0.9, 0.35)                                              # "Como foi construída?" sobe
place(pads, pad(CH["E"], 2.4, 1500, 0.9), PORQUE - 0.2, 0.7)                                 # "E por que" em suspensão (E)
place(fx, stereo(soft_hit(0.6)), PORQUE, 0.35)

# ================================================================ 2) exposição — valsa leve em dó/lá menor, acordeão
EXPO, CONCURSO, ARCO, EIFFEL2 = word("s2", 3), word("s2", 11), word("s2", 16), word("s2", 24)
PROG2 = ["C", "Am", "Dm", "G7"]
section_pads(S[1], S[2], PROG2, 1700, 0.55)
valse_bass(S[1], S[2], PROG2, 0.5)
melody(S[1], CONCURSO - 0.3, BEAT, [0, 2, 3, 2, 4, 3, 2, 1], 0.3)                         # "Foi para a Exposição..."
melody(CONCURSO, EIFFEL2 - 0.2, BEAT, [3, 4, 5, 4, 3, 2, 1, 0], 0.32)                      # "O concurso escolheu a entrada"
place(drums, stereo(norm(sfx.clank(0.6))), ARCO, 0.4)                                       # "um arco de ferro"
place(leads, stereo(accordion(72, 1.6), 0.0), EIFFEL2, 0.4)
place(leads, stereo(accordion(76, 1.6), 0.0), EIFFEL2, 0.3)
place(leads, stereo(accordion(79, 1.6), 0.0), EIFFEL2, 0.25)                                # "Gustave Eiffel" = acorde de dó
place(fx, stereo(soft_hit(0.7)), EIFFEL2, 0.4)

# ================================================================ 3) protesto — cordas graves em blocos; o baixo erra a nota
INUTIL, RESPONDEU, CONTRATO, DESMONTADA = word("s3", 4), word("s3", 8), word("s3", 17), word("s3", 23)
PROG3 = ["Dm", "Bb", "Gm", "A"]
strings_riser(S[2], S[3], PROG3, 0.75)
valse_bass(S[2] + BAR, S[3], PROG3, 0.45, wrong_at=(INUTIL, DESMONTADA - 0.0))
place(fx, stereo(soft_hit(1.0)), INUTIL, 0.55)
kicks.append((INUTIL, 0.5))
place(fx, stereo(soft_hit(1.0)), word("s3", 6), 0.45)                                       # "monstruosa"
place(pads, pad(CH["F"], 2.6, 2000, 1.0), RESPONDEU, 0.75)                                  # "Eiffel respondeu" = Fá maior (luz)
for k, m in enumerate([77, 81, 84]):
    place(leads, stereo(bell(m, 2.0), -0.3 + 0.3 * k), RESPONDEU + 0.06 * k, 0.18)
place(fx, stereo(soft_hit(0.6)), CONTRATO, 0.4)
hammer_ostinato(CONTRATO, S[3] - 0.05, 0.3)                                                 # "o contrato dizia" → o trabalho volta
place(fx, stereo(soft_hit(0.9)), DESMONTADA, 0.5)
kicks.append((DESMONTADA, 0.5))

# ================================================================ 4) bases — bordão grave + ar comprimido, sem melodia
BASES, SENA, CAPSULAS, NIVEL = word("s4", 2), word("s4", 11), word("s4", 17), word("s4", 24)
place(low, stereo(drone(38, S[4] - S[3] + 0.3, 0.55)), S[3], 1.0)
for t0 in bars(S[3] + BAR * 0.5, S[4] - 0.5):
    place(drums, stereo(soft_hit(0.7)), t0, 0.3)                                           # baque do compressor no tempo 1
    kicks.append((t0, 0.35))
    place(drums, hiss_chuff(0.9), t0 + EIGHTH, 0.18)
place(fx, stereo(hiss_chuff(2.2)), CAPSULAS, 0.5)                                           # "em cápsulas de ar comprimido"
place(fx, stereo(norm(sfx.wind(3.0))), SENA, 0.12)
place(fx, stereo(soft_hit(1.1)), NIVEL, 0.6)                                                # "Tudo no mesmo nível." — seco
place(drums, stereo(soft_hit(1.0)), NIVEL, 0.5)
kicks.append((NIVEL, 0.7))

# ================================================================ 5) fábrica — clanks binários + marimba cristalina na planta dos furos
FABRICA, PECAS, FURO, MILIMETRO = word("s5", 5), word("s5", 8), word("s5", 16), word("s5", 25)
PROG5 = ["Dm", "F", "Bb", "C"]
section_pads(S[4], S[5], PROG5, 1600, 0.5)
valse_bass(S[4], S[5], PROG5, 0.4)
clank_binary(S[4] + BEAT, FURO - 0.2, 0.45)
place(fx, stereo(norm(sfx.steam(1.4))), FABRICA, 0.35)                                      # "veio pronto da fábrica"
arps(FURO, MILIMETRO + 0.6, EIGHTH / 2, [0, 2, 4, 5, 4, 2, 1, 3], 0.26, scale=SCALE_F, octave=12)  # "Cada furo já vinha perfurado"
place(leads, stereo(bell(96, 1.6), 0.0), MILIMETRO, 0.2)                                    # "décimos de milímetro"
place(fx, stereo(soft_hit(0.6)), MILIMETRO, 0.3)

# ================================================================ 6) montagem — os martelos SÃO a trilha (aceleram), cordas sobem, valsa volta
MONTAGEM, GUINDASTES, REBITE, AQUECIA, MARTELAVAM = word("s6", 1), word("s6", 13), word("s6", 21), word("s6", 26), word("s6", 30)
PROG6 = ["Dm", "F", "Gm", "A"]
PROG6B = ["Dm", "F", "G", "A"]
hammer_ostinato(MONTAGEM - 0.1, REBITE - 0.2, 0.8, accel_to=EIGHTH * 0.62)                 # acelera enquanto a torre sobe
strings_riser(MONTAGEM - 0.1, REBITE - 0.2, PROG6, 1.1)
section_pads(MONTAGEM - 0.1, REBITE - 0.2, PROG6B, 1700, 0.55)
place(fx, stereo(norm(sfx.clank(0.9))), GUINDASTES, 0.35)                                   # "Guindastes pequenos"
for k in (0, 1):
    place(fx, stereo(norm(sfx.clank(0.9)), -0.4 + 0.8 * k), GUINDASTES + 0.42 + 0.3 * k, 0.25)
place(fx, stereo(soft_hit(1.0)), REBITE, 0.55)                                              # "Cada rebite" = baque, o ritmo trava
kicks.append((REBITE, 0.6))
valse_bass(REBITE, S[6] - 0.05, ["Dm", "Bb", "F", "A"], 0.6)                                # o baixo de valsa volta
hammer_ostinato(REBITE + BEAT, MARTELAVAM - 0.05, 0.75)                                     # ritmo regular: "um aquecia, um segurava"
section_pads(REBITE, S[6] - 0.05, ["Dm", "Bb", "F", "A"], 1700, 0.45)
place(fx, stereo(norm(sfx.clank(0.5))), AQUECIA, 0.3)                                       # forno
place(fx, stereo(norm(sfx.shimmer())), AQUECIA, 0.15)
hammer_ostinato(MARTELAVAM - 0.05, S[6] - 0.05, 0.8, pan=0.0)                               # "dois martelavam" → dobra
hammer_ostinato(MARTELAVAM + EIGHTH * 0.5, S[6] - 0.05, 0.7, accent2=False, pan=0.5)       # 2º martelo, deslocado
place(leads, stereo(bell(86, 1.4), 0.0), MARTELAVAM, 0.2)

# ================================================================ 7) topo — acorde maior longo e aberto em ré; vento; shimmer no balanço
TOPO7, TREZENTOS7, VENTO, BALANCA = word("s7", 5), word("s7", 6), word("s7", 16), word("s7", 25)
section_pads(S[6], S[7], ["D", "Dadd9"], 2300, 0.6)
place(low, stereo(drone(38, S[7] - S[6], 0.45)), S[6], 1.0)
place(leads, stereo(bell(86, 2.6), 0.0), TREZENTOS7, 0.28)                                  # "300 metros" — o mesmo brilho do gancho
place(leads, stereo(bell(90, 2.6), 0.0), TREZENTOS7 + 0.06, 0.2)
place(fx, stereo(norm(sfx.wind(5.0))), VENTO - 0.3, 0.55)                                   # "E o vento?"
place(fx, stereo(norm(sfx.wind(4.0))), BALANCA - 1.5, 0.3)
place(fx, stereo(norm(sfx.shimmer())), BALANCA, 0.3)                                        # shimmer no balanço
for k in range(6):                                                                           # "as curvas das pernas" — arpejo lento
    place(leads, stereo(accordion(62 + [0, 4, 7, 12, 16, 19][k], 1.2), -0.3 + 0.12 * k), word("s7", 18) + 0.28 * k, 0.22)

# ================================================================ 8) fecho — bipes de telégrafo viram o motivo; sol maior; silêncio; último acorde
PRAZO, ANTENA, TELEGRAFO, HOJE, AGORA, SABE = word("s8", 3), word("s8", 11), word("s8", 14), word("s8", 17), word("s8", 24), word("s8", 26)
place(pads, pad(CH["D"], word("s8", 9) - S[7] + 0.3, 1800, 0.8), S[7], 1.0)                 # "Em 1909, o prazo venceu" — ré continua, escurece
place(fx, stereo(soft_hit(1.0)), PRAZO, 0.5)
kicks.append((PRAZO, 0.5))
place(pads, pad(CH["Gm"], word("s8", 13) - word("s8", 9) + 0.2, 1400, 0.7), word("s8", 9), 1.0)  # "Só não foi desmontada"
place(fx, stereo(norm(sfx.radio_beep())), ANTENA, 0.5)                                      # "virou antena"
place(fx, stereo(norm(sfx.radio_beep())), TELEGRAFO, 0.5)                                   # "telégrafo sem fio"
for k, f in enumerate([1180, 1480, 1180]):                                                   # os bipes "viram" a grade do motivo
    place(leads, stereo(osc_beep(f), -0.3 + 0.3 * k), TELEGRAFO + 0.7 + 0.21 * k, 0.25)
place(pads, pad(CH["Gadd9"], AGORA - HOJE + 0.3, 2400, 0.95), HOJE - 0.05, 1.0)             # "Hoje" — sol maior longo
place(low, stereo(drone(43, AGORA - HOJE, 0.7)), HOJE, 1.0)
valse_bass(HOJE, AGORA - 0.05, ["G", "C", "G", "D"], 0.5)
hammer_ostinato(HOJE, AGORA - 0.1, 0.5)                                                     # o motivo, em sol
melody(HOJE, AGORA - 0.1, BEAT, [0, 2, 4, 3, 2, 0], 0.28, scale=SCALE_G)
place(fx, stereo(soft_hit(0.8)), HOJE, 0.45)
kicks.append((HOJE, 0.5))
# silêncio em "Agora você sabe": tudo o que foi colocado depois de AGORA-0.05 é apagado na mixagem (ver abaixo)
# último acorde
place(pads, pad(CH["Gadd9"], DUR - SABE - 0.2, 2600, 1.0), SABE + 0.1, 1.0)
for k, m in enumerate([67, 74, 79, 83, 86]):
    place(leads, stereo(bell(m, 2.8), -0.5 + 0.25 * k), SABE + 0.1 + 0.04 * k, 0.16)
place(low, stereo(np.sin(2 * np.pi * hz(31) * tt(2.5)) * env(2.5, 0.05, 1.8) * 0.6), SABE + 0.1, 1.0)
place(fx, stereo(soft_hit(0.9)), SABE + 0.1, 0.45)
place(fx, stereo(norm(sfx.shimmer())), SABE + 0.1, 0.25)

# ---------------------------------------------------------------- mixagem
sil0, sil1 = int((AGORA - 0.05) * SR), int((SABE - 0.05) * SR)   # silêncio durante "Agora você" (só o último acorde depois)
for bus in (drums, low, pads, leads, fx):
    bus[sil0:sil1] *= 0.0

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
echo[delay:, 0] = leads[:-delay, 1] * 0.22
echo[2 * delay :, 1] = leads[: -2 * delay, 0] * 0.12
leads = leads + lp(echo, 4000)

wet = verb(pads * 0.3 + leads * 0.45 + fx * 0.3, ir(2.6, 0.7)) * 0.8 + verb(drums * 0.08, ir(0.8, 0.18))
mix = drums * 0.7 + low * 0.9 + pads * 0.9 + leads * 0.85 + fx * 0.7 + wet
mix = hp(mix, 28)
mix *= (np.clip((DUR - tf) / 1.2, 0, 1) ** 1.5)[:, None]
mix = np.tanh(mix * 1.1)
mix *= 0.89 / np.max(np.abs(mix))
OUT.parent.mkdir(parents=True, exist_ok=True)
sf.write(OUT, mix.astype(np.float32), SR, subtype="PCM_16")
print(f"music: {OUT} ({DUR:.1f}s)")
