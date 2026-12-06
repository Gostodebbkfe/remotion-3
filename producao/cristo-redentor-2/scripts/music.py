"""Trilha do Short "A noite em que o Cristo acendeu" — 90 s, 96 BPM, Fá maior (menor na noite), 100% sintetizada.

As seções seguem os cortes REAIS de src/utils/timing.ts (SCENE_FRAMES/30, derivados da narração):
  1 gancho (pergunta) -> 2 trem (movimento) -> 3 projeto (curiosidade) -> 4 base/estrutura (tensão) ->
  5 moldes (groove de obra) -> 6 pedra-sabão (brilho) -> 7 tempestade (clímax tenso) -> 8 fecho (resolução).
Momentos-chave (s): TREM_START (trem parte), STORM (chuva), BOLT (raio), DING (para-raios), INAUG (12/10/1931).

Uso:
    python scripts/music.py          -> public/audio/music.wav
"""

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

import sfx  # timbres de efeitos (sfx.py) reutilizados na trilha

import json
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "music.wav"

SR = 48000
DUR = 90.0
N = int(SR * DUR)
BPM = 96
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(12)

# Cortes das cenas (s) e momentos-chave — lidos dos tempos REAIS da narração (src/data/vo.json),
# com a mesma regra de utils/timing.ts: FIRST_VO 0,45 s · LEAD 0,25 s · GAP 0,45 s.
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


PARIS = word("s1", 14)        # "Paris" (ficha entra)
AMPLIADO = word("s2", 18)     # "ampliado" (grade ×7,5)
SUBIA = word("s3", 14)        # "subia" (a cabeça não sobe)
PECAS50 = word("s3", 20)      # "50" (separa em blocos)
REMONTADA = word("s3", 23)    # "remontada"
ARGAMASSA = word("s4", 15)    # "piscina"
SECOU = word("s4", 18)        # "Secou"
QUEBROU = word("s4", 19)      # "quebrou-se"
PRONTO = word("s4", 25)       # "pronto"
BALANCO = word("s5", 23)      # "balanço"
ABISMO = word("s6", 6)        # "abismo"
CIMA = word("s6", 23)         # "cima" (de cima para baixo)
SINAL = word("s7", 14)        # "sinal" (rádio)
LUZES_ON = SINAL + 2.0        # refletores acendem (versão 1)
OUTROS = word("s7", 20)       # "Outros" (versão 2)
RIO = word("s7", 26)          # "Rio" (reacende)
LED = word("s8", 2)           # "142"
SABE = word("s8", 20)         # "sabe" (fecho)

CH = {
    "F": [53, 57, 60, 65],
    "Dm": [50, 53, 57, 62],
    "Bb": [46, 50, 53, 58],
    "C": [48, 52, 55, 60],
    "Gm": [43, 50, 55, 58],
    "A": [45, 49, 52, 57],
    "Fadd9": [53, 57, 60, 67],
}
ROOT_NOTE = {"F": 41, "Dm": 38, "Bb": 34, "C": 36, "Gm": 31, "A": 33, "Fadd9": 41}
MAJOR = ["F", "Dm", "Bb", "C"]
TENSE = ["Dm", "Bb", "Gm", "A"]
NIGHT = ["Dm", "Bb", "Gm", "A"]
RELIEF = ["F", "C", "F", "Dm"]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def stereo(x, p=0.0):
    if x.ndim == 2:  # já é estéreo (ex.: efeitos do sfx.py)
        return x
    return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], axis=1)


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


def bass(m, d):
    t = tt(d)
    f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.15)
    return np.tanh(y * 1.3) * env(d, 0.01, 0.2)


def kick(g=1.0):
    t = tt(0.32)
    f = 120 * np.exp(-t / 0.05) + 42
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11) * g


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


def sweep_lp(x, cut, block=512):
    out = np.zeros_like(x)
    zi = None
    for b in range(0, len(x), block):
        sos = butter(2, min(cut, SR * 0.45), "low", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2) + x.shape[1:])
        out[b : b + block], zi = sosfilt(sos, x[b : b + block], axis=0, zi=zi)
    return out


