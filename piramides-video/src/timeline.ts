// Linha do tempo global: 1080×1920 (9:16), 24 fps, 60 s = 1440 quadros.
export const FPS = 24;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_SECONDS = 60;
export const TOTAL_FRAMES = TOTAL_SECONDS * FPS;

/** Segundos → quadro inteiro. */
export const sec = (s: number) => Math.round(s * FPS);

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (u: number) => {
  const x = clamp(u);
  return x * x * (3 - 2 * x);
};
export const easeOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
