"""Sonda de piscar (QC): quadros consecutivos [f0, f1] do MP4, decodificados em sequência (índice exato), com a diferença
entre cada par e uma imagem com 3 quadros + diff ampliado do recorte pedido.

Uso (na raiz do projeto):  HOME=/home/user python3 scripts/flicker-probe.py out/taj.mp4 858 861 [x0 y0 x1 y1]
Saída: out/stills/flicker-<f0>.png e, por par, a contagem de pixels que mudam mais que 48 (soma RGB) e voltam ao valor
original dois quadros depois (piscar verdadeiro A→B→A).
"""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

try:
    import imageio_ffmpeg
except ModuleNotFoundError:  # ambiente com ffmpeg de sistema não precisa do wheel
    imageio_ffmpeg = None
import numpy as np
from PIL import Image, ImageDraw

FFMPEG = shutil.which("ffmpeg") or (imageio_ffmpeg.get_ffmpeg_exe() if imageio_ffmpeg else None)
if not FFMPEG:
    raise SystemExit("ffmpeg não encontrado no PATH e imageio-ffmpeg indisponível")
ROOT = Path(__file__).resolve().parent.parent
mp4, f0, f1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
crop = tuple(int(v) for v in sys.argv[4:8]) if len(sys.argv) >= 8 else (0, 350, 1080, 1300)  # x0 y0 x1 y1
W, H = 1080, 1920
r = subprocess.run(
    [FFMPEG, "-v", "error", "-i", str(ROOT / mp4 if not Path(mp4).is_absolute() else mp4), "-vf", f"select='between(n,{f0},{f1})'",
     "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
    capture_output=True, check=True,
).stdout
fr = np.frombuffer(r, dtype=np.uint8).reshape(-1, H, W, 3)
print(f"quadros {f0}–{f1}: {len(fr)} decodificados · recorte {crop}")
x0, y0, x1, y1 = crop
for i in range(1, len(fr)):
    d = np.abs(fr[i].astype(np.int16) - fr[i - 1].astype(np.int16)).sum(axis=2)[y0:y1, x0:x1]
    line = f"  f{f0 + i - 1}→f{f0 + i}: média {d.mean():5.2f} · px>48 {(d > 48).sum():7d} · px>120 {(d > 120).sum():6d}"
    if i >= 2:
        d2 = np.abs(fr[i].astype(np.int16) - fr[i - 2].astype(np.int16)).sum(axis=2)[y0:y1, x0:x1]
        line += f" · piscando (A→B→A) {int(((d > 48) & (d2 < 16)).sum()):7d}"
    print(line)
# imagem: 3 primeiros quadros do recorte + diff do 1º par
tiles = [Image.fromarray(fr[i][y0:y1, x0:x1]) for i in range(min(3, len(fr)))]
d = np.abs(fr[1].astype(np.int16) - fr[0].astype(np.int16)).sum(axis=2)[y0:y1, x0:x1]
tiles.append(Image.fromarray(np.clip(d * 2, 0, 255).astype(np.uint8)).convert("RGB"))
tw = 540; th = int(tw * (y1 - y0) / (x1 - x0))
sheet = Image.new("RGB", (len(tiles) * (tw + 4), th + 22), (12, 14, 20))
dr = ImageDraw.Draw(sheet)
for i, t in enumerate(tiles):
    sheet.paste(t.resize((tw, th)), (i * (tw + 4), 22))
    dr.text((i * (tw + 4) + 4, 4), f"f{f0 + i}" if i < 3 else "diff ×2", fill=(255, 220, 60))
out = ROOT / "out" / "stills" / f"flicker-{f0}.png"
out.parent.mkdir(parents=True, exist_ok=True)
sheet.save(out)
print(out)
