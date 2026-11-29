"""Trilha sintetizada (10 s) para o vídeo do motor boxer — sem direitos de terceiros.

Pulso mecânico grave em 4 tempos + pad discreto de acordes + "clicks" de metal, com riser antes
do plano final. Grava public/audio/music.wav (48 kHz estéreo). O ducking sob a voz é feito no
Soundtrack.tsx (volume por frame) e o loudness final no mux.
"""

import subprocess
from pathlib import Path

import numpy as np

SR = 48000
DUR = 10.0
OUT = Path("public/audio/music.wav")


def note_freq(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def pad(freqs: list[float], dur: float, amp: float) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for i, f in enumerate(freqs):
        detune = 1 + (i - len(freqs) / 2) * 0.0014
        sig += np.sin(2 * np.pi * f * detune * t) + 0.18 * np.sin(4 * np.pi * f * detune * t)
    env_a = np.clip(t / 1.0, 0, 1)
    env_r = np.clip((dur - t) / 1.5, 0, 1)
    lfo = 0.88 + 0.12 * np.sin(2 * np.pi * 0.11 * t)
    return amp * sig / len(freqs) * env_a * env_r * lfo


def thump(freq: float, dur: float, amp: float) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    # queda de pitch: dá a sensação de pistão chegando ao fim do curso
    f = freq * (1.0 + 0.6 * np.exp(-t * 22))
    phase = 2 * np.pi * np.cumsum(f) / SR
    return amp * np.sin(phase) * np.exp(-t * 9) * np.clip(t / 0.004, 0, 1)


def click(dur: float, amp: float, seed: int) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    noise = rng.standard_normal(n) * np.exp(-t * 70)
    tone = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90)
    return amp * (0.6 * noise + 0.5 * tone)


def add(buf: np.ndarray, sig: np.ndarray, at: float, pan: float = 0.0) -> None:
    i = int(at * SR)
    if i >= buf.shape[1] or i < 0:
        return
    n = min(len(sig), buf.shape[1] - i)
    l = np.sqrt(0.5 * (1 - pan))
    r = np.sqrt(0.5 * (1 + pan))
    buf[0, i : i + n] += sig[:n] * l
    buf[1, i : i + n] += sig[:n] * r


def main() -> None:
    n = int(DUR * SR)
    buf = np.zeros((2, n), dtype=np.float32)

    # 1) pad de acordes menores/abertos: Am (0-3.2), F (3.2-6.4), C/G (6.4-10)
    chords = [
        (0.0, 3.5, [45, 52, 57, 60, 64]),
        (3.1, 3.5, [41, 48, 53, 57, 60]),
        (6.3, 3.8, [43, 50, 55, 59, 62]),
    ]
    for start, dur, midis in chords:
        add(buf, pad([note_freq(m) for m in midis], dur, 0.16), start)

    # 2) pulso mecânico: 4 batidas por segundo a partir de 0,9 s (motor em marcha lenta)
    beat = 0.42
    t0 = 0.9
    k = 0
    while t0 + k * beat < 9.4:
        amp = 0.28 if k % 4 == 0 else 0.2
        add(buf, thump(note_freq(31), 0.34, amp), t0 + k * beat, pan=(-0.12 if k % 2 else 0.12))
        if k % 2 == 0:
            add(buf, click(0.05, 0.06, 10 + k), t0 + k * beat + 0.01, pan=0.25)
        k += 1

    # 3) riser curto antes do plano final (6,7 s) e sino no fim
    t = np.arange(int(0.8 * SR)) / SR
    riser = 0.05 * np.sin(2 * np.pi * (260 + 820 * t) * t) * (t / 0.8) ** 2.2
    add(buf, riser, 5.9)
    t2 = np.arange(int(1.5 * SR)) / SR
    bell = 0.07 * (np.sin(2 * np.pi * note_freq(79) * t2) + 0.5 * np.sin(2 * np.pi * note_freq(86) * t2)) * np.exp(-t2 * 2.0)
    add(buf, bell, 8.5)

    peak = float(np.max(np.abs(buf)))
    buf = buf * (0.8 / peak if peak > 0 else 1)
    fn = int(0.05 * SR)
    buf[:, :fn] *= np.linspace(0, 1, fn, dtype=np.float32)
    tail = int(0.55 * SR)
    buf[:, -tail:] *= np.linspace(1, 0, tail, dtype=np.float32)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    import imageio_ffmpeg

    ff = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [ff, "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", str(OUT)],
        input=buf.T.astype(np.float32).tobytes(),
        check=True,
    )
    print(f"music.wav: {DUR}s, pico {float(np.max(np.abs(buf))):.2f} -> {OUT}")


if __name__ == "__main__":
    main()
