import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';
import {FONT_DISPLAY, FONT_QUESTION} from '../fonts';
import {COLORS, INK, pop, snap} from '../theme';
import {CEL} from '../cel';
import {AtomIcon, Pill, StrokedText} from './Common';

export const ExprList = ['think', 'shout', 'laugh', 'shock', 'wink'] as const;
export type Expr = (typeof ExprList)[number];

/** Ícone de lâmpada (o "estalo" da curiosidade). */
export const BulbIcon: React.FC<{size?: number}> = ({size = 70}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="40" r="28" fill="#FFE04A" stroke={INK} strokeWidth="7" />
    <path d="M38 64h24v14a6 6 0 0 1-6 6H44a6 6 0 0 1-6-6z" fill="#B9B4AE" stroke={INK} strokeWidth="7" />
    <path d="M44 62v-8M56 62v-8" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    <path d="M50 12v-8M78 22l6-6M22 22l-6-6" stroke={INK} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

/** Livro aberto. */
export const BookIcon: React.FC<{size?: number}> = ({size = 70}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 26c-10-8-24-8-34-3v50c10-5 24-5 34 3z" fill="#FFF3D6" stroke={INK} strokeWidth="7" />
    <path d="M50 26c10-8 24-8 34-3v50c-10-5-24-5-34 3z" fill="#FFE7B8" stroke={INK} strokeWidth="7" />
    <path d="M50 26v50" stroke={INK} strokeWidth="6" />
  </svg>
);

/** Marca do app: QUIZ / CURIOSIDADE / TEMAS VARIADOS. */
export const Logo: React.FC<{frame: number; scale?: number}> = ({frame, scale = 1}) => {
  const {fps} = useVideoConfig();
  const q = spring({frame: frame - 2, fps, config: {damping: 13, mass: 0.4, stiffness: 190}});
  const c = spring({frame: frame - 5, fps, config: {damping: 12, mass: 0.45, stiffness: 170}});
  const tag = snap(frame, 10, 8);

  return (
    <div
      style={{
        position: 'absolute',
        top: 10,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: `scale(${scale})`,
        transformOrigin: '50% 0%',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          width: 900,
          height: 206,
          background: CEL.ink,
          clipPath: 'polygon(26px 0, calc(100% - 26px) 0, 100% 26px, 100% calc(100% - 26px), calc(100% - 26px) 100%, 26px 100%, 0 calc(100% - 26px), 0 26px)',
          opacity: 0.9,
          transform: `translateY(${(1 - q) * -80}px)`,
        }}
      />
      <div style={{display: 'flex', alignItems: 'center', gap: 14, transform: `translateY(${(1 - q) * -60}px)`, position: 'relative'}}>
        <div style={{transform: 'rotate(-12deg)'}}>
          <BulbIcon size={72} />
        </div>
        <StrokedText size={96} fill={CEL.creamLight} stroke={CEL.ink} strokeWidth={13} letterSpacing={3}>
          QUIZ
        </StrokedText>
        <div style={{transform: 'rotate(10deg)'}}>
          <AtomIcon size={70} />
        </div>
      </div>

      <div style={{marginTop: -14, transform: `scale(${0.7 + 0.3 * c})`}}>
        <StrokedText size={112} fill={CEL.goldMid} stroke={CEL.ink} strokeWidth={14} letterSpacing={-3}>
          CURIOSIDADE
        </StrokedText>
      </div>

      <div
        style={{
          marginTop: -16,
          background: CEL.goldMid,
          clipPath: 'polygon(14px 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0 50%)',
          boxShadow: '0 6px 0 rgba(16,26,44,0.35)',
          padding: '2px 40px 6px', 
          transform: `scale(${tag})`,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <BookIcon size={44} />
        <span style={{fontFamily: FONT_DISPLAY, fontSize: 44, color: CEL.ink, letterSpacing: 4}}>TEMAS VARIADOS</span>
      </div>
    </div>
  );
};

/** Faixa com NÍVEL · CATEGORIA · contador. */
export const TopBar: React.FC<{levelLabel: string; category?: string; index: number; total: number; color?: string}> = ({
  levelLabel,
  category,
  index,
  total,
  color = COLORS.green,
}) => (
  <div
    style={{
      position: 'absolute',
      top: 318,
      left: 0,
      right: 0,
      padding: '0 40px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    }}
  >
    <Pill bg={COLORS.red} size={40} height={72} borderWidth={7} depth={9} padding="0 26px" letterSpacing={1}>
      {levelLabel}
    </Pill>
    {category ? (
      <Pill bg={color} size={38} height={72} borderWidth={7} depth={9} padding="0 24px" letterSpacing={1}>
        {category}
      </Pill>
    ) : (
      <div />
    )}
    <Pill bg={COLORS.blue} size={40} height={72} borderWidth={7} depth={9} padding="0 24px" letterSpacing={1}>
      {String(index).padStart(2, '0')} / {total}
    </Pill>
  </div>
);

export const Footer: React.FC<{frame: number}> = ({frame}) => (
  <div
    style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 74,
      background: CEL.ink,
      borderTop: `4px solid rgba(255,248,228,0.22)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
      fontFamily: FONT_DISPLAY,
      color: CEL.creamLight,
      fontSize: 30,
      letterSpacing: 2,
      opacity: 0.95,
    }}
  >
    QUIZ CURIOSIDADE
    <span style={{opacity: 0.55}}>•</span>
    TEMAS VARIADOS
  </div>
);

/** Bolinhas de progresso (uma por pergunta). */
export const Dots: React.FC<{total: number; answered: number; lastAt: number; frame: number}> = ({
  total,
  answered,
  lastAt,
  frame,
}) => {
  const {fps} = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        top: 1386,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {Array.from({length: total}).map((_, i) => {
        const on = i < answered;
        const bump = on ? pop(frame, lastAt + i * 0.4, fps, {damping: 9, mass: 0.3, stiffness: 300}) : 0;
        return (
          <div
            key={i}
            style={{
              width: 40,
              height: 40,
              clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
              background: on ? CEL.goldMid : CEL.creamLight,
              border: `4px solid ${INK}`,
              boxShadow: 'inset 0 -6px 0 rgba(16,26,44,0.22)',
              transform: `scale(${1 + (on ? 0.12 * bump : 0)})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {on ? (
              <svg width={22} height={22} viewBox="0 0 24 24">
                <path d="M4 12.5l5 5 11-11" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export const Acertos: React.FC<{answered: number; total: number; frame: number}> = ({answered, total, frame}) => {
  const {fps} = useVideoConfig();
  const s = pop(frame, 0, fps);
  return (
    <div
      style={{
        position: 'absolute',
        top: 1458,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        transform: `scale(${s})`,
      }}
    >
      <Pill bg={COLORS.gold} size={36} height={68} borderWidth={7} depth={8} padding="0 28px" letterSpacing={1}>
        <span style={{color: INK}}>ACERTOS</span>&nbsp;
        <span style={{fontSize: 44, color: INK}}>{answered}</span>
        <span style={{fontSize: 28, color: 'rgba(18,16,14,0.7)'}}>/{total}</span>
      </Pill>
    </div>
  );
};

/** utilizado nos snaps de saída */
export const exitWhip = (frame: number, at: number, dur: number) =>
  interpolate(frame, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const FONT_TITLE = FONT_QUESTION;
