import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {ScheduledQuestion} from '../data/timeline';
import {FONT_QUESTION} from '../fonts';
import {COLORS, INK, pop} from '../theme';
import {CEL, HexBadge, Prism, RAMPS} from '../cel';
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

/** Três alternativas A/B/C em placas low poly; a correta acende verde na revelação. */
export const Options: React.FC<{q: ScheduledQuestion; frame: number}> = ({q, frame}) => {
  const {fps} = useVideoConfig();
  const exit = interpolate(frame, [q.end - 5, q.end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const revealed = frame >= q.revealStart;
  const cream = {light: CEL.creamLight, mid: CEL.creamMid, deep: CEL.creamDeep};
  const green = {light: CEL.greenLight, mid: CEL.greenMid, deep: CEL.greenDeep};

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
              transform: `translateX(${(1 - enter) * 120}px) scale(${1 + hit * 0.05})`,
              opacity: ((enter > 0 ? 1 : 0) * (dim ? 0.55 : 1)) * (1 - exit),
            }}
          >
            <div style={{position: 'absolute', left: 46, top: 8, width: plateW, height: plateH}}>
              <Prism
                w={plateW}
                h={plateH}
                ramp={correct && revealed ? green : cream}
                cut={22}
                bevel={11}
                stroke={6}
                shadow={9}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 24px 0 96px',
                    boxSizing: 'border-box',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_QUESTION,
                      fontSize: optionSize(o.text),
                      color: INK,
                      letterSpacing: -0.5,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {o.text}
                  </div>
                </div>
              </Prism>
            </div>

            {/* selo hexagonal da letra */}
            <div style={{position: 'absolute', left: 0, top: 8}}>
              <HexBadge
                size={ROW - 10}
                ramp={correct && revealed ? green : RAMPS[4]}
                stroke={6}
                style={{position: 'relative'}}
              >
                <span
                  style={{
                    fontFamily: FONT_QUESTION,
                    fontSize: 64,
                    color: CEL.creamLight,
                    textShadow: `0 4px 0 rgba(16,26,44,0.45)`,
                  }}
                >
                  {correct && revealed ? <CheckIcon size={56} color={CEL.creamLight} stroke={CEL.greenDeep} /> : o.key}
                </span>
              </HexBadge>
            </div>
          </div>
        );
      })}
    </>
  );
};
