import React from 'react';
import {spring, useVideoConfig} from 'remotion';
import {ScheduledQuestion} from '../data/timeline';
import {FONT_QUESTION} from '../fonts';
import {LAYOUT} from '../layout';
import {COLORS, INK} from '../theme';
import {CheckIcon, Pill, StrokedText} from './Common';

const ctx = (() => {
  if (typeof document === 'undefined') return null;
  try {
    return document.createElement('canvas').getContext('2d');
  } catch {
    return null;
  }
})();

const cache = new Map<string, number>();

const measure = (text: string, size: number): number => {
  const key = `${size}|${text}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  let w = 0;
  if (ctx) {
    ctx.font = `${size}px ${FONT_QUESTION}`;
    w = ctx.measureText(text).width;
  }
  if (!w || !Number.isFinite(w)) w = text.length * size * 0.68;
  cache.set(key, w);
  return w;
};

/** Ajusta a resposta para caber sempre em uma linha, medindo a fonte real. */
export const answerSize = (a: string) => {
  const util = LAYOUT.answer.width - 96;
  const fit = (util / measure(a, 100)) * 100;
  return Math.round(Math.min(132, Math.max(52, fit)));
};

/** Selo de resposta: entra no lugar do cronômetro quando o tempo zera. */
export const AnswerPlate: React.FC<{q: ScheduledQuestion; frame: number}> = ({q, frame}) => {
  const {fps} = useVideoConfig();
  const local = frame - q.revealStart;
  const box = LAYOUT.answer;

  const enter = spring({frame: local, fps, config: {damping: 15, mass: 0.3, stiffness: 420}});
  const scale = 0.55 + 0.45 * enter;
  const rot = -3 - (1 - enter) * 9;

  return (
    <div
      style={{
        position: 'absolute',
        left: box.cx - box.width / 2,
        top: box.cy - box.height / 2,
        width: box.width,
        height: box.height,
        transform: `scale(${scale}) rotate(${rot}deg)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: COLORS.green,
          border: `10px solid ${INK}`,
          borderRadius: 38,
          boxShadow: `0 16px 0 rgba(18,16,14,0.28)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 8,
        }}
      >
        <div
          style={{
            fontFamily: FONT_QUESTION,
            fontSize: 32,
            letterSpacing: 7,
            color: 'rgba(255,255,255,0.95)',
          }}
        >
          RESPOSTA
        </div>

        <div style={{marginTop: 2, display: 'flex', justifyContent: 'center'}}>
          <StrokedText
            size={answerSize(q.answer)}
            fill={COLORS.white}
            stroke={INK}
            strokeWidth={8}
            fontFamily={FONT_QUESTION}
            letterSpacing={-1}
          >
            {q.answer}
          </StrokedText>
        </div>
      </div>

      {/* fitinha */}
      <div style={{position: 'absolute', left: '50%', top: -46, transform: 'translateX(-50%) rotate(-2deg)'}}>
        <Pill bg={COLORS.red} size={34} height={60} borderWidth={6} depth={6} padding="0 22px" letterSpacing={3}>
          <CheckIcon size={34} color="#FFE9E7" />
          ACERTOU
        </Pill>
      </div>
    </div>
  );
};
