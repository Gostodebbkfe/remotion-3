"""Efeitos adicionais do vídeo 4 (Torre Eiffel): hammer (martelada de rebite), crane (guindaste a vapor/creak),
hiss (ar comprimido). Mesma síntese por código do scripts/sfx.py. Uso: python3 scripts/sfx-extra.py"""
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

OUT = Path(__file__).resolve().parent.parent / "public" / "audio" / "sfx"
SR = 48000
rng = np.random.default_rng(7)

def tt(d): return np.arange(int(d * SR)) / SR
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, min(hi, SR * 0.45)], "band", fs=SR, output="sos"), x)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)
def lp(x, fc, order=2): return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x)
def env(d, a, r):
    t = tt(d); return np.minimum(1, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1)
def save(name, x, peak=0.89):
    if x.ndim == 1: x = np.stack([x, x], axis=1)
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    sf.write(OUT / f"{name}.wav", x.astype(np.float32), SR, subtype="PCM_16")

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

def crane(d=1.6):
    """Guindaste trepador: rangido de madeira/corda + estalos metálicos + sopro de vapor no fim."""
    t = tt(d)
    n = rng.standard_normal(len(t))
    creak = bp(n, 300, 1400) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) * np.exp(-((t - 0.55) ** 2) / 0.18)
    groan = np.sin(2 * np.pi * (95 + 25 * np.sin(2 * np.pi * 1.3 * t)) * t) * np.exp(-((t - 0.6) ** 2) / 0.25) * 0.5
    steam = lp(hp(n, 900), 6000) * np.clip((t - 1.0) / 0.15, 0, 1) * np.clip((d - t) / 0.3, 0, 1) * 0.6
    x = creak * 0.7 + groan + steam
    x *= env(d, 0.05, 0.1)
    return x

def hiss(d=1.4):
    """Ar comprimido escapando: ruído branco filtrado com ataque rápido e decaimento longo."""
    t = tt(d)
    n = rng.standard_normal(len(t))
    x = bp(n, 1200, 9000) * np.exp(-t * 2.4)
    x += bp(n, 400, 1500) * np.exp(-t * 3.5) * 0.5
    x *= env(d, 0.03, 0.35)
    return x

OUT.mkdir(parents=True, exist_ok=True)
save("hammer", hammer()); save("crane", crane()); save("hiss", hiss())
print("ok: hammer, crane, hiss")
