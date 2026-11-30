"""Recorta os elementos do layout (personagem, expressoes, poses) do PNG original,
remove o fundo creme da folha de personagem e grava PNGs com alfa em public/sprites/."""

import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC = "assets/layout-natal.png"
OUT = "public/sprites"

# regiao generosa (x0, y0, x1, y1) dentro do layout 1536x1024
REGIONS = {
    "santa-frente": (28, 30, 222, 378),
    "santa-lado": (220, 30, 344, 378),
    "santa-costas": (345, 28, 489, 378),
    "santa-34": (488, 25, 632, 380),
    "face-feliz": (672, 66, 772, 180),
    "face-surpreso": (770, 64, 862, 178),
    "pose-acenando": (884, 50, 1024, 258),
    "pose-presente": (1057, 62, 1174, 250),
    "pose-saco": (1172, 60, 1350, 256),
    "pose-pulando": (1066, 274, 1206, 408),
}


def background_mask(rgb: np.ndarray) -> np.ndarray:
    """pixels parecidos com o creme da folha (inclui brancos do gorro/barba)."""
    bg = np.array([246.0, 241.0, 232.0])
    dist = np.linalg.norm(rgb.astype(np.float32) - bg, axis=2)
    saturation = rgb.max(axis=2) - rgb.min(axis=2)
    bright = rgb.mean(axis=2) > 205
    return (dist < 30) & (saturation < 26) & bright


def alpha_from_floodfill(rgb: np.ndarray) -> np.ndarray:
    """fundo = componente de cor de fundo conectado a borda do recorte.
    Partes claras internas (barba, gorro) continuam opacas."""
    bg_mask = background_mask(rgb)
    labels, n = ndimage.label(bg_mask)
    if n == 0:
        return np.ones(rgb.shape[:2], dtype=np.float32)
    border_labels = set(labels[0, :]) | set(labels[-1, :]) | set(labels[:, 0]) | set(labels[:, -1])
    border_labels.discard(0)
    outside = np.isin(labels, list(border_labels))
    alpha = np.where(outside, 0.0, 1.0).astype(np.float32)
    # suaviza a borda do recorte
    alpha = ndimage.gaussian_filter(alpha, 0.8)
    alpha[alpha < 0.12] = 0.0
    return alpha


def keep_main_blob(alpha: np.ndarray) -> np.ndarray:
    """mantem apenas o maior componente conectado (descarta vizinhos e rotulos)."""
    mask = alpha > 0.5
    labels, n = ndimage.label(mask)
    if n <= 1:
        return alpha
    sizes = ndimage.sum(mask, labels, range(1, n + 1))
    keep = int(np.argmax(sizes)) + 1
    out = np.where(labels == keep, alpha, 0.0).astype(np.float32)
    return out



def drop_floor_shadow(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    """a folha tem uma sombra clara sob os pes; remove tudo abaixo do ultimo
    pixel realmente escuro/colorido (sola da bota)."""
    mean = rgb.mean(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    solid = (alpha > 0.5) & ((mean < 120) | (sat > 45))
    rows = np.where(solid.sum(axis=1) > 3)[0]
    if len(rows) == 0:
        return alpha
    last = rows.max()
    out = alpha.copy()
    out[last + 2:, :] = 0.0
    return out



def drop_shadow_fringe(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    """dissolve a sombra clara da folha em volta das botas (fica um halo branco)."""
    mean = rgb.mean(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    solid = (alpha > 0.5) & ((mean < 120) | (sat > 45))
    rows = np.where(solid.sum(axis=1) > 3)[0]
    if len(rows) == 0:
        return alpha
    y0 = max(0, rows.max() - 52)
    bright = (mean > 192) & (sat < 34)
    near_bg = ndimage.binary_dilation(alpha < 0.5, iterations=4)
    kill = bright & near_bg
    kill[:y0, :] = False
    out = alpha.copy()
    out[kill] = 0.0
    return out



def remove_specks(alpha: np.ndarray, min_area: int = 90) -> np.ndarray:
    """apaga restos isolados da folha (pedacos de cartao, bordas de outros quadros)."""
    labels, n = ndimage.label(alpha > 0.5)
    if n == 0:
        return alpha
    sizes = ndimage.sum(alpha > 0.5, labels, range(1, n + 1))
    out = alpha.copy()
    for i, size in enumerate(sizes, start=1):
        if size < min_area:
            out[labels == i] = 0.0
    return out


def soften_edges(alpha: np.ndarray) -> np.ndarray:
    """encolhe 1px e suaviza para eliminar halo branco da folha."""
    core = ndimage.binary_erosion(alpha > 0.5, iterations=1)
    out = np.where(core, alpha, 0.0)
    out = ndimage.gaussian_filter(out, 1.1)
    out[out < 0.16] = 0.0
    return out.astype(np.float32)


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    base = Image.open(SRC).convert("RGB")
    for name, (x0, y0, x1, y1) in REGIONS.items():
        crop = base.crop((x0, y0, x1, y1))
        rgb = np.asarray(crop).astype(np.float32)
        alpha = keep_main_blob(alpha_from_floodfill(rgb))
        alpha = drop_floor_shadow(rgb, alpha)
        alpha = drop_shadow_fringe(rgb, alpha)
        alpha = remove_specks(alpha)
        alpha = soften_edges(alpha)

        ys, xs = np.where(alpha > 0.5)
        if len(xs) == 0:
            print("vazio:", name)
            continue
        pad = 4
        bx0 = max(0, xs.min() - pad)
        by0 = max(0, ys.min() - pad)
        bx1 = min(rgb.shape[1], xs.max() + 1 + pad)
        by1 = min(rgb.shape[0], ys.max() + 1 + pad)

        alpha_u8 = (np.clip(alpha[by0:by1, bx0:bx1], 0, 1) * 255.0).astype(np.uint8)
        rgb_u8 = rgb[by0:by1, bx0:bx1].astype(np.uint8)
        img = Image.fromarray(np.dstack([rgb_u8, alpha_u8]), "RGBA")
        # 2x + nitidez: o desenho sera ampliado no video
        img = img.resize((img.width * 2, img.height * 2), Image.LANCZOS)
        img = img.filter(ImageFilter.UnsharpMask(radius=1.4, percent=70, threshold=2))
        img.save(os.path.join(OUT, f"{name}.png"))
        print(f"{name:16s} {img.width}x{img.height}")


if __name__ == "__main__":
    main()
