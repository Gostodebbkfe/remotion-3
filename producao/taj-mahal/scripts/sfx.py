"""Sintetiza os efeitos sonoros do vídeo 8 — Taj Mahal (base: vídeos 4–7 + novos: elefante, água do rio) (tudo gerado por código, sem samples).

Biblioteca de síntese reaproveitada dos vídeos 4–5 (whoosh, badge, tick, shimmer, vento, papel, multidão, cinzel, pedra,
corda, rumor de obra, sino, vento seco, câmera, pergunta, régua, ficha, fecho...) + cues novos deste roteiro: lago (água
na margem), drenagem, concreto despejado, carroça, lona batendo, multidão vibrando, alçapão, corrente, guincho, rugido
de leão, terremoto, arcada desabando, desabamento em cascata.

Uso:
    python3 scripts/sfx.py          -> public/audio/sfx/*.wav
"""

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "sfx"
SR = 48000
rng = np.random.default_rng(31)


def tt(d):
    return np.arange(int(d * SR)) / SR


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x, axis=0)


def sweep_bp(x, centers, q=1.6, block=256):
    out = np.zeros_like(x)
    zi = None
    for b in range(0, len(x), block):
        c = float(np.clip(centers[min(b, len(centers) - 1)], 60, 16000))
        sos = butter(2, [c / q, min(c * q, SR * 0.45)], "band", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2) + x.shape[1:])
        out[b : b + block], zi = sosfilt(sos, x[b : b + block], axis=0, zi=zi)
    return out


def pan(x, p):
    return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], axis=1)


def env(d, a, r):
    t = tt(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1)


def elephant_steps(d=3.6):
    """Passo de elefante na terra: quatro baques pesados e lentos (~45 Hz) com o rumor do solo; mais grave e mais espaçado que o camelo."""
    t = tt(d)
    out = np.zeros((len(t), 2))
    t0 = 0.1
    while t0 < d - 0.5:
        for j, (dt, g) in enumerate([(0.0, 1.0), (0.33, 0.8), (0.7, 0.9), (1.02, 0.7)]):
            i = int((t0 + dt) * SR)
            ln = int(0.42 * SR)
            if i + ln >= len(t):
                break
            u = np.arange(ln) / SR
            f = 44 + 6 * rng.random() + 3 * j
            thud = np.sin(2 * np.pi * f * u) * np.exp(-u / 0.11)
            ground = lp(rng.standard_normal((ln, 2)), 320) * np.exp(-u / 0.08)[:, None] * 0.5
            out[i : i + ln, 0] += (thud * 1.0 + ground[:, 0]) * g
            out[i : i + ln, 1] += (thud * 1.0 + ground[:, 1]) * g
        t0 += 1.45
    return np.tanh(out * 1.2) * env(d, 0.1, 0.5)[:, None]


def elephant_call(d=1.8):
    """Bramido de elefante: serra grossa que sobe de 220 a 420 Hz, vibra e cai, com sopro e distorção suave."""
    t = tt(d)
    f = 220 + 200 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7 + 6 * np.sin(2 * np.pi * 11 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.12 * np.sin(5 * ph)
    y = np.tanh(y * 1.8) * 0.6 + bp(rng.standard_normal(len(t)), 400, 2400) * 0.25
    sig = y * env(d, 0.12, 0.5)
    return np.stack([sig, sig], axis=1)


def river_lap(d=4.5):
    """Água de rio na margem: rumor grave filtrado com ondas lentas (0,5 Hz) e pequenos estalos de espuma."""
    t = tt(d)
    base = lp(rng.standard_normal((len(t), 2)), 900) * 0.7 + bp(rng.standard_normal((len(t), 2)), 1500, 4200) * 0.12
    mod = 0.55 + 0.35 * np.sin(2 * np.pi * 0.5 * t + 0.4) + 0.1 * np.sin(2 * np.pi * 1.3 * t)
    out = base * mod[:, None]
    for k in range(7):
        i = int(rng.random() * (d - 0.3) * SR)
        ln = int(0.25 * SR)
        u = np.arange(ln) / SR
        foam = hp(rng.standard_normal((ln, 2)), 2500) * np.exp(-u / 0.05)[:, None] * 0.35
        out[i : i + ln] += foam
    return out * env(d, 0.4, 0.8)[:, None]


def save(name, x, peak=0.89):
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    sf.write(OUT / f"{name}.wav", x.astype(np.float32), SR, subtype="PCM_16")


# ---------------------------------------------------------------- movimento de câmera
def whoosh(d=0.7, f0=400, ratio=14, spread=0.6):
    t = tt(d)
    p = t / d
    shape = np.sin(np.pi * p) ** 2
    n = rng.standard_normal((len(t), 2))
    y = sweep_bp(n, f0 * ratio ** np.sin(np.pi * p * 0.5)) * shape[:, None]
    pn = np.linspace(-spread, spread, len(t))
    y[:, 0] *= np.cos((pn + 1) * np.pi / 4) * 1.4
    y[:, 1] *= np.sin((pn + 1) * np.pi / 4) * 1.4
    return y


def dive(d=2.2):
    # câmera atravessando o chão: ar + terra passando, filtro descendo
    t = tt(d)
    p = t / d
    n = rng.standard_normal((len(t), 2))
    y = sweep_bp(n, 3500 * 0.08 ** (p**0.8), q=2.0)
    rumble = lp(rng.standard_normal(len(t)), 110) * 2.5 * np.sin(np.pi * p) ** 2
    amp = np.sin(np.pi * np.clip(p * 1.1, 0, 1)) ** 1.3
    return (y + rumble[:, None]) * amp[:, None]


# ---------------------------------------------------------------- interface
def pop(f0=760, f1=380):
    t = tt(0.09)
    f = f1 + (f0 - f1) * np.exp(-t / 0.015)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.025) * (1 - np.exp(-t / 0.001))


def badge():
    # "plim" suave de entrada de badge: pop + dois parciais
    t = tt(0.5)
    y = np.zeros(len(t))
    for f, dl, g in [(1046.5, 0.0, 1.0), (1568, 0.045, 0.6)]:
        u = np.clip(t - dl, 0, None)
        y += np.where(t >= dl, np.sin(2 * np.pi * f * u) * np.exp(-u / 0.12), 0) * g
    y[: int(0.09 * SR)] += pop(900, 450)[: int(0.09 * SR)] * 0.6
    return y * 0.6


def tick():
    t = tt(0.06)
    return np.sin(2 * np.pi * 2300 * t) * np.exp(-t / 0.008) * 0.6 + hp(rng.standard_normal(len(t)), 5000) * np.exp(-t / 0.002) * 0.3


def click():
    t = tt(0.07)
    y = np.sin(2 * np.pi * 1700 * t) * np.exp(-t / 0.006) + np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.015) * 0.7
    return y + hp(rng.standard_normal(len(t)), 3500) * np.exp(-t / 0.003) * 0.5


def buzz():
    # alerta negativo discreto (duas notas descendentes)
    t = tt(0.42)
    y = np.zeros(len(t))
    for f, dl in [(392, 0.0), (311, 0.16)]:
        u = np.clip(t - dl, 0, None)
        tone = np.sign(np.sin(2 * np.pi * f * u)) * 0.35 + np.sin(2 * np.pi * f * u)
        y += np.where(t >= dl, lp(tone, 2200) * np.exp(-u / 0.11), 0)
    return y * 0.6


def ding(f1=1318.5, f2=1975.5, d=1.1):
    t = tt(d)
    y = np.zeros(len(t))
    for f, dl, g in [(f1, 0.0, 1.0), (f2, 0.07, 0.7)]:
        u = np.clip(t - dl, 0, None)
        tone = np.sin(2 * np.pi * f * u + 0.9 * np.exp(-u / 0.2) * np.sin(2 * np.pi * f * 2 * u))
        y += np.where(t >= dl, tone * np.exp(-u / 0.35), 0) * g
    return y


