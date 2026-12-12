import {Palette} from './theme';

export const LAYOUT = {
  logoTop: 20,
  pills: {top: 218, height: 76, sideX: 78, gap: 24},
  category: {top: 304, height: 70},
  card: {left: 78, top: 340, width: 924, height: 430, radius: 46, border: 11},
  mascot: {left: 0, top: 712, width: 384},
  timer: {cx: 540, cy: 1056, size: 400},
  answer: {cx: 664, cy: 1056, width: 636, height: 300},
  dots: {top: 1372, size: 46, gap: 15},
  score: {top: 1462},
  chips: {top: 1560},
  progress: {top: 1522, width: 812, height: 56},
  footer: {top: 1730},
};

export const CATEGORY_COLORS: Record<string, string> = {
  'CURIOSIDADES': '#E2231A',
  'ANIMAIS': '#15A64A',
  'CORPO HUMANO': '#C2185B',
  'CARROS': '#1565C0',
  'PORTUGUÊS': '#7A1BB8',
  'GEOMETRIA': '#0F7B6C',
  'MATEMÁTICA': '#1B5FD9',
  'ASTRONOMIA': '#F07C00',
  'BIOLOGIA': '#0E7A2E',
};

export const categoryColor = (c: string) => CATEGORY_COLORS[c] ?? '#1B5FD9';

export type LevelPalette = Palette;
