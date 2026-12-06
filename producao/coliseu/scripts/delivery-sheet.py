"""Folha de contato da entrega: quadros extraídos do MP4 FINAL (não dos stills), nos cortes reais e nos
momentos-chave de cada cena, com rótulo de tempo/cena.

Uso (na raiz do projeto):
    HOME=/home/user python3 scripts/delivery-sheet.py out/coliseu.mp4 out/coliseu-sheet.png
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

# cortes REAIS (src/data/scenes.ts com vo.json; frames 364 · 662 · 1024 · 1355 · 1642 · 1963 · 2377 → 2700)
CUTS = [364, 662, 1024, 1355, 1642, 1963, 2377]
SCENES = ["1 gancho", "2 lago", "3 obra", "4 arcos", "5 velário", "6 hipogeu", "7 ruína", "8 hoje"]
# quadros-chave: régua 48 m · lago + ROMA · anel de concreto 12 m · anel subindo · Tívoli · materiais · 80 arcos ·
# abóbadas · velário · marinheiros · hipogeu · alçapão · leão · terremoto · anel sul caído · palácios · contraforte · hoje
KEY = [300, 420, 582, 760, 815, 1000, 1115, 1242, 1470, 1530, 1800, 1870, 1945, 2170, 2265, 2330, 2370, 2600]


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
