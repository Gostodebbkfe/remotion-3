import React from 'react';
import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {FONT_QUESTION} from '../fonts';
import {COLORS, INK, snap} from '../theme';
import {BoltIcon, makeBurst, Pill, StrokedText} from './Common';
import {Logo} from './Header';
import {Mascot} from './Mascot';

const OUT = 114;
/** Frame em que a voz diz "Vamos ver!" (medido no clipe: 3,20 s). */
const VAMOS_VER = 94;

const BUBBLE_TEXT = ['VOCÊ ACHA QUE', 'CONSEGUE ME VENCER', 'NESSE DUELO DE QUIZ?'];

/** Gancho: Senku provoca o espectador, a bolha pergunta e ele responde "VAMOS VER!". */
export const Intro: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const flash = interpolate(frame, [0, 8], [1, 0], {extrapolateRight: 'clamp'});

  const logoSlam = spring({frame: frame - 2, fps, config: {damping: 14, mass: 0.45, stiffness: 200}});
  const bubble = spring({frame: frame - 10, fps, config: {damping: 11, mass: 0.45, stiffness: 180}});
  const mascotIn = spring({frame: frame - 6, fps, config: {damping: 12, mass: 0.5, stiffness: 190}});
  const chip = snap(frame, 30, 9);
  const vamos = spring({frame: frame - VAMOS_VER, fps, config: {damping: 8, mass: 0.35, stiffness: 260}});

  const exit = interpolate(frame, [OUT, OUT + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{opacity: 1 - exit, transform: `scale(${1 + exit * 0.16})`}}>
      {/* linhas de velocidade */}
      <AbsoluteFill
        style={{
          opacity: 0.3 * (1 - exit),
          background:
            'repeating-conic-gradient(from 0deg at 50% 46%, rgba(255,255,255,0.9) 0deg 0.7deg, rgba(255,255,255,0) 0.7deg 5deg)',
          transform: `scale(1.5) rotate(${frame * 2.4}deg)`,
          transformOrigin: '50% 46%',
        }}
      />

      {/* logo */}
      <div
        style={{
          position: 'absolute',
          top: 22,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${(1.8 - 0.8 * logoSlam) * 0.82}) rotate(${(1 - logoSlam) * -6}deg)`,
        }}
      >
        <Logo frame={frame} scale={0.62} />
      </div>

      {/* bolha de fala */}
      <div
        style={{
          position: 'absolute',
          top: 190,
          left: 54,
          width: 972,
          height: 450,
          transform: `translateY(${(1 - bubble) * 80}px) scale(${0.78 + 0.22 * bubble})`,
          transformOrigin: '20% 100%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: COLORS.white,
            border: `11px solid ${INK}`,
            borderRadius: 44,
            boxShadow: '0 18px 0 rgba(18,16,14,0.26)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            padding: '0 34px',
          }}
        >
          {BUBBLE_TEXT.map((line, i) => {
            const p = snap(frame, 14 + i * 4, 10);
            return (
              <div
                key={line}
                style={{
                  fontFamily: FONT_QUESTION,
                  fontSize: 68,
                  lineHeight: 1.08,
                  letterSpacing: -1.5,
                  color: INK,
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                  opacity: p,
                  transform: `translateY(${(1 - p) * 18}px)`,
                }}
              >
                {line}
              </div>
            );
          })}
        </div>

        {/* rabicho da bolha apontando pro mascote */}
        <div
          style={{
            position: 'absolute',
            left: 176,
            bottom: -44,
            width: 74,
            height: 74,
            background: COLORS.white,
            borderRight: `11px solid ${INK}`,
            borderBottom: `11px solid ${INK}`,
            transform: 'rotate(45deg)',
            borderBottomRightRadius: 14,
          }}
        />
      </div>

      {/* selo de informações */}
      <div
        style={{
          position: 'absolute',
          top: 672,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${chip})`,
        }}
      >
        <Pill bg={COLORS.blue} size={32} height={72} borderWidth={7} depth={8} padding="0 30px" letterSpacing={1}>
          <span style={{fontSize: 40}}>12</span> PERGUNTAS
          <span style={{opacity: 0.6, margin: '0 4px'}}>•</span>
          <BoltIcon size={30} />
          <span style={{fontSize: 40}}>3</span> NÍVEIS
        </Pill>
      </div>

      {/* mascote provocando */}
      <div style={{transform: `translateX(${(1 - mascotIn) * -520}px)`, opacity: Math.min(1, mascotIn * 2)}}>
        <Mascot
          expr={frame >= VAMOS_VER ? 'shout' : 'grin'}
          exprSince={frame >= VAMOS_VER ? VAMOS_VER : 6}
          frame={frame}
          left={-16}
          top={980}
          width={520}
          rotate={-3}
        />
      </div>

      {/* VAMOS VER! */}
      <div
        style={{
          position: 'absolute',
          left: 790,
          top: 1190,
          width: 0,
          height: 0,
          transform: `scale(${vamos}) rotate(-8deg)`,
        }}
      >
        <svg width={560} height={560} viewBox="-280 -280 560 560" style={{position: 'absolute', left: -280, top: -280}}>
          <polygon points={makeBurst(20, 268, 198, 3)} fill={COLORS.yellow} stroke={INK} strokeWidth={11} />
          <polygon points={makeBurst(20, 214, 168, 5)} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={7} />
        </svg>
        <div
          style={{
            position: 'absolute',
            left: -250,
            top: -60,
            width: 500,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <StrokedText size={72} fill={COLORS.white} stroke={INK} strokeWidth={10} letterSpacing={0}>
            VAMOS
          </StrokedText>
          <StrokedText size={72} fill={COLORS.white} stroke={INK} strokeWidth={10} letterSpacing={0}>
            VER!
          </StrokedText>
        </div>
      </div>

      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};
