import React from 'react';
import {spring, useVideoConfig} from 'remotion';
import {ScheduledQuestion} from '../data/timeline';
import {LAYOUT} from '../layout';
import {clamp, COLORS, INK} from '../theme';
import {StrokedText} from './Common';

const SIZE = 400;
const R = 158;
const STROKE = 42;
const C = 2 * Math.PI * R;

/** Cronômetro circular: o número desce de verdade e o arco se esvazia. */
export const Timer: React.FC<{q: ScheduledQuestion; frame: number}> = ({q, frame}) => {
  const {fps} = useVideoConfig();
  const total = q.timerEnd - q.timerStart;
  const local = frame - q.timerStart;
  const ratio = 1 - clamp(local / total, 0, 1);
  const seconds = Math.max(0, q.seconds * ratio);
  const text = seconds.toFixed(1).replace('.', ',');

  const color = ratio > 0.55 ? COLORS.green : ratio > 0.3 ? COLORS.yellow : '#FF3B2F';

  // "punch" a cada batida
  const phase = ((local % q.tickEvery) + q.tickEvery) % q.tickEvery;
  const hit = Math.exp(-phase / 2.4);
  const punch = 1 + hit * 0.055;

  // tremor no fim
  const danger = clamp((0.28 - ratio) / 0.28, 0, 1);
  const shakeX = Math.sin(frame * 4.1) * 7 * danger;
  const shakeY = Math.cos(frame * 3.3) * 5 * danger;

  const enter = spring({frame: local, fps, config: {damping: 13, mass: 0.4, stiffness: 180}});

  return (
    <div
      style={{
        position: 'absolute',
        left: LAYOUT.timer.cx - SIZE / 2 + shakeX,
        top: LAYOUT.timer.cy - SIZE / 2 + shakeY,
        width: SIZE,
        height: SIZE,
        transform: `scale(${punch * (0.8 + 0.2 * enter)})`,
      }}
    >
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R + 10} fill="none" stroke={INK} strokeWidth={STROKE + 16} />
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="#2B2622" stroke="none" strokeWidth={STROKE} />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeDasharray={C}
          strokeDashoffset={C * (1 - ratio)}
          strokeLinecap="butt"
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
        {/* brilho do arco */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R + 9}
          fill="none"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth={8}
          strokeDasharray={C}
          strokeDashoffset={C * (1 - ratio)}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R - STROKE / 2 - 6} fill="#17130F" />
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R - STROKE / 2 - 6} fill="url(#timerGlow)" />
        <defs>
          <radialGradient id="timerGlow" cx="38%" cy="26%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
        </defs>
      </svg>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <StrokedText size={text.length > 3 ? 104 : 128} fill={COLORS.white} stroke={INK} strokeWidth={7}>
          {text}
        </StrokedText>
      </div>
    </div>
  );
};
