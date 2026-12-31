import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {ScheduledQuestion} from '../data/timeline';
import {FONT_QUESTION} from '../fonts';
import {COLORS, INK, clamp} from '../theme';
import {CEL, Prism, chamferPath, RAMPS} from '../cel';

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

/** Painel low poly com a pergunta + cronômetro cel shading. */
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

  const barH = 46;
  const fillW = Math.max(0, PLATE.width * t);
  const cream = {light: CEL.creamLight, mid: CEL.creamMid, deep: CEL.creamDeep};
  const barRamp = critico ? RAMPS[4] : RAMPS[1];

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: PLATE.left,
          top: PLATE.top,
          width: PLATE.width,
          height: PLATE.height,
          transform: `translateY(${(1 - enter) * -60}px) scale(${0.88 + 0.12 * enter})`,
          opacity: (enter > 0 ? 1 : 0) * (1 - exit),
        }}
      >
        <Prism w={PLATE.width} h={PLATE.height} ramp={cream} cut={30} bevel={14} stroke={7} shadow={13}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '22px 48px',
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
        </Prism>
      </div>

      {/* cronômetro: barra facetada que enche */}
      <div
        style={{
          position: 'absolute',
          left: PLATE.left,
          top: PLATE.top + PLATE.height + 22,
          width: PLATE.width,
          height: barH,
          opacity: 1 - exit,
        }}
      >
        <svg width={PLATE.width} height={barH + 8} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <path d={chamferPath(PLATE.width, barH, 12)} transform="translate(0 6)" fill="rgba(16,26,44,0.22)" />
          <path d={chamferPath(PLATE.width, barH, 12)} fill={CEL.creamLight} stroke={CEL.ink} strokeWidth={6} strokeLinejoin="round" />
          <clipPath id="timerClip">
            <path d={chamferPath(PLATE.width - 8, barH - 8, 9)} transform="translate(4 4)" />
          </clipPath>
          <g clipPath="url(#timerClip)">
            <rect x={4} y={4} width={Math.max(0, fillW - 12)} height={barH - 8} fill={barRamp.mid} />
            <rect x={4} y={4} width={Math.max(0, fillW - 12)} height={(barH - 8) * 0.5} fill={barRamp.light} opacity={0.75} />
            <rect x={4} y={barH / 2 + 2} width={Math.max(0, fillW - 12)} height={(barH - 8) * 0.4} fill={barRamp.deep} opacity={0.45} />
          </g>
          {[1, 2].map((k) => (
            <line
              key={k}
              x1={(PLATE.width * k) / 3}
              y1={4}
              x2={(PLATE.width * k) / 3}
              y2={barH - 4}
              stroke={CEL.ink}
              strokeWidth={4}
              opacity={0.5}
            />
          ))}
        </svg>
      </div>
    </>
  );
};
