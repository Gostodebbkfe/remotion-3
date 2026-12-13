import React from 'react';
import {Img, spring, staticFile, useVideoConfig} from 'remotion';
import {COLORS, INK} from '../theme';
import {Expr} from './Header';

const RING = 14; // moldura dourada
const OUTLINE = 7; // contorno preto

/** Mascote em emblema circular: a arte do GIF dentro de um anel dourado. */
export const Globe: React.FC<{
  expr: Expr;
  exprSince: number;
  frame: number;
  left?: number;
  bottom?: number;
  size?: number;
  rotate?: number;
}> = ({expr, exprSince, frame, left = -20, bottom = 320, size = 470, rotate = 0}) => {
  const {fps} = useVideoConfig();
  const bob = Math.sin(frame / 16) * 8 + Math.sin(frame / 39) * 5;
  const sway = Math.sin(frame / 24) * 2;
  const punch = spring({frame: frame - exprSince, fps, config: {damping: 9, mass: 0.35, stiffness: 210}});
  const s = 0.94 + 0.06 * punch;
  const total = size + (RING + OUTLINE) * 2;

  return (
    <div
      style={{
        position: 'absolute',
        left,
        bottom,
        width: total,
        height: total,
        transform: `translateY(${bob}px) rotate(${sway + rotate}deg) scale(${s})`,
        transformOrigin: '50% 80%',
      }}
    >
      {/* sombra no chão */}
      <div
        style={{
          position: 'absolute',
          left: '8%',
          right: '8%',
          bottom: -22,
          height: 46,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(60,10,0,0.4) 0%, rgba(60,10,0,0) 72%)',
        }}
      />
      <div
        style={{
          width: total,
          height: total,
          boxSizing: 'border-box',
          borderRadius: '50%',
          border: `${RING}px solid ${COLORS.gold}`,
          boxShadow: `0 0 0 ${OUTLINE}px ${INK}, inset 0 0 0 ${OUTLINE}px ${INK}, 0 16px 0 rgba(60,10,0,0.22)`,
          overflow: 'hidden',
          background: '#F26B12',
          position: 'relative',
        }}
      >
        <Img
          src={staticFile(`mascot2/${expr}.png`)}
          style={{
            position: 'absolute',
            left: -RING - OUTLINE,
            top: -RING - OUTLINE,
            width: total,
            height: total,
            objectFit: 'cover',
          }}
        />
        {/* brilho de vidro no topo */}
        <div
          style={{
            position: 'absolute',
            left: '12%',
            right: '22%',
            top: '6%',
            height: '26%',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 70%)',
          }}
        />
      </div>
    </div>
  );
};
