import React from 'react';
import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {FONT_DISPLAY} from '../fonts';
import {COLORS, INK, snap} from '../theme';
import {COMIC, Panel, halftone} from '../comic';
import {makeBurst, Pill, StrokedText} from './Common';
import {Globe} from './Globe';

/** Tela de chamada entre níveis: "está preparado pro nível X?" → "ENTÃO VAMOS LÁ!". */
export const LevelIntro: React.FC<{
  frame: number;
  start: number;
  end: number;
  levelId: number;
  title: string;
  button: string;
  subtitle: string;
}> = ({frame, start, end, levelId, title, button, subtitle}) => {
  const {fps} = useVideoConfig();
  const local = frame - start;
  const frames = end - start;

  const burst = spring({frame: local - 2, fps, config: {damping: 12, mass: 0.6, stiffness: 130}});
  const card = spring({frame: local - 6, fps, config: {damping: 13, mass: 0.4, stiffness: 240}});
  const seal = snap(frame, start + 24, 7);
  const sub = snap(frame, start + 32, 7);
  const exit = interpolate(frame, [end - 7, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{opacity: 1 - exit, transform: `scale(${1 + exit * 0.1})`}}>
      <svg
        width={1080}
        height={1080}
        viewBox="-540 -540 1080 1080"
        style={{
          position: 'absolute',
          left: -20,
          top: 340,
          transform: `scale(${0.55 + 0.35 * burst}) rotate(${local * 1.6}deg)`,
        }}
      >
        <polygon points={makeBurst(22, 520, 400, 2)} fill={COMIC.red} stroke={COMIC.ink} strokeWidth={12} />
        <polygon points={makeBurst(22, 430, 340, 6)} fill="rgba(251,241,220,0.10)" stroke="rgba(23,19,15,0.35)" strokeWidth={5} />
      </svg>

      <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Pill bg={COLORS.blue} size={44} height={82} borderWidth={8} depth={10} padding="0 36px" letterSpacing={2}>
          NÍVEL {levelId}
        </Pill>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 360,
          left: 70,
          width: 940,
          height: 300,
          transform: `translateY(${(1 - card) * 70}px) scale(${0.84 + 0.16 * card})`,
        }}
      >
        <Panel w={940} h={300} tone="#FDF7E6" border={8} shadow={14} dots={0.1}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 40px',
              boxSizing: 'border-box',
            }}
          >
          <div style={{textAlign: 'center'}}>
            {(title.includes('PRO NÍVEL')
              ? [title.split(' PRO NÍVEL')[0], `PRO NÍVEL${title.split('PRO NÍVEL')[1]}`]
              : [title]
            ).map((line) => (
              <div
                key={line}
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 76,
                  color: INK,
                  lineHeight: 1.06,
                  whiteSpace: 'nowrap',
                }}
              >
                {line}
              </div>
            ))}
          </div>
          </div>
        </Panel>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 700,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <div style={{transform: `scale(${seal}) rotate(-3deg)`}}>
          <div
            style={{
              background: COMIC.mustard,
              border: `8px solid ${COMIC.ink}`,
              padding: '8px 38px 14px',
              boxShadow: `0 12px 0 rgba(23,19,15,0.35)`,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{...halftone('rgba(23,19,15,0.16)', 14, 0.3)}} />
            <StrokedText size={66} fill={COLORS.white} stroke={INK} strokeWidth={9} fontFamily={FONT_DISPLAY}>
              {button}
            </StrokedText>
          </div>
        </div>
        <div style={{opacity: sub, transform: `scale(${0.8 + 0.2 * sub})`}}>
          <Pill bg={COLORS.green} size={30} height={58} borderWidth={6} depth={7} padding="0 24px" letterSpacing={1}>
            {subtitle}
          </Pill>
        </div>
      </div>

      <Globe expr="shout" exprSince={start + 4} frame={frame} left={6} bottom={200} size={420} />

    </AbsoluteFill>
  );
};
