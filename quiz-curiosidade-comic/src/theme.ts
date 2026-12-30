import {Easing, interpolate, spring} from 'remotion';

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Tinta de impressão: preto quente. */
export const INK = '#171310';
export const WHITE = '#FBF1DC';

/** Paleta vintage comic: papel amarelado, vermelho gasto, mostarda, verde-água e azul empoeirado. */
export const COLORS = {
  ink: INK,
  white: WHITE,
  yellow: '#E0A32B',
  yellowDeep: '#B47A15',
  gold: '#E0A32B',
  goldDeep: '#B47A15',
  green: '#2F7A4A',
  greenDark: '#1E5231',
  red: '#C43A2B',
  redDark: '#8E2618',
  blue: '#35507E',
  blueDark: '#223655',
  navy: '#22314A',
  purple: '#6B4E7D',
  pink: '#C05573',
  orange: '#D2733A',
  orangeDeep: '#A8422A',
};

export type Palette = {
  base: string;
  deep: string;
  ray: string;
  dot: string;
  glow: string;
};

/** Cor de destaque do painel por nível. */
export const PALETTES: Record<number, Palette> = {
  1: {base: '#E4D2AE', deep: '#C43A2B', ray: '#E0A32B', dot: 'rgba(23,19,15,0.13)', glow: '#F6EBD2'},
  2: {base: '#E2CFA9', deep: '#2C6C6B', ray: '#C43A2B', dot: 'rgba(23,19,15,0.14)', glow: '#F4E8CC'},
  3: {base: '#DECAA4', deep: '#35507E', ray: '#E0A32B', dot: 'rgba(23,19,15,0.15)', glow: '#F2E5C5'},
  4: {base: '#EFE1C1', deep: '#C43A2B', ray: '#E0A32B', dot: 'rgba(23,19,15,0.12)', glow: '#FBF1DC'},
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
