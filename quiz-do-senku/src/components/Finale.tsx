import React from 'react';
import {AbsoluteFill, interpolate, random, spring, useVideoConfig} from 'remotion';
import {FONT_LABEL} from '../fonts';
import {COLORS, INK, snap} from '../theme';
import {CheckIcon, Pill, RefreshIcon, StrokedText, TrophyIcon} from './Common';
import {Mascot} from './Mascot';

const CONFETTI_COLORS = [COLORS.yellow, COLORS.green, COLORS.red, COLORS.blue, '#FFFFFF', '#FF6BC0'];

const Confetti: React.FC<{frame: number}> = ({frame}) => (
  <>
    {Array.from({length: 44}).map((_, i) => {
      const seed = `c${i}`;
      const x = random(seed + 'x') * 1140 - 30;
      const delay = random(seed + 'd') * 22;
      const speed = 6 + random(seed + 's') * 7;
      const y = -120 + Math.max(0, frame - delay) * speed;
      const rot = frame * (2 + random(seed + 'r') * 7) + x;
      const w = 14 + random(seed + 'w') * 20;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: w,
            height: w * (0.5 + random(seed + 'h') * 0.8),
            background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            border: `3px solid ${INK}`,
            borderRadius: 4,
            transform: `rotate(${rot}deg)`,
            opacity: y > 1980 ? 0 : 1,
          }}
        />
      );
    })}
  </>
);

/** Encerramento de 5s: troféu, "VOCÊ CONSEGUIU!", 12/12 e o convite. */
export const Finale: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const flash = interpolate(frame, [0, 8], [1, 0], {extrapolateRight: 'clamp'});
  const trophy = spring({frame: frame - 3, fps, config: {damping: 9, mass: 0.7, stiffness: 90}});
  const title = snap(frame, 8, 10);
  const score = snap(frame, 18, 9);
  const button = snap(frame, 24, 9);
  const cta = snap(frame, 36, 9);
  const zoom = 1 + Math.max(0, (frame - 96) / 24) * 0.035;

  return (
    <AbsoluteFill style={{transform: `scale(${zoom})`}}>
      <Confetti frame={frame} />

      {/* faixa de raios atrás do troféu */}
      <div
        style={{
          position: 'absolute',
          top: 90,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          opacity: 0.55,
        }}
      >
        <div
          style={{
            width: 720,
            height: 720,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.12) 45%, rgba(255,255,255,0) 70%)',
            transform: `scale(${0.8 + 0.2 * trophy})`,
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `translateY(${(1 - trophy) * -520}px) scale(${0.7 + 0.3 * trophy})`,
        }}
      >
        <TrophyIcon size={300} />
      </div>

      <div style={{position: 'absolute', top: 500, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{transform: `scale(${title}) rotate(-2deg)`}}>
          <StrokedText size={104} fill={COLORS.white} stroke={INK} strokeWidth={12} letterSpacing={2}>
            VOCÊ
          </StrokedText>
        </div>
        <div style={{marginTop: -6, transform: `scale(${title}) rotate(-2deg)`}}>
          <StrokedText size={124} fill={COLORS.yellow} stroke={INK} strokeWidth={13} letterSpacing={1}>
            CONSEGUIU!
          </StrokedText>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 760,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${score})`,
        }}
      >
        <Pill bg={COLORS.blue} size={56} height={112} borderWidth={9} depth={11} padding="0 46px" letterSpacing={1}>
          <CheckIcon size={54} color="#BFF7CE" />
          12<span style={{opacity: 0.65, margin: '0 4px'}}>/</span>12
        </Pill>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 920,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${button})`,
        }}
      >
        <Pill bg={COLORS.green} size={48} height={118} borderWidth={9} depth={12} padding="0 40px" letterSpacing={1}>
          <RefreshIcon size={56} />
          JOGAR NOVAMENTE
        </Pill>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 1074,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${cta})`,
        }}
      >
        <div
          style={{
            background: COLORS.yellow,
            border: `8px solid ${INK}`,
            borderRadius: 26,
            padding: '16px 30px',
            boxShadow: `0 10px 0 ${INK}`,
            transform: 'rotate(-2deg)',
          }}
        >
          <div
            style={{
              fontFamily: FONT_LABEL,
              fontWeight: 900,
              fontSize: 34,
              color: INK,
              letterSpacing: 1,
              textAlign: 'center',
              lineHeight: 1.15,
            }}
          >
            COMENTA SUA PONTUAÇÃO
            <br />E SEGUE PRA REVANCHE
          </div>
        </div>
      </div>

      <Mascot expr="laugh" exprSince={6} frame={frame} left={-60} top={1210} width={430} rotate={-3} />
    </AbsoluteFill>
  );
};
