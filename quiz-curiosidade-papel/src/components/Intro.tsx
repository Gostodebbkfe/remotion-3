import React from 'react';
import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {FONT_DISPLAY} from '../fonts';
import {COLORS, INK, snap} from '../theme';
import {PAPER, Paper, Tape, paperShadow} from '../paper';
import {makeBurst, StrokedText} from './Common';
import {Globe} from './Globe';
import {Logo} from './Header';

export const OUT = 109;
/** "Então vamos ver" começa em 2,19 s no clipe → frame 58 a 24 fps. */
export const VAMOS_VER = 58;
/** "como você se sai em um quiz" começa em 3,12 s → frame 77. */
export const SE_SAI = 77;

/** Gancho: o globo provoca e responde "VAMOS VER!". */
export const Intro: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const bubble = spring({frame: frame - 6, fps, config: {damping: 11, mass: 0.45, stiffness: 190}});
  const vamos = spring({frame: frame - VAMOS_VER, fps, config: {damping: 8, mass: 0.35, stiffness: 260}});
  const troca = interpolate(frame, [SE_SAI - 3, SE_SAI + 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const line2 = snap(frame, 13, 8);
  const exit = interpolate(frame, [OUT, OUT + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{opacity: 1 - exit, transform: `scale(${1 + exit * 0.12})`}}>
      <div style={{transform: 'scale(0.8)', transformOrigin: '50% 0%'}}>
        <Logo frame={frame} />
      </div>

      {/* bolha de fala em papel */}
      <div
        style={{
          position: 'absolute',
          top: 268,
          left: 66,
          width: 948,
          height: 300,
          transform: `translateY(${(1 - bubble) * 60}px) scale(${0.8 + 0.2 * bubble}) rotate(-1.2deg)`,
          transformOrigin: '20% 100%',
        }}
      >
        <Paper
          w={948}
          h={300}
          tone={PAPER.card}
          seed={7}
          amp={5}
          step={44}
          under={PAPER.mustardDeep}
          underOff={[12, 15]}
          depth={14}
          soft={24}
        />
        <Tape w={214} h={52} tone={PAPER.mustard} rotate={-9} seed={17} style={{left: -46, top: -18}} opacity={0.66} />
        <Tape w={152} h={46} tone={PAPER.teal} rotate={8} seed={23} style={{right: -36, top: -14}} opacity={0.5} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <div style={{fontFamily: FONT_DISPLAY, fontSize: 62, color: INK, lineHeight: 1.04, whiteSpace: 'nowrap'}}>
            VOCÊ ACHA QUE É
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 62,
              color: PAPER.red,
              lineHeight: 1.04,
              whiteSpace: 'nowrap',
              opacity: line2,
              transform: `translateY(${(1 - line2) * 16}px)`,
            }}
          >
            CURIOSO O SUFICIENTE?
          </div>
        </div>
        {/* rabicho de papel */}
        <div
          style={{
            position: 'absolute',
            left: 208,
            bottom: -36,
            width: 78,
            height: 78,
            background: PAPER.card,
            transform: 'rotate(45deg)',
            clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
            boxShadow: `0 10px 0 rgba(84,52,24,0.14)`,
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
          <polygon points={makeBurst(18, 246, 176, 3)} fill={PAPER.mustard} stroke={PAPER.ink} strokeWidth={9} />
          <polygon points={makeBurst(18, 196, 150, 5)} fill="none" stroke="rgba(255,252,243,0.55)" strokeWidth={6} />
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
