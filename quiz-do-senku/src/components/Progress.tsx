import React from 'react';
import {spring, useVideoConfig} from 'remotion';
import {LAYOUT} from '../layout';
import {COLORS, INK} from '../theme';
import {CheckIcon, Pill} from './Common';

export const ProgressDots: React.FC<{total: number; answered: number; lastAt: number; frame: number}> = ({
  total,
  answered,
  lastAt,
  frame,
}) => {
  const {fps} = useVideoConfig();
  const size = LAYOUT.dots.size;
  const gap = LAYOUT.dots.gap;
  const width = total * size + (total - 1) * gap;

  return (
    <div
      style={{
        position: 'absolute',
        top: LAYOUT.dots.top,
        left: (1080 - width) / 2,
        display: 'flex',
        gap,
      }}
    >
      {Array.from({length: total}).map((_, i) => {
        const active = i < answered;
        const isLast = i === answered - 1;
        const p = isLast ? spring({frame: frame - lastAt, fps, config: {damping: 9, mass: 0.3, stiffness: 260}}) : 1;
        const s = active ? 0.5 + 0.5 * p : 1;
        return (
          <div
            key={i}
            style={{
              width: size,
              height: size,
              borderRadius: '50%',
              background: active ? COLORS.green : 'rgba(255,255,255,0.92)',
              border: `5px solid ${INK}`,
              boxShadow: active ? `0 4px 0 ${INK}` : 'none',
              transform: `scale(${s})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {active ? <CheckIcon size={26} color="#EFFFF2" /> : null}
          </div>
        );
      })}
    </div>
  );
};

export const ScoreChip: React.FC<{score: number; total: number; frame: number; lastAt: number}> = ({
  score,
  total,
  frame,
  lastAt,
}) => {
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - lastAt, fps, config: {damping: 7, mass: 0.3, stiffness: 300}});
  const scale = 1 + (1 - p) * 0.22;

  return (
    <div
      style={{
        position: 'absolute',
        top: LAYOUT.score.top,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div style={{transform: `scale(${scale})`}}>
        <Pill bg={COLORS.yellow} color={INK} size={38} height={70} borderWidth={7} depth={8} padding="0 30px" letterSpacing={1}>
          <span style={{opacity: 0.7}}>ACERTOS</span>
          <span style={{fontSize: 44}}>
            {score}
            <span style={{opacity: 0.5, fontSize: 30}}>/{total}</span>
          </span>
        </Pill>
      </div>
    </div>
  );
};

/** Trilha de níveis: 1, 2, 3 — o atual fica aceso, os vencidos ficam verdes. */
export const LevelChips: React.FC<{current: number; total?: number; top: number}> = ({current, total = 3, top}) => {
  const w = 258;
  const gap = 20;
  const all = total * w + (total - 1) * gap;
  return (
    <div style={{position: 'absolute', top, left: (1080 - all) / 2, display: 'flex', gap}}>
      {Array.from({length: total}).map((_, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <div
            key={n}
            style={{
              width: w,
              height: 66,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              borderRadius: 999,
              border: `6px solid ${INK}`,
              background: done ? COLORS.green : active ? COLORS.red : 'rgba(255,255,255,0.55)',
              color: done || active ? COLORS.white : 'rgba(18,16,14,0.55)',
              fontFamily: '"Lilita One", sans-serif',
              fontSize: 34,
              letterSpacing: 1,
              boxShadow: active ? `0 7px 0 ${INK}` : 'none',
              transform: active ? 'scale(1.06)' : 'scale(0.94)',
            }}
          >
            {done ? <CheckIcon size={30} color="#DFFFE8" /> : null}
            NÍVEL {n}
          </div>
        );
      })}
    </div>
  );
};
