import React from 'react';
import {staticFile} from 'remotion';

/** Paleta de revista antiga: papel amarelado, tinta preta, cores chapadas e gastas. */
export const COMIC = {
  ink: '#171310',
  paper: '#EFE1C1',
  paperLight: '#FAF0D8',
  paperDeep: '#DCC9A4',
  red: '#C43A2B',
  redDeep: '#8E2618',
  mustard: '#E0A32B',
  mustardDeep: '#B47A15',
  teal: '#2C6C6B',
  tealDeep: '#1B4A49',
  blue: '#35507E',
  blueDeep: '#223655',
  green: '#2F7A4A',
  greenDeep: '#1E5231',
  cream: '#FBF1DC',
};

/** Meio-tom de impressão (Ben-Day dots). */
export const halftone = (color = 'rgba(23,19,15,0.16)', size = 18, dot = 0.34): React.CSSProperties => ({
  position: 'absolute',
  inset: 0,
  backgroundImage: `radial-gradient(circle at center, ${color} ${size * dot}px, transparent ${size * dot + 0.7}px)`,
  backgroundSize: `${size}px ${size}px`,
  pointerEvents: 'none',
});

/** Grão de papel-jornal por cima de tudo. */
export const printGrain = (opacity = 0.5): React.CSSProperties => ({
  position: 'absolute',
  inset: 0,
  backgroundImage: `url(${staticFile('print/grain.png')})`,
  backgroundSize: '340px 340px',
  mixBlendMode: 'multiply',
  opacity,
  pointerEvents: 'none',
});

/** Sombra chapada de revista (sem blur), como tinta deslocada no registro. */
export const comicShadow = (x = 0, y = 10, color = COMIC.ink) => `${x}px ${y}px 0 ${color}`;

/** Painel de quadrinhos: cor chapada, borda grossa de tinta e sombra dura. */
export const Panel: React.FC<{
  w: number;
  h: number;
  tone: string;
  border?: number;
  shadow?: number;
  dots?: number;
  dotsColor?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({w, h, tone, border = 7, shadow = 10, dots = 0.22, dotsColor = 'rgba(23,19,15,0.16)', style, children}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: w,
      height: h,
      background: tone,
      border: `${border}px solid ${COMIC.ink}`,
      boxShadow: shadow ? comicShadow(0, shadow) : undefined,
      boxSizing: 'border-box',
      overflow: 'hidden',
      ...style,
    }}
  >
    <div style={halftone(dotsColor, 16, 0.32)} />
    <div style={{position: 'absolute', inset: 0}}>{children}</div>
  </div>
);
