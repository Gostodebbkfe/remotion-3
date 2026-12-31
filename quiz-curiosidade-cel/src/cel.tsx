import React from 'react';

/** Paleta cel shading: cada cor vem em três tons (luz, meio, sombra) + tinta. */
export const CEL = {
  ink: '#101A2C',
  inkSoft: 'rgba(16,26,44,0.7)',
  skyLight: '#A6E0F2',
  skyMid: '#63B9DA',
  skyDeep: '#2F7FA6',
  creamLight: '#FFF8E4',
  creamMid: '#FFE9B8',
  creamDeep: '#E2C78C',
  goldLight: '#FFDE7A',
  goldMid: '#F2A81E',
  goldDeep: '#B97410',
  redLight: '#FF8B6B',
  redMid: '#E23B2E',
  redDeep: '#A5211D',
  tealLight: '#6FEFD2',
  tealMid: '#1FBF9E',
  tealDeep: '#12866E',
  purpleLight: '#C9A6FF',
  purpleMid: '#8B5CF6',
  purpleDeep: '#5B3AA8',
  greenLight: '#9BEFA8',
  greenMid: '#34C759',
  greenDeep: '#1E8A3C',
  magentaMid: '#E0548C',
  magentaDeep: '#9E2D5F',
};


export type Ramp = {light: string; mid: string; deep: string};

export const RAMPS: Record<number, Ramp> = {
  1: {light: CEL.goldLight, mid: CEL.goldMid, deep: CEL.goldDeep},
  2: {light: CEL.tealLight, mid: CEL.tealMid, deep: CEL.tealDeep},
  3: {light: CEL.purpleLight, mid: CEL.purpleMid, deep: CEL.purpleDeep},
  4: {light: CEL.redLight, mid: CEL.redMid, deep: CEL.redDeep},
};

/** PRNG determinístico. */
export const rnd = (seed: number) => {
  let t = seed + 0x9e3779b9;
  return () => {
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Polígono com cantos chanfrados — a base do "low poly". */
export const chamferPath = (w: number, h: number, cut = 22): string =>
  `M ${cut} 0 L ${w - cut} 0 L ${w} ${cut} L ${w} ${h - cut} L ${w - cut} ${h} L ${cut} ${h} L 0 ${h - cut} L 0 ${cut} Z`;

/**
 * Painel "prisma": face plana com chanfros, bisel claro em cima/à esquerda,
 * bisel escuro embaixo/à direita e contorno de tinta — cel shading de 3 tons.
 */
export const Prism: React.FC<{
  w: number;
  h: number;
  ramp: Ramp;
  cut?: number;
  bevel?: number;
  stroke?: number;
  shadow?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({w, h, ramp, cut = 20, bevel = 12, stroke = 6, shadow = 12, style, children}) => {
  const outer = chamferPath(w, h, cut);

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, ...style}}>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {shadow ? (
          <path d={outer} transform={`translate(0 ${shadow + 6})`} fill="rgba(16,26,44,0.22)" />
        ) : null}
        <path d={outer} fill={ramp.mid} stroke={CEL.ink} strokeWidth={stroke} strokeLinejoin="round" />
        {/* bisel de luz (topo/esquerda) */}
        <path
          d={`M 0 ${cut} L ${cut} 0 L ${w - cut} 0 L ${w} ${cut} L ${w - bevel} ${cut + 4} L ${w - cut - 6} ${bevel} L ${cut + 6} ${bevel} L ${bevel} ${cut + 4} Z`}
          fill={ramp.light}
          stroke={CEL.ink}
          strokeWidth={stroke * 0.6}
          strokeLinejoin="round"
          opacity={0.95}
        />
        {/* bisel de sombra (base/direita) */}
        <path
          d={`M ${w} ${h - cut} L ${w - cut} ${h} L ${cut} ${h} L 0 ${h - cut} L ${bevel} ${h - cut - 4} L ${cut + 6} ${h - bevel} L ${w - cut - 6} ${h - bevel} L ${w - bevel} ${h - cut - 4} Z`}
          fill={ramp.deep}
          stroke={CEL.ink}
          strokeWidth={stroke * 0.6}
          strokeLinejoin="round"
          opacity={0.95}
        />
      </svg>
      <div style={{position: 'absolute', inset: 0}}>{children}</div>
    </div>
  );
};