def shimmer(d=1.6):
    # descoberta: notas agudas subindo + brilho
    t = tt(d)
    y = np.zeros((len(t), 2))
    notes = [1396.9, 1760, 2093, 2637, 3136]
    for k, f in enumerate(notes):
        dl = k * 0.07
        u = np.clip(t - dl, 0, None)
        y += pan(np.sin(2 * np.pi * f * u) * np.exp(-u / 0.5) * np.where(t >= dl, 1, 0), -0.6 + 1.2 * k / (len(notes) - 1))
    return y + hp(rng.standard_normal((len(t), 2)), 7000) * (np.exp(-t / 0.5) * (1 - np.exp(-t / 0.1)))[:, None] * 0.12


def glow():
    t = tt(1.2)
    f = 520 * 2 ** (0.5 * np.minimum(1, t / 0.6))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.minimum(1, t / 1.2)) * 0.5
    return y + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * np.sin(np.pi * np.minimum(1, t / 1.2)) * 0.2


def final():
    t = tt(2.4)
    y = np.zeros((len(t), 2))
    for k, f in enumerate([523.25, 659.25, 783.99, 1046.5, 1318.5]):
        dl = k * 0.05
        u = np.clip(t - dl, 0, None)
        y += pan(np.sin(2 * np.pi * f * u) * np.exp(-u / 0.9) * np.where(t >= dl, 1, 0), -0.5 + 0.25 * k) * (0.9 - 0.1 * k)
    boom = np.sin(2 * np.pi * np.cumsum(45 + 70 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.4)
    return y + boom[:, None] * 0.7


# ---------------------------------------------------------------- máquina e terra
def thud():
    # caminhão aterrissando + suspensão
    t = tt(0.9)
    f = 38 + 90 * np.exp(-t / 0.05)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)
    dirt = lp(rng.standard_normal(len(t)), 1800) * np.exp(-t / 0.12) * 0.5
    rattle = bp(rng.standard_normal(len(t)), 900, 3500) * np.exp(-t / 0.05) * 0.3
    return np.tanh((boom + dirt + rattle) * 1.4)


def hydraulic(d=0.75):
    t = tt(d)
    p = t / d
    hiss = bp(rng.standard_normal(len(t)), 2500, 9000) * np.sin(np.pi * p) ** 0.7 * 0.5
    motor = np.sin(2 * np.pi * np.cumsum(110 + 60 * p) / SR) * 0.4 * np.sin(np.pi * p)
    return hiss + lp(np.sign(motor), 600) * 0.3


def drill(d=3.0):
    # motor da perfuratriz + broca triturando rocha (com variação conforme a camada)
    t = tt(d)
    motor = np.zeros(len(t))
    base = 72 + 6 * np.sin(2 * np.pi * 0.6 * t)
    for h in range(1, 7):
        motor += np.sin(2 * np.pi * np.cumsum(base * h) / SR) / h
    motor = lp(motor, 900) * 0.6
    grind = bp(rng.standard_normal(len(t)), 300, 2400) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 9 * t)))
    crunch = np.zeros(len(t))
    for t0 in np.sort(rng.uniform(0, d - 0.05, 70)):
        i = int(t0 * SR)
        k = tt(0.03)
        seg = bp(rng.standard_normal(len(k)), 1200, 6000) * np.exp(-k / 0.006) * rng.uniform(0.3, 1.0)
        crunch[i : i + len(k)] += seg[: len(crunch) - i]
    return (motor + grind * 0.5 + crunch * 0.45) * env(d, 0.12, 0.35)


def crumble():
    t = tt(0.7)
    y = np.zeros(len(t))
    for t0 in np.sort(rng.uniform(0, 0.45, 26)):
        i = int(t0 * SR)
        k = tt(0.05)
        seg = lp(rng.standard_normal(len(k)), rng.uniform(1500, 4000)) * np.exp(-k / 0.012) * rng.uniform(0.3, 1.0)
        y[i : i + len(k)] += seg[: len(y) - i]
    return y + lp(rng.standard_normal(len(t)), 200) * np.exp(-t / 0.2) * 0.6


def clunk():
    t = tt(0.6)
    y = np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.08) + np.sin(2 * np.pi * 523 * t) * np.exp(-t / 0.15) * 0.5 + np.sin(2 * np.pi * 1290 * t) * np.exp(-t / 0.1) * 0.25
    return y + lp(rng.standard_normal(len(t)), 1200) * np.exp(-t / 0.02) * 0.5


def rumble_soft(d=1.4):
    t = tt(d)
    return lp(rng.standard_normal(len(t)), 140) * env(d, 0.3, 0.7) * 1.2 + np.sin(2 * np.pi * 52 * t) * env(d, 0.3, 0.7) * 0.4


def pressure(d=2.6):
    # pressão: grave pulsante e discreto
    t = tt(d)
    sub = np.sin(2 * np.pi * 46 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 2.2 * t))
    body = lp(np.sign(np.sin(2 * np.pi * 92 * t)), 300) * 0.25
    creak = bp(rng.standard_normal(len(t)), 180, 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.8 * t)) * 0.3
    return (sub + body + creak) * env(d, 0.35, 0.9)


# ---------------------------------------------------------------- água
def bubbles(d=1.6, n=30, lo=500, hi=1400):
    t = tt(d)
    y = np.zeros(len(t))
    for t0 in np.sort(rng.uniform(0, d - 0.1, n)):
        i = int(t0 * SR)
        k = tt(0.08)
        f0 = rng.uniform(lo, hi)
        f = f0 * (1 + 0.8 * k / 0.08)
        seg = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k / 0.02) * rng.uniform(0.3, 1.0)
        y[i : i + len(k)] += seg[: len(y) - i]
    return y * env(d, 0.1, 0.4)


def water_rise(d=2.3):
    t = tt(d)
    p = t / d
    n = rng.standard_normal((len(t), 2))
    rush = sweep_bp(n, 300 * 6 ** p, q=1.4) * (0.3 + 0.7 * p)[:, None] * env(d, 0.15, 0.25)[:, None]
    gl = bubbles(d, 55, 400, 1100)
    gl2 = bubbles(d, 40, 900, 2000)
    return rush * 0.8 + pan(gl, -0.3) * 0.6 + pan(gl2, 0.3) * 0.4


def gush(d=2.8):
    # água saindo com força e caindo em volta
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    spray = bp(n, 1500, 9000) * (np.minimum(1, t / 0.08) * (0.65 + 0.35 * np.exp(-t / 0.5)))[:, None]
    body = lp(n, 900) * 0.6 * np.exp(-t / 0.9)[:, None]
    splat = np.stack([bubbles(d, 50, 600, 1600), bubbles(d, 50, 700, 1800)], axis=1) * 0.35
    return (spray + body + splat) * env(d, 0.02, 0.9)[:, None]


def rain(d=4.6):
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    bed = bp(n, 1200, 8000) * 0.35
    drops = np.zeros(len(t))
    for t0 in np.sort(rng.uniform(0, d - 0.05, 160)):
        i = int(t0 * SR)
        k = tt(0.02)
        seg = hp(rng.standard_normal(len(k)), 3000) * np.exp(-k / 0.003) * rng.uniform(0.2, 1.0)
        drops[i : i + len(k)] += seg[: len(drops) - i]
    return (bed + pan(drops, 0.2) * 0.5) * env(d, 0.6, 1.0)[:, None]


def flow(d=3.2):
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    stream = sweep_bp(n, 700 + 250 * np.sin(2 * np.pi * 0.7 * t), q=1.8) * 0.6
    gl = bubbles(d, 45, 500, 1300)
    return (stream + pan(gl, 0.1) * 0.5) * env(d, 0.25, 0.8)[:, None]


def fill(d=2.3):
    # caixa enchendo: tom do "glug" sobe com o nível
    t = tt(d)
    p = t / d
    n = rng.standard_normal(len(t))
    pour = bp(n, 800, 5000) * 0.35
    res = np.sin(2 * np.pi * np.cumsum(260 + 520 * p) / SR) * (0.25 + 0.15 * np.sin(2 * np.pi * 11 * t))
    return (pour + lp(res, 1500) * 0.5 + bubbles(d, 40, 300 + 0, 900) * 0.4) * env(d, 0.2, 0.6)


def pump(d=2.0):
    t = tt(d)
    f = 95 + 125 * np.minimum(1, t / 0.5)
    whir = np.zeros(len(t))
    for h in (1, 2, 3, 5):
        whir += np.sin(2 * np.pi * np.cumsum(f * h) / SR) / h
    hum = lp(whir, 1400) * 0.6
    start = np.concatenate([click(), np.zeros(len(t) - len(click()))]) * 0.6
    return (hum + bp(rng.standard_normal(len(t)), 400, 2000) * 0.12 + start) * env(d, 0.04, 0.6)


