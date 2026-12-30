"""Prepara os quadros do mascote do GIF como emblemas circulares.

O GIF vem com fundo laranja cozido e o personagem é uma peça de recorte difícil
(anel dourado + globo + rabisco, com o traço preto às vezes fino demais para
servir de barreira de keying). Em vez de arriscar a arte, cada pose é recortada
num círculo que acompanha o anel — o fundo laranja do próprio desenho fica
dentro do emblema, e a moldura dourada é desenhada em cima no componente.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "mascot2"

# 0 pensando · 1 comemorando · 2 susto · 3 piscada/joinha · 4 rindo
NOMES = ["think", "shout", "shock", "wink", "laugh"]

CX, CY, R = 242, 216, 214


def badge(path: Path) -> Image.Image:
    rgb = Image.open(path).convert("RGB")
    side = R * 2
    box = (CX - R, CY - R, CX - R + side, CY - R + side)
    im = rgb.crop(box).convert("RGBA")

    # máscara circular com 1,5 px de suavização
    ss = 4
    mask = Image.new("L", (side * ss, side * ss), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, side * ss - 1, side * ss - 1), fill=255)
    mask = mask.resize((side, side), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6))

    im.putalpha(mask)
    return im


def main() -> None:
    for i, nome in enumerate(NOMES):
        img = badge(SRC / f"g{i}.png")
        dst = SRC / f"{nome}.png"
        img.save(dst)
        print(f"{dst.name}: {img.size}")


if __name__ == "__main__":
    main()
