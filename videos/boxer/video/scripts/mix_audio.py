"""Mixagem final do vídeo da Lua: narração + efeitos + trilha com ducking, mixada por amostra.

Lê os mesmos cues usados no preview do Remotion (src/data/scenes.ts e src/data/vo.json) e grava
public/audio/mix.wav (48 kHz estéreo) com:
  - narração nos tempos REAIS (utils/timing.ts: FIRST_VO, GAPS) e volumes dos cues;
  - efeitos de cada cena nos frames locais dos cues;
  - trilha (music.wav) a 0,34 com ducking para 0,12 sob a voz;
  - fade final e loudness alvo de -14 LUFS (medido depois com ffmpeg loudnorm).

Uso (na raiz de videos/lua/video): python scripts/mix_audio.py
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

try:
    import imageio_ffmpeg

    FF = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:
    FF = "ffmpeg"

SR = 48000
ROOT = Path.cwd()
AUDIO = ROOT / "public" / "audio"
OUT = AUDIO / "mix.wav"

FPS = 30
FIRST_VO = 0.40
LEAD = 0.22
GAPS = [0.5, 0.26, 0.26, 0.3]

MUSIC_BASE = 0.34
MUSIC_DUCKED = 0.10
RAMP = 10 / FPS  # frames -> segundos

VO_GAIN = 1.0


def load(path: Path, channels: int = 1) -> np.ndarray:
    raw = subprocess.run(
        [FF, "-v", "error", "-i", str(path), "-ac", str(channels), "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    x = np.frombuffer(raw, dtype=np.float32).copy()
    return x.reshape(-1, channels) if channels > 1 else x


def parse_scenes():
    """Extrai dos dados de cena os sfx (arquivo, frame local, volume) por cena e as durações."""
    src = (ROOT / "src/data/scenes.ts").read_text(encoding="utf-8")
    # durações das cenas vêm do vo.json (a mesma conta de utils/timing.ts)
    vo = json.loads((ROOT / "src/data/vo.json").read_text(encoding="utf-8"))
    keys = ["s1", "s2", "s3", "s4", "s5"]
    starts, t = [], FIRST_VO
    for i, k in enumerate(keys):
        starts.append(t)
        t += vo[k]["seconds"] + (GAPS[i] if i < len(GAPS) else 0)

    def f(sec: float) -> int:
        return int(round(sec * FPS))

    scene_from = [0] + [f(starts[i] - LEAD) for i in range(1, len(keys))]
    scene_len = [scene_from[i + 1] - scene_from[i] for i in range(len(keys) - 1)] + [300 - scene_from[-1]]

    # sfx(...) por cena: pega cada bloco de audioCues e avalia o "at" (W("sX", n) ou número)
    blocks = re.findall(r"audioCues: \[(.*?)\],", src, flags=re.S)
    cues = []
    for i, block in enumerate(blocks):
        for name, at_expr, vol in re.findall(r'sfx\("([^"]+)",\s*((?:W\("[^"]+",\s*\d+\))|(?:[\d.]+)),\s*([0-9.]+)\)', block):
            m = re.match(r'\s*W\("(s\d)",\s*(\d+)\)', at_expr)
            if m:
                k = keys.index(m.group(1))
                words = vo[m.group(1)]["words"]
                idx = min(int(m.group(2)), len(words) - 1)
                t_abs = starts[k] + words[idx]["start"]
                at = f(t_abs) - scene_from[i]
            else:
                at = int(round(float(at_expr)))
            cues.append((name, at, float(vol), scene_from[i]))
    return vo, keys, starts, scene_from, scene_len, cues


def main() -> None:
    vo, keys, starts, scene_from, scene_len, cues = parse_scenes()
    n = int(300 / FPS * SR)
    mix = np.zeros((n, 2), dtype=np.float32)

    def add(sig: np.ndarray, at_sec: float, gain: float) -> None:
        i = int(round(at_sec * SR))
        if i >= n or i + len(sig) <= 0:
            return
        j0 = max(0, i)
        s0 = j0 - i
        m = min(len(sig) - s0, n - j0)
        if m <= 0:
            return
        chunk = sig[s0 : s0 + m] * gain
        if sig.ndim == 2:
            mix[j0 : j0 + m] += chunk
        else:
            mix[j0 : j0 + m, 0] += chunk
            mix[j0 : j0 + m, 1] += chunk

    # 1) narração
    for k in keys:
        add(load(AUDIO / "vo" / f"{k}.wav"), starts[keys.index(k)], VO_GAIN)

    # 2) efeitos (frames locais -> absolutos)
    for name, at_local, vol, from_frame in cues:
        p = AUDIO / "sfx" / f"{name}.wav"
        if not p.exists():
            print("sfx ausente:", p)
            continue
        add(load(p), (from_frame + at_local) / FPS, vol)

    # 3) trilha com ducking sob a voz
    music = load(AUDIO / "music.wav", channels=2)
    m = np.zeros((n, 2), dtype=np.float32)
    m[: min(len(music), n)] = music[: min(len(music), n)]
    duck = np.zeros(n, dtype=np.float32)
    for k in keys:
        s = int(starts[keys.index(k)] * SR)
        e = int((starts[keys.index(k)] + vo[k]["seconds"]) * SR)
        r = int(RAMP * SR)
        idx = np.arange(max(0, s - r), min(n, e + 2 * r))
        for i in idx:
            d_in = np.clip((i - (s - r)) / r, 0, 1)
            d_out = np.clip(((e + 2 * r) - i) / (2 * r), 0, 1)
            duck[i] = max(duck[i], min(d_in, d_out))
    env = MUSIC_BASE - (MUSIC_BASE - MUSIC_DUCKED) * duck
    fade = np.clip((n - np.arange(n)) / (0.5 * SR), 0, 1) * np.clip(np.arange(n) / (0.2 * SR), 0, 1)
    m *= (env * fade)[:, None]
    mix += m

    # 4) normalização de pico (o loudnorm do ffmpeg ajusta o LUFS na conversão final)
    peak = float(np.max(np.abs(mix)))
    if peak > 0.95:
        mix *= 0.95 / peak
    print(f"mix: {n / SR:.2f}s  pico {peak:.2f}")

    raw = mix.astype(np.float32).tobytes()
    subprocess.run(
        [FF, "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", str(OUT)],
        input=raw,
        check=True,
    )
    print("->", OUT)


if __name__ == "__main__":
    main()
