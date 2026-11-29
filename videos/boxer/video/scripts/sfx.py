"""Efeitos pontuais sintetizados para o vídeo do motor boxer (sem direitos de terceiros).

Grava em public/audio/sfx/*.wav (48 kHz mono):
  whoosh-soft, whoosh-big, pop, badge, shimmer, pressure, laser, ding
Os volumes ficam definidos nos cues de cada cena (src/data/scenes.ts).
"""

import subprocess
from pathlib import Path

import numpy as np

SR = 48000
OUT = Path("public/audio/sfx")


def write(name: str, sig: np.ndarray, peak: float = 0.8) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    sig = sig.astype(np.float32)
    m = float(np.max(np.abs(sig))) or 1.0
    sig = sig * (peak / m)
    fn = min(int(0.004 * SR), len(sig) // 2)
    if fn > 1:
        ramp = np.linspace(0, 1, fn, dtype=np.float32)
        sig[:fn] *= ramp
        sig[-fn:] *= ramp[::-1]
    import imageio_ffmpeg

    ff = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [ff, "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", str(OUT / f"{name}.wav")],
        input=sig.tobytes(),
        check=True,
    )


def t_(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def noise(dur: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    return rng.standard_normal(int(dur * SR))


def lowpass(x: np.ndarray, alpha: float) -> np.ndarray:
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += alpha * (x[i] - acc)
        y[i] = acc
    return y


def whoosh(dur: float, f0: float, f1: float, seed: int) -> np.ndarray:
    t = t_(dur)
    n = noise(dur, seed)
    # varredura de banda: passa-baixa variável + envelope
    center = f0 + (f1 - f0) * (t / dur) ** 1.4
    out = np.zeros_like(t)
    lp = 0.0
    for i in range(len(t)):
        a = np.clip(2 * np.pi * center[i] / SR, 0.001, 0.9)
        lp += a * (n[i] - lp)
        out[i] = lp
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.6
    return out * e


def pop_(dur: float = 0.16, f0: float = 620, f1: float = 980) -> np.ndarray:
    t = t_(dur)
    f = f0 + (f1 - f0) * (t / dur)
    phase = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(phase) * np.exp(-t * 26)


def sparkle(dur: float = 0.9, seed: int = 7) -> np.ndarray:
    t = t_(dur)
    rng = np.random.default_rng(seed)
    sig = np.zeros_like(t)
    for i in range(9):
        f = 900 + rng.random() * 2200
        start = rng.random() * dur * 0.6
        m = t >= start
        sig[m] += 0.3 * np.sin(2 * np.pi * f * (t[m] - start)) * np.exp(-(t[m] - start) * 7)
    return sig * np.clip(t / 0.01, 0, 1)


def pressure_(dur: float = 1.2) -> np.ndarray:
    t = t_(dur)
    f = 55 + 12 * np.sin(2 * np.pi * 1.6 * t) + 6 * (t / dur)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    e = np.clip(t / 0.25, 0, 1) * np.clip((dur - t) / 0.4, 0, 1)
    return sig * e


def laser_(dur: float = 0.5) -> np.ndarray:
    t = t_(dur)
    f = 2100 - 700 * (t / dur)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR)
    gate = (np.sin(2 * np.pi * 38 * t) > -0.2).astype(float)
    return sig * (0.4 + 0.6 * gate) * np.exp(-t * 3.4)


def metal_(dur: float = 0.7) -> np.ndarray:
    """Batida metálica curta (pino/biela): harmônicos inarmônicos com decaimento rápido."""
    t = t_(dur)
    sig = np.zeros_like(t)
    for k, (mult, amp, dec) in enumerate([(1.0, 1.0, 24), (2.76, 0.6, 30), (5.4, 0.35, 40), (8.9, 0.2, 55)]):
        f = 520 * mult
        sig += amp * np.sin(2 * np.pi * f * t + k) * np.exp(-t * dec)
    return sig * np.clip(t / 0.002, 0, 1)


def ding_(dur: float = 1.8) -> np.ndarray:
    t = t_(dur)
    f = 880
    sig = np.sin(2 * np.pi * f * t) + 0.55 * np.sin(2 * np.pi * f * 2.01 * t) + 0.3 * np.sin(2 * np.pi * f * 2.99 * t)
    return sig * np.exp(-t * 2.2)


def main() -> None:
    write("whoosh-soft", whoosh(0.55, 300, 1400, 1), 0.55)
    write("whoosh-big", whoosh(0.9, 140, 900, 2), 0.7)
    write("pop", pop_(), 0.6)
    write("badge", pop_(0.22, 760, 1180) + 0.25 * sparkle(0.22, 3), 0.65)
    write("shimmer", sparkle(0.9, 5), 0.5)
    write("pressure", pressure_(), 0.55)
    write("laser", laser_(), 0.5)
    write("metal", metal_(), 0.55)
    write("ding", ding_(), 0.55)
    print("sfx:", sorted(p.stem for p in OUT.glob("*.wav")))


if __name__ == "__main__":
    main()
