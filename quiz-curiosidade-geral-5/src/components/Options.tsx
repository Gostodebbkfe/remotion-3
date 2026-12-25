import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {ScheduledQuestion} from '../data/timeline';
import {FONT_QUESTION} from '../fonts';
import {COLORS, INK, pop} from '../theme';
import {CheckIcon} from './Common';
import {measure} from './QuestionCard';

const LEFT = 492;
const WIDTH = 548;
const ROW = 146;
const GAP = 26;
const TOP = 806;

const optionSize = (text: string) => {
  // 336 = placa (502) − bordas/paddings; o √ não ocupa espaço (vai no círculo da letra)
  const util = 336;
  const fit = (util / measure(text, 100)) * 100;
  return Math.round(Math.min(62, Math.max(26, fit)) * 10) / 10;
};

/** Três alternativas A/B/C; a correta acende verde na revelação. */
export const Options: React.FC<{q: ScheduledQuestion; frame: number}> = ({q, frame}) => {
  const {fps} = useVideoConfig();
  const exit = interpolate(frame, [q.end - 5, q.end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const revealed = frame >= q.revealStart;

  return (
    <>
      {q.options.map((o, i) => {
        const top = TOP + i * (ROW + GAP);
        const enter = spring({
          frame: frame - (q.start + 4 + i * 3),
          fps,
          config: {damping: 13, mass: 0.35, stiffness: 260},
        });
        const correct = o.key === q.answer;
        const hitAt = q.revealStart;
        const hit = correct && revealed ? pop(frame, hitAt, fps, {damping: 8, mass: 0.3, stiffness: 320}) : 0;
        const dim = revealed && !correct;

        return (
          <div
            key={o.key}
            style={{
              position: 'absolute',
              left: LEFT,
              top,
              width: WIDTH,
              height: ROW,
              transform: `translateX(${(1 - enter) * 120}px) scale(${1 + hit * 0.06})`,
              opacity: ((enter > 0 ? 1 : 0) * (dim ? 0.34 : 1)) * (1 - exit),
            }}
          >
            {/* placa */}
            <div
              style={{
                position: 'absolute',
                left: 46,
                right: 0,
                top: 8,
                bottom: 8,
                background: correct && revealed ? COLORS.green : 'rgba(255,255,255,0.97)',
                borderRadius: 34,
                border: `8px solid ${correct && revealed ? '#0A5D28' : COLORS.gold}`,
                boxShadow: `0 0 0 6px ${INK}, 0 12px 0 rgba(70,15,0,0.28)`,
                display: 'flex',
                alignItems: 'center',
                padding: '0 26px 0 92px',
                boxSizing: 'border-box',
                gap: 14,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_QUESTION,
                  fontSize: optionSize(o.text),
                  color: correct && revealed ? '#fff' : INK,
                  letterSpacing: -0.5,
                  whiteSpace: 'nowrap',
                  flex: 1,
                }}
              >
                {o.text}
              </div>
            </div>

            {/* círculo da letra */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 16,
                width: 118,
                height: ROW - 32,
                borderRadius: (ROW - 32) / 2,
                background: correct && revealed ? COLORS.green : COLORS.blue,
                border: `7px solid ${INK}`,
                boxShadow: 'inset 0 -8px 0 rgba(0,0,0,0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_QUESTION,
                fontSize: 62,
                color: '#fff',
              }}
            >
              {correct && revealed ? <CheckIcon size={62} color="#fff" stroke="#0A5D28" /> : o.key}
            </div>
          </div>
        );
      })}
    </>
  );
};
