import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {ScheduledQuestion} from '../data/timeline';
import {FONT_QUESTION} from '../fonts';
import {COLORS, INK, clamp} from '../theme';
import {PAPER, Paper, Tape, cutRect, paperGrain} from '../paper';

export const PLATE = {left: 70, top: 408, width: 940, height: 286};
const INNER = PLATE.width - 130;

const ctx = (() => {
  if (typeof document === 'undefined') return null;
  try {
    return document.createElement('canvas').getContext('2d');
  } catch {
    return null;
  }
})();

const cache = new Map<string, number>();

export const measure = (text: string, size: number, family = FONT_QUESTION): number => {
  const key = `${family}|${size}|${text}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  let w = 0;
  let pronto = false;
  if (ctx) {
    ctx.font = `${size}px ${family}`;
    w = ctx.measureText(text).width;
    pronto = typeof document === 'undefined' || !document.fonts || document.fonts.check(`${size}px ${family}`);
  }
  if (!w || !Number.isFinite(w)) {
    w = text.length * size * 0.7;
    pronto = false;
  }
  // só memoriza quando a fonte já estava carregada (senão a medida é do fallback)
  if (pronto) cache.set(key, w);
  return w;
};

const REF = 100;

const partition = (words: string[], n: number): string[] => {
  const w = (from: number, to: number) => measure(words.slice(from, to).join(' '), REF);
  const best = (from: number, lines: number): {cost: number; cut: number[]} => {
    if (lines === 1) return {cost: w(from, words.length), cut: [words.length]};
    let bestCost = Infinity;
    let bestCut: number[] = [];
    for (let i = from + 1; i <= words.length - lines + 1; i++) {
      const head = w(from, i);
      const rest = best(i, lines - 1);
      const widest = Math.max(head, rest.cost);
      const score = widest * (1 + 0.22 * (1 - Math.min(head, rest.cost) / widest));
      if (score < bestCost) {
        bestCost = score;
        bestCut = [i, ...rest.cut];
      }
    }
    return {cost: bestCost, cut: bestCut};
  };
  const {cut} = best(0, n);
  const lines: string[] = [];
  let prev = 0;
  for (const c of cut) {
    lines.push(words.slice(prev, c).join(' '));
    prev = c;
  }
  return lines;
};

/** Maior fonte que cabe na placa (1 a 3 linhas). */
export const fitPlate = (text: string): {lines: string[]; size: number} => {
  const words = text.split(/\s+/).filter(Boolean);
  const caps = [104, 92, 80];
  const alturaUtil = PLATE.height - 96;
  let best = {lines: [text], size: 80, score: -1};
  for (let n = 1; n <= Math.min(3, words.length); n++) {
    const lines = partition(words, n);
    const widest = Math.max(...lines.map((l) => measure(l, REF)));
    const size = Math.min(caps[n - 1], ((INNER * 0.93) / widest) * REF, alturaUtil / (n * 1.08));
    const score = size - n * 3;
    if (score > best.score) best = {lines, size, score};
  }
  return {lines: best.lines, size: Math.max(46, Math.round(best.size))};
};

/** Placa de papel com a pergunta + fita do cronômetro. */
export const QuestionCard: React.FC<{q: ScheduledQuestion; frame: number}> = ({q, frame}) => {
  const {fps} = useVideoConfig();
  const local = frame - q.start;
  const enter = spring({frame: local, fps, config: {damping: 15, mass: 0.35, stiffness: 330}});
  const exit = interpolate(frame, [q.end - 5, q.end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const {lines, size} = fitPlate(q.text);

  const left = q.timerStart;
  const total = q.timerEnd - q.timerStart;
  const t = clamp((frame - left) / total, 0, 1);
  const restante = 1 - t;
  const critico = restante <= 1 / 3;

  const barH = 36;
  const fillW = Math.max(0, PLATE.width * t);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: PLATE.left,
          top: PLATE.top,
          width: PLATE.width,
          height: PLATE.height,
          transform: `translateY(${(1 - enter) * -60}px) scale(${0.86 + 0.14 * enter}) rotate(${(1 - enter) * 2 - 0.6}deg)`,
          opacity: (enter > 0 ? 1 : 0) * (1 - exit),
        }}
      >
        <Paper
          w={PLATE.width}
          h={PLATE.height}
          tone={PAPER.card}
          seed={21}
          amp={5}
          step={38}
          under={PAPER.mustard}
          underOff={[7, 9]}
          depth={8}
          soft={24}
        />

        {/* fitas nas pontas de cima */}
        <Tape w={210} h={54} tone={PAPER.mustard} rotate={-8} seed={41} style={{left: -42, top: -16}} opacity={0.62} />
        <Tape w={150} h={48} tone={PAPER.teal} rotate={7} seed={53} style={{right: -34, top: -12}} opacity={0.5} />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px 44px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{textAlign: 'center', width: '100%'}}>
            {lines.map((line) => (
              <div
                key={line}
                style={{
                  fontFamily: FONT_QUESTION,
                  fontSize: size,
                  lineHeight: 1.04,
                  letterSpacing: -1,
                  color: INK,
                  whiteSpace: 'nowrap',
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* cronômetro: fita de papel que encurta */}
      <div
        style={{
          position: 'absolute',
          left: PLATE.left,
          top: PLATE.top + PLATE.height + 24,
          width: PLATE.width,
          height: barH,
          opacity: 1 - exit,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#D5B784',
            clipPath: `path('${cutRect(PLATE.width, barH, 61, 3.6, 30)}')`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 4,
            top: 4,
            bottom: 4,
            width: Math.max(0, fillW - 6),
            background: critico ? '#B8331F' : PAPER.red,
            clipPath: `path('${cutRect(Math.max(1, fillW - 6), barH - 8, 63, 3.2, 26)}')`,
            boxShadow: 'inset 0 -6px 0 rgba(59,42,28,0.14)',
          }}
        >
          <div style={paperGrain(0.3)} />
        </div>
        {[1, 2].map((k) => (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: `${(k / 3) * 100}%`,
              top: -4,
              bottom: -4,
              width: 4,
              background: 'rgba(59,42,28,0.45)',
            }}
          />
        ))}
      </div>
    </>
  );
};
