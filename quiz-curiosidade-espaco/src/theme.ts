import {Easing, interpolate, spring} from 'remotion';

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export const INK = '#12100E';
export const WHITE = '#FFFFFF';

export const COLORS = {
  ink: INK,
  white: WHITE,
  yellow: '#FFC61A',
  yellowDeep: '#F2A100',
  gold: '#FFC61A',
  goldDeep: '#D98A00',
  green: '#1FA34A',
  greenDark: '#0C6B2E',
  red: '#E2231A',
  redDark: '#9E0F0A',
  blue: '#1565C0',
  blueDark: '#0B3A82',
  navy: '#0B2545',
  purple: '#7A1BB8',
  pink: '#FF2FA8',
  orange: '#FF7A00',
  orangeDeep: '#E01B0C',
};

export type Palette = {
  base: string;
  deep: string;
  ray: string;
  dot: string;
  glow: string;
};

export const PALETTES: Record<number, Palette> = {
  1: {base: '#FF9A1F', deep: '#E01B0C', ray: '#FFD34D', dot: 'rgba(160,40,0,0.16)', glow: 'rgba(255,220,120,0.55)'},
  2: {base: '#FF8A12', deep: '#CF1206', ray: '#FFC24D', dot: 'rgba(140,25,0,0.18)', glow: 'rgba(255,200,110,0.5)'},
  3: {base: '#F26A0C', deep: '#A80E05', ray: '#FFB43A', dot: 'rgba(110,15,0,0.2)', glow: 'rgba(255,180,90,0.5)'},
  4: {base: '#FFB01F', deep: '#E0240C', ray: '#FFD866', dot: 'rgba(150,40,0,0.16)', glow: 'rgba(255,225,140,0.6)'},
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
