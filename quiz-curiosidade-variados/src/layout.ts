import {Palette} from './theme';

export const LAYOUT = {
  logoTop: 10,
  topBar: 318,
  plate: {left: 70, top: 408, width: 940, height: 286},
  options: {left: 470, top: 776, width: 566, row: 150, gap: 32},
  mascot: {left: -46, top: 716, height: 566},
  dots: {top: 1336},
  acertos: {top: 1408},
  footer: {top: 1846},
};

export const CATEGORY_COLORS: Record<string, string> = {
  'CORPO HUMANO': '#C2185B',
  'ÓRGÃOS': '#E2231A',
  'OSSOS': '#8C3D0E',
  'SANGUE': '#B3161C',
};

export const categoryColor = (c: string) => CATEGORY_COLORS[c] ?? '#15A64A';

export type LevelPalette = Palette;