# ---------------------------------------------------------------- Cristo Redentor: vento, cremalheira, trovão, raio, vapor
def wind(d=5.0):
    """Vento no topo do morro: ruído filtrado com rajadas lentas e um apito grave ocasional."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    gust = 0.45 + 0.55 * np.abs(np.sin(2 * np.pi * 0.23 * t + 0.4)) * np.abs(np.sin(2 * np.pi * 0.071 * t + 1.9))
    body = sweep_bp(n, 260 + 180 * np.sin(2 * np.pi * 0.17 * t), q=1.1) * gust[:, None]
    whistle = np.sin(2 * np.pi * np.cumsum(190 + 60 * np.sin(2 * np.pi * 0.11 * t)) / SR) * 0.08 * gust
    return (body * 0.9 + whistle[:, None]) * env(d, 0.8, 1.2)[:, None]


def rack(d=1.1):
    """Trem de cremalheira: cliques metálicos rítmicos (dentes da engrenagem) + rolagem grave."""
    t = tt(d)
    y = np.zeros(len(t))
    rate = 14.0
    for t0 in np.arange(0.05, d - 0.05, 1 / rate):
        i = int(t0 * SR)
        k = tt(0.035)
        seg = (np.sin(2 * np.pi * 1850 * k) * np.exp(-k / 0.004) * 0.5 + hp(rng.standard_normal(len(k)), 4000) * np.exp(-k / 0.002) * 0.5)
        y[i : i + len(k)] += seg[: len(y) - i] * rng.uniform(0.6, 1.0)
    roll = lp(rng.standard_normal(len(t)), 220) * 0.5
    return (y * 0.8 + roll) * env(d, 0.08, 0.3)


def thunder(d=3.2):
    """Trovão: estalo agudo seco + estrondo grave com cauda longa e pequenos ecos."""
    t = tt(d)
    crack = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.05) * 1.6
    f = 42 + 55 * np.exp(-t / 0.25)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.9) * 1.2
    rumble = lp(rng.standard_normal(len(t)), 160) * (0.7 * np.exp(-t / 0.8) + 0.3 * np.exp(-((t - 1.1) ** 2) / 0.5))
    y = crack + boom + rumble
    return np.tanh(y * 1.3) * 0.9


def zap(d=0.55):
    """Raio elétrico: burst de ruído de banda alta com modulação rápida + queda de pitch."""
    t = tt(d)
    n = rng.standard_normal(len(t))
    buzz = np.sign(np.sin(2 * np.pi * np.cumsum(90 + 700 * np.exp(-t / 0.04)) / SR)) * 0.5
    y = hp(n, 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 48 * t)) * np.exp(-t / 0.12) + lp(buzz, 2400) * np.exp(-t / 0.18)
    return np.tanh(y * 1.5) * 0.9


def clank(d=0.8):
    """Metal batendo em metal (estrutura/vagão): parciais inarmônicos com batidas rápidas."""
    t = tt(d)
    y = np.zeros(len(t))
    for f, g, tau in [(523, 1.0, 0.18), (1311, 0.6, 0.12), (2076, 0.45, 0.08), (3320, 0.3, 0.05), (870, 0.35, 0.1)]:
        y += np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * f * 1.01 * t)) * g * np.exp(-t / tau)
    hit = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.006) * 1.2
    return np.tanh((y * 0.5 + hit)) * env(d, 0.001, 0.2)


def steam(d=1.4):
    """Vapor do trem na estação: sopro com ataque suave."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    hiss = bp(n, 1800, 9000) * (np.minimum(1, t / 0.15) * np.exp(-t / 0.6))[:, None]
    tone = np.sin(2 * np.pi * np.cumsum(620 - 300 * np.minimum(1, t / d)) / SR)[:, None] * 0.08
    return (hiss * 0.7 + tone) * env(d, 0.1, 0.6)[:, None]



def radio_beep(d=0.62):
    """Sinal de rádio de 1931 (esquemático): três bipes curtos de onda contínua com leve ruído de fundo."""
    t = tt(d)
    y = np.zeros(len(t))
    for k, t0 in enumerate([0.0, 0.22, 0.44]):
        m = (t >= t0) & (t < t0 + 0.13)
        envb = np.clip((t - t0) / 0.01, 0, 1) * np.clip((t0 + 0.13 - t) / 0.02, 0, 1)
        y += np.sin(2 * np.pi * (1180 if k < 2 else 1480) * t) * envb * m
    hiss = bp(rng.standard_normal(len(t)), 1500, 5000) * 0.06
    return np.tanh((y * 0.8 + hiss) * 1.4) * env(d, 0.005, 0.05)


def power_hum(d=1.4):
    """Ligação da energia: clique seco + zumbido grave (50/100 Hz) que sobe e estabiliza."""
    t = tt(d)
    rise = np.clip(t / 0.5, 0, 1) ** 0.6
    hum = (np.sin(2 * np.pi * 50 * t) * 0.6 + np.sin(2 * np.pi * 100 * t) * 0.35 + np.sin(2 * np.pi * 150 * t) * 0.15) * rise
    click = hp(rng.standard_normal(len(t)), 2000) * np.exp(-t / 0.012) * 1.5
    air = lp(rng.standard_normal(len(t)), 400) * 0.08 * rise
    return np.tanh((hum + click + air) * 1.2) * env(d, 0.004, 0.3)



# ---------------------------------------------------------------- vídeo 3 (Muralha da China) — 8 timbres novos
def fire_low(d=3.0):
    """Leito de fogueira: ruído marrom grave com flutuação lenta + estalos raros e macios."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    brown = np.cumsum(n, axis=0)
    brown -= lp(brown, 1.0)
    body = lp(brown, 320) * 6.0
    flutter = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 1.7 * t + 0.3)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.43 * t + 1.1))
    out = body * flutter[:, None]
    for _ in range(int(d * 4)):
        i = int(rng.random() * (len(t) - 2000))
        ln = 300 + int(rng.random() * 900)
        poplet = bp(rng.standard_normal((ln, 2)), 900, 3200) * np.exp(-np.arange(ln) / (ln / 3))[:, None] * 0.35
        out[i : i + ln] += poplet
    return out * env(d, 0.3, 0.5)[:, None]


def ignite(d=0.9):
    """Fogueira acendendo: baque grave curto + rajada de ruído subindo (f0 300 → 2,4 kHz) + cauda de estalos."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    centers = 300 * (8 ** (t / d))
    rush = sweep_bp(n, centers, q=1.2) * np.exp(-t / 0.35)[:, None]
    thump = np.sin(2 * np.pi * np.cumsum(110 - 60 * t / d) / SR) * np.exp(-t / 0.12) * 0.9
    tail = np.zeros_like(n)
    for _ in range(22):
        i = int(0.25 * SR + rng.random() * (d - 0.35) * SR)
        ln = 200 + int(rng.random() * 600)
        tail[i : i + ln] += bp(rng.standard_normal((ln, 2)), 1200, 4500) * np.exp(-np.arange(ln) / (ln / 3))[:, None] * 0.3
    return (rush * 0.9 + thump[:, None] + tail) * env(d, 0.01, 0.25)[:, None]


def crackle(d=2.5):
    """Estalos de fogueira: impulsos curtos e esparsos em 1,5–6 kHz sobre um leito grave baixo."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    out = lp(n, 250) * 0.25
    for _ in range(int(d * 28)):
        i = int(rng.random() * (len(t) - 3000))
        ln = 80 + int(rng.random() * 500)
        out[i : i + ln] += bp(rng.standard_normal((ln, 2)), 1500, 6000) * np.exp(-np.arange(ln) / (ln / 2.5))[:, None] * (0.4 + 0.6 * rng.random())
    return out * env(d, 0.1, 0.4)[:, None]


def boom(d=1.8):
    """Canhão: batida grave (120 → 35 Hz) + estouro de ruído + cauda de trovoa com reverb curto."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    hit = np.sin(2 * np.pi * np.cumsum(35 + 85 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.28) * 1.2
    blast = lp(n, 1800) * np.exp(-t / 0.09)[:, None] * 2.2
    tail = lp(n, 220) * (0.35 * np.exp(-t / 0.7) + 0.12 * np.exp(-t / 1.4))[:, None] * 3.0
    return (hit[:, None] + blast + tail) * env(d, 0.002, 0.6)[:, None]


