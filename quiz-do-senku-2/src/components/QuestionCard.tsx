import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {ScheduledQuestion} from '../data/timeline';
import {FONT_QUESTION} from '../fonts';
import {categoryColor, LAYOUT} from '../layout';
import {COLORS, INK, pop} from '../theme';
import {Pill} from './Common';

const AVAILABLE = LAYOUT.card.width - 124; // padding lateral interno

/** Mede o texto com a fonte real (canvas) para não estourar o cartão. */
const ctx = (() => {
  if (typeof document === 'undefined') return null;
  try {
    return document.createElement('canvas').getContext('2d');
  } catch {
    return null;
  }
})();

const widthCache = new Map<string, number>();

const textWidth = (text: string, size: number): number => {
  const key = `${size}|${text}`;
  const hit = widthCache.get(key);
  if (hit !== undefined) return hit;
  let w = 0;
  if (ctx) {
    ctx.font = `${size}px ${FONT_QUESTION}`;
    w = ctx.measureText(text).width;
  }
  if (!w || !Number.isFinite(w)) w = text.length * size * 0.66;
  widthCache.set(key, w);
  return w;
};

const REF = 100;

/** Divide as palavras em exatamente n linhas equilibrando a largura. */
const partition = (words: string[], n: number): string[] => {
  const cost = (from: number, to: number) => textWidth(words.slice(from, to).join(' '), REF);

  const best = (from: number, lines: number): {cost: number; cut: number[]} => {
    if (lines === 1) return {cost: cost(from, words.length), cut: [words.length]};
    let bestCost = Infinity;
    let bestCut: number[] = [];
    for (let i = from + 1; i <= words.length - lines + 1; i++) {
      const head = cost(from, i);
      const rest = best(i, lines - 1);
      const widest = Math.max(head, rest.cost);
      const narrowest = Math.min(head, rest.cost);
      // penaliza linha muito curta para o bloco não ficar desequilibrado
      const score = widest * (1 + 0.22 * (1 - narrowest / widest));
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

/**
 * Escolhe o arranjo (1..3 linhas) que permite a MAIOR fonte possível
 * sem passar da largura do cartão, com pequena penalidade por linha extra.
 */
export const layoutQuestion = (text: string): {lines: string[]; size: number} => {
  const words = text.split(/\s+/).filter(Boolean);
  const caps = [126, 112, 94];

  // o bloco também precisa caber na altura útil do cartão
  const alturaUtil = LAYOUT.card.height - 104;

  let best = {lines: [text], size: 80, score: -1};
  for (let n = 1; n <= Math.min(3, words.length); n++) {
    const lines = partition(words, n);
    const widest = Math.max(...lines.map((l) => textWidth(l, REF)));
    const porLargura = (AVAILABLE / widest) * REF;
    const porAltura = alturaUtil / (n * 1.06);
    const size = Math.min(caps[n - 1], porLargura, porAltura);
    const score = size - n * 4;
    if (score > best.score) best = {lines, size, score};
  }
  return {lines: best.lines, size: Math.max(54, Math.round(best.size))};
};

export const QuestionCard: React.FC<{q: ScheduledQuestion; frame: number}> = ({q, frame}) => {
  const {fps} = useVideoConfig();
  const local = frame - q.start;
  const card = LAYOUT.card;

  const enter = spring({frame: local, fps, config: {damping: 14, mass: 0.35, stiffness: 330}});
  const exit = interpolate(frame, [q.end - 6, q.end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scale = 0.82 + 0.18 * enter + exit * 0.06;
  const y = (1 - enter) * 70;
  const rot = (1 - enter) * -3 + exit * 2;

  const catEnter = pop(frame, q.start + 3, fps, {damping: 10, mass: 0.4, stiffness: 190});
  const {lines, size} = layoutQuestion(q.text);

  return (
    <div
      style={{
        position: 'absolute',
        left: card.left,
        top: card.top,
        width: card.width,
        height: card.height,
        transform: `translateY(${y}px) scale(${scale}) rotate(${rot}deg)`,
        opacity: (enter > 0 ? 1 : 0) * (1 - exit),
      }}
    >
      {/* cartão branco */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: COLORS.white,
          border: `${card.border}px solid ${INK}`,
          borderRadius: card.radius,
          boxShadow: `0 18px 0 rgba(18,16,14,0.24)`,
        }}
      />

      {/* etiqueta da categoria */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: -36,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${0.6 + 0.4 * catEnter})`,
        }}
      >
        <Pill
          bg={categoryColor(q.category)}
          size={40}
          height={70}
          borderWidth={7}
          depth={7}
          padding="0 36px"
          letterSpacing={2}
        >
          {q.category}
        </Pill>
      </div>

      {/* pergunta */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '58px 40px 20px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{width: '100%', textAlign: 'center'}}>
          {lines.map((line, i) => (
            <div
              key={i}
              style={{
                fontFamily: FONT_QUESTION,
                fontSize: size,
                lineHeight: 1.06,
                color: INK,
                letterSpacing: -1.5,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
