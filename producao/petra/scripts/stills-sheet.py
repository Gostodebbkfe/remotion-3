"""Folha de contato dos stills de out/stills (uso: HOME=/home/user python3 scripts/stills-sheet.py saida.png f1 f2 ...)."""
import sys
from PIL import Image, ImageDraw
name, frames = sys.argv[1], [int(x) for x in sys.argv[2:]]
cols = 4 if len(frames) > 6 else 3
w = 360
h = int(w * 1920 / 1080)
rows = (len(frames) + cols - 1) // cols
S = Image.new("RGB", (cols * w, rows * (h + 22)), (20, 20, 20))
d = ImageDraw.Draw(S)
for i, f in enumerate(frames):
    try:
        im = Image.open(f"out/stills/f{f:04d}.png").convert("RGB").resize((w, h), Image.LANCZOS)
    except FileNotFoundError:
        continue
    x, y = (i % cols) * w, (i // cols) * (h + 22)
    S.paste(im, (x, y + 22))
    d.text((x + 4, y + 4), f"f{f} = {f / 30:.2f}s", fill=(255, 255, 0))
S.save(name)
print(name, S.size)
