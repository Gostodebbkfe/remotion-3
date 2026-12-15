import React from 'react';
import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {FONT_DISPLAY} from '../fonts';
import {COLORS, INK, snap} from '../theme';
import {makeBurst, StrokedText} from './Common';
import {Globe} from './Globe';
import {Logo} from './Header';

export const OUT = 136;
/** "Então vamos ver" começa em 2,19 s no clipe → frame 68 (clipe entra no frame 2). */
export const VAMOS_VER = 72;
/** "como você se sai em um quiz" começa em 3,12 s → frame 96. */
export const SE_SAI = 96;

/** Gancho: o globo provoca e responde "VAMOS VER!". */
export const Intro: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const bubble = spring({frame: frame - 8, fps, config: {damping: 11, mass: 0.45, stiffness: 190}});
  const vamos = spring({frame: frame - VAMOS_VER, fps, config: {damping: 8, mass: 0.35, stiffness: 260}});
  const troca = interpolate(frame, [SE_SAI - 4, SE_SAI + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const line2 = snap(frame, 16, 10);
  const exit = interpolate(frame, [OUT, OUT + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{opacity: 1 - exit, transform: `scale(${1 + exit * 0.12})`}}>
      <div style={{transform: 'scale(0.8)', transformOrigin: '50% 0%'}}>
        <Logo frame={frame} />
      </div>

      {/* bolha de fala */}
      <div
        style={{
          position: 'absolute',
          top: 268,
          left: 66,
          width: 948,
          height: 300,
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
            gap: 4,
          }}
        >
          <div style={{fontFamily: FONT_DISPLAY, fontSize: 62, color: INK, lineHeight: 1.04, whiteSpace: 'nowrap'}}>
            VOCÊ ACHA QUE É
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 62,
              color: COLORS.blue,
              lineHeight: 1.04,
              whiteSpace: 'nowrap',
              opacity: line2,
              transform: `translateY(${(1 - line2) * 16}px)`,
            }}
          >
            CURIOSO O SUFICIENTE?
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 210,
            bottom: -42,
            width: 70,
            height: 70,
            background: COLORS.white,
            borderRight: `9px solid ${COLORS.gold}`,
            borderBottom: `9px solid ${COLORS.gold}`,
            transform: 'rotate(45deg)',
            borderBottomRightRadius: 12,
            boxShadow: `6px 6px 0 0 ${INK}`,
          }}
        />
      </div>

      {/* VAMOS VER! */}
      <div
        style={{
          position: 'absolute',
          left: 790,
          top: 830,
          width: 0,
          height: 0,
          transform: `scale(${vamos}) rotate(-9deg)`,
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
            top: -58,
            width: 460,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{position: 'absolute', inset: 0, opacity: 1 - troca, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <StrokedText size={68} fill={COLORS.white} stroke={INK} strokeWidth={10} fontFamily={FONT_DISPLAY}>
              VAMOS
            </StrokedText>
            <StrokedText size={68} fill={COLORS.white} stroke={INK} strokeWidth={10} fontFamily={FONT_DISPLAY}>
              VER!
            </StrokedText>
          </div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: troca,
              transform: `scale(${0.9 + 0.1 * troca})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <StrokedText size={54} fill={COLORS.white} stroke={INK} strokeWidth={9} fontFamily={FONT_DISPLAY}>
              COMO VOCÊ
            </StrokedText>
            <StrokedText size={54} fill={COLORS.white} stroke={INK} strokeWidth={9} fontFamily={FONT_DISPLAY}>
              SE SAI?
            </StrokedText>
          </div>
        </div>
      </div>

      <Globe
        expr={frame >= VAMOS_VER ? 'shout' : 'think'}
        exprSince={frame >= VAMOS_VER ? VAMOS_VER : 4}
        frame={frame}
        left={20}
        bottom={210}
        size={470}
      />
    </AbsoluteFill>
  );
};
