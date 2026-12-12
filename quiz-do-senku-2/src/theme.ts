import {Easing, interpolate, spring} from 'remotion';

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export const INK = '#12100E';
export const WHITE = '#FFFFFF';

export const COLORS = {
  ink: INK,
  white: WHITE,
  yellow: '#FFC300',
  yellowDeep: '#FF9A00',
  green: '#25C24A',
  greenDark: '#0E7A2E',
  red: '#E2231A',
  redDark: '#9E0F0A',
  blue: '#1B5FD9',
  blueDark: '#0B2F73',
  navy: '#0B2545',
  purple: '#7A1BB8',
  pink: '#FF2FA8',
};

export type Palette = {
  base: string;
  deep: string;
  ray: string;
  dot: string;
  glow: string;
};

export const PALETTES: Record<number, Palette> = {
  1: {base: '#FFCB1F', deep: '#FF7A00', ray: '#FFE07A', dot: 'rgba(186,74,0,0.30)', glow: 'rgba(255,240,180,0.55)'},
  2: {base: '#FF8A1B', deep: '#D81D18', ray: '#FFC24D', dot: 'rgba(120,20,0,0.32)', glow: 'rgba(255,200,140,0.45)'},
  3: {base: '#FF3FA4', deep: '#6E18AE', ray: '#FF8ACB', dot: 'rgba(70,0,80,0.32)', glow: 'rgba(255,150,220,0.45)'},
  4: {base: '#FF2FA8', deep: '#B00C7A', ray: '#FF86C8', dot: 'rgba(90,0,60,0.30)', glow: 'rgba(255,170,225,0.5)'},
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
