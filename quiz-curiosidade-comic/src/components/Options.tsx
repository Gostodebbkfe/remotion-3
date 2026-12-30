import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {ScheduledQuestion} from '../data/timeline';
import {FONT_QUESTION} from '../fonts';
import {COLORS, INK, pop} from '../theme';
import {COMIC, Panel, halftone} from '../comic';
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

/** Três alternativas A/B/C em tiras de revista; a correta acende em verde na revelação. */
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
        const plateW = WIDTH - 46;
        const plateH = ROW - 16;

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
              opacity: ((enter > 0 ? 1 : 0) * (dim ? 0.58 : 1)) * (1 - exit),
            }}
          >
            <div style={{position: 'absolute', left: 46, top: 8, width: plateW, height: plateH}}>
              <Panel
                w={plateW}
                h={plateH}
                tone={correct && revealed ? COMIC.green : '#FDF7E6'}
                border={6}
                shadow={9}
                dots={0.1}
                dotsColor={correct && revealed ? 'rgba(11,30,18,0.22)' : 'rgba(23,19,15,0.14)'}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 24px 0 88px',
                    boxSizing: 'border-box',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_QUESTION,
                      fontSize: optionSize(o.text),
                      color: correct && revealed ? COMIC.cream : INK,
                      letterSpacing: -0.5,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {o.text}
                  </div>
                </div>
              </Panel>
            </div>

            {/* disco da letra */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 16,
                width: 118,
                height: ROW - 32,
                borderRadius: (ROW - 32) / 2,
                background: correct && revealed ? COMIC.green : COMIC.red,
                border: `6px solid ${COMIC.ink}`,
                boxShadow: `0 8px 0 rgba(23,19,15,0.28)`,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_QUESTION,
                fontSize: 62,
                color: COMIC.cream,
              }}
            >
              <div style={{position: 'absolute', inset: 0, ...halftone('rgba(23,19,15,0.22)', 12, 0.3)}} />
              <div style={{position: 'relative'}}>
                {correct && revealed ? <CheckIcon size={62} color={COMIC.cream} stroke={COMIC.greenDeep} /> : o.key}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};