def gallop(d=2.4, rate=3.2):
    """Galope: batidas de casco em padrão de 3 (dum-da-da) com variação de altura e um leve chão de ruído."""
    t = tt(d)
    out = np.zeros((len(t), 2))
    period = 1.0 / rate
    k = 0
    t0 = 0.05
    while t0 < d - 0.2:
        for j, (dt, g) in enumerate([(0.0, 1.0), (0.11, 0.7), (0.22, 0.85)]):
            at = t0 + dt
            i = int(at * SR)
            ln = int(0.16 * SR)
            if i + ln >= len(t):
                break
            f = 95 + 25 * rng.random() + 15 * j
            thud = np.sin(2 * np.pi * f * np.arange(ln) / SR) * np.exp(-np.arange(ln) / (0.03 * SR))
            scuff = lp(rng.standard_normal((ln, 2)), 900) * np.exp(-np.arange(ln) / (0.02 * SR))[:, None] * 0.5
            out[i : i + ln, 0] += (thud * 0.9 + scuff[:, 0]) * g
            out[i : i + ln, 1] += (thud * 0.9 + scuff[:, 1]) * g
        t0 += period
        k += 1
    return out * env(d, 0.08, 0.4)[:, None]


def paper(d=0.55):
    """Papel/rolo: farfalhar curto — ruído agudo em 3 punhos rápidos."""
    t = tt(d)
    out = np.zeros((len(t), 2))
    for at, g in [(0.0, 1.0), (0.08, 0.7), (0.17, 0.85), (0.3, 0.5)]:
        i = int(at * SR)
        ln = int(0.12 * SR)
        burst = hp(rng.standard_normal((ln, 2)), 2200) * np.exp(-np.arange(ln) / (0.035 * SR))[:, None]
        out[i : i + ln] += burst * g
    return out * env(d, 0.003, 0.12)[:, None]


def gate(d=2.4):
    """Portão de madeira pesado: rangido grave (modulado) + batida de madeira no fim + correntes metálicas."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    f = 120 + 50 * np.sin(2 * np.pi * 0.9 * t) + 25 * np.sin(2 * np.pi * 3.7 * t)
    creak = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 7.3 * t)) * 0.5
    creak2 = bp(n, 200, 900) * 0.6 * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 1.3 * t)))[:, None]
    out = creak[:, None] * 0.6 + creak2
    for at in (0.35, 0.9, 1.5):
        i = int(at * SR)
        ln = int(0.25 * SR)
        clink = bp(rng.standard_normal((ln, 2)), 2500, 7000) * np.exp(-np.arange(ln) / (0.05 * SR))[:, None] * 0.5
        out[i : i + ln] += clink
    i = int(1.75 * SR)
    ln = int(0.5 * SR)
    thud = np.sin(2 * np.pi * 70 * np.arange(ln) / SR) * np.exp(-np.arange(ln) / (0.09 * SR)) * 1.1
    knock = lp(rng.standard_normal((ln, 2)), 600) * np.exp(-np.arange(ln) / (0.06 * SR))[:, None] * 1.5
    out[i : i + ln] += thud[:, None] + knock
    return out * env(d, 0.05, 0.5)[:, None]


def crowd(d=3.2):
    """Murmúrio de multidão: ruído em 300–1.400 Hz com modulações lentas (vários LFOs) + blips vocálicos raros."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    base = bp(n, 300, 1400)
    mod = 0.55 + 0.2 * np.sin(2 * np.pi * 0.31 * t + 0.2) + 0.15 * np.sin(2 * np.pi * 0.77 * t + 1.4) + 0.1 * np.sin(2 * np.pi * 1.9 * t + 0.7)
    out = base * mod[:, None]
    for _ in range(int(d * 5)):
        i = int(rng.random() * (len(t) - SR // 4))
        ln = int((0.08 + rng.random() * 0.12) * SR)
        f0 = 140 + rng.random() * 160
        vowel = np.sin(2 * np.pi * f0 * np.arange(ln) / SR) * (1 + 0.3 * np.sin(2 * np.pi * (600 + 400 * rng.random()) * np.arange(ln) / SR))
        vowel *= np.hanning(ln)
        out[i : i + ln, rng.integers(0, 2)] += vowel * 0.12
    return out * env(d, 0.4, 0.6)[:, None]


def hammer(d=0.42):
    """Martelada em rebite quente: transiente metálico agudo + corpo curto + aninho em ~2,6 kHz."""
    t = tt(d)
    n = rng.standard_normal(len(t))
    strike = hp(n, 1800) * np.exp(-t * 55)
    ring = sum(np.sin(2 * np.pi * f * t + p) * np.exp(-t * (18 + i * 9)) for i, (f, p) in enumerate([(2650, 0.3), (4100, 1.1), (6300, 2.0), (1750, 0.7)]))
    body = lp(n, 500) * np.exp(-t * 30) * 0.8
    x = strike * 0.9 + ring * 0.22 + body * 0.6
    x *= env(d, 0.0015, 0.08)
    return x


# ---------------------------------------------------------------- vídeo 5 — Chichén Itzá (novos)
def chisel(d=0.35, tone=1.0):
    """Cinzel em calcário: 'tink' curto de pedra (2,8–6 kHz) + corpo seco + poeira."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    tink = sum(np.sin(2 * np.pi * f * t + p) * np.exp(-t * (40 + i * 15)) for i, (f, p) in enumerate([(2900 * tone, 0.2), (4700 * tone, 1.3), (6100 * tone, 0.8)]))
    body = bp(n, 600, 2400) * np.exp(-t * 60)[:, None]
    x = tink[:, None] * 0.5 + body * 0.9
    return x * env(d, 0.001, 0.05)[:, None]


def stone_drop(d=0.9):
    """Bloco de pedra assentando: baque grave + estalo + cascalho."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    thud = np.sin(2 * np.pi * np.cumsum(60 + 90 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.12)
    crack = hp(n, 1500) * np.exp(-t * 40)[:, None]
    grit = bp(n, 300, 1200) * (np.exp(-t * 9) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 37 * t))))[:, None]
    return (thud[:, None] * 1.0 + crack * 0.8 + grit * 0.5) * env(d, 0.002, 0.25)[:, None]


def rope_creak(d=1.1):
    """Corda tensa rangendo ao puxar o bloco."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    f = 180 + 70 * np.sin(2 * np.pi * 2.3 * t) + 30 * np.sin(2 * np.pi * 9.1 * t)
    creak = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 13 * t)))
    fib = bp(n, 900, 3200) * 0.35
    return (creak[:, None] * 0.6 + fib) * env(d, 0.08, 0.3)[:, None]


def build_rumble(d=3.2):
    """Obra: rumor grave contínuo + blocos sendo assentados."""
    t = tt(d)
    base = lp(rng.standard_normal((len(t), 2)), 120) * ((0.6 + 0.4 * np.sin(2 * np.pi * 0.6 * t)) * 2.0)[:, None]
    x = base + (np.sin(2 * np.pi * 44 * t) * 0.25)[:, None]
    for at in (0.3, 0.95, 1.7, 2.4):
        i = int(at * SR)
        ln = int(0.4 * SR)
        u = np.arange(ln) / SR
        x[i : i + ln] += (np.sin(2 * np.pi * 70 * u) * np.exp(-u / 0.08) * 0.8)[:, None]
    return x * env(d, 0.4, 0.8)[:, None]


def plaster_sweep(d=1.3):
    """Reboco: escova macia deslizando — ruído em varredura 1→4 kHz, duas passadas."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    c = 1000 + 3000 * (0.5 - 0.5 * np.cos(2 * np.pi * 1.5 * t))
    x = sweep_bp(n, c, q=1.4) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.5 * t - 1.2))[:, None]
    return x * env(d, 0.15, 0.3)[:, None]


