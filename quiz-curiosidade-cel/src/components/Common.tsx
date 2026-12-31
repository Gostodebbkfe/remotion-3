import React from 'react';
import {FONT_DISPLAY, FONT_LABEL} from '../fonts';
import {INK} from '../theme';

/** Texto com contorno grosso de verdade (stroke atrás + preenchimento na frente). */
export const StrokedText: React.FC<{
  children: React.ReactNode;
  size: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  fontFamily?: string;
  letterSpacing?: number;
  style?: React.CSSProperties;
  nowrap?: boolean;
}> = ({
  children,
  size,
  fill,
  stroke = INK,
  strokeWidth = 8,
  fontFamily = FONT_DISPLAY,
  letterSpacing = 0,
  style,
  nowrap = true,
}) => {
  const base: React.CSSProperties = {
    fontFamily,
    fontSize: size,
    lineHeight: 1.04,
    letterSpacing,
    whiteSpace: nowrap ? 'nowrap' : undefined,
    display: 'inline-block',
    textAlign: 'center',
  };
  return (
    <span style={{position: 'relative', display: 'inline-block', ...style}}>
      <span
        aria-hidden
        style={{
          ...base,
          position: 'absolute',
          left: 0,
          top: 0,
          color: stroke,
          WebkitTextStroke: `${strokeWidth * 2}px ${stroke}`,
          WebkitTextFillColor: stroke,
        }}
      >
        {children}
      </span>
      <span style={{...base, position: 'relative', color: fill, WebkitTextFillColor: fill}}>
        {children}
      </span>
    </span>
  );
};

export const Pill: React.FC<{
  children: React.ReactNode;
  bg: string;
  color?: string;
  size?: number;
  height?: number;
  border?: string;
  borderWidth?: number;
  radius?: number;
  padding?: string;
  letterSpacing?: number;
  fontFamily?: string;
  depth?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  bg,
  color = '#FFF8E4',
  size = 40,
  height = 74,
  border = INK,
  borderWidth = 6,
  radius = 14,
  padding = '0 30px',
  letterSpacing = 0.5,
  fontFamily = FONT_DISPLAY,
  depth = 8,
  style,
}) => {
  const vb = `0 0 100 ${height}`;
  const cut = radius;
  const d = `M ${cut} 0 L ${100 - cut} 0 L 100 ${cut} L 100 ${height - cut} L ${100 - cut} ${height} L ${cut} ${height} L 0 ${height - cut} L 0 ${cut} Z`;
  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height,
        padding,
        ...style,
      }}
    >
      <svg
        viewBox={vb}
        preserveAspectRatio="none"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}}
      >
        {depth ? <path d={d} transform={`translate(0 ${depth})`} fill="rgba(16,26,44,0.30)" /> : null}
        <path d={d} fill={bg} stroke={border} strokeWidth={borderWidth} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <path d={`M ${cut + 4} ${2} L ${100 - cut - 4} ${2} L ${100 - 4} ${cut + 2} L ${100 - 4} ${height * 0.45} L ${cut + 4} ${height * 0.45} L ${4} ${cut + 2} Z`} fill="rgba(255,255,255,0.22)" />
      </svg>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          color,
          fontFamily,
          fontSize: size,
          lineHeight: 1,
          letterSpacing,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const Label: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  weight?: number;
  style?: React.CSSProperties;
}> = ({children, size = 30, color = INK, weight = 900, style}) => (
  <div
    style={{
      fontFamily: FONT_LABEL,
      fontWeight: weight,
      fontSize: size,
      color,
      lineHeight: 1.1,
      letterSpacing: 0.4,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Estrela/explosão de quadrinhos em SVG. */
export const makeBurst = (points: number, rOuter: number, rInner: number, seed = 0): string => {
  const pts: string[] = [];
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? rOuter * (1 + Math.sin(i * 1.7 + seed) * 0.05) : rInner;
    const a = i * step - Math.PI / 2;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
};

/* ---------------- Ícones (SVG, traço grosso, estilo sticker) ---------------- */

export const FlaskIcon: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 120, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <defs>
      <linearGradient id="flaskLiq" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#63D8FF" />
        <stop offset="100%" stopColor="#0E6BD8" />
      </linearGradient>
    </defs>
    <path
      d="M38 12 h24 v26 l16 34 a12 12 0 0 1 -11 17 H33 a12 12 0 0 1 -11 -17 l16 -34 z"
      fill="#FFFFFF"
      stroke={INK}
      strokeWidth="6"
      strokeLinejoin="round"
    />
    <path d="M27 62 h46 l7 15 a9 9 0 0 1 -8 12 H28 a9 9 0 0 1 -8 -12 z" fill="url(#flaskLiq)" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
    <rect x="34" y="7" width="32" height="10" rx="5" fill="#E8F6FF" stroke={INK} strokeWidth="6" />
    <circle cx="41" cy="76" r="4" fill="#BDF0FF" opacity="0.9" />
    <circle cx="56" cy="82" r="3" fill="#BDF0FF" opacity="0.9" />
  </svg>
);

export const AtomIcon: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 120, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <g fill="none" stroke={INK} strokeWidth="6">
      <ellipse cx="50" cy="50" rx="40" ry="16" />
      <ellipse cx="50" cy="50" rx="40" ry="16" transform="rotate(60 50 50)" />
      <ellipse cx="50" cy="50" rx="40" ry="16" transform="rotate(120 50 50)" />
    </g>
    <circle cx="50" cy="50" r="10" fill="#FFC300" stroke={INK} strokeWidth="5" />
  </svg>
);

export const TrophyIcon: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 120, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <defs>
      <linearGradient id="gold" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#FFE873" />
        <stop offset="55%" stopColor="#FFC300" />
        <stop offset="100%" stopColor="#E08A00" />
      </linearGradient>
    </defs>
    <path d="M26 14 h48 v20 a24 24 0 0 1 -48 0 z" fill="url(#gold)" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
    <path d="M26 18 h-9 a5 5 0 0 0 -5 5 v5 a14 14 0 0 0 14 14" fill="none" stroke={INK} strokeWidth="6" />
    <path d="M74 18 h9 a5 5 0 0 1 5 5 v5 a14 14 0 0 1 -14 14" fill="none" stroke={INK} strokeWidth="6" />
    <path d="M46 54 h8 v14 h-8 z" fill="#E08A00" stroke={INK} strokeWidth="5" />
    <path d="M32 78 h36 a6 6 0 0 1 6 6 v4 H26 v-4 a6 6 0 0 1 6 -6 z" fill="url(#gold)" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
    <path d="M40 26 l4 -6 l4 6 l-4 6 z" fill="#FFF6C4" opacity="0.9" />
  </svg>
);

export const CheckIcon: React.FC<{size?: number; color?: string; stroke?: string}> = ({size = 40, color = '#fff', stroke = INK}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M16 54 l22 22 l46 -50" fill="none" stroke={stroke} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 54 l22 22 l46 -50" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const RefreshIcon: React.FC<{size?: number; color?: string}> = ({size = 40, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path
      d="M78 50 a28 28 0 1 1 -10 -21"
      fill="none"
      stroke={INK}
      strokeWidth="20"
      strokeLinecap="round"
    />
    <path d="M78 50 a28 28 0 1 1 -10 -21" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" />
    <path d="M64 12 l18 16 l-20 12 z" fill={color} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
  </svg>
);

export const BoltIcon: React.FC<{size?: number; color?: string}> = ({size = 40, color = '#FFC300'}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M56 6 L24 56 h20 l-6 38 l34 -52 H52 z" fill={color} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
  </svg>
);
