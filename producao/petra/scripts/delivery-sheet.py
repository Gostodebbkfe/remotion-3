"""Folha de contato da entrega: quadros extraídos do MP4 FINAL (não dos stills), nos cortes reais e nos
momentos-chave de cada cena, com rótulo de tempo/cena.

Uso (na raiz do projeto):
    HOME=/home/user python3 scripts/delivery-sheet.py out/petra.mp4 out/petra-sheet.png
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

# cortes REAIS v4 (src/data/scenes.ts com vo.json da voice-04; frames 390 · 828 · 1522 · 2084 · 2629 · 2951 · 3350 → 3720)
CUTS = [390, 828, 1522, 2084, 2629, 2951, 3350]
SCENES = ["1 gancho", "2 rota", "3 água", "4 Tesouro", "5 cidade", "6 escala", "7 terremoto", "8 hoje"]
# quadros-chave: Siq · Tesouro · COMO? · caravana · vale · chuva · represa · canal · cisternas · parede lisa · fachada entalhada · urna ·
# Qasr · teatro · rua · pins 800 · Túmulos Reais · Mosteiro · terremoto · QASR DESABA · TEATRO DESABA · RUA DESABA · INTACTAS ·
# esvazia · hoje · trincheira (médio · close · planta) · Wadi Musa · fecho   (v3: closes da S7 e da S8 alinhados às palavras)
KEY = [120, 300, 372, 560, 700, 800, 900, 1000, 1100, 1200, 1300, 1420, 1480, 1560, 1700, 1800, 1950, 2050, 2150, 2250, 2400, 2550,
       2700, 2850, 2920, 3000, 3080, 3150, 3250, 3320, 3400, 3450, 3500, 3600, 3700]


def scene_of(f: int) -> str:
    i = sum(1 for c in CUTS if f >= c)
    return SCENES[i]


frames = KEY + CUTS
# cache por MP4: se o vídeo mudou (mtime/tamanho), descarta os quadros antigos — senão a folha sai com frames do render anterior
_sig = f"{mp4.stat().st_mtime_ns}:{mp4.stat().st_size}"
_stamp = SHEET / ".stamp"
if SHEET.exists() and (not _stamp.exists() or _stamp.read_text() != _sig):
    shutil.rmtree(SHEET)
SHEET.mkdir(parents=True, exist_ok=True)
_stamp.write_text(_sig)
for f in sorted(set(frames)):
    png = SHEET / f"f{f:04d}.png"
    if png.exists():
        continue
    subprocess.run([FFMPEG, "-loglevel", "error", "-y", "-ss", f"{f / 30:.3f}", "-i", str(mp4), "-frames:v", "1", str(png)], check=True)

order = sorted(set(frames), key=lambda f: (0 if f in KEY else 1, f if f in KEY else 0))
w = 270
h = int(w * 1920 / 1080)
cols = 6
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
