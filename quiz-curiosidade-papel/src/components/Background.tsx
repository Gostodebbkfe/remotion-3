import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {PAPER, paperGrain, rand} from '../paper';
import {Palette} from '../theme';

/** Pétala de papel: triângulo comprido saindo do centro. */
const wedge = (angle: number, spread: number, radius: number, seed: number) => {
  const r = rand(seed);
  const a0 = (angle - spread / 2) * (Math.PI / 180);
  const a1 = (angle + spread / 2) * (Math.PI / 180);
  const tip = radius * (0.96 + r() * 0.08);
  const p0 = [Math.cos(a0) * tip, Math.sin(a0) * tip];
  const p1 = [Math.cos(a1) * tip, Math.sin(a1) * tip];
  const mid = [(a0 + a1) / 2, (angle + 90) * (Math.PI / 180)];
  const bulge = radius * 0.06 * (r() - 0.5);
  const pm = [Math.cos((a0 + a1) / 2) * (tip + bulge), Math.sin((a0 + a1) / 2) * (tip + bulge)];
  void mid;
  return `M 0 0 L ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L ${pm[0].toFixed(1)} ${pm[1].toFixed(1)} L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Z`;
};

/**
 * Fundo "paper cutout": folha creme, pétalas de papel recortado girando devagar,
 * círculo de papel atrás do cartão, grão de fibra e vinheta de kraft.
 */
export const Background: React.FC<{
  palette: Palette;
  burst?: number;
  speed?: number;
}> = ({palette, burst = 0, speed = 0.32}) => {
  const frame = useCurrentFrame();
  const rot = frame * speed;
  const pulse = 1 + Math.sin(frame / 7.2) * 0.004 + burst * 0.03;

  const petals = Array.from({length: 14}).map((_, i) => {
    const angle = (360 / 14) * i + 8;
    return {
      key: i,
      d: wedge(angle, 360 / 14, 1900, 11 + i * 7),
      tone: i % 3 === 0 ? '#FDF7E9' : i % 3 === 1 ? '#EFD9B2' : '#F6E7CB',
      opacity: i % 3 === 1 ? 0.75 : 0.95,
    };
  });

  return (
    <AbsoluteFill style={{background: palette.base, overflow: 'hidden'}}>
      {/* pétalas de papel */}
      <svg
        width={1080}
        height={1920}
        viewBox="-540 -760 1080 1920"
        style={{
          position: 'absolute',
          left: 540,
          top: 760,
          transform: `rotate(${rot}deg) scale(${1.02 * pulse})`,
          filter: `drop-shadow(0 22px 0 rgba(120,80,40,0.09)) drop-shadow(0 34px 26px rgba(120,80,40,0.13))`,
        }}
      >
        {petals.map((p) => (
          <path key={p.key} d={p.d} fill={p.tone} opacity={p.opacity} />
        ))}
      </svg>

      {/* pétalas coloridas de destaque */}
      <svg
        width={1080}
        height={1920}
        viewBox="-540 -760 1080 1920"
        style={{
          position: 'absolute',
          left: 540,
          top: 760,
          transform: `rotate(${-rot * 0.45 + 13}deg) scale(${1.04 * pulse})`,
          opacity: 0.5,
        }}
      >
        {[24, 128, 214, 300].map((angle, i) => (
          <path
            key={angle}
            d={wedge(angle, 12, 1900, 91 + i * 13)}
            fill={i % 2 === 0 ? palette.ray : PAPER.creamLight}
            opacity={i % 2 === 0 ? 0.22 : 0.65}
          />
        ))}
      </svg>

      {/* círculo de papel atrás do cartão */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 432,
          top: 706 - 432,
          width: 864,
          height: 864,
          borderRadius: '50%',
          background: '#FFF8E6',
          boxShadow: `0 22px 0 rgba(120,80,40,0.07), 0 40px 60px rgba(120,80,40,0.10)`,
        }}
      />

      {/* faixa de papel kraft no rodapé (borda rasgada) */}
      <svg
        width={1200}
        height={220}
        viewBox="0 0 1200 220"
        style={{position: 'absolute', left: -60, bottom: -60, opacity: 0.5}}
      >
        <path
          d={(() => {
            const r = rand(77);
            const pts: string[] = [];
            for (let x = 0; x <= 1200; x += 40) pts.push(`${x} ${10 + r() * 16}`);
            return `M 0 220 L ${pts.join(' L ')} L 1200 220 Z`;
          })()}
          fill={palette.deep}
        />
      </svg>

      {/* grão de fibra em toda a folha */}
      <AbsoluteFill style={{...paperGrain(0.9)}} />

      {/* vinheta de papel queimado nas bordas */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 85% 64% at 50% 44%, rgba(84,52,24,0) 52%, rgba(84,52,24,0.14) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
