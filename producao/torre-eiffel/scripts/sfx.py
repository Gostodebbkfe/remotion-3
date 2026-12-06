"""Sintetiza os efeitos sonoros do vídeo (tudo gerado por código, sem samples).

Uso:
    python scripts/sfx.py          -> public/audio/sfx/*.wav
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


OUT.mkdir(parents=True, exist_ok=True)
save("whoosh", whoosh(0.7))
save("whoosh-soft", whoosh(0.9, 300, 6, 0.3))
save("whoosh-big", whoosh(1.2, 200, 20, 0.8))
save("dive", dive())
save("pop", pop())
save("pop-high", pop(1150, 640))
save("badge", badge())
save("tick", tick())
save("click", click())
save("buzz", buzz())
save("ding", ding())
save("shimmer", shimmer())
save("glow", glow())
save("final", final())
save("thud", thud())
save("hydraulic", hydraulic())
save("drill", drill())
save("crumble", crumble())
save("clunk", clunk())
save("rumble-soft", rumble_soft())
save("pressure", pressure())
save("bubbles", bubbles())
save("water-rise", water_rise())
save("gush", gush())
save("rain", rain())
save("flow", flow())
save("fill", fill())
save("pump", pump())
save("wind", wind())
save("rack", rack())
save("thunder", thunder())
save("zap", zap())
save("steam", steam())
save("clank", clank())
save("radio-beep", radio_beep())
save("power-hum", power_hum())
save("fire-low", fire_low())
save("ignite", ignite())
save("crackle", crackle())
save("boom", boom())
save("gallop", gallop())
save("paper", paper())
save("gate", gate())
save("crowd", crowd())
print("sfx:", sorted(p.name for p in OUT.glob("*.wav")))
