import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {font, theme} from '../theme';
import {enter, shake} from '../utils/anim';
import {Cross} from './Icons';

const CHIPS = [
  {letter: 'A', label: '4', top: 1404, left: 88, rotate: -7},
  {letter: 'B', label: '5', top: 1428, left: 392, rotate: 3},
  {letter: 'C', label: '22', top: 1404, left: 696, rotate: -3},
];

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const s1 = enter(frame, fps, -12);
  const s2 = enter(frame, fps, -6, {damping: 12, stiffness: 210});
  const s3 = enter(frame, fps, 22);
  const s4 = enter(frame, fps, 36);
  const s5 = enter(frame, fps, 50);

  const quake = shake(frame, 0, 20, 20);
  const out = frame > 156 ? (frame - 156) / 8 : 0;

  return (
    <AbsoluteFill style={{opacity: 1 - out, transform: `scale(${1 - out * 0.06})`}}>
      <AbsoluteFill
        style={{
          transform: `translate(${quake.x}px, ${quake.y}px) rotate(${quake.rotate}deg)`,
        }}
      >
        {/* ícones decorativos */}
        <Cross
          size={110}
          color="rgba(255,255,255,0.09)"
          strokeWidth={7}
          style={{
            position: 'absolute',
            left: 22,
            top: 660,
            transform: `rotate(${frame * 1.6}deg)`,
          }}
        />
        <Cross
          size={78}
          color="rgba(255,214,10,0.14)"
          strokeWidth={7}
          style={{
            position: 'absolute',
            right: 54,
            top: 1120,
            transform: `rotate(${-frame * 2.2}deg)`,
          }}
        />

        {/* selo */}
        <div
          style={{
            position: 'absolute',
            top: 286,
            right: 62,
            transform: `rotate(7deg) scale(${s4})`,
            background: theme.yellow,
            color: theme.ink,
            fontFamily: font.body,
            fontWeight: 900,
            fontSize: 30,
            letterSpacing: 2,
            padding: '14px 26px',
            borderRadius: 14,
            boxShadow: '0 12px 34px rgba(0,0,0,0.35)',
          }}
        >
          NÍVEL: FÁCIL
        </div>

        {/* kicker */}
        <div
          style={{
            position: 'absolute',
            top: 438,
            left: 60,
            right: 60,
            display: 'flex',
            justifyContent: 'center',
            opacity: s1,
            transform: `translateY(${(1 - s1) * 24}px)`,
          }}
        >
          <div
            style={{
              fontFamily: font.body,
              fontWeight: 800,
              fontSize: 28,
              letterSpacing: 7,
              color: 'rgba(255,255,255,0.72)',
              border: '2px solid rgba(255,255,255,0.22)',
              background: 'rgba(255,255,255,0.05)',
              padding: '13px 26px 13px 32px',
              borderRadius: 999,
            }}
          >
            TESTE SEU CÉREBRO
          </div>
        </div>

        {/* RESPONDA */}
        <div
          style={{
            position: 'absolute',
            top: 528,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: font.display,
            fontSize: 176,
            lineHeight: 0.86,
            color: '#FFFFFF',
            letterSpacing: 2,
            opacity: s2,
            transform: `translateY(${(1 - s2) * 90}px) scale(${0.86 + s2 * 0.14})`,
            textShadow: '0 18px 60px rgba(0,0,0,0.55)',
          }}
        >
          RESPONDA
        </div>

        {/* CERTO */}
        <div
          style={{
            position: 'absolute',
            top: 682,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: font.display,
            fontSize: 280,
            lineHeight: 0.92,
            letterSpacing: -1,
            backgroundImage: 'linear-gradient(96deg, #7CFFB2 0%, #FFE45C 55%, #FFB020 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            opacity: s2,
            transform: `translateY(${(1 - s2) * 120}px) scale(${0.8 + s2 * 0.2}) rotate(-2deg)`,
            filter: 'drop-shadow(0 22px 40px rgba(60,255,160,0.28))',
          }}
        >
          CERTO
        </div>

        {/* se for capaz */}
        <div
          style={{
            position: 'absolute',
            top: 958,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: font.body,
            fontWeight: 900,
            fontStyle: 'italic',
            fontSize: 62,
            color: '#FFFFFF',
            opacity: s3,
            transform: `translateY(${(1 - s3) * 40}px)`,
            textShadow: '0 10px 30px rgba(0,0,0,0.6)',
          }}
        >
          se for capaz
        </div>

        {/* regras */}
        <div
          style={{
            position: 'absolute',
            top: 1094,
            left: 60,
            right: 60,
            display: 'flex',
            justifyContent: 'center',
            gap: 18,
            opacity: s4,
            transform: `translateY(${(1 - s4) * 30}px)`,
          }}
        >
          {['4 PERGUNTAS FÁCEIS', '3 SEGUNDOS CADA'].map((txt, i) => (
            <div
              key={txt}
              style={{
                fontFamily: font.body,
                fontWeight: 900,
                fontSize: 28,
                letterSpacing: 1.6,
                color: i === 0 ? theme.ink : '#FFFFFF',
                background: i === 0 ? theme.yellow : 'rgba(255,255,255,0.10)',
                border: i === 0 ? 'none' : '2px solid rgba(255,255,255,0.2)',
                padding: '16px 22px',
                borderRadius: 16,
              }}
            >
              {txt}
            </div>
          ))}
        </div>

        {/* promessa */}
        <div
          style={{
            position: 'absolute',
            top: 1240,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: font.body,
            fontWeight: 800,
            fontSize: 38,
            color: 'rgba(255,255,255,0.62)',
            opacity: s5,
          }}
        >
          cada acerto vale 1 ponto.
        </div>

        {/* prévia das alternativas */}
        {CHIPS.map((chip, i) => {
          const cs = enter(frame, fps, 58 + i * 6, {damping: 14, stiffness: 180});
          return (
            <div
              key={chip.letter}
              style={{
                position: 'absolute',
                top: chip.top,
                left: chip.left,
                width: 296,
                height: 108,
                borderRadius: 26,
                background: 'linear-gradient(150deg, rgba(255,255,255,0.10), rgba(255,255,255,0.04))',
                border: '2px solid rgba(255,255,255,0.16)',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '0 20px',
                opacity: cs * 0.9,
                transform: `translateY(${(1 - cs) * 50}px) rotate(${chip.rotate}deg) scale(${0.9 + cs * 0.1})`,
                boxShadow: '0 18px 40px rgba(0,0,0,0.3)',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 999,
                  border: '2px solid rgba(255,255,255,0.25)',
                  background: 'rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: font.body,
                  fontWeight: 900,
                  fontSize: 24,
                  color: 'rgba(255,255,255,0.8)',
                }}
              >
                {chip.letter}
              </div>
              <div
                style={{
                  fontFamily: font.body,
                  fontWeight: 900,
                  fontSize: 42,
                  color: 'rgba(255,255,255,0.9)',
                }}
              >
                {chip.label}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
