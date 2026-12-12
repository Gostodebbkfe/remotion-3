import React from 'react';
import {Img, spring, staticFile, useVideoConfig} from 'remotion';
import {Expr} from './Header';

/** Mascote globo: fica apoiado no canto inferior esquerdo, respirando de leve. */
export const Globe: React.FC<{
  expr: Expr;
  exprSince: number;
  frame: number;
  left?: number;
  bottom?: number;
  width?: number;
  rotate?: number;
  flip?: boolean;
}> = ({expr, exprSince, frame, left = -10, bottom = 320, width = 600, rotate = 0, flip = false}) => {
  const {fps} = useVideoConfig();
  const bob = Math.sin(frame / 17) * 9 + Math.sin(frame / 41) * 5;
  const punch = spring({frame: frame - exprSince, fps, config: {damping: 9, mass: 0.35, stiffness: 210}});
  const s = 0.92 + 0.08 * punch;

  return (
    <div
      style={{
        position: 'absolute',
        left,
        bottom,
        width,
        transform: `translateY(${bob}px) rotate(${rotate}deg) scale(${s}) scaleX(${flip ? -1 : 1})`,
        transformOrigin: '50% 80%',
        display: 'flex',
        alignItems: 'flex-end',
      }}
    >
      {/* sombra no chão */}
      <div
        style={{
          position: 'absolute',
          left: '12%',
          right: '8%',
          bottom: -26,
          height: 54,
          background: 'radial-gradient(ellipse at center, rgba(60,10,0,0.38) 0%, rgba(60,10,0,0) 70%)',
        }}
      />
      <Img
        src={staticFile(`mascot/${expr}-cut.png`)}
        style={{width: '100%', height: 'auto', display: 'block', filter: 'drop-shadow(0 14px 0 rgba(60,10,0,0.18))'}}
      />
    </div>
  );
};
