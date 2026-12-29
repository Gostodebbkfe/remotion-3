"""Máster de áudio do MP4 final: leva a mixagem a −14 LUFS / −1,5 dBTP sem tocar no vídeo.

Por que não usar só `loudnorm`: medido no arquivo renderizado, a mixagem tem picos de fala
perto de 0 dBFS e pausas 10-13 dB mais baixas. Um ganho linear para chegar a −14 LUFS
estouraria o teto de true peak, e o `loudnorm` em modo linear simplesmente recusa o ganho
(entrega ~−18 LUFS). Aqui o ganho é aplicado e um limitador com lookahead seguro segura os
picos em −1,5 dBTP, então a entrega fica de fato no padrão de Shorts/Reels.

Uso:
    python scripts/master.py out/internet-raw.mp4 out/internet.mp4
"""

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = str(ROOT / "node_modules" / "@remotion" / "compositor-linux-x64-gnu" / "ffmpeg")
TARGET_I = -14.0
CEILING_DB = -1.5
SR = 48000


def measure(path: Path) -> float:
    out = subprocess.run(
        [FFMPEG, "-hide_banner", "-nostats", "-i", str(path), "-vn", "-af", f"loudnorm=I={TARGET_I}:TP={CEILING_DB}:print_format=json", "-f", "null", "-"],
        capture_output=True,
        text=True,
    ).stderr
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", out, re.S)
    return float(json.loads(m.group(0))["input_i"])


def limit(x: np.ndarray, ceiling: float) -> np.ndarray:
    """Limitador de picos: envelope mínimo com lookahead de 5 ms + conferência final."""
    from scipy.ndimage import minimum_filter1d

    absx = np.abs(x).max(axis=1) if x.ndim > 1 else np.abs(x)
    target = np.minimum(1.0, ceiling / np.maximum(absx, 1e-9)).astype(np.float32)
    # mínimo numa janela = o ganho já caiu antes de o pico chegar (lookahead)
    env = minimum_filter1d(target, size=max(3, int(0.005 * SR)), mode="nearest")
    y = x * (env[:, None] if x.ndim > 1 else env)
    worst = float(np.max(np.abs(y)))
    if worst > ceiling:
        y *= ceiling / worst
    return y


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__)
        return 1
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "audio.wav"
        subprocess.run([FFMPEG, "-v", "error", "-y", "-i", str(src), "-vn", "-ar", str(SR), "-ac", "2", "-f", "wav", str(wav)], check=True)
        data, sr = sf.read(wav, dtype="float32", always_2d=True)
        measured = measure(wav)
        gain_db = TARGET_I - measured
        print(f"medido {measured:.2f} LUFS · ganho {gain_db:+.2f} dB")
        x = data * (10 ** (gain_db / 20))
        x = limit(x, 10 ** (CEILING_DB / 20))
        out_wav = Path(tmp) / "master.wav"
        sf.write(out_wav, x, sr, subtype="PCM_24")
        final = measure(out_wav)
        peak = 20 * np.log10(max(1e-9, float(np.max(np.abs(x)))))
        print(f"máster {final:.2f} LUFS · pico {peak:.2f} dBFS")
        subprocess.run(
            [FFMPEG, "-v", "error", "-y", "-i", str(src), "-i", str(out_wav), "-map", "0:v", "-map", "1:a",
             "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", str(SR), "-shortest", "-movflags", "+faststart", str(dst)],
            check=True,
        )
    print("ok:", dst)
    return 0


if __name__ == "__main__":
    sys.exit(main())
