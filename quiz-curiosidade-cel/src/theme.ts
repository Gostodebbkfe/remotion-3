import {Easing, interpolate, spring} from 'remotion';

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Tinta do contorno (cel shading). */
export const INK = '#101A2C';
export const WHITE = '#FFF8E4';

export const COLORS = {
  ink: INK,
  white: WHITE,
  yellow: '#F2A81E',
  yellowDeep: '#B97410',
  gold: '#F2A81E',
  goldDeep: '#B97410',
  green: '#34C759',
  greenDark: '#1E8A3C',
  red: '#E23B2E',
  redDark: '#A5211D',
  blue: '#2F7FA6',
  blueDark: '#1D5A78',
  navy: '#101A2C',
  purple: '#8B5CF6',
  pink: '#E0548C',
  orange: '#FF8B6B',
  orangeDeep: '#E23B2E',
};

export type Palette = {
  base: string;
  deep: string;
  ray: string;
  dot: string;
  glow: string;
};

/** Céu low poly por nível (três tons de azul + destaque). */
export const PALETTES: Record<number, Palette> = {
  1: {base: '#A6E0F2', deep: '#2F7FA6', ray: '#F2A81E', dot: 'rgba(16,26,44,0.10)', glow: '#FFF8E4'},
  2: {base: '#9FE3E0', deep: '#1F8A94', ray: '#1FBF9E', dot: 'rgba(16,26,44,0.10)', glow: '#F4FFFB'},
  3: {base: '#C2C8F0', deep: '#4A4E9E', ray: '#8B5CF6', dot: 'rgba(16,26,44,0.10)', glow: '#F6F2FF'},
  4: {base: '#FFD9B8', deep: '#C2503A', ray: '#F2A81E', dot: 'rgba(16,26,44,0.10)', glow: '#FFF8E4'},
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
