"""Monta o áudio final do vídeo (voz + trilha + efeitos), com ducking e masterização.

Uso: python3 scripts/mix.py [destino]
Padrão: public/audio/final-mix.mp3 (o próprio Remotion embute no render).
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

import imageio_ffmpeg

from quiz_timeline import FINALE_START, FPS, INTRO_FRAMES, QUESTIONS, ROOT, TOTAL_FRAMES, TRANSITIONS, sec

SR = 48000
DUR = TOTAL_FRAMES / FPS
N = int(round(SR * DUR))

AUDIO = ROOT / "public" / "audio"
VO = AUDIO / "vo" / "clips"
SFX = AUDIO / "sfx"
OUT_WAV = ROOT / "out" / "mix.wav"

MUSIC_GAIN = 0.82
HOOK_MUSIC = 0.62  # trilha mais baixa sob o gancho (a voz precisa mandar)
VO_GAIN = 1.45
SFX_GAIN = 0.72
DUCK = 0.35  # multiplicador da trilha sob a voz


def load(path: Path) -> np.ndarray:
    y, sr = sf.read(path)
    assert sr == SR, f"{path}: {sr}"
    if y.ndim == 1:
        y = np.stack([y, y], axis=1)
    return y


def place(bus: np.ndarray, sig: np.ndarray, at_frame: float, gain: float = 1.0, pan: float = 0.0) -> None:
    i = int(round(at_frame / FPS * SR))
    if i >= len(bus):
        return
    if pan:
        a = (pan + 1) * np.pi / 4
        sig = np.stack([sig[:, 0] * np.cos(a) * 1.41, sig[:, 1] * np.sin(a) * 1.41], axis=1)
    if i < 0:
        sig = sig[-i:]
        i = 0
    j = min(i + len(sig), len(bus))
    bus[i:j] += sig[: j - i] * gain


def main() -> None:
    dst = Path(sys.argv[1]) if len(sys.argv) > 1 else AUDIO / "final-mix.mp3"
    OUT_WAV.parent.mkdir(parents=True, exist_ok=True)

    music = load(AUDIO / "music.wav")
    if len(music) < N:
        music = np.pad(music, ((0, N - len(music)), (0, 0)))
    music = music[:N]

    vo_bus = np.zeros((N, 2))
    sfx_bus = np.zeros((N, 2))
    duck_mask = np.zeros(N, dtype=bool)

    def cue(name: str, at: float, gain: float, bus=sfx_bus, pan: float = 0.0) -> None:
        path = SFX / f"{name}.wav"
        if not path.exists():
            print(f"  ! falta {name}.wav")
            return
        place(bus, load(path), at, gain, pan)

    def voice(name: str, at: float, gain: float = 1.0) -> None:
        path = VO / f"{name}.wav"
        if not path.exists():
            print(f"  ! falta {name}.wav")
            return
        sig = load(path)
        place(vo_bus, sig, at, gain)
        i = int(round(at / FPS * SR))
        j = min(N, i + len(sig) + int(0.10 * SR))
        duck_mask[max(0, i - int(0.02 * SR)) : j] = True

    # ---------------- abertura
    cue("whoosh", 0, 0.55)
    cue("stamp", 2, 0.5)
    cue("pop", 18, 0.55)
    cue("pop", 22, 0.55)
    cue("pop", 27, 0.55)
    cue("whoosh", 24, 0.45)
    cue("stamp", 50, 0.8)
    cue("stinger", 50, 0.35)
    cue("whoosh", 85, 0.5)
    voice("intro", 2, 1.3)

    # ---------------- perguntas
    for q in QUESTIONS:
        s = q["start"]
        cue("pop", s + 1, 0.5)
        ticks = q["timerFrames"] // q["tickEvery"]
        for k in range(ticks):
            at = q["timerStart"] + k * q["tickEvery"]
            last = k == ticks - 1 or (q["timerStart"] + (k + 1) * q["tickEvery"] >= q["timerEnd"])
            cue("tick-last" if last else "tick", at, 0.55)
        cue("timeup", q["timerEnd"] - 2, 0.42)
        cue("stamp", q["revealStart"] + 1, 0.5)
        cue("correct", q["revealStart"] + 2, 0.62)
        cue("dot", q["revealStart"] + 5, 0.35)
        voice(f"q{q['index']:02d}", s + 3)

    # ---------------- chamadas de nível ("está preparado?")
    for tr in TRANSITIONS:
        s0 = tr["start"]
        cue("stinger", s0 - 36, 0.5)
        cue("stamp", s0, 0.7)
        cue("pop", s0 + 4, 0.55)
        cue("pop", s0 + 8, 0.5)
        cue("stamp", s0 + 24, 0.55)
        cue("dot", s0 + 32, 0.4)
        cue("whoosh", s0 + tr["frames"] - 6, 0.45)
        voice(f"t{tr['levelId']}", s0 + 2)

    # ---------------- final
    cue("victory", FINALE_START + 1, 0.8)
    cue("whoosh", FINALE_START, 0.45)
    cue("pop", FINALE_START + 6, 0.6)
    cue("pop", FINALE_START + 14, 0.6)
    cue("pop", FINALE_START + 19, 0.6)
    cue("pop", FINALE_START + 29, 0.6)
    voice("finale", FINALE_START + 4)

    # ---------------- ducking da trilha
    mask = np.zeros(N)
    idx = np.where(duck_mask)[0]
    mask[idx] = 1.0
    # suaviza bordas
    win = int(0.06 * SR)
    kernel = np.ones(win) / win
    env = np.convolve(mask, kernel, mode="same")
    env = np.clip(env * 1.6, 0, 1)
    duck = 1 - env * (1 - DUCK)

    # sob o gancho a trilha desce um degrau para a narração abrir o vídeo com clareza
    hook = np.ones(N)
    hook[: int(sec(INTRO_FRAMES) * SR) + int(0.15 * SR)] = HOOK_MUSIC
    mix = music * (MUSIC_GAIN * hook * duck)[:, None] + vo_bus * VO_GAIN + sfx_bus * SFX_GAIN

    # limita suavemente
    peak = np.max(np.abs(mix)) + 1e-9
    if peak > 0.98:
        mix = np.tanh(mix / peak * 1.35) * 0.92
    sf.write(OUT_WAV, mix.astype(np.float32), SR, subtype="FLOAT")

    print(f"mix cru: {len(mix)/SR:.2f}s  pico {20*np.log10(np.max(np.abs(mix))+1e-9):.2f} dBFS")

    # ---------------- loudness + encodes
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    master = OUT_WAV.with_name("audio_master.wav")
    subprocess.run(
        [ff, "-y", "-i", str(OUT_WAV), "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", "-ac", "2", str(master)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [ff, "-y", "-i", str(master), "-c:a", "libmp3lame", "-b:a", "192k", str(dst)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    y, sr = sf.read(str(dst))
    print(f"ok -> {dst}  {len(y)/sr:.3f}s  ({dst.stat().st_size/1024/1024:.1f} MB)")
    if abs(len(y) / sr - DUR) > 0.05:
        print(f"!! duração fora: {len(y)/sr:.3f}s != {DUR:.3f}s")


if __name__ == "__main__":
    main()
