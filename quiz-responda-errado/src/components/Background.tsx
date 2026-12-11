import React from 'react';
import {AbsoluteFill, random, staticFile, useCurrentFrame} from 'remotion';
import {theme} from '../theme';

const hexToRgba = (hex: string, a: number) => {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
};

export const Background: React.FC<{accent: string; intensity?: number}> = ({
  accent,
  intensity = 1,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  const blobA = {
    x: Math.sin(t * 0.42) * 90,
    y: Math.cos(t * 0.31) * 120,
    s: 1 + Math.sin(t * 0.23) * 0.07,
  };
  const blobB = {
    x: Math.cos(t * 0.27) * 130,
    y: Math.sin(t * 0.36) * 90,
    s: 1 + Math.cos(t * 0.19) * 0.05,
  };

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(165deg, ${theme.bg0} 0%, ${theme.bg1} 48%, ${theme.bg2} 100%)`,
      }}
    >
      {/* aurora */}
      <div
        style={{
          position: 'absolute',
          width: 1150,
          height: 1150,
          left: -220 + blobA.x,
          top: 40 + blobA.y,
          transform: `scale(${blobA.s})`,
          background: `radial-gradient(circle at 50% 50%, ${hexToRgba(accent, 0.4 * intensity)} 0%, ${hexToRgba(accent, 0.1 * intensity)} 38%, transparent 68%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 1250,
          height: 1250,
          right: -360 + blobB.x,
          bottom: -180 + blobB.y,
          transform: `scale(${blobB.s})`,
          background: `radial-gradient(circle at 50% 50%, ${hexToRgba(theme.green, 0.22 * intensity)} 0%, transparent 62%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          left: 420,
          top: 1180,
          background: `radial-gradient(circle at 50% 50%, ${hexToRgba('#FF2E88', 0.2 * intensity)} 0%, transparent 62%)`,
        }}
      />

      {/* grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.055) 1px, transparent 1px)',
          backgroundSize: '84px 84px',
          maskImage:
            'radial-gradient(ellipse 78% 62% at 50% 42%, rgba(0,0,0,0.9) 0%, transparent 82%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 78% 62% at 50% 42%, rgba(0,0,0,0.9) 0%, transparent 82%)',
        }}
      />

      {/* feixe de luz diagonal */}
      <div
        style={{
          position: 'absolute',
          width: 2800,
          height: 420,
          left: -800,
          top: 620 + Math.sin(t * 0.5) * 30,
          transform: 'rotate(-24deg)',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 45%, rgba(255,255,255,0.02) 60%, transparent 100%)',
        }}
      />

      {/* vinheta */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 72% 58% at 50% 42%, transparent 40%, rgba(0,0,0,0.62) 100%)',
        }}
      />

      {/* grão */}
      <div
        style={{
          position: 'absolute',
          inset: -40,
          backgroundImage: `url(${staticFile('images/noise.png')})`,
          backgroundSize: '256px 256px',
          opacity: 0.07,
          transform: `translate(${random(`gx${Math.floor(frame / 2)}`) * 30 - 15}px, ${
            random(`gy${Math.floor(frame / 2)}`) * 30 - 15
          }px)`,
        }}
      />
    </AbsoluteFill>
  );
};