def riser(d):
    t = tt(d)
    n = rng.standard_normal(len(t))
    y = sweep_bp(n, 300 * np.exp(np.log(16) * t / d), q=1.2) if False else hp(n, 800) * (t / d) ** 2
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


def arps(start, end, prog, step, pattern, gain, inst=marimba, octave=12):
    k = 0
    for t0 in np.arange(start, end - 0.02, step):
        name = chord_at(t0, prog, start)
        n = CH[name][pattern[k % len(pattern)] % 4] + octave
        place(leads, stereo(inst(n), (-0.35, 0.35)[k % 2]), t0, gain)
        k += 1


def basses(start, end, prog, pattern, gain):
    for t0 in np.arange(start, end - 0.02, BEAT / 2):
        k = int(round((t0 - start) / (BEAT / 2)))
        if not pattern[k % len(pattern)]:
            continue
        name = chord_at(t0, prog, start)
        place(low, stereo(bass(ROOT_NOTE[name], BEAT * 0.45)), t0, gain)


def groove(start, end, kick_g, hat_g, clap_g=0.0):
    for t0 in np.arange(start, end - 0.02, BEAT):
        k = int(round((t0 - start) / BEAT))
        if k % 2 == 0 and kick_g > 0:
            place(drums, kick(kick_g), t0, 1.0)
            kicks.append((t0, kick_g))
        if k % 2 == 1 and clap_g > 0:
            place(drums, clap(), t0, clap_g)
        for sub in (0.0, 0.5):
            place(drums, stereo(shaker(), 0.3 if sub else -0.2), t0 + sub * BEAT, hat_g * (1.0 if sub else 0.6))


# 1) gancho — pergunta: pad suave + motivo de marimba; a ficha de Paris entra com um sino
section_pads(S[0], S[1], ["F", "Dm"], 1000, 0.65)
for t0, m in [(0.45, 72), (0.8, 69), (1.15, 65), (1.5, 67), (2.7, 72), (3.05, 74), (3.4, 76), (5.6, 77), (8.9, 74), (9.3, 72)]:
    place(leads, stereo(marimba(m, 1.2), 0.2), t0, 0.5)
place(leads, stereo(bell(81, 2.0), -0.3), PARIS, 0.22)
place(fx, stereo(sfx.shimmer()), PARIS, 0.25)
place(fx, riser(1.6), S[1] - 1.6, 0.3)

# 2) oficina — arpejo "de oficina" em colcheias, tique-taque, baixo leve; brilho em "ampliado"
section_pads(S[1], S[2], MAJOR, 1500, 0.7)
arps(S[1] + 0.3, S[2], MAJOR, BEAT / 2, [0, 2, 3, 1, 2, 3, 1, 2], 0.4)
groove(S[1] + BAR, S[2] - 0.2, 0, 0.5)
basses(S[1] + BAR, S[2], MAJOR, [1, 0, 0, 1, 0, 0, 1, 0], 0.5)
place(fx, stereo(sfx.shimmer()), AMPLIADO, 0.3)
for k, m in enumerate([77, 81, 84]):
    place(leads, stereo(bell(m, 1.6), -0.4 + 0.4 * k), AMPLIADO + 0.05 * k, 0.2)

# 3) cabeça de 30 t — peso: baixo pulsante em menor, pads fechados; baque em "subia", sinos na remontada
HEAD_PROG = ["Dm", "Bb", "Dm", "C"]
section_pads(S[2], S[3], HEAD_PROG, 1000, 0.85)
for t0 in np.arange(S[2] + BEAT, S[3] - 0.05, BEAT):
    name = chord_at(t0, HEAD_PROG, S[2])
    place(low, stereo(bass(ROOT_NOTE[name], BEAT * 0.7)), t0, 0.55)
    if int(round((t0 - S[2]) / BEAT)) % 2 == 0:
        kicks.append((t0, 0.35))
        place(drums, kick(0.4), t0, 1.0)
