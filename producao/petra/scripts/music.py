"""Trilha do vídeo 7 — Petra (Jordânia) (124 s, gerada por código; 94 bpm, hijaz em ré).

Hijaz em ré (ré · mi♭ · fá♯ · sol · lá · si♭ · dó): o semitom + segunda aumentada (ré→mi♭→fá♯) é a cor do deserto.
Bordão em ré com quinta aberta (o vale fechado) atravessa o vídeo; o ritmo de caravana é o daf (pandeiro: dum grave +
tak seco) num padrão de 4 (dum – tak – tak – dum), com sininhos de camelo nos taks; o ud (palhetada seca) faz o
ostinato ré3 · mi♭3 · fá♯3 · ré3 · lá3; a ney (flauta de bambu, sopro + vibrato lento) leva as melodias.
  s1 gancho: vento no Siq, bordão, ney lenta (ré4 → mi♭4 → fá♯4); o daf entra em "quase quarenta metros", para no
     "Tesouro" com um bronze; em "Terremotos" baque grave; "as fachadas seguem de pé" — a ney sobe; "Como?" — bronze e pausa.
  s2 rota: groove de caravana (daf + ud + sininhos); "pedágio" — pausa do ud (as moedas são efeito); "num vale escondido
     atrás de um desfiladeiro" — a ney desce (ré4 → dó4 → si♭3 → lá3) sobre o bordão, com eco.
  s3 água: vento forte + tensão (ud em colcheias, daf que acelera até a represa); "túnel" — rolo do daf; "canal e tubos" —
     arpejo lento em ré maior (água correndo); "duzentas cisternas" — gotas em pentatônica de ré + sinos.
  s4 Tesouro: bloco de cordas em ré maior (a fachada); "Seis colunas" — 6 sinos subindo a escala hijaz; "templo circular" —
     arpejo de sinos; "urna" — bronze agudo; "Três anos de obra" — daf em semínimas (os martelos são efeitos).
  s5 cidade: groove de obra (daf + ud + bordão grave); "Qasr al-Bint" — cordas em sol menor (vigas de junípero);
     "abalos" — bronze grave; "teatro" — glissando de sinos subindo (as 45 fileiras); "longa rua de colunas" — daf em
     semínimas e ney.
  s6 escala: pad + ney; "oitocentas fachadas" — marimba em corridas rápidas (as fachadas acendem); "Túmulos Reais" —
     cordas (si♭ → sol menor); "Mosteiro" — ré maior com sinos; "oitocentos degraus" — daf subindo em afinação + riser.
  s7 terremoto: o daf desacelera até parar; "terremoto" — cluster + trancos; "Templo, teatro e rua" — 3 bronzes
     descendentes; "As fachadas ficam" — a ney toca o tema (intactas) sobre o bordão; "A cidade esvazia" — vento e um
     sino só; a noite: pad grave.
  s8 hoje: manhã em ré maior (pad + ney com o tema resolvido); "Patrimônio em 1985 / maravilha em 2007" — 2 bronzes +
     sinos; silêncio em "Agora você sabe" e um último acorde de ré com 9ª.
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
DUR = 124.0
N = int(SR * DUR)
BPM = 94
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
CUTS_F = [0] + [int(round((VO_START[k] - LEAD) * 30)) for k in KEYS[1:]] + [3720]
S = [c / 30 for c in CUTS_F]


def word(key, idx, offset=0.0):
    """Tempo absoluto (s) da palavra `idx` da fala `key`."""
    w = vo[key]["words"][min(idx, len(vo[key]["words"]) - 1)]
    return VO_START[key] + w["start"] + offset


ANCHORS = [
    ("TESOURO", "s1", 13), ("TERREMOTOS", "s1", 14), ("COMO", "s1", 27),
    ("INCESO", "s2", 3), ("PEDAGIO", "s2", 12), ("VALE", "s2", 18), ("DESFILEIRO", "s2", 23),
    ("ENCHENTE", "s3", 4), ("REPRESA", "s3", 22), ("ANDAIMES", "s3", 31), ("TUNEL", "s3", 36), ("CANAL", "s3", 51), ("CISTERNAS", "s3", 60),
    ("FACHADA", "s4", 2), ("SILHUETA", "s4", 20), ("COLUNAS", "s4", 29), ("TEMPLO", "s4", 32), ("URNA", "s4", 38), ("OBRA", "s4", 44),
    ("QASR", "s5", 3), ("ABALOS", "s5", 11), ("CORDAS", "s5", 18), ("TEATRO", "s5", 25), ("ALVENARIA", "s5", 44), ("RUA", "s5", 48),
    ("OITOCENTAS", "s6", 4), ("TUMULOS", "s6", 7), ("MOSTEIRO", "s6", 13), ("DEGRAUS", "s6", 22),
    ("TERREMOTO", "s7", 3), ("TEMPLO", "s7", 9), ("FACHADAS", "s7", 20), ("ESVAZIA", "s7", 28),
    ("HOJE", "s8", 0), ("PATRIMONIO", "s8", 13), ("MARAVILHA", "s8", 16), ("AGORA", "s8", 25), ("SABE", "s8", 27),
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


# ================================================================ 1) gancho — o Siq: vento, bordão, ney; o daf entra e para no Tesouro
place(low, stereo(drone(38, S[1] + 0.4, 0.9)), 0.0)                           # ré1 + lá (quinta aberta: o vale fechado)
place(pads, stereo(pad([38, 45], S[1], 650, 0.7)), 0.0)
place(fx, stereo(wind_bed(S[1], 0.22)), 0.0)
for m, w, d in [(62, 0, 1.5), (63, 3, 0.9), (66, 4, 1.3), (62, 6, 1.8)]:       # "Petra... uma cidade entalhada na rocha"
    place(leads, stereo(ney(m, d, 0.8), 0.1), word("s1", w), 0.7)
for k, t0 in enumerate(np.arange(word("s1", 7), word("s1", 13) - 0.2, BEAT)):   # "quase quarenta metros de fachada" — daf lento
    place(drums, stereo(daf("dum", 1.0 if k % 2 == 0 else 0.9), -0.1), t0, 0.55)
    place(drums, stereo(daf("tak"), 0.3), t0 + EIGHTH, 0.3)
place(leads, stereo(bronze(62, 2.2, 1.0)), word("s1", 13), 0.8)                # "Tesouro" — bronze em ré
place(leads, stereo(bronze(69, 2.2, 0.8), 0.2), word("s1", 13) + 0.08, 0.6)
place(drums, stereo(soft_hit(1.2)), word("s1", 14), 0.7)                       # "Terremotos" — baque
place(pads, stereo(strings_block([38, 39, 45, 46], 2.2, 700, 0.9)), word("s1", 14), 0.7)   # cluster curto
for k, t0 in enumerate(np.arange(word("s1", 18), word("s1", 27) - 0.2, BEAT)):# "as fachadas seguem de pé há dois mil anos" — daf firme
    place(drums, stereo(daf("dum"), -0.1), t0, 0.6)
    if k % 2 == 1:
        place(drums, stereo(daf("tak"), 0.3), t0 + EIGHTH, 0.35)
for m, w, d in [(62, 18, 1.2), (67, 20, 0.9), (69, 22, 1.6)]:                 # a ney sobe: sol4 → lá4
    place(leads, stereo(ney(m, d, 0.85), -0.1), word("s1", w), 0.75)
place(leads, stereo(bronze(50, 1.8, 1.0)), word("s1", 27), 0.85)               # "Como?" — bronze grave e pausa

# ================================================================ 2) rota — groove de caravana: daf (dum–tak–tak–dum), ud, sininhos
place(low, stereo(drone(38, S[2] - S[1] + 0.3, 0.7)), S[1])
place(pads, stereo(pad(CH["Dhij"], S[2] - S[1], 900, 0.7)), S[1])
t_car = word("s2", 0)
while t_car < word("s2", 17) - 0.1:
    place(drums, stereo(daf("dum"), -0.15), t_car, 0.7)
    place(drums, stereo(daf("tak"), 0.3), t_car + BEAT, 0.45)
    place(drums, stereo(daf("tak"), 0.3), t_car + BEAT + EIGHTH, 0.3)
    place(drums, stereo(daf("dum", 0.9), -0.15), t_car + 2 * BEAT, 0.6)
    place(drums, stereo(daf("tak"), 0.3), t_car + 3 * BEAT, 0.4)
    place(leads, stereo(camel_bell(1760, 0.5, 0.7), 0.35), t_car + BEAT, 0.35)
    place(leads, stereo(camel_bell(2093, 0.5, 0.5), 0.35), t_car + 3 * BEAT, 0.25)
    t_car += 4 * BEAT
cell = [50, 51, 54, 50, 57, 50, 54, 51]
for k, t0 in enumerate(np.arange(S[1] + 0.3, word("s2", 12) - 0.1, EIGHTH)):   # ostinato ré3 · mi♭3 · fá♯3 · ré3 · lá3 · ré3
    place(leads, stereo(oud(cell[k % 8], 0.45), -0.2 if k % 2 == 0 else 0.2), t0, 0.55)
for k, t0 in enumerate(np.arange(word("s2", 14), word("s2", 17) - 0.1, EIGHTH)):  # "e controlavam os poços" — o ud volta
    place(leads, stereo(oud(cell[k % 8], 0.45), -0.2 if k % 2 == 0 else 0.2), t0, 0.5)
place(pads, stereo(pad([38, 45, 50], word("s2", 23) - word("s2", 17) + 0.8, 800, 0.8)), word("s2", 17))
for m, w, d in [(62, 18, 1.0), (60, 19, 0.9), (58, 20, 1.0), (57, 21, 1.6)]:   # "num vale escondido atrás de um desfiladeiro" — desce
    place(leads, stereo(ney(m, d, 0.8)), word("s2", w), 0.7)
place(fx, stereo(riser(1.3)), S[2] - 1.4, 0.35)

# ================================================================ 3) água — tempestade: vento forte, ud em colcheias, daf que acelera até a represa
place(low, stereo(drone(38, S[3] - S[2] + 0.3, 0.8)), S[2])
place(pads, stereo(pad(CH["Dhij"], word("s3", 9) - S[2], 800, 0.7)), S[2])
place(fx, stereo(wind_bed(word("s3", 9) - S[2], 0.6)), S[2])
t_st = S[2] + 0.1
k = 0
while t_st < word("s3", 9) - 0.05:                                              # tensão: colcheias que aceleram
    place(drums, stereo(daf("dum" if k % 4 == 0 else "tak"), -0.15 if k % 4 == 0 else 0.3), t_st, 0.6 if k % 4 == 0 else 0.4)
    place(leads, stereo(oud([50, 51, 54, 50][k % 4], 0.35), 0.0), t_st, 0.5)
    frac = (t_st - S[2]) / max(word("s3", 9) - S[2], 1e-6)
    t_st += EIGHTH * (1.0 - 0.45 * frac)
    k += 1
for j in range(4):                                                               # "represa de treze metros" — 4 baques (blocos)
    place(drums, stereo(soft_hit(1.0)), word("s3", 9) + j * BEAT, 0.6)
place(pads, stereo(strings_block(CH["D5"], word("s3", 15) - word("s3", 9) + 0.3, 800, 0.9)), word("s3", 9))
for j in range(6):                                                               # "um túnel de quase noventa" — rolo do daf
    place(drums, stereo(daf("tak", 1.0 + 0.1 * j), 0.3 - 0.1 * j), word("s3", 15) + j * 0.11, 0.45)
place(leads, stereo(bronze(57, 1.6, 0.9)), word("s3", 18), 0.7)                  # "noventa" — bronze em lá
place(pads, stereo(pad(CH["D"], word("s3", 27) - word("s3", 20) + 0.5, 1200, 0.8)), word("s3", 20))   # "Lá dentro" — ré maior (água)
for k, t0 in enumerate(np.arange(word("s3", 21), word("s3", 27) - 0.1, EIGHTH * 1.5)):   # "canal e tubos de cerâmica" — arpejo lento
    place(leads, stereo(marimba([62, 66, 69, 74][k % 4], 0.8), -0.2 + 0.13 * (k % 4)), t0, 0.5)
drops(word("s3", 27), S[3] - 0.3, EIGHTH * 1.2, 0.5, scale=SCALE_D_PENT)      # "na cidade, duzentas cisternas" — gotas
for j, m in enumerate([74, 78, 81]):                                             # sinos: as cisternas enchendo
    place(leads, stereo(bell(m, 1.6, 0.6), -0.3 + 0.3 * j), word("s3", 28) + j * 0.18, 0.5)

# ================================================================ 4) Tesouro — a fachada: cordas em ré maior; 6 sinos nas colunas; urna; obra
place(low, stereo(drone(38, S[4] - S[3] + 0.3, 0.7)), S[3])
place(pads, stereo(strings_block(CH["D"], S[4] - S[3] + 0.5, 1200, 1.0)), S[3])
place(pads, stereo(pad(CH["Dadd9"], S[4] - S[3], 1400, 0.7)), S[3])
for j, m in enumerate(SCALE_HIJAZ[:6]):                                          # "Seis colunas coríntias" — 6 sinos, a escala hijaz
    place(leads, stereo(bell(m, 1.8, 0.7), -0.3 + 0.12 * j), word("s4", 10) + j * 0.22, 0.55)
for j, m in enumerate([62, 66, 69, 74, 78]):                                     # "um templo circular no segundo andar" — arpejo
    place(leads, stereo(bell(m, 1.4, 0.6), 0.3 - 0.15 * j), word("s4", 14) + j * 0.14, 0.5)
place(leads, stereo(bronze(81, 2.0, 0.9)), word("s4", 20), 0.75)                # "uma urna no topo" — bronze agudo
place(fx, stereo(riser(1.2)), word("s4", 23) - 0.3, 0.3)
for k, t0 in enumerate(np.arange(word("s4", 23), S[4] - 0.3, BEAT)):            # "Três anos de obra" — daf em semínimas
    place(drums, stereo(daf("dum"), -0.1), t0, 0.6)
    place(drums, stereo(daf("tak"), 0.3), t0 + EIGHTH, 0.3)

# ================================================================ 5) cidade — groove de obra; Qasr em sol menor; teatro glissando; rua
place(low, stereo(drone(38, S[5] - S[4] + 0.3, 0.8)), S[4])
t_q = S[4] + 0.1
k = 0
while t_q < S[5] - 0.3:
    place(drums, stereo(daf("dum"), -0.15), t_q, 0.65)
    place(drums, stereo(daf("tak"), 0.3), t_q + BEAT, 0.4)
    place(drums, stereo(daf("tak"), 0.3), t_q + BEAT + EIGHTH, 0.28)
    place(drums, stereo(daf("dum", 0.9), -0.15), t_q + 2 * BEAT, 0.6)
    place(drums, stereo(daf("tak"), 0.3), t_q + 3 * BEAT, 0.4)
    for j in range(8):
        place(leads, stereo(oud(cell[(k * 8 + j) % 8], 0.4), -0.2 if j % 2 == 0 else 0.2), t_q + j * EIGHTH, 0.45)
    t_q += 4 * BEAT
    k += 1
place(pads, stereo(strings_block(CH["Gm"], word("s5", 11) - word("s5", 3) + 0.6, 1000, 1.0)), word("s5", 3))   # Qasr al-Bint
place(leads, stereo(bronze(43, 1.8, 1.0)), word("s5", 11), 0.75)               # "abalos" — bronze grave
place(pads, stereo(strings_block(CH["D"], word("s5", 21) - word("s5", 12) + 0.4, 1300, 1.0)), word("s5", 12))  # teatro
for j, m in enumerate(SCALE_HIJAZ + [81, 86]):                                   # "quarenta e cinco fileiras" — sinos subindo
    place(leads, stereo(bell(m, 1.2, 0.55), -0.3 + 0.4 * (j % 2)), word("s5", 14) + j * 0.085, 0.42)
place(pads, stereo(pad(CH["D"], S[5] - word("s5", 23) + 0.3, 1200, 0.8)), word("s5", 23))
for k, t0 in enumerate(np.arange(word("s5", 23), S[5] - 0.2, BEAT)):            # "uma longa rua de colunas" — passos
    place(drums, stereo(daf("dum", 1.0 if k % 2 == 0 else 0.92), -0.1), t0, 0.5)
    place(leads, stereo(ney([62, 63, 66, 67][k % 4], 0.6, 0.6), 0.1), t0, 0.4)
place(fx, stereo(riser(1.3)), S[5] - 1.4, 0.35)

# ================================================================ 6) escala — pad + ney; oitocentas fachadas (marimba em corridas); Túmulos; Mosteiro; degraus
place(low, stereo(drone(38, S[6] - S[5] + 0.3, 0.7)), S[5])
place(pads, stereo(pad(CH["Dhij"], word("s6", 7) - S[5], 900, 0.8)), S[5])
for m, w, d in [(62, 0, 1.2), (66, 2, 1.0), (69, 3, 1.4)]:                      # "E paredes viram arquitetura"
    place(leads, stereo(ney(m, d, 0.8)), word("s6", w), 0.7)
for r in range(6):                                                               # "oitocentas fachadas" — as fachadas acendem
    for j in range(6):
        t0 = word("s6", 4) + r * 2 * BEAT + j * EIGHTH * 0.5
        m = SCALE_HIJAZ[(r + j) % len(SCALE_HIJAZ)]
        place(leads, stereo(marimba(m, 0.5, 1.0), -0.4 + 0.8 * j / 6), t0, 0.45 * (0.6 + 0.4 * j / 6))
    place(leads, stereo(marimba(SCALE_HIJAZ[(r + 6) % len(SCALE_HIJAZ)] + 12, 1.2, 1.2), 0.0), word("s6", 4) + r * 2 * BEAT + 6 * EIGHTH * 0.5, 0.5)
place(pads, stereo(strings_block(CH["Bb"], word("s6", 10) - word("s6", 7) + 0.5, 1100, 1.0)), word("s6", 7))   # Túmulos Reais
place(pads, stereo(strings_block(CH["Gm"], word("s6", 13) - word("s6", 10) + 0.3, 1000, 0.9)), word("s6", 10))
place(pads, stereo(strings_block(CH["D"], word("s6", 20) - word("s6", 13) + 0.6, 1400, 1.0)), word("s6", 13))  # Mosteiro
for j, m in enumerate([74, 78, 81, 86]):                                          # "quarenta e sete metros no alto" — sinos
    place(leads, stereo(bell(m, 2.0, 0.7), -0.3 + 0.2 * j), word("s6", 14) + j * 0.2, 0.6)
t_s = word("s6", 21)
k = 0
while t_s < S[6] - 0.3:                                                           # "de oitocentos degraus" — o daf sobe em afinação
    place(drums, stereo(daf("dum", 1.0 + 0.012 * k), -0.15), t_s, 0.6)
    place(drums, stereo(daf("tak", 1.0 + 0.012 * k), 0.3), t_s + EIGHTH, 0.35)
    t_s += EIGHTH * 2
    k += 1
place(fx, stereo(riser(1.6)), S[6] - 1.7, 0.45)

# ================================================================ 7) terremoto — o daf desacelera; terremoto; templo/teatro/rua; as fachadas ficam; esvazia
t_d = S[6] + 0.1
step = EIGHTH
k = 0
while t_d < word("s7", 3) + 0.2:                                                  # "Em 363, um terremoto" — desacelera até parar
    place(drums, stereo(daf("dum" if k % 2 == 0 else "tak"), -0.1), t_d, 0.55)
    t_d += step
    step *= 1.09
    k += 1
place(low, stereo(drone(38, word("s7", 21) - S[6], 0.7)), S[6])
place(pads, stereo(pad(CH["Dhij"], word("s7", 21) - S[6], 700, 0.6)), S[6])
t_quake = word("s7", 3)
place(low, stereo(drone(26, word("s7", 10) - t_quake + 0.6, 1.2)), t_quake)      # ré0 — o terremoto
place(pads, stereo(strings_block([38, 39, 45, 46], word("s7", 10) - t_quake + 0.4, 700, 1.0)), t_quake, 0.8)   # cluster
for j in range(5):                                                               # trancos do solo
    place(drums, stereo(soft_hit(1.0)), t_quake + j * 0.6, 0.65)
for j, m in enumerate([62, 57, 50]):                                             # "Templo, teatro e rua" — 3 bronzes descendentes
    place(leads, stereo(bronze(m, 1.2, 0.9), -0.3 + 0.3 * j), word("s7", 10) + j * 0.3, 0.7)
place(drums, stereo(soft_hit(1.3)), word("s7", 20), 0.75)                       # "vai ao chão" — baque
for m, w, d in [(62, 21, 1.2), (63, 22, 0.9), (66, 23, 1.5), (69, 25, 1.8)]:   # "As fachadas ficam: elas são o penhasco" — tema
    place(leads, stereo(ney(m, d, 0.85), 0.0), word("s7", w), 0.75)
place(pads, stereo(strings_block(CH["D"], word("s7", 28) - word("s7", 21) + 0.6, 1000, 0.8)), word("s7", 21))
place(fx, stereo(wind_bed(S[7] - word("s7", 27), 0.45)), word("s7", 27))        # "A cidade esvazia" — vento na noite
place(leads, stereo(bell(74, 2.4, 0.6), 0.2), word("s7", 28), 0.6)               # um sino só
place(pads, stereo(pad([38, 45], S[7] - word("s7", 28) + 0.3, 500, 0.6)), word("s7", 28))   # a noite

# ================================================================ 8) hoje — manhã em ré maior: pad + ney (o tema resolvido); bronzes em 1985/2007; silêncio; acorde final
place(low, stereo(drone(38, word("s8", 25) - S[7] + 0.2, 0.8)), S[7])
place(pads, stereo(pad(CH["Dadd9"], word("s8", 25) - S[7], 1300, 0.9)), S[7])
place(pads, stereo(strings_block(CH["D"], word("s8", 13) - S[7] + 0.5, 1300, 0.8)), S[7])
for m, w, d in [(69, 0, 1.6), (70, 2, 0.9), (69, 5, 1.3), (67, 8, 0.9), (66, 10, 1.6)]:   # "Hoje o vento e o sal roem..."
    place(leads, stereo(ney(m, d, 0.8)), word("s8", w), 0.7)
for k, t0 in enumerate(np.arange(word("s8", 6), word("s8", 12), BEAT * 1.5)):  # "cerca de um centímetro por milênio" — marimba lenta
    place(leads, stereo(marimba([62, 66, 69, 66][k % 4], 1.0), 0.2), t0, 0.45)
place(leads, stereo(bronze(62, 2.0, 1.0)), word("s8", 13), 0.8)                 # "Patrimônio em 1985" — bronze em ré
place(leads, stereo(bronze(69, 2.0, 0.9), 0.2), word("s8", 16), 0.75)           # "maravilha em 2007" — bronze em lá
for j, m in enumerate([74, 78, 81]):                                             # sinos
    place(leads, stereo(bell(m, 1.6, 0.6), -0.3 + 0.3 * j), word("s8", 16) + 0.1 + j * 0.14, 0.5)
for k, t0 in enumerate(np.arange(word("s8", 19), word("s8", 25) - 0.3, BEAT)):  # "quase seiscentas mil visitas por ano" — daf em semínimas
    place(drums, stereo(daf("dum", 1.0 if k % 2 == 0 else 0.92), -0.1), t0, 0.5)
    place(drums, stereo(daf("tak"), 0.3), t0 + EIGHTH, 0.25)
t_agora = word("s8", 25)                                                        # "Agora você sabe" → silêncio
t_end = max(word("s8", 27), DUR - 1.3)   # o último acorde entra em "sabe" (a fala deste vídeo termina a ~123,2 s)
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
