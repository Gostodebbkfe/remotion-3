"""Recorta as imagens geradas em raw/ (fundo branco liso) e grava PNGs com alfa em public/sprites/.

Mesma lógica do extract-sprites.py: flood fill a partir das bordas, maior componente conectado,
poda da sombra clara embaixo e suavização de borda.
"""

import os

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

RAW = "raw"
OUT = "public/sprites"

# (arquivo de origem, arquivo de saída, limiar de fundo, min_area)
ITEMS = [
    ("girl-naughty.png", "girl-naughty.png", 18, 400),
    ("coal.png", "coal.png", 16, 400),
    ("toy-teddy.png", "toy-teddy.png", 16, 300),
    ("toy-car.png", "toy-car.png", 16, 300),
    ("toy-ball.png", "toy-ball.png", 16, 300),
]


def background_mask(rgb: np.ndarray, tol: float) -> np.ndarray:
    bright = rgb.min(axis=2) > (238 - tol)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    return bright & (sat < 32)


def alpha_from_floodfill(rgb: np.ndarray, tol: float) -> np.ndarray:
    bg = background_mask(rgb, tol)
    labels, n = ndimage.label(bg)
    if n == 0:
        return np.ones(rgb.shape[:2], dtype=np.float32)
    border = set(labels[0, :]) | set(labels[-1, :]) | set(labels[:, 0]) | set(labels[:, -1])
    border.discard(0)
    outside = np.isin(labels, list(border))
    alpha = np.where(outside, 0.0, 1.0).astype(np.float32)
    return ndimage.gaussian_filter(alpha, 0.8)


def keep_main(alpha: np.ndarray, min_area: int) -> np.ndarray:
    labels, n = ndimage.label(alpha > 0.5)
    if n == 0:
        return alpha
    sizes = ndimage.sum(alpha > 0.5, labels, range(1, n + 1))
    out = np.zeros_like(alpha)
    for i, size in enumerate(sizes, start=1):
        if size >= min_area:
            out[labels == i] = alpha[labels == i]
    return out


def trim_shadow(alpha: np.ndarray, rgb: np.ndarray) -> np.ndarray:
    """remove a sombra cinza clara sob o objeto (só quando ela está solta embaixo)."""
    mean = rgb.mean(axis=2)
    solid = (alpha > 0.5) & (mean < 150)
    rows = np.where(solid.sum(axis=1) > 3)[0]
    if len(rows) == 0:
        return alpha
    out = alpha.copy()
    out[rows.max() + 2 :, :] = 0.0
    return out



def drop_white_fringe(alpha: np.ndarray, rgb: np.ndarray) -> np.ndarray:
    """apaga o halo/sombra branca em volta do objeto (o fundo da imagem gerada)."""
    mean = rgb.mean(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    bright = (mean > 196) & (sat < 42)
    near_bg = ndimage.binary_dilation(alpha < 0.5, iterations=5)
    out = alpha.copy()
    out[bright & near_bg] = 0.0
    return ndimage.gaussian_filter(out, 0.7)


def soften(alpha: np.ndarray) -> np.ndarray:
    core = ndimage.binary_erosion(alpha > 0.5, iterations=1)
    out = np.where(core, alpha, 0.0)
    out = ndimage.gaussian_filter(out, 1.0)
    out[out < 0.16] = 0.0
    return out.astype(np.float32)


def main() -> None:
    for src, dst, tol, min_area in ITEMS:
        img = Image.open(os.path.join(RAW, src)).convert("RGB")
        rgb = np.asarray(img).astype(np.float32)
        alpha = keep_main(alpha_from_floodfill(rgb, tol), min_area)
        alpha = trim_shadow(alpha, rgb)
        alpha = drop_white_fringe(alpha, rgb)
        alpha = soften(alpha)

        ys, xs = np.where(alpha > 0.5)
        pad = 3
        y0, y1 = max(0, ys.min() - pad), min(rgb.shape[0], ys.max() + 1 + pad)
        x0, x1 = max(0, xs.min() - pad), min(rgb.shape[1], xs.max() + 1 + pad)
        a = (np.clip(alpha[y0:y1, x0:x1], 0, 1) * 255).astype(np.uint8)
        c = rgb[y0:y1, x0:x1].astype(np.uint8)
        out = Image.fromarray(np.dstack([c, a]), "RGBA")
        # amplia só o que vai aparecer grande (garota e brinquedos)
        if out.width < 900:
            out = out.resize((out.width * 2, out.height * 2), Image.LANCZOS)
            out = out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
        out.save(os.path.join(OUT, dst))
        print(f"{dst:20s} {out.width}x{out.height}")


if __name__ == "__main__":
    main()