/** Selo hexagonal facetado (letras, ícones, medalhas). */
export const HexBadge: React.FC<{
  size: number;
  ramp: Ramp;
  stroke?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({size, ramp, stroke = 6, style, children}) => {
  const r = size / 2;
  const pts = Array.from({length: 6}).map((_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [r + Math.cos(a) * r, r + Math.sin(a) * r];
  });
  const path = `M ${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')} Z`;
  const facet = `M ${pts.map(([x, y], i) => (i % 2 === 0 ? `${x.toFixed(1)} ${y.toFixed(1)}` : '')).filter(Boolean).join(' L ')} Z`;

  return (
    <div style={{position: 'absolute', width: size, height: size, ...style}}>
      <svg width={size} height={size} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d={path} fill={ramp.mid} stroke={CEL.ink} strokeWidth={stroke} strokeLinejoin="round" />
        <path d={facet} fill={ramp.light} opacity={0.75} />
        <path d={`M ${pts[2][0]} ${pts[2][1]} L ${pts[3][0]} ${pts[3][1]} L ${pts[4][0]} ${pts[4][1]} L ${r} ${r} Z`} fill={ramp.deep} opacity={0.55} />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Triângulos facetados de fundo — o "low poly" do cenário. */
export const FACETS: Array<{points: string; tone: number}> = (() => {
  const r = rnd(11);
  const cols = 6;
  const rows = 10;
  const cw = 1080 / cols;
  const ch = 1920 / rows;
  const out: Array<{points: string; tone: number}> = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const x0 = x * cw;
      const y0 = y * ch;
      const x1 = x0 + cw;
      const y1 = y0 + ch;
      const jx = (r() - 0.5) * cw * 0.35;
      const jy = (r() - 0.5) * ch * 0.35;
      const mx = (x0 + x1) / 2 + jx;
      const my = (y0 + y1) / 2 + jy;
      out.push({points: `${x0} ${y0} ${x1} ${y0} ${mx} ${my}`, tone: Math.floor(r() * 3)});
      out.push({points: `${x1} ${y0} ${x1} ${y1} ${mx} ${my}`, tone: Math.floor(r() * 3)});
      out.push({points: `${x1} ${y1} ${x0} ${y1} ${mx} ${my}`, tone: Math.floor(r() * 3)});
      out.push({points: `${x0} ${y1} ${x0} ${y0} ${mx} ${my}`, tone: Math.floor(r() * 3)});
    }
  }
  return out;
})();

/** Faixa chanfrada (etiquetas, chips, botões) em cel shading. */
export const Band: React.FC<{
  w?: number;
  h: number;
  fill: string;
  strokeWidth?: number;
  cut?: number;
  shadow?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({w, h, fill, strokeWidth = 5, cut = 12, shadow = 7, style, children}) => (
  <div style={{position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: h, ...style}}>
    <svg
      width={w ?? 400}
      height={h + shadow + 4}
      viewBox={`0 0 ${w ?? 400} ${h + shadow + 4}`}
      preserveAspectRatio="none"
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}}
    >
      <path
        d={chamferPath((w ?? 400) - 2, h - 2, cut)}
        transform={`translate(1 ${shadow + 2})`}
        fill="rgba(16,26,44,0.28)"
      />
      <path d={chamferPath((w ?? 400) - 2, h - 2, cut)} transform="translate(1 1)" fill={fill} stroke={CEL.ink} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </svg>
    <div style={{position: 'relative', display: 'flex', alignItems: 'center', height: h}}>{children}</div>
  </div>
);
