import React from 'react';
import {staticFile} from 'remotion';

/** Paleta de papel: creme, kraft, terracota, mostarda, sálvia e azul empoeirado. */
export const PAPER = {
  ink: '#3B2A1C',
  inkSoft: 'rgba(59,42,28,0.66)',
  cream: '#F1DFC0',
  creamDeep: '#E3CBA4',
  creamLight: '#FAF0DA',
  card: '#FFFBF0',
  cardWarm: '#FCF2DD',
  red: '#C9482F',
  redDeep: '#A23420',
  mustard: '#E9A93C',
  mustardDeep: '#C0821C',
  teal: '#2F7D74',
  tealDeep: '#1F5B54',
  blue: '#48688F',
  blueDeep: '#31496A',
  green: '#3F8A4C',
  greenDeep: '#2A5F33',
  shadow: 'rgba(84,52,24,0.26)',
  shadowSoft: 'rgba(84,52,24,0.16)',
};

/** PRNG determinístico (mulberry32). */
export const rand = (seed: number) => {
  let t = seed + 0x6d2b79f5;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * Retângulo "recortado à mão": as bordas tremem alguns pixels, como tesoura em papel.
 * Retorna um path SVG fechado em coordenadas locais (0..w, 0..h).
 */
export const cutRect = (w: number, h: number, seed = 1, amp = 5, step = 34): string => {
  const r = rand(seed);
  const j = () => (r() * 2 - 1) * amp;
  const pts: Array<[number, number]> = [];

  for (let x = 0; x < w; x += step) pts.push([x, j()]);
  pts.push([w, j()]);
  for (let y = 0; y < h; y += step) pts.push([w + j(), y]);
  pts.push([w + j(), h]);
  for (let x = w; x > 0; x -= step) pts.push([x, h + j()]);
  pts.push([0, h + j()]);
  for (let y = h; y > 0; y -= step) pts.push([j(), y]);
  pts.push([j(), 0]);

  return `M ${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')} Z`;
};

const grainSize = 320;
export const paperGrain = (opacity = 0.85): React.CSSProperties => ({
  position: 'absolute',
  inset: 0,
  backgroundImage: `url(${staticFile('paper/grain.png')})`,
  backgroundSize: `${grainSize}px ${grainSize}px`,
  mixBlendMode: 'soft-light',
  opacity,
  pointerEvents: 'none',
});

/** Retângulo de papel recortado, com camada de baixo e sombra projetada. */
export const Paper: React.FC<{
  w: number;
  h: number;
  tone: string;
  seed?: number;
  amp?: number;
  step?: number;
  radiusHint?: number;
  under?: string;
  underOff?: [number, number];
  underSeed?: number;
  depth?: number;
  soft?: number;
  grain?: number;
  edge?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({
  w,
  h,
  tone,
  seed = 1,
  amp = 5,
  step = 34,
  under,
  underOff = [12, 16],
  underSeed,
  depth = 16,
  soft = 30,
  grain = 0.34,
  edge = 0.26,
  style,
  children,
}) => {
  const path = cutRect(w, h, seed, amp, step);
  const filter = [
    depth ? `drop-shadow(0 ${depth}px 0 ${PAPER.shadow})` : null,
    soft ? `drop-shadow(0 ${Math.round(soft * 0.7)}px ${soft}px ${PAPER.shadowSoft})` : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, ...style}}>
      {under ? (
        <div
          style={{
            position: 'absolute',
            left: underOff[0],
            top: underOff[1],
            width: w,
            height: h,
            background: under,
            clipPath: `path('${cutRect(w, h, (underSeed ?? seed) + 37, amp + 2, step)}')`,
            filter: `drop-shadow(0 ${depth}px 0 ${PAPER.shadow})`,
          }}
        />
      ) : null}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: tone,
          clipPath: `path('${path}')`,
          filter,
        }}
      >
        <div style={paperGrain(grain)} />
        {edge ? (
          <div
            style={{
              position: 'absolute',
              inset: 3,
              clipPath: `path('${cutRect(w - 6, h - 6, seed + 5, amp * 0.7, step)}')`,
              boxShadow: `inset 0 0 0 2px rgba(255,255,255,${edge})`,
            }}
          />
        ) : null}
      </div>

      <div style={{position: 'absolute', inset: 0}}>{children}</div>
    </div>
  );
};

/** Fita adesiva (washi tape) — papel translúcido colado na borda. */
export const Tape: React.FC<{
  w: number;
  h: number;
  tone?: string;
  seed?: number;
  rotate?: number;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({w, h, tone = PAPER.mustard, seed = 3, rotate = -6, opacity = 0.72, style}) => (
  <div
    style={{
      position: 'absolute',
      width: w,
      height: h,
      background: tone,
      clipPath: `path('${cutRect(w, h, seed, 2.4, 12)}')`,
      transform: `rotate(${rotate}deg)`,
      opacity,
      boxShadow: `0 2px 6px ${PAPER.shadowSoft}`,
      ...style,
    }}
  >
    <div style={paperGrain(0.3)} />
  </div>
);

/** Sombra de "papel empilhado" para textos e ícones. */
export const paperShadow = (depth = 8, blur = 10) =>
  `drop-shadow(0 ${depth}px 0 ${PAPER.shadow}) drop-shadow(0 ${blur}px ${blur}px ${PAPER.shadowSoft})`;
