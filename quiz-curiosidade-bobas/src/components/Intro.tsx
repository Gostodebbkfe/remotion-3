import React from 'react';
import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {FONT_DISPLAY} from '../fonts';
import {COLORS, INK, snap} from '../theme';
import {makeBurst, StrokedText} from './Common';
import {Globe} from './Globe';
import {Logo} from './Header';

export const OUT = 224;

/** Batidas da estrela, alinhadas com a fala do bordão. */
export const BEATS = [
  {at: 57, lines: ['TENTE ERRAR', 'O MÁXIMO'], size: 52},
  {at: 132, lines: ['SEU CÉREBRO', 'NÃO VAI', 'DEIXAR'], size: 44},
  {at: 184, lines: ['QUER', 'APOSTAR?'], size: 54},
  {at: 211, lines: ['VAMOS', 'LÁ!'], size: 64},
];

/**
 * Gancho longo ("bordão"): o globo desafia, a estrela troca de texto no ritmo
 * da fala — tente errar o máximo / seu cérebro não vai deixar / quer apostar? / vamos lá!
 */
export const Intro: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const bubble = spring({frame: frame - 8, fps, config: {damping: 11, mass: 0.45, stiffness: 190}});
  const line2 = snap(frame, 16, 10);
  const line3 = snap(frame, 30, 10);
  const exit = interpolate(frame, [OUT, OUT + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const beatIndex = BEATS.reduce((acc, b, i) => (frame >= b.at ? i : acc), 0);
  const beat = BEATS[beatIndex];
  const pop = spring({frame: frame - beat.at, fps, config: {damping: 9, mass: 0.35, stiffness: 280}});

  return (
    <AbsoluteFill style={{opacity: 1 - exit, transform: `scale(${1 + exit * 0.12})`}}>
      <div style={{transform: 'scale(0.8)', transformOrigin: '50% 0%'}}>
        <Logo frame={frame} />
      </div>

      {/* a pergunta do bordão */}
      <div
        style={{
          position: 'absolute',
          top: 232,
          left: 56,
          width: 968,
          height: 330,
          transform: `translateY(${(1 - bubble) * 60}px) scale(${0.8 + 0.2 * bubble})`,
          transformOrigin: '20% 100%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: COLORS.white,
            border: `9px solid ${COLORS.gold}`,
            borderRadius: 40,
            boxShadow: `0 0 0 7px ${INK}, 0 16px 0 rgba(70,15,0,0.3)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
          }}
        >
          <div style={{fontFamily: FONT_DISPLAY, fontSize: 52, color: INK, lineHeight: 1.06, whiteSpace: 'nowrap'}}>
            VAMOS VER SE VOCÊ
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 52,
              color: INK,
              lineHeight: 1.06,
              whiteSpace: 'nowrap',
              opacity: line2,
              transform: `translateY(${(1 - line2) * 14}px)`,
            }}
          >
            MANDA NO SEU
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 60,
              color: COLORS.blue,
              lineHeight: 1.06,
              whiteSpace: 'nowrap',
              opacity: line3,
              transform: `translateY(${(1 - line3) * 14}px)`,
            }}
          >
            CÉREBRO?
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 230,
            bottom: -40,
            width: 66,
            height: 66,
            background: COLORS.white,
            borderRight: `9px solid ${COLORS.gold}`,
            borderBottom: `9px solid ${COLORS.gold}`,
            transform: 'rotate(45deg)',
            borderBottomRightRadius: 12,
            boxShadow: `6px 6px 0 0 ${INK}`,
          }}
        />
      </div>

      {/* estrela que troca de texto no ritmo da fala */}
      <div
        style={{
          position: 'absolute',
          left: 742,
          top: 1030,
          width: 0,
          height: 0,
          transform: `scale(${pop}) rotate(${-8 + beatIndex * 3}deg)`,
        }}
      >
        <svg width={520} height={520} viewBox="-260 -260 520 520" style={{position: 'absolute', left: -260, top: -260}}>
          <polygon points={makeBurst(18, 246, 176, 3)} fill={COLORS.gold} stroke={INK} strokeWidth={10} />
          <polygon points={makeBurst(18, 196, 150, 5)} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={6} />
        </svg>
        <div
          style={{
            position: 'absolute',
            left: -230,
            top: -78,
            width: 460,
            height: 156,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {beat.lines.map((linha) => (
            <StrokedText
              key={linha}
              size={beat.size}
              fill={COLORS.white}
              stroke={INK}
              strokeWidth={9}
              fontFamily={FONT_DISPLAY}
            >
              {linha}
            </StrokedText>
          ))}
        </div>
      </div>

      <Globe
        expr={frame >= BEATS[0].at ? 'shout' : 'think'}
        exprSince={frame >= BEATS[0].at ? BEATS[0].at : 4}
        frame={frame}
        left={20}
        bottom={210}
        size={470}
      />
    </AbsoluteFill>
  );
};