place(fx, stereo(sfx.thud()), SUBIA, 0.35)
place(fx, stereo(sfx.crumble()), PECAS50, 0.25)
place(fx, riser(1.4), S[3] - 1.4, 0.28)
for k, m in enumerate([74, 77, 81, 86]):
    place(leads, stereo(bell(m, 1.8), -0.4 + 0.27 * k), REMONTADA + 0.6 + 0.1 * k, 0.2)

# 4) negativo — groove leve de ofício (bumbo suave, pluck); fill na argamassa, crumble no gesso
section_pads(S[3], S[4], MAJOR, 1800, 0.65)
arps(S[3] + 0.4, S[4], MAJOR, BEAT / 2, [0, 3, 2, 3, 1, 3, 2, 3], 0.34, inst=pluck)
groove(S[3] + BAR, S[4] - 0.3, 0.6, 0.5, 0.2)
basses(S[3] + BAR, S[4], MAJOR, [1, 0, 1, 1, 0, 1, 1, 0], 0.55)
place(fx, stereo(sfx.fill()), ARGAMASSA, 0.22)
place(fx, stereo(sfx.crumble()), QUEBROU, 0.3)
place(fx, stereo(sfx.thud()), PRONTO, 0.3)
place(fx, riser(1.4), S[4] - 1.4, 0.28)

# 5) balanço — tensão (drone menor, pulso grave) até "balanço"; resolução em Fá depois
section_pads(S[4], BALANCO, TENSE, 1000, 0.85)
for t0 in np.arange(S[4] + 0.2, BALANCO - 0.05, BEAT):
    name = chord_at(t0, TENSE, S[4])
    place(low, stereo(bass(ROOT_NOTE[name], BEAT * 0.8)), t0, 0.5)
    kicks.append((t0, 0.4))
    place(drums, kick(0.45), t0, 1.0)
arps(S[4] + BEAT, BALANCO, TENSE, BEAT, [0, 2, 1, 3], 0.3, inst=pluck)
place(fx, stereo(sfx.crumble()), S[4] + 0.4, 0.3)
place(fx, stereo(sfx.hydraulic()), BALANCO, 0.3)
place(fx, stereo(soft_hit(0.9)), BALANCO, 0.45)
section_pads(BALANCO, S[5], RELIEF, 1900, 0.7)
arps(BALANCO, S[5], RELIEF, BEAT / 2, [0, 1, 2, 3, 2, 1], 0.32)
groove(BALANCO + BEAT, S[5] - 0.4, 0.55, 0.45, 0.2)
basses(BALANCO, S[5], RELIEF, [1, 0, 1, 0, 1, 0, 1, 1], 0.5)
for k, m in enumerate([77, 81, 84]):
    place(leads, stereo(bell(m, 1.6), -0.3 + 0.3 * k), BALANCO + 0.05 * k, 0.2)

# 6) andaimes — tema ascendente (a estátua nasce de cima para baixo): marimba sobe, groove de obra
section_pads(S[5], S[6], MAJOR, 1700, 0.7)
arps(S[5], S[6], MAJOR, BEAT / 2, [0, 1, 2, 3, 1, 2, 3, 0], 0.38)
arps(S[5] + 2 * BAR, S[6], MAJOR, BEAT / 4, [0, 1, 2, 3], 0.14, inst=pluck, octave=24)
groove(S[5] + BAR, S[6] - 0.2, 0.65, 0.5)
basses(S[5] + BAR, S[6], MAJOR, [1, 0, 1, 0, 1, 1, 1, 0], 0.6)
place(fx, stereo(sfx.wind(4.0)), ABISMO - 0.2, 0.3)
for k in range(4):
    place(fx, stereo(sfx.rack(0.5), -0.4 + 0.25 * k), CIMA + 0.4 + 0.5 * k, 0.18)
