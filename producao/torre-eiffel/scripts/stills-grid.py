"""Folha de contato dos stills (out/stills/f*.png) → out/stills/sheet.png. Uso: HOME=/home/user python3 scripts/stills-grid.py [cols] [files...]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
d = Path(__file__).resolve().parent.parent / "out" / "stills"
cols = int(sys.argv[1]) if len(sys.argv) > 1 else 4
files = [d / f for f in sys.argv[2:]] if len(sys.argv) > 2 else sorted(d.glob("f*.png"))
ims = [(f, Image.open(f).convert("RGB")) for f in files]
w, h = ims[0][1].size
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w + (cols - 1) * 8, rows * (h + 28) + (rows - 1) * 8), (20, 24, 30))
dr = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(ims):
    x = (i % cols) * (w + 8); y = (i // cols) * (h + 36)
    sheet.paste(im, (x, y + 28))
    dr.text((x + 6, y + 6), f.stem, fill=(255, 255, 255))
sheet.save(d / "sheet.png")
print(d / "sheet.png", sheet.size)
