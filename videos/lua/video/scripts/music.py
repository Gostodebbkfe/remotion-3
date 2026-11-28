"""Trilha espacial sintetizada (10 s) — sem direitos de terceiros.

Grava public/audio/music.wav em 48 kHz estéreo. Pad de acordes (Dm9 → Bb maj7 → F sus) com
ataque suave, arpejo de sino discreto, sub-baixo pulsado e um "riser" leve antes do corte final.
O ducking sob a voz é feito no componente Soundtrack.tsx (volume por frame).
"""

import subprocess
from pathlib import Path

import numpy as np

SR = 48000
DUR = 10.0
OUT = Path("public/audio/music.wav")


def env(t: np.ndarray, attack: float, release: float) -> np.ndarray:
    a = np.clip(t / attack, 0, 1)
    r = np.clip((t.max() - t) / release, 0, 1) if t.max() > 0 else 1.0
    return a * r


def note_freq(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def pluck(freq: float, dur: float, amp: float, bright: float = 0.35) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    sig = np.sin(2 * np.pi * freq * t) + bright * 0.5 * np.sin(4 * np.pi * freq * t) + bright * 0.25 * np.sin(6 * np.pi * freq * t)
    e = np.exp(-t * (2.6 + 2.0 * (1 - bright))) * np.clip(t / 0.006, 0, 1)
    return amp * sig * e


def pad(freqs: list[float], dur: float, amp: float) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for i, f in enumerate(freqs):
        detune = 1 + (i - len(freqs) / 2) * 0.0016
        sig += np.sin(2 * np.pi * f * detune * t) + 0.22 * np.sin(4 * np.pi * f * detune * t)
    env_a = np.clip(t / 0.9, 0, 1)
    env_r = np.clip((dur - t) / 1.4, 0, 1)
    lfo = 0.86 + 0.14 * np.sin(2 * np.pi * 0.17 * t)
    return amp * sig / len(freqs) * env_a * env_r * lfo


def add(buf: np.ndarray, sig: np.ndarray, at: float, pan: float = 0.0) -> None:
    i = int(at * SR)
    if i >= buf.shape[1]:
        return
    n = min(len(sig), buf.shape[1] - i)
    l = np.sqrt(0.5 * (1 - pan))
    r = np.sqrt(0.5 * (1 + pan))
    buf[0, i : i + n] += sig[:n] * l
    buf[1, i : i + n] += sig[:n] * r


def main() -> None:
    n = int(DUR * SR)
    buf = np.zeros((2, n), dtype=np.float32)

    # 1) pad de acordes: Dm9 (0-3.4s), Bb maj7 (3.4-6.6s), Fsus2 (6.6-10s)
    chords = [
        (0.0, 3.6, [50, 57, 62, 64, 69]),   # D3 A3 D4 E4 A4
        (3.4, 3.3, [46, 53, 58, 62, 65]),   # Bb2 F3 Bb3 D4 F4
        (6.5, 3.6, [41, 48, 53, 60, 65]),   # F2 C3 F3 C4 F4
    ]
    for start, dur, midis in chords:
        add(buf, pad([note_freq(m) for m in midis], dur, 0.20), start)

    # 2) sub-baixo suave pulsando a cada 1.2 s
    for k in range(8):
        t0 = 0.2 + k * 1.2
        f = note_freq(38 if t0 < 3.4 else (34 if t0 < 6.6 else 29))  # D2 / Bb1 / F1
        add(buf, pluck(f, 0.55, 0.16, bright=0.05), t0)

    # 3) arpejo de sino (pentatônica de Dm), discreto e espaçado
    bells = [(0.55, 74), (1.15, 77), (1.75, 81), (2.55, 77), (3.55, 82), (4.15, 79), (5.05, 74), (6.15, 77), (6.95, 81), (8.05, 84), (9.0, 81)]
    for t0, midi in bells:
        pan = -0.35 if int(t0 * 10) % 2 == 0 else 0.35
        add(buf, pluck(note_freq(midi), 1.4, 0.075, bright=0.6), t0, pan)

    # 4) riser leve antes do último corte (6.6s) e um brilho no fim
    t = np.arange(int(0.9 * SR)) / SR
    riser = 0.05 * np.sin(2 * np.pi * (300 + 900 * t) * t) * (t / 0.9) ** 2
    add(buf, riser, 5.7, 0.0)
    t2 = np.arange(int(1.6 * SR)) / SR
    shine = 0.06 * (np.sin(2 * np.pi * note_freq(86) * t2) + 0.6 * np.sin(2 * np.pi * note_freq(93) * t2)) * np.exp(-t2 * 1.8)
    add(buf, shine, 8.4, 0.0)

    # 5) normalização e fades globais
    peak = float(np.max(np.abs(buf)))
    buf = buf * (0.82 / peak if peak > 0 else 1)
    fn = int(0.05 * SR)
    ramp = np.linspace(0, 1, fn, dtype=np.float32)
    buf[:, :fn] *= ramp
    buf[:, -int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR), dtype=np.float32)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    raw = buf.T.astype(np.float32).tobytes()
    import imageio_ffmpeg

    ff = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [ff, "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", str(OUT)],
        input=raw,
        check=True,
    )
    print(f"music.wav: {DUR}s, pico {float(np.max(np.abs(buf))):.2f} -> {OUT}")


if __name__ == "__main__":
    main()
