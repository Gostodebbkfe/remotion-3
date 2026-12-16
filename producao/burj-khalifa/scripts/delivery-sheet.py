"""Folha de contato da entrega: quadros extraídos do MP4 FINAL (não dos stills), nos cortes reais e nos
momentos-chave de cada cena, com rótulo de tempo/cena.

Uso (na raiz do projeto):
    HOME=/home/user python3 scripts/delivery-sheet.py out/taj.mp4 out/taj-sheet.png
Os quadros vão para out/sheet/fNNNN.png (ffmpeg -ss t -i mp4 -frames:v 1).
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
from PIL import Image, ImageDraw

FFMPEG = shutil.which("ffmpeg") or (imageio_ffmpeg.get_ffmpeg_exe() if imageio_ffmpeg else None)
if not FFMPEG:
    raise SystemExit("ffmpeg não encontrado no PATH e imageio-ffmpeg indisponível")
ROOT = Path(__file__).resolve().parent.parent
mp4, out = Path(sys.argv[1]), Path(sys.argv[2])
SHEET = ROOT / "out" / "sheet"
SHEET.mkdir(parents=True, exist_ok=True)

# cortes REAIS (src/data/scenes.ts com vo.json da voice-04; frames 365 · 696 · 1066 · 1414 · 1746 · 2024 · 2350 → 2700)
CUTS = [365, 696, 1066, 1414, 1746, 2024, 2350]
SCENES = ["1 gancho", "2 1631", "3 fundação", "4 mármore", "5 detalhe", "6 jardim", "7 de pé", "8 hoje"]
# quadros-chave: rio · régua 73 m · COMO? · terreno vazio · selo 1631 · local da obra · corte do solo · poços · terraço · pedestal ·
# mapa Makrana · rampa · núcleo de tijolo · seção (revestimento) · portal · pietra dura · caligrafia · minaretes · charbagh ·
# espelho d'água · mesquita/jawab · simetria · raio-x do domo · duas cascas · inclinação · terremoto · túmulo fica · hoje ·
# amarelado · lama de argila · 1983 · visitas · AGORA VOCÊ SABE
# v2: enchente · terremoto/poeira · poluição · Shah Jahan apontando · pedra de prova · faixas do terraço · pedreira · rampa
# crescendo · elefante na rampa
KEY = [20, 100, 200, 222, 255, 284, 330, 360, 470, 563, 640, 740, 860, 920, 1012, 1100, 1180, 1250, 1300, 1390, 1500, 1560, 1650,
       1720, 1800, 1900, 2000, 2010, 2060, 2180, 2250, 2330, 2420, 2520, 2600, 2680, 2690]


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
