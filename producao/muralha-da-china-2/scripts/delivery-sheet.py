"""Folha de contato da entrega: quadros extraídos do MP4 FINAL (não dos stills), nos cortes reais e nos
momentos-chave de cada cena, com rótulo de tempo/cena.

Uso (na raiz do projeto):
    HOME=/home/user python3 scripts/delivery-sheet.py out/muralha-da-obra.mp4 out/muralha-da-obra-sheet.png
Os quadros vão para out/sheet/fNNNN.png (ffmpeg -ss t -i mp4 -frames:v 1).
"""

from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
from PIL import Image, ImageDraw

FFMPEG = shutil.which("ffmpeg") or imageio_ffmpeg.get_ffmpeg_exe()
ROOT = Path(__file__).resolve().parent.parent
mp4, out = Path(sys.argv[1]), Path(sys.argv[2])
SHEET = ROOT / "out" / "sheet"
SHEET.mkdir(parents=True, exist_ok=True)

CUTS = [259, 583, 862, 1262, 1567, 1914, 2294]
SCENES = ["1 pergunta", "2 estepe", "3 fronteira", "4 Qin", "5 hangtu", "6 Ming", "7 serra", "8 fecho"]
# quadros-chave da v2: gancho (régua) · horda · portão+caravana · ficha Qin · terra socada · formas/pilões · corte+lupa · trilha · fogueira · régua 8.850 · 21 mil · fecho
KEY = [120, 210, 500, 700, 880, 1180, 1450, 1850, 2230, 2500, 2620, 2685]


def scene_of(f: int) -> str:
    i = sum(1 for c in CUTS if f >= c)
    return SCENES[i]


frames = KEY + CUTS
for f in sorted(set(frames)):
    png = SHEET / f"f{f:04d}.png"
    if png.exists():
        continue
    subprocess.run([FFMPEG, "-loglevel", "error", "-y", "-ss", f"{(f + 0.5) / 30:.3f}", "-i", str(mp4), "-frames:v", "1", str(png)], check=True)

order = sorted(set(frames), key=lambda f: (0 if f in KEY else 1, f if f in KEY else 0))
w = 270
h = int(w * 1920 / 1080)
cols = 7
rows = (len(order) + cols - 1) // cols
S = Image.new("RGB", (cols * w + (cols + 1) * 6, rows * (h + 24) + 6), (18, 18, 18))
d = ImageDraw.Draw(S)
for i, f in enumerate(order):
    im = Image.open(SHEET / f"f{f:04d}.png").convert("RGB").resize((w, h), Image.LANCZOS)
    x, y = 6 + (i % cols) * (w + 6), 6 + (i // cols) * (h + 24)
    S.paste(im, (x, y + 20))
    tag = f"f{f} · {f / 30:5.2f}s · {scene_of(f)}"
    d.text((x + 4, y + 4), tag, fill=(255, 220, 60) if f in CUTS else (200, 230, 255))
S.save(out)
print(out, S.size, len(order), "quadros")