def chime(f=1046.5, d=2.0):
    """Sino único (sine + parciais 2,76 e 5,4)."""
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.5 + 2.5 * i)) / k ** 0.6 for i, k in enumerate((1, 2.76, 5.4)))
    return pan(x, 0.2) * env(d, 0.003, 0.6)[:, None]


def serpent_glow(d=2.4):
    """Cabeças da serpente acendendo: brilho quente subindo uma quinta + assoobio agudo."""
    t = tt(d)
    f = 261.6 * 2 ** (np.minimum(1, t / 1.6) * 7 / 12)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.3 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * 0.2
    y = y * np.sin(np.pi * np.minimum(1, t / d)) ** 0.7
    return pan(y, 0.0) + hp(rng.standard_normal((len(t), 2)), 6000) * (np.exp(-((t - 1.6) ** 2) / 0.08) * 0.08)[:, None]


def shadow_tick():
    """Triângulo de sombra 'caindo' no lugar: tick harmônico suave (mim de madeira)."""
    t = tt(0.22)
    x = np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 30) + 0.4 * np.sin(2 * np.pi * 1975.5 * t) * np.exp(-t * 40)
    return pan(x, 0.25) * env(0.22, 0.002, 0.05)[:, None]


def ghost(d=2.2):
    """Pirâmide ficando translúcida: sopro descendente + harmônicos de cristal."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    f = 900 * 2 ** (-np.minimum(1, t / d) * 1.2)
    body = sweep_bp(n, f, q=3.0) * 0.8
    tones = sum(np.sin(2 * np.pi * h * t) * np.exp(-((t - a) ** 2) / 0.02) for h, a in [(2093, 0.5), (2637, 1.0), (3136, 1.5)])
    return (body + (tones * 0.15)[:, None]) * env(d, 0.3, 0.9)[:, None]


def inner_rise(d=2.6):
    """Pirâmide interior revelada: subida lenta (rumor + banda subindo)."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    f = 110 * 2 ** (np.minimum(1, t / d) * 1.0)
    body = (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5)[:, None] + sweep_bp(n, 300 + 1700 * t / d, q=2.0) * 0.5
    return body * env(d, 0.6, 1.0)[:, None]


def throne_shimmer(d=2.0):
    y = shimmer(d) * 0.9
    t = tt(d)
    return y + pan(np.sin(2 * np.pi * 440 * t) * np.exp(-t / 0.8) * 0.3, 0.0)


def deep_rumble(d=4.0):
    """Cenote abaixo: rumor muito grave (30–60 Hz) com respiração lenta."""
    t = tt(d)
    x = lp(rng.standard_normal((len(t), 2)), 70) * 3.0 + (np.sin(2 * np.pi * 36 * t) * 0.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * t)))[:, None]
    return x * env(d, 0.8, 1.5)[:, None]


def wind_dry(d=6.0):
    """Vento seco da planície: ruído 200–900 Hz em rajadas lentas, sem apito."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    gust = 0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 0.13 * t + 0.4)) * np.abs(np.sin(2 * np.pi * 0.051 * t + 1.9))
    body = sweep_bp(n, 220 + 120 * np.sin(2 * np.pi * 0.09 * t), q=1.3) * gust[:, None]
    return body * env(d, 1.2, 1.6)[:, None]


def leaves(d=2.4):
    """Folhagem seca: farfalhar — rajadas curtas de ruído agudo."""
    t = tt(d)
    out = np.zeros((len(t), 2))
    for _ in range(14):
        i = int(rng.random() * (len(t) - SR // 3))
        ln = int((0.06 + rng.random() * 0.12) * SR)
        burst = hp(rng.standard_normal((ln, 2)), 3000) * np.exp(-np.arange(ln) / (0.03 * SR))[:, None]
        out[i : i + ln] += burst * (0.4 + 0.6 * rng.random())
    return out * env(d, 0.1, 0.5)[:, None]


def page(d=0.9):
    """Página de livro virando."""
    return paper(d)


def camera_click(d=0.3):
    t = tt(d)
    out = np.zeros((len(t), 2))
    for at, g in [(0.0, 1.0), (0.11, 0.8)]:
        i = int(at * SR)
        ln = int(0.05 * SR)
        out[i : i + ln] += bp(rng.standard_normal((ln, 2)), 1500, 6000) * np.exp(-np.arange(ln) / (0.008 * SR))[:, None] * g
    return out * env(d, 0.002, 0.05)[:, None]


def question(d=1.0):
    """Pergunta: três notas subindo (sol → dó → mi), tipo 'hmm?'."""
    t = tt(d)
    y = np.zeros((len(t), 2))
    for k, (f, a) in enumerate([(392.0, 0.0), (523.25, 0.28), (659.25, 0.55)]):
        u = np.clip(t - a, 0, None)
        y += pan(np.sin(2 * np.pi * f * u) * np.exp(-u / 0.22) * np.where(t >= a, 1, 0), -0.2 + 0.2 * k)
    return y * env(d, 0.01, 0.3)[:, None]


def ruler_rise(d=1.6):
    """Régua 30 m subindo: 12 degraus ascendentes (uma oitava) + ticks."""
    t = tt(d)
    y = np.zeros((len(t), 2))
    steps = 12
    for k in range(steps):
        a = k * d / steps
        f = 330 * 2 ** (k / 12)
        i = int(a * SR)
        ln = int(0.08 * SR)
        u = np.arange(ln) / SR
        y[i : i + ln] += pan(np.sin(2 * np.pi * f * u) * np.exp(-u / 0.04), -0.3 + 0.6 * k / steps) * 0.7
    return y * env(d, 0.01, 0.2)[:, None]


def _st(x):
    return np.stack([x, x], axis=1) if x.ndim == 1 else x


def card(d=0.5):
    """Ficha entrando: pop suave + deslizo curto."""
    y = _st(pop(620, 300))
    w = _st(whoosh(0.45, 600, 4, 0.2))
    n = min(len(y), len(w), int(d * SR))
    out = np.zeros((int(d * SR), 2))
    out[:n] = y[:n] * 0.8 + w[:n] * 0.3
    return out


def water_drop(f=900, d=0.5):
    """Gota: 'ploink' — seno com pitch caindo rápido + ressonância curta."""
    t = tt(d)
    f_t = f * 2 ** (-np.minimum(1, t / 0.06) * 0.9)
    y = np.sin(2 * np.pi * np.cumsum(f_t) / SR) * np.exp(-t / 0.07)
    y += np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t / 0.03) * 0.3
    return pan(y, 0.0) * env(d, 0.001, 0.1)[:, None]


def splash(d=0.9):
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    body = bp(n, 400, 3500) * np.exp(-t / 0.12)[:, None]
    plop = np.sin(2 * np.pi * np.cumsum(420 * 2 ** (-np.minimum(1, t / 0.05))) / SR) * np.exp(-t / 0.08)
    return (body + (plop * 0.8)[:, None]) * env(d, 0.003, 0.3)[:, None]


def jungle_birds(d=4.0):
    t = tt(d)
    out = np.zeros((len(t), 2))
    for _ in range(9):
        i = int(rng.random() * (len(t) - SR // 2))
        ln = int((0.08 + rng.random() * 0.16) * SR)
        u = np.arange(ln) / SR
        f0 = 1800 + rng.random() * 2400
        chirp = np.sin(2 * np.pi * np.cumsum(f0 * (1 + (rng.random() - 0.4) * 0.8 * u / 0.2)) / SR) * np.exp(-u / 0.09)
        out[i : i + ln] += pan(chirp, rng.random() * 1.4 - 0.7) * (0.5 + 0.5 * rng.random())
    bg = bp(rng.standard_normal((len(t), 2)), 300, 1200) * 0.05
    return (out + bg) * env(d, 0.2, 0.8)[:, None]


def sun_shimmer(d=1.8):
    return shimmer(d) * 0.7


def camera_clicks(x, n=3):
    for _ in range(n):
        i = int(rng.random() * max(1, len(x) - SR // 3))
        c = camera_click(0.3)
        m = min(len(c), len(x) - i)
        x[i : i + m] += c[:m] * 0.5
    return x


def crowd_today(d=5.0):
    """Multidão de hoje: murmúrio + cliques de câmera raros."""
    return camera_clicks(crowd(d), 3)


def crowd_murmur(d=3.2):
    return crowd(d)


def final_g(d=2.6):
    """Fecho: arpejo em sol maior + boom suave."""
    t = tt(d)
    y = np.zeros((len(t), 2))
    for k, f in enumerate([392.0, 493.88, 587.33, 783.99, 987.77]):
        u = np.clip(t - k * 0.05, 0, None)
        y += pan(np.sin(2 * np.pi * f * u) * np.exp(-u / 1.0) * np.where(t >= k * 0.05, 1, 0), -0.5 + 0.25 * k) * (0.9 - 0.1 * k)
    boom = np.sin(2 * np.pi * np.cumsum(45 + 70 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.45)
    return y + (boom * 0.6)[:, None]


# ------------------------------------------------------------------ vídeo 6 — Coliseu: cues novos
def water_lap(d=3.0):
    """Lago de Nero: água batendo de leve na margem — ondas lentas de ruído grave + lambidas curtas."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    swell = 0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 0.55 * t + 0.3)) ** 2
    body = sweep_bp(n, 180 + 120 * np.sin(2 * np.pi * 0.21 * t), q=1.3) * swell[:, None]
    y = body * 0.9
    for t0 in np.sort(rng.uniform(0, d - 0.2, 9)):
        i = int(t0 * SR)
        k = tt(0.18)
        lap = bp(rng.standard_normal(len(k)), 500, 2200) * np.exp(-k / 0.05) * rng.uniform(0.3, 0.7)
        y[i : i + len(k), rng.integers(0, 2)] += lap[: len(y) - i]
    return y * env(d, 0.5, 0.8)[:, None]


