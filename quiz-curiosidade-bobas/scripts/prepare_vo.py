"""Prepara a narração: separa as falas, limpa e normaliza.

Os TTS foram gerados em blocos (um por nível) com pausas longas ("...") entre
as perguntas. Aqui detectamos essas paciências e cortamos em clipes por pergunta.

Uso: python3 scripts/prepare_vo.py
"""
from __future__ import annotations

import json
from pathlib import Path

import subprocess

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

import imageio_ffmpeg

from quiz_timeline import FINALE_START, INTRO_FRAMES, QUESTIONS, ROOT, TOTAL_FRAMES, TRANSITIONS

SR = 48000
VO = ROOT / "public" / "audio" / "vo"
CLIPS = VO / "clips"

# arquivo -> quantos clipes ele contém
BLOBS = {
    "raw-intro.wav": ("intro", 1),
    "raw-l1.wav": ("l", 5),
    "raw-t2.wav": ("t2", 1),
    "raw-l2.wav": ("l", 4),
    "raw-t3.wav": ("t3", 1),
    "raw-l3.wav": ("l", 3),
    "raw-finale.wav": ("finale", 1),
}


def envelope(y: np.ndarray, win: float = 0.01) -> np.ndarray:
    n = int(win * SR)
    frames = len(y) // n
    return np.abs(y[: frames * n]).reshape(frames, n).max(axis=1)


def silence_runs(env: np.ndarray, thr_ratio: float = 0.04, win: float = 0.01) -> list[tuple[float, float]]:
    thr = max(env.max() * thr_ratio, 1e-4)
    sil = env < thr
    runs: list[tuple[float, float]] = []
    i = 0
    while i < len(sil):
        if sil[i]:
            j = i
            while j < len(sil) and sil[j]:
                j += 1
            runs.append((i * win, j * win))
            i = j
        else:
            i += 1
    return runs


def pick_cuts(runs: list[tuple[float, float]], n_cuts: int, min_gap: float, min_sep: float, total: float) -> list[float]:
    cands = [
        (a + b) / 2
        for a, b in runs
        if (b - a) >= min_gap and a > 0.25 and a + (b - a) / 2 < total - 0.15
    ]
    cands.sort(key=lambda c: -abs(c - total / 2))
    chosen: list[float] = []
    for c in cands:
        if all(abs(c - o) > min_sep for o in chosen):
            chosen.append(c)
        if len(chosen) == n_cuts:
            break
    return sorted(chosen)


def clean(y: np.ndarray) -> np.ndarray:
    y = y - np.mean(y)
    sos = butter(2, 90, "high", fs=SR, output="sos")
    y = sosfilt(sos, y)
    # compressão suave (4:1 acima de -24 dB)
    env = np.abs(y)
    win = int(0.01 * SR)
    k = int(np.ceil(len(env) / win))
    pad = np.pad(env, (0, k * win - len(env)))
    e = pad.reshape(k, win).max(axis=1)
    smooth = np.convolve(e, np.ones(6) / 6, mode="same")
    gain = np.ones_like(smooth)
    thr = 10 ** (-24 / 20)
    over = smooth > thr
    gain[over] = (thr + (smooth[over] - thr) / 4.0) / smooth[over]
    g = np.repeat(gain, win)[: len(y)]
    g = np.convolve(g, np.ones(int(0.02 * SR)) / int(0.02 * SR), mode="same")
    y = y * g
    # normaliza RMS e limita o pico
    rms = np.sqrt(np.mean(y**2)) + 1e-9
    y = y * (10 ** (-18 / 20) / rms)
    peak = np.max(np.abs(y)) + 1e-9
    if peak > 10 ** (-1.5 / 20):
        y = y * (10 ** (-1.5 / 20) / peak)
    fade = int(0.008 * SR)
    y[:fade] *= np.linspace(0, 1, fade)
    y[-fade:] *= np.linspace(1, 0, fade)
    return y


def trim(y: np.ndarray, pad: float = 0.05) -> np.ndarray:
    env = np.abs(y)
    idx = np.where(env > env.max() * 0.02)[0]
    if len(idx) == 0:
        return y
    a = max(0, idx[0] - int(pad * SR))
    b = min(len(y), idx[-1] + int(pad * SR))
    return y[a:b]


