import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {ScheduledQuestion} from '../data/timeline';
import {FONT_QUESTION} from '../fonts';
import {COLORS, INK, pop} from '../theme';
import {PAPER, Paper, cutRect, paperGrain} from '../paper';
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

/** Três alternativas A/B/C em tiras de papel; a correta acende em verde na revelação. */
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
              transform: `translateX(${(1 - enter) * 120}px) scale(${1 + hit * 0.06}) rotate(${(i - 1) * 0.5}deg)`,
              opacity: ((enter > 0 ? 1 : 0) * (dim ? 0.38 : 1)) * (1 - exit),
            }}
          >
            {/* tira de papel */}
            <div style={{position: 'absolute', left: 46, top: 8, width: plateW, height: plateH}}>
              <Paper
                w={plateW}
                h={plateH}
                tone={correct && revealed ? PAPER.green : PAPER.card}
                seed={31 + i * 9}
                amp={4}
                step={40}
                under={correct && revealed ? PAPER.greenDeep : PAPER.creamDeep}
                underOff={[8, 11]}
                depth={10}
                soft={18}
                grain={0.28}
                edge={0.3}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                left: 46,
                top: 8,
                width: plateW,
                height: plateH,
                display: 'flex',
                alignItems: 'center',
                padding: '0 26px 0 92px',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  fontFamily: FONT_QUESTION,
                  fontSize: optionSize(o.text),
                  color: correct && revealed ? '#FFFCF3' : INK,
                  letterSpacing: -0.5,
                  whiteSpace: 'nowrap',
                }}
              >
                {o.text}
              </div>
            </div>

            {/* disco de papel com a letra */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 16,
                width: 118,
                height: ROW - 32,
                borderRadius: (ROW - 32) / 2,
                background: correct && revealed ? PAPER.green : PAPER.red,
                clipPath: 'circle(50% at 50% 50%)',
                boxShadow: `0 8px 0 ${PAPER.shadow}, inset 0 -6px 0 rgba(59,42,28,0.20)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_QUESTION,
                fontSize: 62,
                color: '#FFFCF3',
              }}
            >
              <div style={paperGrain(0.32)} />
              <div style={{position: 'relative'}}>
                {correct && revealed ? <CheckIcon size={62} color="#FFFCF3" stroke={PAPER.greenDeep} /> : o.key}
              </div>
            </div>

            {/* linha de corte atrás do disco (papel rasgado) */}
            <div
              style={{
                position: 'absolute',
                left: 54,
                top: ROW - 4,
                width: plateW - 40,
                height: 5,
                background: 'rgba(59,42,28,0.10)',
                clipPath: `path('${cutRect(plateW - 40, 5, 71 + i, 1.6, 40)}')`,
              }}
            />
          </div>
        );
      })}
    </>
  );
};