for k, m in enumerate([72, 76, 79, 84, 88]):
    place(leads, stereo(bell(m, 1.5), -0.4 + 0.2 * k), CIMA + 0.3 + 0.35 * k, 0.18)
place(fx, stereo(sfx.shimmer()), S[6] - 1.2, 0.3)
place(fx, riser(1.6), S[6] - 1.6, 0.25)

# 7) noite de 1931 — menor e quase sem ritmo; bipes do sinal; swell e Fá maior quente ao acender;
#    a "versão 2" traz nuvens (trovão) e o reacender no Rio devolve o Fá
section_pads(S[6], LUZES_ON, NIGHT, 900, 0.8)
for t0 in np.arange(S[6] + BEAT, LUZES_ON - 0.1, BAR):
    place(low, stereo(bass(ROOT_NOTE[chord_at(t0, NIGHT, S[6])], BAR * 0.9)), t0, 0.4)
for k in range(3):
    place(fx, stereo(sfx.radio_beep()), SINAL + 0.62 * k, 0.35)
place(fx, riser(2.0), LUZES_ON - 2.0, 0.3)
place(fx, stereo(sfx.power_hum()), LUZES_ON, 0.3)
place(fx, stereo(soft_hit(1.2)), LUZES_ON, 0.5)
place(pads, pad(CH["Fadd9"], 2.6, 2400, 0.9), LUZES_ON, 1.0)
for k, m in enumerate([77, 81, 84, 89]):
    place(leads, stereo(bell(m, 2.0), -0.4 + 0.27 * k), LUZES_ON + 0.05 * k, 0.22)
section_pads(OUTROS, RIO, ["Gm", "A"], 900, 0.75)
place(fx, stereo(sfx.thunder(2.4)), OUTROS, 0.4)
place(fx, stereo(sfx.zap()), OUTROS + 0.3, 0.3)
place(fx, stereo(sfx.power_hum()), RIO - 0.2, 0.3)
place(fx, stereo(soft_hit(1.0)), RIO, 0.45)
place(pads, pad(CH["F"], S[7] - RIO + 0.5, 2200, 0.9), RIO, 1.0)
for k, m in enumerate([77, 81, 84]):
    place(leads, stereo(bell(m, 2.0), -0.3 + 0.3 * k), RIO + 0.05 * k, 0.22)
arps(RIO + BEAT, S[7], RELIEF, BEAT / 2, [0, 1, 2, 3, 2, 1], 0.3)
groove(RIO + BEAT, S[7] - 0.4, 0.5, 0.45, 0.2)
basses(RIO, S[7], RELIEF, [1, 0, 1, 0, 1, 0, 1, 1], 0.5)

# 8) hoje — tema completo em maior, groove, sinos em "142"; hit final em "sabe"; acorde longo
place(fx, stereo(soft_hit(1.0)), S[7], 0.45)
place(pads, pad(CH["Fadd9"], DUR - S[7], 2400, 1.0), S[7], 1.0)
place(low, stereo(np.sin(2 * np.pi * hz(29) * tt(6.0)) * env(6.0, 0.05, 3.0) * 0.6), S[7], 1.0)
groove(S[7], SABE - 0.3, 0.55, 0.45, 0.25)
basses(S[7], SABE, ["Fadd9"], [1, 0, 0, 1, 0, 0, 1, 0], 0.5)
arps(S[7], SABE - 0.3, ["Fadd9"], BEAT / 2, [0, 1, 2, 3, 2, 1], 0.3)
for k, m in enumerate([77, 81, 84]):
    place(leads, stereo(bell(m + 12, 1.8), -0.3 + 0.3 * k), LED + 0.05 * k, 0.2)
for k, m in enumerate([77, 81, 84, 88, 91]):
    place(leads, stereo(bell(m, 2.6), -0.6 + 0.3 * k), SABE + 0.05 * k, 0.24)
place(fx, stereo(soft_hit(1.0)), SABE, 0.45)
place(fx, stereo(sfx.shimmer()), SABE, 0.3)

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
