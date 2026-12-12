import React from 'react';
import {Img, spring, staticFile, useVideoConfig} from 'remotion';
import {LAYOUT} from '../layout';

export type Expr = 'base' | 'shout' | 'laugh' | 'shock' | 'grin';

export const Mascot: React.FC<{
  expr: Expr;
  exprSince: number;
  frame: number;
  left?: number;
  top?: number;
  width?: number;
  scale?: number;
  rotate?: number;
}> = ({expr, exprSince, frame, left = LAYOUT.mascot.left, top = LAYOUT.mascot.top, width = LAYOUT.mascot.width, scale = 1, rotate = 0}) => {
  const {fps} = useVideoConfig();
  const bob = Math.sin(frame / 15) * 11 + Math.sin(frame / 37) * 6;
  const sway = Math.sin(frame / 26) * 2.4;
  const punch = spring({frame: frame - exprSince, fps, config: {damping: 8, mass: 0.3, stiffness: 220}});
  const s = scale * (0.9 + 0.1 * punch);

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        transform: `translateY(${bob}px) rotate(${sway + rotate}deg) scale(${s})`,
        transformOrigin: '30% 20%',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '12%',
          top: '6%',
          width: '86%',
          height: '86%',
          background: 'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 62%)',
          filter: 'blur(14px)',
        }}
      />
      <Img src={staticFile(`mascot/${expr}.png`)} style={{width: '100%', display: 'block', position: 'relative'}} />
    </div>
  );
};
