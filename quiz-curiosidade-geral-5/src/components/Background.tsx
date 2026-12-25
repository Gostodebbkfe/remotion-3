import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Palette} from '../theme';

const Halftone: React.FC<{color: string; opacity?: number; size?: number}> = ({color, opacity = 0.5, size = 26}) => (
  <AbsoluteFill
    style={{
      backgroundImage: `radial-gradient(circle at center, ${color} ${size * 0.17}px, transparent ${size * 0.19}px)`,
      backgroundSize: `${size}px ${size}px`,
      opacity,
      maskImage: 'radial-gradient(ellipse 88% 62% at 50% 42%, transparent 26%, black 78%)',
      WebkitMaskImage: 'radial-gradient(ellipse 88% 62% at 50% 42%, transparent 26%, black 78%)',
    }}
  />
);

/**
 * Fundo de aplicativo de quiz: raios radiais + meio-tom de quadrinhos.
 * Os raios giram devagar; o miolo fica mais claro para o cartão respirar.
 */
export const Background: React.FC<{
  palette: Palette;
  burst?: number;
  speed?: number;
}> = ({palette, burst = 0, speed = 0.45}) => {
  const frame = useCurrentFrame();
  const rot = frame * speed;
  const pulse = 1 + Math.sin(frame / 7.2) * 0.004 + burst * 0.05;

  return (
    <AbsoluteFill style={{background: palette.deep, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 34%, ${palette.base} 0%, ${palette.deep} 96%)`,
        }}
      />

      {/* raios */}
      <AbsoluteFill
        style={{
          transform: `scale(${1.42 * pulse}) rotate(${rot}deg)`,
          transformOrigin: '50% 38%',
          background: `repeating-conic-gradient(from 0deg at 50% 38%, rgba(255,255,255,0.34) 0deg 6.5deg, rgba(255,255,255,0.02) 6.5deg 13deg)`,
          opacity: 0.9,
        }}
      />
      <AbsoluteFill
        style={{
          transform: `scale(${1.3 * pulse}) rotate(${-rot * 1.7 + 11}deg)`,
          transformOrigin: '50% 44%',
          background: `repeating-conic-gradient(from 0deg at 50% 44%, ${palette.ray} 0deg 3.2deg, rgba(255,255,255,0) 3.2deg 16deg)`,
          opacity: 0.28,
        }}
      />

      {/* halo central atrás do cartão */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 62% 34% at 50% 42%, ${palette.glow} 0%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0) 72%)`,
        }}
      />

      <Halftone color={palette.dot} opacity={0.55} size={28} />

      {/* vinheta */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 78% 60% at 50% 46%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.26) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
