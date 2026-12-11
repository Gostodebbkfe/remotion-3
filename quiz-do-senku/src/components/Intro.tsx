import React from 'react';
import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {FONT_LABEL} from '../fonts';
import {COLORS, INK, paletteFor, snap} from '../theme';
import {BoltIcon, makeBurst, Pill, StrokedText} from './Common';
import {Flash} from './Header';
import {Logo} from './Header';
import {Mascot} from './Mascot';

const OUT = 108;

/** Abertura de 4s: logo entra na pancada, Senku se apresenta, "VAMOS!". */
export const Intro: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const pal = paletteFor(1);
  const flash = interpolate(frame, [0, 7], [1, 0], {extrapolateRight: 'clamp'});

  const logoSlam = spring({frame: frame - 2, fps, config: {damping: 14, mass: 0.6, stiffness: 120}});
  const logoScale = 1.9 - 0.9 * logoSlam;

  const exit = interpolate(frame, [OUT, OUT + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const whip = 1 + exit * 0.18;

  const pill = (i: number) => snap(frame, 22 + i * 6, 10);
  const vamos = snap(frame, 62, 10);
  const mascotIn = spring({frame: frame - 30, fps, config: {damping: 12, mass: 0.5, stiffness: 140}});

  return (
    <AbsoluteFill style={{opacity: 1 - exit, transform: `scale(${whip})`}}>
      {/* linhas de velocidade */}
      <AbsoluteFill
        style={{
          opacity: 0.35 * (1 - exit),
          background: `repeating-conic-gradient(from 0deg at 50% 46%, rgba(255,255,255,0.9) 0deg 0.7deg, rgba(255,255,255,0) 0.7deg 5deg)`,
          transform: `scale(1.5) rotate(${frame * 3}deg)`,
          transformOrigin: '50% 46%',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 250,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${logoScale}) rotate(${(1 - logoSlam) * -8}deg)`,
        }}
      >
        <Logo frame={frame} scale={1.02} />
      </div>

      <div
        style={{
          position: 'absolute',
          top: 470,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          opacity: pill(0),
        }}
      >
        <div
          style={{
            fontFamily: FONT_LABEL,
            fontWeight: 900,
            fontSize: 40,
            letterSpacing: 8,
            color: COLORS.white,
            textShadow: `0 4px 0 ${INK}`,
          }}
        >
          DESAFIO CIENTÍFICO
        </div>
      </div>

      <div style={{position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
        <div style={{transform: `scale(${pill(0)})`}}>
          <Pill bg={COLORS.yellow} color={INK} size={46} height={86} borderWidth={8} depth={9} padding="0 40px" letterSpacing={1}>
            <span style={{fontSize: 56}}>12</span> PERGUNTAS
          </Pill>
        </div>
        <div style={{transform: `scale(${pill(1)})`}}>
          <Pill bg={COLORS.blue} size={46} height={86} borderWidth={8} depth={9} padding="0 40px" letterSpacing={1}>
            <span style={{fontSize: 56}}>3</span> NÍVEIS
          </Pill>
        </div>
        <div style={{transform: `scale(${pill(2)})`}}>
          <Pill bg={COLORS.red} size={40} height={80} borderWidth={8} depth={9} padding="0 34px" letterSpacing={1}>
            <BoltIcon size={40} /> O TEMPO CORRE
          </Pill>
        </div>
      </div>

      {/* mascote */}
      <div style={{transform: `translateX(${(1 - mascotIn) * -520}px)`, opacity: Math.min(1, mascotIn * 2)}}>
        <Mascot expr="shout" exprSince={30} frame={frame} left={-70} top={1000} width={540} rotate={-4} />
      </div>

      {/* VAMOS */}
      <div
        style={{
          position: 'absolute',
          top: 1250,
          right: 34,
          transform: `scale(${vamos}) rotate(-8deg)`,
          opacity: vamos > 0.01 ? 1 : 0,
        }}
      >
        <svg width={520} height={520} viewBox="-260 -260 520 520" style={{position: 'absolute', left: -40, top: -40}}>
          <polygon points={makeBurst(18, 250, 190, 3)} fill={COLORS.yellow} stroke={INK} strokeWidth={10} />
        </svg>
        <div
          style={{
            position: 'relative',
            height: 300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <StrokedText size={96} fill={COLORS.white} stroke={INK} strokeWidth={11} letterSpacing={0}>
            VAMOS!
          </StrokedText>
        </div>
      </div>

      <Flash opacity={flash} />
      <AbsoluteFill style={{background: pal.deep, opacity: 0}} />
    </AbsoluteFill>
  );
};