def drain(d=2.6):
    """Lago drenando: água descendo (ruído que fecha para os graves) + borbulhado."""
    t = tt(d)
    p = t / d
    n = rng.standard_normal((len(t), 2))
    rush = sweep_bp(n, 1400 * 0.18 ** p, q=1.3) * (1 - 0.6 * p)[:, None]
    gurgle = bubbles(d, 40, 250, 900) * 0.6
    return (rush * 0.9 + pan(gurgle, 0.2) * 0.5) * env(d, 0.1, 0.6)[:, None]


def concrete_pour(d=2.8):
    """Concreto úmido despejado na vala: massa grossa (ruído grave pulsando) + plops."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    chug = 0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)
    y = lp(n, 700) * chug[:, None] * 2.0 + lp(n, 160) * 1.2
    for t0 in np.sort(rng.uniform(0.05, d - 0.2, 14)):
        i = int(t0 * SR)
        k = tt(0.12)
        f = rng.uniform(90, 160)
        plop = np.sin(2 * np.pi * f * k * (1 - 0.3 * k / 0.12)) * np.exp(-k / 0.04) * 0.9
        y[i : i + len(k), rng.integers(0, 2)] += plop[: len(y) - i]
    return np.tanh(y * 0.8) * env(d, 0.05, 0.5)[:, None]


def cart_rattle(d=1.6):
    """Carroça de pedra em calçada: batidas de madeira irregulares + ranger de roda + rolagem."""
    t = tt(d)
    y = np.zeros(len(t))
    t0 = 0.03
    while t0 < d - 0.05:
        i = int(t0 * SR)
        k = tt(0.06)
        f = rng.uniform(160, 420)
        knock = (np.sin(2 * np.pi * f * k) * 0.7 + hp(rng.standard_normal(len(k)), 1500) * 0.5) * np.exp(-k / 0.015)
        y[i : i + len(k)] += knock[: len(y) - i] * rng.uniform(0.5, 1.0)
        t0 += rng.uniform(0.06, 0.17)
    creak = np.sign(np.sin(2 * np.pi * np.cumsum(170 + 40 * np.sin(2 * np.pi * 2.3 * t)) / SR)) * 0.08 * (0.5 + 0.5 * np.sin(2 * np.pi * 2.3 * t))
    roll = lp(rng.standard_normal(len(t)), 300) * 0.6
    return np.tanh((y * 0.9 + bp(creak, 300, 2500) + roll)) * env(d, 0.05, 0.25)


def cloth_flap(d=2.0):
    """Lona do velário batendo no vento: golfadas de ruído em 400–2.600 Hz (~2,5 Hz) com ataque macio + vento contínuo."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    flaps = np.zeros(len(t))
    t0 = 0.05
    while t0 < d - 0.1:
        ln = rng.uniform(0.12, 0.22)
        k = tt(ln)
        shape = np.sin(np.pi * k / ln) ** 1.5
        i = int(t0 * SR)
        flaps[i : i + len(k)] += shape[: len(flaps) - i] * rng.uniform(0.6, 1.0)
        t0 += rng.uniform(0.25, 0.5)
    y = bp(n, 350, 2600) * flaps[:, None] * 2.0
    hiss = sweep_bp(n, 900 * np.ones(len(t)), q=1.2) * 0.12 * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 0.7 * t)))[:, None]
    return (y + hiss) * env(d, 0.1, 0.3)[:, None]


def crowd_cheer(d=2.8):
    """Multidão vibrando: murmúrio mais agudo e alto, com gritos (blips vocálicos subindo) e swell."""
    t = tt(d)
    base = crowd(d) * 1.1
    n = rng.standard_normal((len(t), 2))
    shout = bp(n, 700, 2600) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.1 * t)))[:, None] * 0.5
    y = base + shout
    for _ in range(int(d * 14)):
        i = int(rng.random() * (len(t) - SR // 3))
        ln = int((0.12 + rng.random() * 0.18) * SR)
        f0 = 200 + rng.random() * 220
        ramp = np.linspace(1.0, 1.25, ln)
        v = np.sin(2 * np.pi * f0 * np.cumsum(ramp) / SR) * np.hanning(ln) * 0.25
        y[i : i + ln, rng.integers(0, 2)] += v[: len(y) - i]
    swell = 0.55 + 0.45 * np.exp(-((t - 0.7) ** 2) / 0.5)
    return np.tanh(y * swell[:, None]) * env(d, 0.15, 0.8)[:, None]


def trapdoor(d=0.8):
    """Alçapão de madeira abrindo: range curto + baque da tampa batendo."""
    t = tt(d)
    f = 380 + 160 * np.sin(2 * np.pi * 11 * t)
    gate = np.clip((0.38 - t) / 0.08, 0, 1) * np.clip(t / 0.03, 0, 1)
    creak = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * gate * 0.35 + bp(rng.standard_normal(len(t)), 800, 3000) * gate * 0.15
    i = int(0.42 * SR)
    k = tt(0.3)
    thump = np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-k / 0.03)) / SR) * np.exp(-k / 0.09) * 1.2 + lp(rng.standard_normal(len(k)), 900) * np.exp(-k / 0.04) * 0.5
    y = creak.copy()
    y[i : i + len(k)] += thump[: len(y) - i]
    return np.tanh(y) * env(d, 0.005, 0.2)


def chain_clank(d=1.1):
    """Corrente de jaula: elos metálicos curtos em intervalos irregulares, densidade caindo."""
    t = tt(d)
    y = np.zeros(len(t))
    t0 = 0.02
    while t0 < d - 0.08:
        i = int(t0 * SR)
        k = tt(0.09)
        f = rng.uniform(1800, 4200)
        link = (np.sin(2 * np.pi * f * k) * 0.6 + np.sin(2 * np.pi * f * 1.47 * k) * 0.3 + hp(rng.standard_normal(len(k)), 3000) * 0.4) * np.exp(-k / 0.018)
        y[i : i + len(k)] += link[: len(y) - i] * rng.uniform(0.4, 1.0)
        t0 += rng.uniform(0.04, 0.09) * (1 + 2 * t0 / d)
    return y * env(d, 0.005, 0.3)


def winch(d=2.2):
    """Cabrestante/guincho: cliques de catraca + corda em tensão + gemido de madeira."""
    t = tt(d)
    y = np.zeros(len(t))
    rate = 7.0
    for t0 in np.arange(0.06, d - 0.05, 1 / rate):
        i = int(t0 * SR)
        k = tt(0.03)
        click = (np.sin(2 * np.pi * 1200 * k) * 0.5 + hp(rng.standard_normal(len(k)), 3500) * 0.6) * np.exp(-k / 0.004)
        y[i : i + len(k)] += click[: len(y) - i]
    rope = bp(rng.standard_normal(len(t)), 250, 1400) * (0.35 + 0.25 * np.sin(2 * np.pi * rate * t)) * 0.5
    groan = np.sin(2 * np.pi * np.cumsum(95 + 15 * np.sin(2 * np.pi * 1.3 * t)) / SR) * 0.25
    return np.tanh((y * 0.8 + rope + groan)) * env(d, 0.08, 0.3)


