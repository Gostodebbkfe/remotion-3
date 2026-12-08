"""Trilha do vídeo 8 — Taj Mahal (Agra, Índia) (90 s, gerada por código; 72 bpm, raga Bhupali em ré).

Bhupali em ré (ré · mi · fá♯ · lá · si: pentatônica maior, sem a 4ª nem a 7ª): o som da música hindustani do norte da
Índia, leve e luminoso, como o mármore. Bordão em ré com quinta aberta (tampura) atravessa o vídeo; a tabla (dayan agudo
"na" + bayan grave "ge") marca um tintal lento (16 tempos) nos trechos de obra; o sitar (corda dedilhada com zumbido) leva
as corridas e os arpejos; o sarangi (corda friccionada, vibrato lento) leva as melodias.
  s1 gancho: tampura + sitar em cascata no domo ("setenta e três metros"); a tabla entra em "Quatro séculos" e para no
     "Como?" com um bronze e uma pausa.
  s2 1631: sarangi lento (ré4 → mi4 → fá♯4 → lá4); baque grave em "morre"; frase descendente em "margem do Yamuna".
  s3 fundação: pulso grave (os picaretas são efeitos); bronze fundo em "camada firme"; pad subindo em "plataforma de
     arenito"; acorde de sinos em "pedestal de mármore".
  s4 mármore: groove pesado de elefante (tabla grave); corrida de sitar em "Makrana"; riser em "rampa"; cordas graves em
     "núcleo de tijolo"; sinos cristalinos em "revestimento".
  s5 detalhe: fagulhas de sitar (pietra dura); sarangi na caligrafia; 4 sinos subindo em "quatro minaretes".
  s6 jardim: pad + sarangi (o tema); gotas pentatônicas no "espelho d'água"; dois sinos idênticos, um em cada canal, em
     "mesquita" e "jawab" (a simetria).
  s7 por que está de pé: bordão; dois sinos (grave + agudo) nas "duas cascas"; nota que entorta em "inclinação"; cluster e
     trancos em "terremoto"; bronzes descendentes em "caem longe"; o tema volta intacto em "túmulo".
  s8 hoje: manhã em ré (pad + sitar com o tema resolvido); bronze em "1983"; tabla em semínimas em "sete milhões";
     silêncio em "Agora você sabe" e um último acorde de ré com 9ª.
Música a 0,5 e ducking para 0,17 sob a voz (Soundtrack.tsx), como nas versões anteriores.

Uso: HOME=/home/user python3 scripts/music.py  -> public/audio/music.wav
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "music.wav"

SR = 48000
DUR = 90.0
N = int(SR * DUR)
BPM = 72
BEAT = 60 / BPM          # 0,638 s
BAR = BEAT * 4           # 4/4 = 2,553 s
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
    ("METROS", "s1", 9), ("SECULOS", "s1", 16), ("COMO", "s1", 29),
    ("MORRE", "s2", 4), ("YAMUNA", "s2", 26),
    ("POCOS", "s3", 8), ("FIRME", "s3", 13), ("PLATAFORMA", "s3", 21), ("PEDESTAL", "s3", 28),
    ("MAKRANA", "s4", 2), ("ELEFANTES", "s4", 8), ("RAMPA", "s4", 10), ("TIJOLO", "s4", 22), ("REVESTIMENTO", "s4", 29),
    ("PEDRAS", "s4", 5), ("FLORES", "s5", 7), ("CALIGRAFIA", "s5", 12), ("MINARETES", "s5", 19), ("DOMO", "s5", 22),
    ("CHARBAGH", "s6", 4), ("ESPELHO", "s6", 9), ("MESQUITA", "s6", 12), ("JAWAB", "s6", 17), ("SIMETRIA", "s6", 23),
    ("DUPLO", "s7", 3), ("CASCAS", "s7", 4), ("INCLINACAO", "s7", 17), ("TERREMOTO", "s7", 22), ("CAEM", "s7", 25), ("TUMULO", "s7", 28),
    ("HOJE", "s8", 0), ("LAMA", "s8", 8), ("1983", "s8", 17), ("MILHOES", "s8", 18), ("AGORA", "s8", 24), ("SABE", "s8", 26),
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


def bp(x, lo, hi, order=2):
    return lp(hp(x, lo, order), hi, order)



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
    # convolução pela FFT (mesmo resultado que np.convolve, em segundos em vez de minutos nos barramentos de 90 s)
    out = np.zeros_like(x)
    for c in range(2):
        out[:, c] = fftconvolve(x[:, c], h[:, c])[: len(x)]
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
    "D": [50, 57, 62, 66],          # ré maior — a fachada, a manhã
    "Dadd9": [50, 57, 62, 64, 66],
    "Dhij": [50, 53, 57, 62],       # ré · mi♭ · lá · ré — a cor hijaz (suspensa, tensa)
    "D5": [38, 45, 50],             # ré2 · lá2 · ré3 — bordão com quinta aberta
    "Dlow": [38, 45, 50, 57],       # ré uma oitava abaixo — o peso
    "Gm": [43, 50, 55, 58],         # sol menor (IV) — Qasr, Túmulos Reais
    "Bb": [46, 53, 58, 62],         # si♭ maior (VI) — Túmulos Reais
    "Asus": [45, 52, 57, 62],       # lá sus (V sem a sétima maior: o modo não tem dó♯)
    "Dm": [50, 53, 57, 62],         # = Dhij (alias)
}
SCALE_HIJAZ = [62, 63, 66, 67, 69, 70, 72, 74, 75, 78, 79, 81]   # ré4 mi♭4 fá♯4 sol4 lá4 si♭4 dó5 ré5 mi♭5 fá♯5 sol5 lá5
SCALE_HIJAZ_LO = [50, 51, 54, 55, 57, 58, 60, 62]                  # ré3 ... ré4
SCALE_D_PENT = [62, 66, 69, 72, 74, 78, 81, 86]                     # ré4 fá♯4 lá4 ré5 fá♯5 lá5 dó6 (gotas das cisternas)
SCALE_G = [67, 71, 74, 76, 79, 83, 86, 88]                          # sol maior
MOTIF = (50, 57)                                                    # ré3 → lá3: a quinta do bordão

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


def drops(start, end, step, gain, scale=SCALE_D_PENT, pattern=(0, 2, 4, 3, 1, 5, 4, 2, 6, 3)):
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


def ney(m, d=1.6, gain=1.0, vib=5.2):
    """Ney (flauta de bambu): seno + 2ª harmônica fraca + sopro, ataque de 60 ms, vibrato lento que entra depois."""
    t = tt(d)
    f = hz(m)
    v = 1 + 0.006 * np.sin(2 * np.pi * vib * t) * np.clip((t - 0.25) / 0.4, 0, 1)
    y = np.sin(2 * np.pi * np.cumsum(f * v) / SR) + 0.22 * np.sin(2 * np.pi * np.cumsum(2 * f * v) / SR)
    y += 0.08 * np.sin(2 * np.pi * np.cumsum(3 * f * v) / SR)
    breath = bp(rng.standard_normal(len(t)), f * 0.8, f * 3.2) * 0.12
    return (y + breath) * env(d, 0.06, 0.25) * gain


def oud(m, d=0.5, gain=1.0):
    """Ud (palhetada seca): serra + quadrada detunadas, ataque instantâneo, decaimento curto e filtro que fecha."""
    t = tt(d)
    f = hz(m)
    y = saw(f, d) * 0.6 + square(f * 1.003, d, 0.45) * 0.35 + saw(f * 0.5, d) * 0.25
    y = lp(y, 1500) * (0.55 + 0.45 * np.exp(-t / 0.07))   # o filtro 'fecha' pelo envelope do ataque
    pick = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.006) * 0.5
    return (y * np.exp(-t / (0.22 + 0.25 * d)) + pick) * env(d, 0.002, 0.05) * gain


def daf(kind="dum", pitch=1.0):
    """Daf (pandero de moldura): dum = tom grave curto (90 → 70 Hz) com corpo; tak = estalo seco de 2–5 kHz com pouco grave."""
    if kind == "dum":
        d = 0.28
        t = tt(d)
        y = np.sin(2 * np.pi * np.cumsum((70 + 50 * np.exp(-t / 0.03)) * pitch) / SR) * np.exp(-t / 0.07)
        y += 0.25 * lp(rng.standard_normal(len(t)), 500) * np.exp(-t / 0.02)
        return np.tanh(y * 1.3) * env(d, 0.001, 0.06)
    d = 0.12
    t = tt(d)
    y = bp(rng.standard_normal(len(t)), 1800, 5500) * np.exp(-t / 0.018)
    y += 0.4 * np.sin(2 * np.pi * 1300 * pitch * t) * np.exp(-t / 0.012)
    return y * env(d, 0.0005, 0.03)


def camel_bell(m=1760, d=0.5, gain=1.0):
    """Sino pequeno de camelo (na trilha, nos taks do daf): partials 1 / 2,4 / 4,1, curtíssimo."""
    t = tt(d)
    y = sum(np.sin(2 * np.pi * hz(m) * r * t) * np.exp(-t * (9 + 8 * j)) / r for j, r in enumerate((1.0, 2.41, 4.05)))
    return y * env(d, 0.001, 0.08) * gain * 0.5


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


# ---------------------------------------------------------------- instrumentos do Taj
def sitar(m, d=1.2, gain=1.0):
    """Sitar: serra + quadrada detunadas com zumbido (modulação de 2ª harmônica), ataque de palheta, decaimento longo e brilho que fecha."""
    t = tt(d)
    f = hz(m)
    y = saw(f, d) * 0.55 + square(f * 1.004, d, 0.5) * 0.3 + saw(f * 2.0, d) * 0.18
    y *= 1 + 0.35 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.5)        # o zumbido das cordas simpáticas
    y = lp(y, 2600) * (0.6 + 0.4 * np.exp(-t / 0.12))
    pick = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.005) * 0.6
    return (y * np.exp(-t / (0.6 + 0.5 * d)) + pick) * env(d, 0.002, 0.08) * gain


def sarangi(m, d=1.6, gain=1.0, vib=5.0):
    """Sarangi (corda friccionada): serra filtrada + 3ª harmônica, ataque de arco de 90 ms, vibrato que entra depois."""
    t = tt(d)
    f = hz(m)
    v = 1 + 0.009 * np.sin(2 * np.pi * vib * t) * np.clip((t - 0.2) / 0.35, 0, 1)
    y = lp(saw(f, d), 1800) * 0.7 + 0.2 * np.sin(2 * np.pi * np.cumsum(3 * f * v) / SR) + 0.12 * np.sin(2 * np.pi * np.cumsum(f * v) / SR)
    y *= 1 + 0.08 * np.sin(2 * np.pi * 7 * t)                                  # o "grão" do arco
    return y * env(d, 0.09, 0.3) * gain


def tabla(kind="na", pitch=1.0):
    """Tabla: na (dayan) = tom agudo e seco (~ 520 Hz) com ressonância curta; ge (bayan) = grave (~ 110 → 85 Hz) com corpo; tin = estalo fino."""
    if kind == "ge":
        d = 0.3
        t = tt(d)
        y = np.sin(2 * np.pi * np.cumsum((85 + 60 * np.exp(-t / 0.04)) * pitch) / SR) * np.exp(-t / 0.09)
        y += 0.3 * lp(rng.standard_normal(len(t)), 400) * np.exp(-t / 0.025)
        return np.tanh(y * 1.4) * env(d, 0.001, 0.07)
    if kind == "na":
        d = 0.18
        t = tt(d)
        y = np.sin(2 * np.pi * 520 * pitch * t) * np.exp(-t / 0.045) + 0.5 * np.sin(2 * np.pi * 780 * pitch * t) * np.exp(-t / 0.03)
        y += 0.4 * bp(rng.standard_normal(len(t)), 2000, 6000) * np.exp(-t / 0.01)
        return y * env(d, 0.0005, 0.04)
    d = 0.09
    t = tt(d)
    return (bp(rng.standard_normal(len(t)), 3000, 8000) * np.exp(-t / 0.012)) * env(d, 0.0005, 0.02)


def tampura(m, d, gain=1.0):
    """Tampura: bordão de cordas dedilhadas em ciclos (cada corda soa a cada ~1,1 s), zumbido suave."""
    t = tt(d)
    f = hz(m)
    y = np.zeros(len(t))
    for k in range(int(d / 1.1) + 1):
        i0 = int(k * 1.1 * SR)
        seg = min(len(t) - i0, int(2.6 * SR))
        if seg <= 0:
            break
        ts = np.arange(seg) / SR
        y[i0:i0 + seg] += (np.sin(2 * np.pi * f * ts) + 0.35 * np.sin(2 * np.pi * 2 * f * ts) + 0.1 * np.sin(2 * np.pi * 3 * f * ts)) * np.exp(-ts / 0.9) * (1 - np.exp(-ts / 0.01))
    return lp(y, 1500) * gain * 0.5


# ---------------------------------------------------------------- barramentos
drums = np.zeros((N, 2))   # tabla, baques
low = np.zeros((N, 2))     # tampura / baixo
pads = np.zeros((N, 2))    # pads e blocos de cordas
leads = np.zeros((N, 2))   # sitar, sarangi, sinos
fx = np.zeros((N, 2))      # riser, vento, água


def bars(start, end):
    """Inícios de compasso a partir de `start` (a grade reinicia em cada corte)."""
    return np.arange(start, end - 0.02, BAR)


CH = {
    "D": [50, 57, 62, 66],            # ré maior (Bhupali: ré · mi · fá♯ · lá · si)
    "Dadd9": [50, 57, 62, 64, 66],
    "D5": [38, 45, 50],               # ré2 · lá2 · ré3 — a tampura
    "Dlow": [38, 45, 50, 57],
    "Bm": [47, 54, 59, 62],           # si menor (vi) — 1631, a morte
    "G": [43, 50, 55, 59],            # sol maior (IV) — a inclinação, a tensão
    "A": [45, 52, 57, 61],            # lá maior (V) — o terremoto
}
BHUPALI = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86]    # ré4 mi4 fá♯4 lá4 si4 ré5 mi5 fá♯5 lá5 si5 ré6
BHUPALI_LO = [50, 52, 54, 57, 59, 62, 64, 66]                # ré3 ... fá♯4


def tintal(start, end, gain, step=BEAT, heavy=False):
    """Tabla em tintal lento: ge no tempo 1 e 3, na nos outros; tin nas colcheias de vez em quando. Para em `end`."""
    k = 0
    for t0 in np.arange(start, end - 0.02, step):
        pos = k % 4
        if pos in (0, 2):
            place(drums, stereo(tabla("ge", 1.0 if pos == 0 else 0.95), -0.15), t0, gain)
        else:
            place(drums, stereo(tabla("na", 1.0 if pos == 1 else 1.06), 0.25), t0, gain * 0.6)
        if heavy and pos == 1:
            place(drums, stereo(tabla("ge", 0.8), -0.1), t0 + step / 2, gain * 0.5)
        k += 1


# ================================================================ 1) gancho — tampura + cascata de sitar no domo; tabla em "Quatro séculos"; bronze e pausa no "Como?"
place(low, stereo(tampura(38, S[1] + 0.5, 0.9), 0.0), 0.0)
place(low, stereo(tampura(45, S[1] + 0.5, 0.7), 0.3), 0.3)
for j, m in enumerate([62, 66, 69, 71, 74, 78]):                       # "setenta e três metros" — a cascata sobe até o pináculo
    place(leads, stereo(sitar(m, 1.4, 0.9), -0.4 + 0.16 * j), word("s1", 7) + j * 0.13, 0.75)
place(leads, stereo(bell(86, 2.4, 0.7), 0.3), word("s1", 10) + 0.8, 0.5)  # o topo: um sino agudo
tintal(word("s1", 16), word("s1", 27), 0.55)                              # "Quatro séculos de enchentes, terremotos e poluição"
place(drums, stereo(tabla("ge", 0.7)), word("s1", 18), 0.8)         # "enchentes" — baque grave
place(drums, stereo(tabla("ge", 0.75), 0.2), word("s1", 20), 0.8)        # "terremotos"
for j, m in enumerate([62, 64, 66]):                                      # "e ele continua de pé" — a frase sobe
    place(leads, stereo(sarangi(m, 0.9, 0.7), 0.0), word("s1", 24) + j * 0.5, 0.6)
place(leads, stereo(bronze(50, 2.2, 1.0)), word("s1", 29), 0.9)       # "Como?" — bronze grave e pausa

# ================================================================ 2) 1631 — sarangi lento em si menor; baque em "morre"; frase descendente no Yamuna
place(low, stereo(tampura(38, S[2] - S[1] + 0.4, 0.9)), S[1])
place(pads, stereo(strings_block(CH["Bm"], word("s2", 12) - S[1] + 0.4, 900, 0.7)), S[1])
for m, w, d in [(62, 0, 1.6), (64, 2, 1.2), (66, 4, 1.4), (69, 6, 2.0)]:  # "Em 1631, Mumtaz Mahal morre ao dar à luz"
    place(leads, stereo(sarangi(m, d, 0.8), -0.1), word("s2", w), 0.7)
place(drums, stereo(soft_hit(1.2)), word("s2", 4), 0.7)              # "morre"
place(pads, stereo(pad(CH["D"], word("s2", 13) - word("s2", 11) + 0.3, 800, 0.6)), word("s2", 11))
for j, m in enumerate([74, 71, 69, 66, 64, 62]):                           # "na margem do Yamuna" — desce até o rio
    place(leads, stereo(sitar(m, 1.1, 0.8), 0.1), word("s2", 23) + j * 0.2, 0.6)
place(fx, stereo(wind_bed(S[2] - word("s2", 23), 0.35)), word("s2", 23))

# ================================================================ 3) fundação — pulso grave; bronze em "camada firme"; pad em "plataforma"; sinos em "pedestal"
place(low, stereo(tampura(38, S[3] - S[2] + 0.4, 0.9)), S[2])
for t0 in np.arange(S[2] + 0.3, word("s3", 17), BEAT):                   # o pulso dos cavadores (as picaretas são efeitos)
    place(drums, stereo(tabla("ge", 0.72 if int((t0 - S[2]) / BEAT) % 2 == 0 else 0.8), -0.1), t0, 0.5)
place(leads, stereo(bronze(38, 2.4, 1.0)), word("s3", 13), 0.8)       # "camada firme"
place(pads, stereo(pad(CH["D"], word("s3", 25) - word("s3", 18) + 0.3, 1200, 0.7)), word("s3", 18))   # "plataforma de arenito" — sobe
tintal(word("s3", 18), word("s3", 25), 0.5)
for j, m in enumerate([62, 66, 69, 74]):                                   # "pedestal de mármore" — acorde de sinos
    place(leads, stereo(bell(m, 2.0, 0.7), -0.3 + 0.2 * j), word("s3", 28) + j * 0.06, 0.55)
place(pads, stereo(pad(CH["Dadd9"], S[3] - word("s3", 28) + 0.3, 1500, 0.7)), word("s3", 28))

# ================================================================ 4) mármore — groove pesado (elefantes); corrida de sitar em "Makrana"; riser em "rampa"; cordas no tijolo; sinos no revestimento
place(low, stereo(tampura(38, S[4] - S[3] + 0.4, 0.9)), S[3])
tintal(S[3] + 0.2, word("s4", 17), 0.6, step=BEAT, heavy=True)           # o passo dos elefantes
for j, m in enumerate([62, 64, 66, 69, 71, 74, 76, 78, 81]):               # "Makrana, a quatrocentos quilômetros" — corrida
    place(leads, stereo(sitar(m, 0.8, 0.8), -0.4 + 0.1 * j), word("s4", 2) + j * 0.09, 0.65)
for j in range(3):                                                        # "mil elefantes" — três baques pesados
    place(drums, stereo(tabla("ge", 0.65), 0.0), word("s4", 8) + j * 0.42, 0.9)
place(fx, stereo(riser(word("s4", 17) - word("s4", 10))), word("s4", 10))  # "rampa de terra de dezesseis quilômetros" — sobe
place(pads, stereo(strings_block(CH["Dlow"], word("s4", 24) - word("s4", 18) + 0.4, 700, 0.8)), word("s4", 18))   # "núcleo de tijolo"
for j, m in enumerate([74, 78, 81, 86]):                                   # "o mármore é só o revestimento" — cristal
    place(leads, stereo(bell(m, 1.8, 0.6), -0.3 + 0.2 * j), word("s4", 25) + j * 0.12, 0.5)
place(pads, stereo(pad(CH["Dadd9"], S[4] - word("s4", 25) + 0.3, 1600, 0.7)), word("s4", 25))

# ================================================================ 5) detalhe — fagulhas de sitar (pietra dura); sarangi na caligrafia; 4 sinos nos minaretes
place(low, stereo(tampura(38, S[5] - S[4] + 0.4, 0.9)), S[4])
place(pads, stereo(pad(CH["D"], S[5] - S[4], 1500, 0.6)), S[4])
for k in range(14):                                                       # "quarenta e três pedras diferentes viram flores"
    m = BHUPALI[(k * 5) % len(BHUPALI)]
    place(leads, stereo(sitar(m, 0.5, 0.6), -0.5 + (k % 7) * 0.16), word("s5", 2) + k * 0.21, 0.5)
for m, w, d in [(69, 9, 1.2), (71, 11, 0.9), (69, 12, 1.4), (66, 13, 1.2)]:   # "Versos do Alcorão em caligrafia"
    place(leads, stereo(sarangi(m, d, 0.8), 0.0), word("s5", w), 0.65)
for j, m in enumerate([62, 66, 69, 74]):                                   # "E quatro minaretes" — quatro sinos subindo
    place(leads, stereo(bell(m, 1.6, 0.7), -0.45 + 0.3 * j), word("s5", 17) + j * 0.25, 0.55)
place(leads, stereo(bronze(62, 1.8, 0.8), 0.0), word("s5", 21), 0.6)          # "emolduram o domo"

# ================================================================ 6) jardim — pad + sarangi (o tema); gotas no espelho d'água; dois sinos idênticos L/R (simetria)
place(low, stereo(tampura(38, S[6] - S[5] + 0.4, 0.9)), S[5])
place(pads, stereo(pad(CH["Dadd9"], S[6] - S[5], 1400, 0.8)), S[5])
for m, w, d in [(69, 0, 1.4), (71, 2, 1.0), (74, 4, 1.6), (71, 7, 1.0), (69, 9, 1.8)]:   # "O jardim é um charbagh"
    place(leads, stereo(sarangi(m, d, 0.8), 0.0), word("s6", w), 0.65)
for k, t0 in enumerate(np.arange(word("s6", 9), word("s6", 13), 0.42)):    # "espelho d'água" — gotas pentatônicas
    place(leads, stereo(drop([74, 78, 81, 86][k % 4], 0.8), -0.4 + 0.27 * k), t0, 0.45)
place(leads, stereo(bell(74, 2.0, 0.8), -0.8), word("s6", 12), 0.6)           # "A mesquita de um lado"
place(leads, stereo(bell(74, 2.0, 0.8), 0.8), word("s6", 17), 0.6)            # "o jawab do outro" — o mesmo sino, no outro canal
place(pads, stereo(strings_block(CH["D"], word("s6", 23) - word("s6", 17) + 0.5, 1200, 0.6)), word("s6", 17))   # "a simetria vale mais"
place(leads, stereo(bronze(69, 1.4, 0.7), 0.0), word("s6", 23), 0.55)

# ================================================================ 7) por que está de pé — bordão; dois sinos (as cascas); nota que entorta; terremoto; tema intacto
place(low, stereo(tampura(38, S[7] - S[6] + 0.4, 1.0)), S[6])
place(pads, stereo(pad(CH["D5"], word("s7", 17) - S[6] + 0.3, 900, 0.7)), S[6])
place(leads, stereo(bell(50, 2.6, 0.9), -0.3), word("s7", 4), 0.7)             # "duas cascas" — o sino grave (a de fora)
place(leads, stereo(bell(74, 2.2, 0.8), 0.3), word("s7", 6), 0.6)              # "uma dentro da outra" — o agudo (a de dentro)
place(pads, stereo(strings_block(CH["G"], word("s7", 22) - word("s7", 17) + 0.4, 1000, 0.7)), word("s7", 17))   # "inclinação para fora"
y = sarangi(66, 1.6, 0.8)
t_y = tt(1.6)
y = y * (1 + 0.0 * t_y)
place(leads, stereo(y, 0.0), word("s7", 17), 0.6)
place(fx, stereo(riser(word("s7", 22) - word("s7", 19)) * 0.6), word("s7", 19))   # "se um terremoto os derrubar" — tensão
place(pads, stereo(strings_block(CH["A"], 2.2, 1400, 0.9)), word("s7", 22))     # "terremoto" — cluster
for j in range(6):                                                            # os trancos
    place(drums, stereo(soft_hit(1.4), -0.3 + 0.12 * j), word("s7", 22) + j * 0.22, 0.9)
for j, m in enumerate([62, 57, 50]):                                          # "caem longe" — bronzes descendentes
    place(leads, stereo(bronze(m, 1.4, 0.9), -0.3 + 0.3 * j), word("s7", 25) + j * 0.28, 0.7)
for m, w, d in [(69, 27, 1.0), (71, 28, 0.8), (74, 28, 1.8)]:                 # "do túmulo" — o tema volta intacto
    place(leads, stereo(sarangi(m, d, 0.9), 0.0), word("s7", w), 0.8)
place(pads, stereo(pad(CH["Dadd9"], S[7] - word("s7", 27) + 0.3, 1500, 0.8)), word("s7", 27))

# ================================================================ 8) hoje — manhã em ré: pad + sitar (o tema resolvido); bronze em 1983; tabla em "sete milhões"
place(low, stereo(tampura(38, word("s8", 24) - S[7] + 0.2, 0.9)), S[7])
place(pads, stereo(pad(CH["Dadd9"], word("s8", 24) - S[7], 1400, 0.9)), S[7])
place(pads, stereo(strings_block(CH["D"], word("s8", 15) - S[7] + 0.5, 1300, 0.7)), S[7])
for m, w, d in [(74, 0, 1.2), (71, 2, 0.9), (69, 4, 1.4), (66, 6, 0.9), (69, 8, 1.6)]:   # "Hoje, a poluição amarela o mármore"
    place(leads, stereo(sitar(m, d, 0.8), 0.0), word("s8", w), 0.6)
for k, t0 in enumerate(np.arange(word("s8", 8), word("s8", 13), 0.5)):        # "uma lama de argila o limpa" — gotas claras
    place(leads, stereo(drop([78, 81, 86, 83][k % 4], 0.8), -0.3 + 0.2 * k), t0, 0.45)
place(leads, stereo(bronze(62, 2.2, 1.0)), word("s8", 17), 0.85)          # "Patrimônio da humanidade em 1983" — bronze
for j, m in enumerate([74, 78, 81]):                                           # sinos
    place(leads, stereo(bell(m, 1.6, 0.6), -0.3 + 0.3 * j), word("s8", 17) + 0.1 + j * 0.14, 0.5)
for k, t0 in enumerate(np.arange(word("s8", 18), word("s8", 24) - 0.3, BEAT)):   # "sete milhões de visitas por ano"
    place(drums, stereo(tabla("ge" if k % 2 == 0 else "na"), -0.1), t0, 0.5)
    place(drums, stereo(tabla("tin"), 0.3), t0 + EIGHTH, 0.2)
t_agora = word("s8", 24)                                                        # "Agora você sabe" → silêncio
t_end = max(word("s8", 26), DUR - 1.3)                                          # o último acorde entra em "sabe"
place(pads, stereo(pad(CH["Dadd9"], DUR - t_end + 0.3, 1400, 1.0)), t_end)
for j, m in enumerate([74, 78, 81]):
    place(leads, stereo(bell(m, 1.6, 0.8), -0.3 + 0.3 * j), t_end + j * 0.05, 0.7)
place(low, stereo(drone(38, DUR - t_end + 0.2, 0.9)), t_end)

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
