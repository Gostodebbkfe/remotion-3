"""
Remove o fundo magenta (#FF00FF) dos sprites do Senku e recorta no bounding box.

O gerador entrega o personagem sobre magenta chapado. Fazemos:
  1. alpha a partir de  min(R,B) - G  (magenta tem G baixíssimo)
  2. "unmix" nas bordas (pixels semitransparentes são uma mistura com magenta)
  3. despill: garante G >= min(R,B) na franja
  4. recorte no bbox + padding, salvando PNG RGBA
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "mascot"
NAMES = ["base", "shout", "laugh", "shock", "grin"]

LO, HI = 18.0, 78.0  # faixa de alpha


def key(path: Path) -> Image.Image:
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    magenta = np.minimum(r, b) - g  # alto onde é fundo
    alpha = np.clip((HI - magenta) / (HI - LO), 0.0, 1.0)

    # unmix: P = alpha*C + (1-alpha)*magenta  ->  C = (P - (1-alpha)*M) / alpha
    al = alpha[..., None]
    bg = np.array([255.0, 0.0, 255.0], dtype=np.float32)
    safe = np.maximum(al, 0.02)
    color = (a - (1.0 - al) * bg) / safe
    # despill de magenta: verde não pode ficar abaixo do mínimo entre R e B
    color[..., 1] = np.maximum(color[..., 1], np.minimum(color[..., 0], color[..., 2]) - 2.0)
    color = np.clip(color, 0.0, 255.0)

    out = np.dstack([color, alpha * 255.0]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def main() -> None:
    for name in NAMES:
        src = SRC / f"{name}.png"
        img = key(src)
        bbox = img.split()[-1].point(lambda v: 255 if v > 12 else 0).getbbox()
        if bbox:
            pad = 6
            bbox = (
                max(0, bbox[0] - pad),
                max(0, bbox[1] - pad),
                min(img.width, bbox[2] + pad),
                min(img.height, bbox[3] + pad),
            )
            img = img.crop(bbox)
        img.save(SRC / f"{name}.png")
        print(f"{name}: {img.size[0]}x{img.size[1]}  {src.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
