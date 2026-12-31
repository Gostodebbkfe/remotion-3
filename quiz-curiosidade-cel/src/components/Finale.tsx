import React from 'react';
import {AbsoluteFill, interpolate, random, spring, useVideoConfig} from 'remotion';
import {FONT_DISPLAY, FONT_LABEL} from '../fonts';
import {COLORS, INK, snap} from '../theme';
import {CEL, HexBadge, RAMPS} from '../cel';
import {Pill, RefreshIcon, StrokedText, TrophyIcon} from './Common';
import {Globe} from './Globe';

const CONFETTI_COLORS = [CEL.goldMid, CEL.greenMid, CEL.redMid, CEL.purpleMid, CEL.creamLight, CEL.tealMid];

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
  const title = spring({frame: frame - 6, fps, config: {damping: 12, mass: 0.4, stiffness: 220}});
  const score = snap(frame, 14, 7);
  const button = snap(frame, 21, 7);
  const cta = snap(frame, 30, 7);
  const zoom = 1 + Math.max(0, (frame - 77) / 19) * 0.03;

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
        <HexBadge size={250} ramp={RAMPS[1]} stroke={9} style={{position: 'relative'}}>
          <TrophyIcon size={160} />
        </HexBadge>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 344,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${0.7 + 0.3 * title})`,
        }}
      >
        <div
          style={{
            width: 900,
            height: 300,
            background: CEL.ink,
            clipPath: 'polygon(30px 0, calc(100% - 30px) 0, 100% 30px, 100% calc(100% - 30px), calc(100% - 30px) 100%, 30px 100%, 0 calc(100% - 30px), 0 30px)',
            opacity: 0.92,
          }}
        />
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
        <StrokedText size={104} fill={CEL.creamLight} stroke={CEL.ink} strokeWidth={13} fontFamily={FONT_DISPLAY}>
          VOCÊ
        </StrokedText>
        <StrokedText size={104} fill={CEL.redMid} stroke={CEL.ink} strokeWidth={13} fontFamily={FONT_DISPLAY}>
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
              background: CEL.greenMid,
              clipPath: 'polygon(18px 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 18px 100%, 0 50%)',
              padding: '14px 52px',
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
            background: CEL.goldMid,
            clipPath: 'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)',
            padding: '16px 40px',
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

      <Globe expr="laugh" exprSince={6} frame={frame} left={16} bottom={170} size={470} />
    </AbsoluteFill>
  );
};
