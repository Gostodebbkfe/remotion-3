import {Easing, interpolate, spring} from 'remotion';

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Tinta de papel: marrom-escuro em vez de preto puro. */
export const INK = '#3B2A1C';
export const WHITE = '#FFFCF3';

/** Paleta "paper cutout": creme, kraft, terracota, mostarda, sálvia e azul empoeirado. */
export const COLORS = {
  ink: INK,
  white: WHITE,
  yellow: '#E9A93C',
  yellowDeep: '#C0821C',
  gold: '#E9A93C',
  goldDeep: '#C0821C',
  green: '#3F8A4C',
  greenDark: '#2A5F33',
  red: '#C9482F',
  redDark: '#A23420',
  blue: '#48688F',
  blueDark: '#31496A',
  navy: '#2C3E57',
  purple: '#6D5A8C',
  pink: '#C4577F',
  orange: '#D97A34',
  orangeDeep: '#B4482C',
};

export type Palette = {
  base: string;
  deep: string;
  ray: string;
  dot: string;
  glow: string;
};

/** Tons de papel por nível (o fundo clareia, o papel esquenta). */
export const PALETTES: Record<number, Palette> = {
  1: {base: '#F4E4C7', deep: '#E7CFA6', ray: '#E9A93C', dot: 'rgba(90,58,28,0.10)', glow: 'rgba(255,251,240,0.85)'},
  2: {base: '#F2DEBE', deep: '#E2C79B', ray: '#D97A34', dot: 'rgba(90,50,20,0.11)', glow: 'rgba(255,247,232,0.85)'},
  3: {base: '#EFD9B6', deep: '#DCC092', ray: '#C9482F', dot: 'rgba(80,42,16,0.12)', glow: 'rgba(255,244,226,0.85)'},
  4: {base: '#F6E8CE', deep: '#EAD3AC', ray: '#E9A93C', dot: 'rgba(90,58,28,0.10)', glow: 'rgba(255,252,244,0.9)'},
};

export const paletteFor = (level: number): Palette => PALETTES[level] ?? PALETTES[1];

/** Sombra de contorno falso (8 direções) — mais barato que SVG e fica nítido. */
export const outline = (px: number, color = INK): string => {
  const d = px;
  return [
    `-${d}px 0 0 ${color}`,
    `${d}px 0 0 ${color}`,
    `0 -${d}px 0 ${color}`,
    `0 ${d}px 0 ${color}`,
    `-${d}px -${d}px 0 ${color}`,
    `${d}px -${d}px 0 ${color}`,
    `-${d}px ${d}px 0 ${color}`,
    `${d}px ${d}px 0 ${color}`,
  ].join(', ');
};

/** Entrada elástica. */
export const pop = (frame: number, start: number, fps: number, config = {damping: 11, mass: 0.5, stiffness: 140}) =>
  spring({frame: frame - start, fps, config});

/** Entrada com "snap" rápido (0 -> 1 em n frames). */
export const snap = (frame: number, start: number, duration: number, easing = Easing.out(Easing.back(1.7))) =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** Saída seco. */
export const fadeOut = (frame: number, start: number, duration: number) =>
  1 - interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t, 0, 1);

/** Fonte por comprimento do texto — mantém tudo legível no cartão. */
export const questionFontSize = (text: string): number => {
  const n = text.length;
  if (n <= 12) return 128;
  if (n <= 16) return 116;
  if (n <= 20) return 100;
  if (n <= 26) return 88;
  if (n <= 32) return 78;
  return 70;
};