def lion_roar(d=1.8):
    """Rugido de leão: voz grave e áspera (90 → 70 Hz com vibrato), formantes em 150–1.100 Hz, rosnado de 28 Hz."""
    t = tt(d)
    f0 = 92 * np.exp(-t / 2.2) + 6 * np.sin(2 * np.pi * 5.5 * t) + 2 * np.sin(2 * np.pi * 13 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    voice = np.zeros(len(t))
    for h, g in enumerate([1.0, 0.8, 0.6, 0.45, 0.3, 0.2, 0.12], start=1):
        voice += g * np.sin(h * ph + 0.4 * np.sin(2.3 * h * ph))
    voice = np.tanh(2.5 * voice) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * t) ** 2)
    formant = bp(voice, 350, 1100) * 1.6 + bp(voice, 150, 400) * 1.0
    breath = bp(rng.standard_normal(len(t)), 600, 3000) * 0.25
    return np.tanh((formant + breath) * 1.3) * env(d, 0.18, 0.9)


def quake(d=3.2):
    """Terremoto de 1349: rumor grave crescendo, trancos no solo e estalos de pedra, cauda longa."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    build = np.clip(t / 0.5, 0, 1) * np.exp(-np.clip(t - 1.6, 0, None) / 1.2)
    body = lp(n, 75) * 3.2 * build[:, None] + (np.sin(2 * np.pi * (28 + 6 * np.sin(2 * np.pi * 0.9 * t)) * t) * 0.6 * build)[:, None]
    y = body.copy()
    for t0 in np.sort(rng.uniform(0.1, 1.8, 9)):
        i = int(t0 * SR)
        k = tt(0.35)
        thump = np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-k / 0.06)) / SR) * np.exp(-k / 0.14) * 1.3
        crack = hp(rng.standard_normal(len(k)), 1800) * np.exp(-k / 0.03) * 0.8
        seg = (thump + crack)[: len(y) - i]
        y[i : i + len(k), 0] += seg
        y[i : i + len(k), 1] += seg * 0.8
    return np.tanh(y * 1.2) * env(d, 0.05, 1.4)[:, None]


def stone_crash(d=2.4):
    """Arcada desabando: impacto grave + estouro broadband + chuva de pedras (clacks decrescentes) + poeira."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    hit = np.sin(2 * np.pi * np.cumsum(45 + 90 * np.exp(-t / 0.08)) / SR) * np.exp(-t / 0.35) * 1.3
    burst = lp(n, 2500) * np.exp(-t / 0.12)[:, None] * 2.0
    y = hit[:, None] + burst
    for t0 in np.sort(rng.uniform(0.05, d - 0.2, 60)):
        i = int(t0 * SR)
        k = tt(0.07)
        f = rng.uniform(400, 1800)
        clack = (np.sin(2 * np.pi * f * k) * 0.5 + hp(rng.standard_normal(len(k)), 2000) * 0.6) * np.exp(-k / 0.012)
        amp = (1 - t0 / d) ** 1.5 * rng.uniform(0.3, 1.0)
        y[i : i + len(k), rng.integers(0, 2)] += (clack * amp)[: len(y) - i]
    dust = lp(n, 180) * (0.4 * np.exp(-np.clip(t - 0.1, 0, None) / 0.9))[:, None] * 2.0
    return np.tanh((y + dust) * 0.9) * env(d, 0.002, 0.6)[:, None]


def rubble(d=1.8):
    """Desabamento em cascata: pedras pequenas caindo em densidade decrescente + rumor de poeira."""
    t = tt(d)
    y = np.zeros((len(t), 2))
    for t0 in np.sort(rng.uniform(0, d - 0.1, 90)):
        i = int(t0 * SR)
        k = tt(0.06)
        seg = lp(rng.standard_normal(len(k)), rng.uniform(900, 3500)) * np.exp(-k / 0.012)
        amp = (1 - t0 / d) ** 2 * rng.uniform(0.3, 1.0)
        y[i : i + len(k), rng.integers(0, 2)] += (seg * amp)[: len(y) - i]
    dust = lp(rng.standard_normal((len(t), 2)), 220) * np.exp(-t / 0.6)[:, None] * 1.2
    return np.tanh((y + dust) * 1.2) * env(d, 0.01, 0.4)[:, None]


# ---------------------------------------------------------------- Petra (vídeo 7): deserto, caravana, enchente, cisternas
def thunder_far(d=4.5):
    """Trovão longe do desfiladeiro: sem estalo — só um estrondo grave que anda em ondas lentas, com cauda longa."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    swell = 0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 0.31 * t + 0.2)) * np.exp(-t / 3.2)
    body = lp(n, 110) * 3.0 * swell[:, None]
    f = 38 + 14 * np.sin(2 * np.pi * 0.4 * t)
    boom = (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 * swell)[:, None]
    roll = bp(n, 250, 700) * 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.23 * t + 1.0))[:, None]
    return np.tanh((body + boom + roll) * 1.1) * env(d, 0.35, 1.8)[:, None]


def flood_rush(d=4.2):
    """Enchente relâmpago no desfiladeiro: rugido de água que cresce rápido, pedras rolando, espirro agudo, cauda de chuva."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    p = np.clip(t / 1.3, 0, 1)
    roar = sweep_bp(n, 180 + 900 * p + 120 * np.sin(2 * np.pi * 0.9 * t), q=1.3) * (0.2 + 0.8 * p)[:, None]
    roar *= (np.exp(-np.clip(t - 2.0, 0, None) / 1.1))[:, None]
    hiss = bp(n, 2500, 9000) * (0.35 * p * np.exp(-np.clip(t - 1.8, 0, None) / 0.9))[:, None]
    deep = lp(n, 90) * 2.4 * (0.3 + 0.7 * p)[:, None] * np.exp(-np.clip(t - 1.6, 0, None) / 1.3)[:, None]
    y = roar * 0.9 + hiss + deep
    for t0 in np.sort(rng.uniform(0.4, d - 0.4, 14)):
        i = int(t0 * SR)
        k = tt(0.3)
        thump = np.sin(2 * np.pi * np.cumsum(60 + 50 * np.exp(-k / 0.07)) / SR) * np.exp(-k / 0.12)
        seg = (thump + lp(rng.standard_normal(len(k)), 500) * np.exp(-k / 0.05) * 0.8) * rng.uniform(0.3, 0.9)
        y[i : i + len(k), 0] += seg[: len(y) - i]
        y[i : i + len(k), 1] += seg[: len(y) - i] * 0.7
    return np.tanh(y * 1.2) * env(d, 0.05, 0.9)[:, None]


def camel_steps(d=3.2):
    """Passo de camelo na areia: batidas surdas e macias em pares (4 patas), com raspagem de areia; sem casco duro."""
    t = tt(d)
    out = np.zeros((len(t), 2))
    t0 = 0.08
    while t0 < d - 0.3:
        for j, (dt, g) in enumerate([(0.0, 1.0), (0.26, 0.75), (0.52, 0.85), (0.78, 0.6)]):
            i = int((t0 + dt) * SR)
            ln = int(0.2 * SR)
            if i + ln >= len(t):
                break
            u = np.arange(ln) / SR
            f = 62 + 10 * rng.random() + 6 * j
            pad = np.sin(2 * np.pi * f * u) * np.exp(-u / 0.05)
            sand = lp(rng.standard_normal((ln, 2)), 1400) * np.exp(-u / 0.035)[:, None] * 0.45
            out[i : i + ln, 0] += (pad * 0.9 + sand[:, 0]) * g
            out[i : i + ln, 1] += (pad * 0.9 + sand[:, 1]) * g
        t0 += 1.05
    return out * env(d, 0.1, 0.5)[:, None]


