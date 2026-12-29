"""Prepara o bed musical do vídeo a partir do MP3 do Google Drive.

Entrada:  google_drive/audio 2.mp3   (108,5 s, 44,1 kHz estéreo, ~202 kb/s — "audio 2" da
                                     pasta do usuário no Drive)
Saída:    public/audio/music.wav     (90 s, 48 kHz estéreo, fade-in 0,6 s, fade-out 2,4 s)

O arquivo é baixado pelo conector do Drive (não versionado: google_drive/ está no
.gitignore). O ffmpeg usado é o do pacote do Remotion, que NÃO tem o filtro afade — por
isso os fades são aplicados em numpy, como no restante do pipeline.

Uso:
    python scripts/prepare_bed.py
"""

import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT.parent.parent / "google_drive" / "audio 2.mp3"
OUT = ROOT / "public" / "audio" / "music.wav"
FFMPEG = ROOT / "node_modules" / "@remotion" / "compositor-linux-x64-gnu" / "ffmpeg"

SECONDS = 90.0
SR = 48000
FADE_IN = 0.6
FADE_OUT = 2.4
PEAK_CAP = 0.89


def main() -> int:
    if not SRC.exists():
        print(f"!! falta o MP3 do Drive em {SRC}")
        return 1
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        subprocess.run([str(FFMPEG), "-v", "error", "-y", "-i", str(SRC), "-t", str(SECONDS), "-ar", str(SR), "-ac", "2", tmp.name], check=True)
        x, sr = sf.read(tmp.name, dtype="float32", always_2d=True)
    n = x.shape[0]
    fi, fo = int(FADE_IN * sr), int(FADE_OUT * sr)
    x[:fi] *= np.linspace(0, 1, fi)[:, None]
    x[n - fo :] *= np.linspace(1, 0, fo)[:, None]
    peak = float(np.max(np.abs(x)))
    if peak > PEAK_CAP:
        x *= PEAK_CAP / peak
    OUT.parent.mkdir(parents=True, exist_ok=True)
    sf.write(OUT, x, sr, subtype="PCM_16")

    mono = x.mean(axis=1)
    rms = 20 * np.log10(max(1e-9, float(np.sqrt(np.mean(mono**2)))))
    print(f"bed: {n / sr:.2f} s · {sr} Hz · pico {peak:.2f} · RMS {rms:.1f} dBFS")
    print(f"-> {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
