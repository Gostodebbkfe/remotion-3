import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COMIC, halftone, printGrain} from '../comic';
import {Palette} from '../theme';

/** Linhas de velocidade radiais (traço de tinta). */
const Rays: React.FC<{count: number; color: string; opacity: number}> = ({count, color, opacity}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, opacity}}>
    {Array.from({length: count}).map((_, i) => {
      const a = (i / count) * Math.PI * 2;
      const cx = 540;
      const cy = 760;
      const r0 = 470 + (i % 3) * 40;
      const r1 = 1500;
      return (
        <line
          key={i}
          x1={cx + Math.cos(a) * r0}
          y1={cy + Math.sin(a) * r0}
          x2={cx + Math.cos(a) * r1}
          y2={cy + Math.sin(a) * r1}
          stroke={color}
          strokeWidth={i % 4 === 0 ? 5 : 3}
        />
      );
    })}
  </svg>
);

/**
 * Fundo de revista antiga: papel amarelado, painel chapado com borda de tinta,
 * meio-tom (Ben-Day) e linhas de velocidade.
 */
export const Background: React.FC<{
  palette: Palette;
  burst?: number;
  speed?: number;
}> = ({palette, burst = 0, speed = 0.22}) => {
  const frame = useCurrentFrame();
  const rot = frame * speed;
  const pulse = 1 + Math.sin(frame / 7.2) * 0.003 + burst * 0.02;

  return (
    <AbsoluteFill style={{background: palette.base, overflow: 'hidden'}}>
      {/* bloco de cor chapada no alto (atrás do título) */}
      <div
        style={{
          position: 'absolute',
          left: -60,
          right: -60,
          top: -40,
          height: 470,
          background: palette.deep,
          transform: `rotate(-1.4deg)`,
          boxShadow: `inset 0 -9px 0 ${COMIC.ink}`,
        }}
      >
        <div style={halftone('rgba(23,19,15,0.22)', 14, 0.3)} />
      </div>

      {/* bloco chapado no rodapé */}
      <div
        style={{
          position: 'absolute',
          left: -60,
          right: -60,
          bottom: -30,
          height: 260,
          background: palette.deep,
          transform: 'rotate(1deg)',
          opacity: 0.22,
          boxShadow: `inset 0 8px 0 ${COMIC.ink}`,
        }}
      />

      {/* linhas de velocidade girando bem devagar */}
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${rot}deg) scale(${1.02 * pulse})`}}>
        <Rays count={54} color="rgba(23,19,15,0.30)" opacity={0.55} />
      </div>

      {/* círculo chapado atrás do cartão */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 454,
          top: 716 - 454,
          width: 908,
          height: 908,
          borderRadius: '50%',
          background: palette.glow,
          border: `7px solid rgba(23,19,15,0.22)`,
          boxShadow: `0 14px 0 rgba(23,19,15,0.10)`,
        }}
      >
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', ...halftone(palette.dot, 20, 0.34)}} />
      </div>

      {/* meio-tom geral */}
      <AbsoluteFill style={{...halftone('rgba(23,19,15,0.10)', 22, 0.3)}} />

      {/* grão de papel-jornal */}
      <AbsoluteFill style={{...printGrain(0.55)}} />

      {/* moldura de painel */}
      <div
        style={{
          position: 'absolute',
          inset: 14,
          border: `9px solid ${COMIC.ink}`,
          boxShadow: `inset 0 0 0 4px rgba(251,241,220,0.5)`,
          pointerEvents: 'none',
        }}
      />

      {/* vinheta de impressão */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 86% 66% at 50% 46%, rgba(60,40,20,0) 54%, rgba(60,40,20,0.22) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
