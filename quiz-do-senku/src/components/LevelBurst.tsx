import React from 'react';
import {AbsoluteFill, spring, useVideoConfig} from 'remotion';
import {Level} from '../data/timeline';
import {COLORS, INK} from '../theme';
import {makeBurst, Pill, StrokedText} from './Common';

const BURST_R = 510;
const BURST_POINTS = makeBurst(26, BURST_R, 386);

/** Passagem de nível: explosão de quadrinhos cobrindo a troca de fundo. */
export const LevelBurst: React.FC<{level: Level; local: number; duration: number}> = ({level, local, duration}) => {
  const {fps} = useVideoConfig();
  const enter = spring({frame: local, fps, config: {damping: 11, mass: 0.4, stiffness: 210}});
  const out = Math.max(0, (local - (duration - 5)) / 5);
  const scale = (0.45 + 0.55 * enter) * (1 + out * 0.4);
  const opacity = 1 - out;

  return (
    <AbsoluteFill style={{opacity, pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'rgba(196,18,12,0.55)'}} />

      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <svg width={1560} height={1560} viewBox="-780 -780 1560 1560" style={{position: 'absolute'}}>
          <g transform={`scale(${scale}) rotate(${local * 3.5})`}>
            <polygon points={BURST_POINTS} fill={COLORS.redDark} stroke={INK} strokeWidth={16} transform="translate(14,18)" />
            <polygon points={BURST_POINTS} fill={COLORS.red} stroke={INK} strokeWidth={18} />
            <polygon points={makeBurst(26, 448, 344, 2)} fill="none" stroke="rgba(255,255,255,0.30)" strokeWidth={7} />
          </g>
        </svg>

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${scale}) rotate(-5deg)`}}>
          <StrokedText size={84} fill={COLORS.white} stroke={INK} strokeWidth={10} letterSpacing={4}>
            NÍVEL
          </StrokedText>
          <div style={{marginTop: -16}}>
            <StrokedText size={268} fill={COLORS.yellow} stroke={INK} strokeWidth={16}>
              {String(level.id)}
            </StrokedText>
          </div>
          <div style={{marginTop: 6, transform: `scale(${Math.min(1, enter * 1.4)})`}}>
            <Pill bg={COLORS.yellow} color={INK} size={38} height={78} borderWidth={8} depth={9} padding="0 34px" letterSpacing={1.6}>
              {level.subtitle}
            </Pill>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
