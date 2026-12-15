"""Recorta o mascote (globo) do fundo chroma key verde.

O personagem é azul/verde, então o keying é por DISTÂNCIA da cor-chave (verde puro),
não por canal — assim os continentes e a lupa não somem.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "mascot"
KEY = np.array([9.0, 241.0, 5.0])  # fundo medido nos cantos


def cut(path: Path) -> Image.Image:
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    d = np.linalg.norm(a - KEY, axis=2)

    alpha = np.clip((d - 42.0) / 54.0, 0, 1)  # 42 = dentro do fundo, 96 = sólido

    # despill: tira o verde que vazou nas bordas
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    excesso = np.clip(g - np.maximum(r, b), 0, None)
    borda = (alpha > 0.02) & (alpha < 0.98)
    g2 = g - excesso * np.where(borda, 0.85, 0.25)
    out = np.stack([r, g2, b], axis=2)

    al = Image.fromarray((np.clip(alpha, 0, 1) * 255).astype(np.uint8), "L")
    al = al.filter(ImageFilter.GaussianBlur(1.2))
    rgba = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    rgba.putalpha(al)
    return rgba


def main() -> None:
    for f in sorted(SRC.glob("*.png")):
        if f.name.endswith("-cut.png"):
            continue
        img = cut(f)
        # recorta pelo miolo sólido (alpha de borda suave inflava o bbox)
        solido = img.getchannel("A").point(lambda v: 255 if v > 90 else 0)
        box = solido.getbbox()
        if box:
            img = img.crop(box)
        dst = f.with_name(f.stem + "-cut.png")
        img.save(dst)
        w, h = img.size
        print(f"{dst.name}: {w}x{h}  ({img.getchannel('A').getextrema()})")


if __name__ == "__main__":
    main()
