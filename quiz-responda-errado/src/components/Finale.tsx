import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {questions} from '../data/questions';
import {font, theme} from '../theme';
import {enter} from '../utils/anim';
import {ArrowRight, Bolt, Check} from './Icons';

export const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const entryFlash = interpolate(frame, [0, 3, 9], [0.6, 0.6, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const introZoom = interpolate(frame, [0, 10], [1.04, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const kicker = enter(frame, fps, 2);
  const title = enter(frame, fps, 8);
  const subtitle = enter(frame, fps, 16);
  const totalIn = spring({
    frame: frame - 66,
    fps,
    config: {damping: 10, stiffness: 150, mass: 0.8},
  });
  const cta = enter(frame, fps, 104);
  const ctaPop = spring({
    frame: frame - 104,
    fps,
    config: {damping: 10, stiffness: 220, mass: 0.7},
  });
  const follow = enter(frame, fps, 132);
  const footer = enter(frame, fps, 152);

  const total = questions.length;

  return (
    <AbsoluteFill style={{transform: `scale(${introZoom})`}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: theme.green,
          opacity: entryFlash,
          zIndex: 50,
        }}
      />

      {/* kicker */}
      <div
        style={{
          position: 'absolute',
          top: 196,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: kicker,
          transform: `translateY(${(1 - kicker) * 20}px)`,
        }}
      >
        <span
          style={{
            fontFamily: font.body,
            fontWeight: 900,
            fontSize: 26,
            letterSpacing: 6,
            color: theme.yellow,
            border: '2px solid rgba(255,214,10,0.45)',
            borderRadius: 999,
            padding: '12px 26px',
          }}
        >
          PLACAR FINAL
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 274,
          left: 40,
          right: 40,
          textAlign: 'center',
          fontFamily: font.display,
          fontSize: 104,
          lineHeight: 1,
          color: theme.yellow,
          opacity: title,
          transform: `translateY(${(1 - title) * 36}px)`,
          textShadow: '0 10px 40px rgba(255,180,0,0.3)',
        }}
      >
        GABARITO
      </div>

      <div
        style={{
          position: 'absolute',
          top: 394,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: font.body,
          fontWeight: 700,
          fontSize: 34,
          color: 'rgba(255,255,255,0.6)',
          opacity: subtitle,
        }}
      >
        confira quantos você acertou
      </div>

      {/* respostas */}
      {questions.map((q, i) => {
        const rowIn = enter(frame, fps, 22 + i * 7, {damping: 14, stiffness: 180});
        return (
          <div
            key={q.short}
            style={{
              position: 'absolute',
              top: 476 + i * 132,
              left: 60,
              right: 60,
              height: 116,
              borderRadius: 28,
              background: 'linear-gradient(150deg, rgba(255,255,255,0.085), rgba(255,255,255,0.04))',
              border: '2px solid rgba(255,255,255,0.14)',
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '0 26px',
              opacity: rowIn,
              transform: `translateX(${(1 - rowIn) * -60}px)`,
              boxShadow: '0 14px 36px rgba(0,0,0,0.25)',
            }}
          >
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 999,
                background: theme.green,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Check size={32} color="#fff" strokeWidth={6} />
            </div>
            <div
              style={{
                flex: 1,
                fontFamily: font.body,
                fontWeight: 800,
                fontSize: 33,
                color: 'rgba(255,255,255,0.82)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              {q.short}
            </div>
            <div
              style={{
                fontFamily: font.display,
                fontSize: 44,
                color: '#7CFFB2',
                lineHeight: 1,
              }}
            >
              {q.answer}
            </div>
          </div>
        );
      })}

      {/* total */}
      <div
        style={{
          position: 'absolute',
          top: 1044,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'baseline',
          gap: 16,
          transform: `scale(${totalIn})`,
          opacity: Math.min(1, totalIn * 1.4),
        }}
      >
        <span
          style={{
            fontFamily: font.display,
            fontSize: 170,
            lineHeight: 0.9,
            color: '#fff',
            textShadow: '0 0 70px rgba(255,255,255,0.28), 0 20px 50px rgba(0,0,0,0.45)',
          }}
        >
          {total}
        </span>
        <span
          style={{
            fontFamily: font.display,
            fontSize: 96,
            color: 'rgba(255,255,255,0.32)',
            marginLeft: -6,
          }}
        >
          /{total}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 1220,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 10,
          opacity: totalIn,
        }}
      >
        <Bolt size={26} color={theme.yellow} />
        <span
          style={{
            fontFamily: font.body,
            fontWeight: 900,
            fontSize: 24,
            letterSpacing: 5,
            color: 'rgba(255,255,255,0.62)',
          }}
        >
          ACERTOS POSSÍVEIS
        </span>
      </div>

      {/* CTA comentar */}
      <div
        style={{
          position: 'absolute',
          top: 1320,
          left: 60,
          right: 60,
          height: 140,
          borderRadius: 32,
          background: `linear-gradient(120deg, #FFE45C 0%, ${theme.yellow} 60%, ${theme.yellowDeep} 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          opacity: cta,
          transform: `scale(${0.82 + ctaPop * 0.18}) rotate(${(1 - ctaPop) * -2}deg)`,
          boxShadow: '0 22px 60px rgba(255,180,0,0.3)',
        }}
      >
        <span
          style={{
            fontFamily: font.display,
            fontSize: 52,
            color: theme.ink,
            letterSpacing: 0.5,
          }}
        >
          COMENTA SUA PONTUAÇÃO
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 1496,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 14,
          opacity: follow,
          transform: `translateY(${(1 - follow) * 20}px)`,
        }}
      >
        <span
          style={{
            fontFamily: font.body,
            fontWeight: 900,
            fontSize: 38,
            color: '#fff',
          }}
        >
          SEGUE PRA REVANCHE
        </span>
        <span style={{display: 'flex', transform: `translateX(${Math.sin(frame * 0.25) * 8}px)`}}>
          <ArrowRight size={46} color={theme.yellow} strokeWidth={5} />
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 1650,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: font.body,
          fontWeight: 800,
          fontSize: 27,
          letterSpacing: 3,
          color: 'rgba(255,255,255,0.32)',
          opacity: footer,
        }}
      >
        RESPONDA CERTO SE FOR CAPAZ
      </div>
    </AbsoluteFill>
  );
};
