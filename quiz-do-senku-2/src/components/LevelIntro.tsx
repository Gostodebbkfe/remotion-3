import React from 'react';
import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {ScheduledTransition} from '../data/timeline';
import {FONT_QUESTION} from '../fonts';
import {COLORS, INK, Palette, snap} from '../theme';
import {makeBurst, Pill, StrokedText} from './Common';
import {Mascot} from './Mascot';

/**
 * Chamada entre níveis: "ESTÁ PREPARADO PRO NÍVEL 2?" ... "ENTÃO VAMOS LÁ!"
 * Mostra o mascote, a pergunta de chamada e a resposta antes de virar o nível.
 */
export const LevelIntro: React.FC<{
  transition: ScheduledTransition;
  frame: number;
  palette: Palette;
}> = ({transition, frame, palette}) => {
  const {fps} = useVideoConfig();
  const local = frame - transition.start;
  const total = transition.frames;

  const flash = interpolate(local, [0, 5], [0.92, 0], {extrapolateRight: 'clamp'});
  const burst = spring({frame: local, fps, config: {damping: 11, mass: 0.55, stiffness: 150}});
  const badge = spring({frame: local - 4, fps, config: {damping: 10, mass: 0.4, stiffness: 210}});
  const ask = snap(local, 10, 11);
  const answer = spring({frame: local - 30, fps, config: {damping: 8, mass: 0.4, stiffness: 250}});
  const sub = snap(local, 40, 9);
  const mascot = spring({frame: local - 14, fps, config: {damping: 12, mass: 0.5, stiffness: 150}});

  const out = interpolate(local, [total - 9, total], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{opacity: 1 - out, transform: `scale(${1 + out * 0.14})`}}>
      {/* explosão de fundo */}
      <AbsoluteFill style={{background: 'rgba(24,6,26,0.30)'}} />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 810,
          width: 0,
          height: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width={1180} height={1180} viewBox="-590 -590 1180 1180" style={{position: 'absolute', left: -590, top: -590}}>
          <g transform={`scale(${0.45 + 0.55 * burst}) rotate(${local * 4})`}>
            <polygon points={makeBurst(26, 540, 400, 1)} fill={COLORS.redDark} stroke={INK} strokeWidth={13} transform="translate(9,11)" />
            <polygon points={makeBurst(26, 540, 400, 1)} fill={COLORS.red} stroke={INK} strokeWidth={15} />
          </g>
        </svg>
      </div>

      {/* pílula do nível */}
      <div
        style={{
          position: 'absolute',
          top: 212,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${0.4 + 0.6 * badge}) rotate(-3deg)`,
        }}
      >
        <Pill bg={COLORS.blue} size={52} height={96} borderWidth={8} depth={10} padding="0 40px" letterSpacing={2}>
          {transition.levelLabel}
        </Pill>
      </div>

      {/* cartão da pergunta de chamada */}
      <div
        style={{
          position: 'absolute',
          top: 372,
          left: 70,
          width: 940,
          height: 292,
          transform: `translateY(${(1 - ask) * 70}px) scale(${0.88 + 0.12 * ask}) rotate(${(1 - ask) * -2}deg)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: COLORS.white,
            border: `11px solid ${INK}`,
            borderRadius: 46,
            boxShadow: '0 18px 0 rgba(18,16,14,0.24)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 46px',
          }}
        >
          <div
            style={{
              fontFamily: FONT_QUESTION,
              fontSize: 84,
              lineHeight: 1.06,
              letterSpacing: -1.5,
              color: INK,
              textAlign: 'center',
            }}
          >
            {transition.title}
          </div>
        </div>
      </div>

      {/* resposta: ENTÃO VAMOS LÁ! */}
      <div
        style={{
          position: 'absolute',
          top: 706,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${answer}) rotate(-4deg)`,
        }}
      >
        <div
          style={{
            background: COLORS.yellow,
            border: `10px solid ${INK}`,
            borderRadius: 30,
            padding: '22px 44px',
            boxShadow: `0 12px 0 ${INK}`,
          }}
        >
          <StrokedText size={76} fill={COLORS.white} stroke={INK} strokeWidth={9} letterSpacing={1}>
            {transition.button}
          </StrokedText>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 886,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${sub})`,
        }}
      >
        <Pill bg={COLORS.green} size={38} height={76} borderWidth={8} depth={9} padding="0 32px" letterSpacing={1.4}>
          {transition.subtitle}
        </Pill>
      </div>

      {/* mascote grande à esquerda */}
      <div style={{transform: `translateX(${(1 - mascot) * -420}px)`, opacity: Math.min(1, mascot * 2)}}>
        <Mascot expr="shout" exprSince={14} frame={frame} left={-18} top={1074} width={432} rotate={-4} />
      </div>

      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <AbsoluteFill style={{background: palette.deep, opacity: 0}} />
    </AbsoluteFill>
  );
};