def main() -> None:
    CLIPS.mkdir(parents=True, exist_ok=True)
    ordered: dict[str, np.ndarray] = {}
    q_index = 0

    for fname, (kind, count) in BLOBS.items():
        path = VO / fname
        # os brutos vêm em mp3; converte para wav 48 kHz mono (e reconverte se o mp3 for mais novo)
        mp3 = path.with_suffix(".mp3")
        preciso = path.suffix == ".wav" and mp3.exists() and (
            not path.exists() or mp3.stat().st_mtime > path.stat().st_mtime
        )
        if preciso:
            subprocess.run(
                [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-i", str(mp3),
                 "-ar", str(SR), "-ac", "1", str(path)],
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
        if not path.exists():
            raise SystemExit(f"faltando {path}")
        y, sr = sf.read(path)
        y = y.mean(axis=1) if y.ndim > 1 else y
        assert sr == SR, f"{fname}: {sr} != {SR}"
        y = trim(y)

        if count == 1:
            ordered[kind] = y
            continue

        total = len(y) / SR
        cuts: list[float] = []
        for min_gap, min_sep in ((0.30, 0.55), (0.20, 0.45), (0.12, 0.35)):
            cuts = pick_cuts(silence_runs(envelope(y)), count - 1, min_gap, min_sep, total)
            if len(cuts) == count - 1:
                break
        if len(cuts) != count - 1:
            raise SystemExit(f"{fname}: esperava {count-1} cortes, achei {len(cuts)}")

        bounds = [0.0, *cuts, total]
        for i in range(count):
            q_index += 1
            ordered[f"q{q_index:02d}"] = y[int(bounds[i] * SR) : int(bounds[i + 1] * SR)]

    # as chamadas de nível precisam caber dentro da tela (2,6 s): acelera sem
    # mudar o tom (atempo) em vez de cortar a última palavra
    janela_final = (TOTAL_FRAMES - FINALE_START - 5) / 30
    TARGET = {"intro": round((INTRO_FRAMES - 6) / 30, 2), "finale": round(janela_final, 2)}
    # chamadas de nível: cada uma tem seu tamanho em frames no quiz.json
    for tr in TRANSITIONS:
        TARGET[f"t{tr['levelId']}"] = round((tr["frames"] - 6) / 30, 2)
    # perguntas: a fala precisa terminar antes da revelação (entra 3 frames depois do início)
    for q in QUESTIONS:
        TARGET[f"q{q['index']:02d}"] = round((q["revealStart"] - q["start"] - 3) / 30, 2)

    durations: dict[str, float] = {}
    for name, y in ordered.items():
        y = clean(y)
        path = CLIPS / f"{name}.wav"
        sf.write(path, y.astype(np.float32), SR, subtype="PCM_16")
        dur = len(y) / SR
        if name in TARGET and dur > TARGET[name]:
            tempo = dur / TARGET[name]
            subprocess.run(
                [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-i", str(path),
                 "-filter:a", f"atempo={tempo:.4f}", "-ar", str(SR), "-ac", "1",
                 str(path.with_suffix(".tmp.wav"))],
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            path.with_suffix(".tmp.wav").replace(path)
            y, _ = sf.read(path)
            dur = len(y) / SR
            print(f"  {name}: acelerado {tempo:.2f}x (mantendo o tom)")
        durations[name] = round(dur, 3)
        print(f"{name:8s} {durations[name]:5.2f}s  peak {20*np.log10(np.max(np.abs(y))+1e-9):5.1f} dB")

    # validação: cada fala precisa caber antes do próximo reveal
    slots = {f"q{q['index']:02d}": q for q in QUESTIONS}
    for name, q in slots.items():
        start = q["start"] + 3
        limit = (q["revealStart"] - start) / 30
        flag = "ok " if durations[name] <= limit else "passa do reveal"
        print(f"  {name} vo {durations[name]:4.2f}s / {limit:4.2f}s ate o reveal  {flag}")

    for t in TRANSITIONS:
        name = f"t{t['levelId']}"
        if name in durations:
            limit = (t["frames"] - 2) / 30
            flag = "ok " if durations[name] <= limit else "passa da chamada"
            print(f"  {name} vo {durations[name]:4.2f}s / {limit:4.2f}s da chamada  {flag}")

    (VO / "durations.json").write_text(json.dumps(durations, indent=2))
    print("\nok ->", CLIPS)


if __name__ == "__main__":
    main()
