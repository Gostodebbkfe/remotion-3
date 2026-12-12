import React from 'react';
import {AbsoluteFill, interpolate, random, spring, useVideoConfig} from 'remotion';
import {FONT_DISPLAY, FONT_LABEL} from '../fonts';
import {COLORS, INK, snap} from '../theme';
import {Pill, RefreshIcon, StrokedText, TrophyIcon} from './Common';
import {Globe} from './Globe';

const CONFETTI_COLORS = [COLORS.gold, COLORS.green, COLORS.red, COLORS.blue, '#FFFFFF', '#FF9A1F'];

const Confetti: React.FC<{frame: number}> = ({frame}) => (
  <>
    {Array.from({length: 40}).map((_, i) => {
      const seed = `c${i}`;
      const x = random(seed + 'x') * 1120 - 20;
      const delay = random(seed + 'd') * 20;
      const speed = 7 + random(seed + 's') * 7;
      const y = -120 + Math.max(0, frame - delay) * speed;
      const rot = frame * (2 + random(seed + 'r') * 7) + x;
      const w = 14 + random(seed + 'w') * 18;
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
            opacity: y > 1960 ? 0 : 1,
          }}
        />
      );
    })}
  </>
);

/** Encerramento: troféu, "VOCÊ CONSEGUIU!", 12/12 e o convite. */
export const Finale: React.FC<{frame: number; total: number}> = ({frame, total}) => {
  const {fps} = useVideoConfig();
  const trophy = spring({frame: frame - 2, fps, config: {damping: 9, mass: 0.5, stiffness: 150}});
  const title = spring({frame: frame - 8, fps, config: {damping: 12, mass: 0.4, stiffness: 220}});
  const score = snap(frame, 18, 9);
  const button = snap(frame, 26, 9);
  const cta = snap(frame, 38, 9);
  const zoom = 1 + Math.max(0, (frame - 96) / 24) * 0.03;

  return (
    <AbsoluteFill style={{transform: `scale(${zoom})`}}>
      <Confetti frame={frame} />

      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `translateY(${(1 - trophy) * -160}px) rotate(${(1 - trophy) * -14}deg)`,
        }}
      >
        <div
          style={{
            width: 236,
            height: 236,
            borderRadius: 118,
            background: `radial-gradient(circle at 40% 32%, ${COLORS.gold} 0%, ${COLORS.goldDeep} 80%)`,
            border: `9px solid ${INK}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 14px 0 rgba(70,15,0,0.3)',
          }}
        >
          <TrophyIcon size={160} />
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 356,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          transform: `scale(${0.7 + 0.3 * title})`,
        }}
      >
        <StrokedText size={104} fill={COLORS.white} stroke={INK} strokeWidth={14} fontFamily={FONT_DISPLAY}>
          VOCÊ
        </StrokedText>
        <StrokedText size={104} fill={COLORS.gold} stroke={INK} strokeWidth={14} fontFamily={FONT_DISPLAY}>
          CONSEGUIU!
        </StrokedText>
      </div>

      <div style={{position: 'absolute', top: 590, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${score})`}}>
          <Pill bg={COLORS.blue} size={44} height={86} borderWidth={8} depth={9} padding="0 34px" letterSpacing={2}>
            ✓ {total} / {total}
          </Pill>
        </div>
      </div>

      <div style={{position: 'absolute', top: 712, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${button})`}}>
          <div
            style={{
              background: COLORS.green,
              border: `8px solid ${INK}`,
              borderRadius: 26,
              padding: '10px 34px',
              boxShadow: '0 12px 0 rgba(70,15,0,0.35), inset 0 -8px 0 rgba(0,0,0,0.22)',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <RefreshIcon size={40} color="#fff" />
            <span style={{fontFamily: FONT_DISPLAY, fontSize: 44, color: '#fff', letterSpacing: 2}}>JOGAR NOVAMENTE</span>
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 850,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${cta})`,
        }}
      >
        <div
          style={{
            background: COLORS.gold,
            border: `8px solid ${INK}`,
            borderRadius: 24,
            padding: '10px 26px',
            boxShadow: '0 12px 0 rgba(70,15,0,0.3)',
            fontFamily: FONT_LABEL,
            fontWeight: 900,
            fontSize: 34,
            color: INK,
            textAlign: 'center',
            lineHeight: 1.12,
            letterSpacing: 0.5,
            maxWidth: 700,
          }}
        >
          COMENTA SUA PONTUAÇÃO
          <br />E SEGUE PRA REVANCHE
        </div>
      </div>

      <Globe expr="laugh" exprSince={6} frame={frame} left={-34} bottom={190} width={640} />
    </AbsoluteFill>
  );
};