def caravan_bell(d=2.6):
    """Sino pequeno de caravana: dois balanços amortecidos (partials 1, 2,4, 4,1), longe e para um lado."""
    t = tt(d)
    y = np.zeros((len(t), 2))
    for at, g in ((0.05, 1.0), (0.42, 0.8), (0.9, 0.5)):
        i = int(at * SR)
        k = tt(1.2)
        x = sum(np.sin(2 * np.pi * 1760 * m * k) * np.exp(-k * (5 + 6 * j)) / m ** 0.5 for j, m in enumerate((1.0, 2.41, 4.05)))
        y[i : i + len(k), 0] += (x * g)[: len(y) - i]
        y[i : i + len(k), 1] += (x * g * 0.45)[: len(y) - i]
    return y * 0.6 * env(d, 0.003, 0.6)[:, None]


def coins(d=1.3):
    """Moedas de pedágio: tinidos metálicos inarmônicos curtos, em cacho, terminando num chacoalho."""
    t = tt(d)
    y = np.zeros((len(t), 2))
    times = np.sort(np.concatenate([rng.uniform(0.02, 0.5, 5), rng.uniform(0.75, 1.0, 10)]))
    for t0 in times:
        i = int(t0 * SR)
        k = tt(0.12)
        f0 = rng.uniform(2800, 5200)
        ping = sum(np.sin(2 * np.pi * f0 * m * k) * np.exp(-k / (0.03 / m)) / m for m in (1.0, 1.73, 2.9))
        g = rng.uniform(0.35, 1.0) * (0.6 if t0 > 0.75 else 1.0)
        y[i : i + len(k), rng.integers(0, 2)] += (ping * g * 0.6)[: len(y) - i]
    return y * env(d, 0.005, 0.2)[:, None]


def water_flow(d=3.6):
    """Água correndo no canal coberto: ruído 400–2500 Hz estável com ondulação lenta, bolhas pequenas, leve eco fechado."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    body = sweep_bp(n, 900 + 200 * np.sin(2 * np.pi * 0.5 * t), q=2.0) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.33 * t + 1.0))[:, None]
    gl = bubbles(d, 60, 800, 2000)
    x = body * 0.7 + pan(gl, -0.2) * 0.35
    x[4800:] += x[:-4800] * 0.18  # eco curto do canal
    return x * env(d, 0.4, 0.8)[:, None]


def echo_drip(d=2.6):
    """Gota numa cisterna: ploink + ecos repetidos cada vez mais fracos (câmara fechada, cauda de 1,5 s)."""
    y = np.zeros((int(d * SR), 2))
    src = water_drop(1100, 0.5)[:, 0]
    delay = int(0.21 * SR)
    for j, g in enumerate((1.0, 0.55, 0.32, 0.18, 0.1)):
        i = int(0.05 * SR) + j * delay
        y[i : i + len(src), 0] += (src * g)[: len(y) - i]
        y[i : i + len(src), 1] += (src * g * (0.6 + 0.4 * (j % 2)))[: len(y) - i]
    src2 = water_drop(820, 0.5)[:, 0]
    for j, g in enumerate((0.8, 0.4, 0.2)):
        i = int(1.35 * SR) + j * delay
        y[i : i + len(src2), 0] += (src2 * g)[: len(y) - i]
        y[i : i + len(src2), 1] += (src2 * g * 0.7)[: len(y) - i]
    return y * env(d, 0.002, 0.5)[:, None]


def wind_high(d=5.5):
    """Vento no alto do penhasco: banda mais alta (500–2500 Hz), apito fino oscilante e rajadas rápidas."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    gust = 0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 0.37 * t + 0.4)) * np.abs(np.sin(2 * np.pi * 0.11 * t + 2.1))
    body = sweep_bp(n, 900 + 500 * np.sin(2 * np.pi * 0.21 * t), q=1.1) * gust[:, None]
    whistle = np.sin(2 * np.pi * np.cumsum(1400 + 300 * np.sin(2 * np.pi * 0.27 * t)) / SR) * 0.05 * gust
    return (body * 0.8 + whistle[:, None]) * env(d, 0.8, 1.4)[:, None]


def rock_slide(d=2.2):
    """Deslizamento de pedra: estalo seco, cascata de clacs e um rolar grave contínuo que decai."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    crack = hp(n, 1500) * np.exp(-t / 0.04)[:, None] * 1.2
    roll = lp(n, 260) * 2.2 * (np.exp(-np.clip(t - 0.15, 0, None) / 0.7) * np.minimum(1, t / 0.05))[:, None]
    y = crack + roll
    for t0 in np.sort(rng.uniform(0.02, d - 0.2, 70)):
        i = int(t0 * SR)
        k = tt(0.06)
        seg = lp(rng.standard_normal(len(k)), rng.uniform(1200, 4000)) * np.exp(-k / 0.012)
        amp = (1 - t0 / d) ** 1.3 * rng.uniform(0.3, 1.0)
        y[i : i + len(k), rng.integers(0, 2)] += (seg * amp)[: len(y) - i]
    return np.tanh(y * 0.9) * env(d, 0.003, 0.5)[:, None]


def wood_beam(d=1.7):
    """Viga de madeira sendo assentada: ranger seco, 'toc' oco grave e um assentamento curto."""
    t = tt(d)
    n = rng.standard_normal((len(t), 2))
    f = 120 + 40 * np.sin(2 * np.pi * 3.1 * t) + 18 * np.sin(2 * np.pi * 11 * t)
    creak = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.12 * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.exp(-t / 0.9)
    creak = lp(creak, 1800)
    y = creak[:, None] + bp(n, 600, 2600) * 0.12 * np.exp(-t / 0.6)[:, None]
    i = int(1.05 * SR)
    k = tt(0.5)
    tok = np.sin(2 * np.pi * np.cumsum(170 * 2 ** (-np.minimum(1, k / 0.05) * 0.6)) / SR) * np.exp(-k / 0.09)
    tok += lp(rng.standard_normal(len(k)), 1200) * np.exp(-k / 0.03) * 0.6
    y[i : i + len(k), 0] += tok[: len(y) - i]
    y[i : i + len(k), 1] += tok[: len(y) - i] * 0.8
    return np.tanh(y * 1.3) * env(d, 0.03, 0.3)[:, None]


OUT.mkdir(parents=True, exist_ok=True)
# reaproveitados da biblioteca (vídeos 4–6)
save("whoosh", whoosh(0.7)); save("whoosh-soft", whoosh(0.9, 300, 6, 0.3)); save("badge", badge()); save("tick", tick())
save("shimmer", shimmer()); save("pop", pop()); save("click", click()); save("thud", thud()); save("glow", glow())
save("rumble-soft", rumble_soft()); save("crackle", crackle()); save("fire-low", fire_low()); save("ding", ding()); save("paper", paper())
save("hammer", hammer()); save("chisel", chisel()); save("chisel-2", chisel(0.35, 1.18)); save("stone-drop", stone_drop())
save("rope-creak", rope_creak()); save("build-rumble", build_rumble()); save("plaster-sweep", plaster_sweep())
save("chime", chime()); save("deep-rumble", deep_rumble()); save("wind-dry", wind_dry()); save("leaves", leaves())
save("camera-click", camera_click()); save("question", question()); save("ruler-rise", ruler_rise()); save("card", card())
save("water-drop", water_drop()); save("splash", splash()); save("sun-shimmer", sun_shimmer()); save("crowd-today", crowd_today())
save("crowd-murmur", crowd_murmur()); save("final", final_g()); save("rain", rain()); save("wind", wind()); save("fill", fill())
save("flow", flow()); save("gush", gush()); save("thunder", thunder()); save("clank", clank()); save("winch", winch())
save("quake", quake()); save("stone-crash", stone_crash()); save("crumble", rubble())
# novos do vídeo 7 (Petra)
save("thunder-far", thunder_far()); save("flood-rush", flood_rush()); save("camel-steps", camel_steps()); save("caravan-bell", caravan_bell())
save("coins", coins()); save("water-flow", water_flow()); save("echo-drip", echo_drip()); save("wind-high", wind_high())
save("rock-slide", rock_slide()); save("wood-beam", wood_beam())
# novos do vídeo 8 (Taj Mahal)
save("elephant-steps", elephant_steps()); save("elephant-call", elephant_call()); save("river-lap", river_lap())
print("sfx:", len(list(OUT.glob("*.wav"))), "arquivos")
