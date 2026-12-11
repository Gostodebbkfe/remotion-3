import React from 'react';
import {FONT_DISPLAY} from '../fonts';
import {COLORS, INK, snap} from '../theme';
import {AtomIcon, FlaskIcon, Pill, StrokedText} from './Common';

/** Logo "QUIZ DO SENKU" — placa azul inclinada com frasco e átomo. */
export const Logo: React.FC<{
  frame: number;
  scale?: number;
  entry?: number;
  style?: React.CSSProperties;
}> = ({frame, scale = 1, entry = 1, style}) => {
  const float = Math.sin(frame / 22) * 4;

  return (
    <div
      style={{
        position: 'relative',
        width: 860,
        height: 214,
        transform: `scale(${scale}) translateY(${float}px)`,
        ...style,
      }}
    >
      {/* placa */}
      <div
        style={{
          position: 'absolute',
          left: 74,
          top: 42,
          width: 712,
          height: 150,
          background: COLORS.blueDark,
          border: `8px solid ${INK}`,
          borderRadius: 26,
          transform: 'skewX(-7deg)',
          boxShadow: `0 12px 0 ${INK}`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 74,
          top: 42,
          width: 712,
          height: 60,
          background: 'rgba(255,255,255,0.14)',
          borderTopLeftRadius: 18,
          borderTopRightRadius: 18,
          transform: 'skewX(-7deg)',
        }}
      />

      {/* QUIZ DO */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: '100%',
          top: 4,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <StrokedText size={54} fill={COLORS.white} stroke={INK} strokeWidth={6} letterSpacing={2}>
          QUIZ DO
        </StrokedText>
      </div>

      {/* SENKU */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: '100%',
          top: 56,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div style={{filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.28))'}}>
          <StrokedText size={128} fill={COLORS.yellow} stroke={INK} strokeWidth={11} letterSpacing={1}>
            SENKU
          </StrokedText>
        </div>
      </div>

      <FlaskIcon size={126} style={{position: 'absolute', left: 6, top: 52, transform: 'rotate(-14deg)'}} />
      <AtomIcon size={118} style={{position: 'absolute', right: 2, top: 46, transform: 'rotate(12deg)'}} />
      <div style={{opacity: 1 - Math.abs(entry - 1) * 0}} />
    </div>
  );
};

export const LevelPill: React.FC<{level: number; top: number; left: number; entry?: number}> = ({
  level,
  top,
  left,
  entry = 1,
}) => (
  <div style={{position: 'absolute', top, left, transform: `scale(${entry})`, transformOrigin: 'left center'}}>
    <Pill bg={COLORS.red} size={42} height={76} borderWidth={7} depth={9} padding="0 34px" letterSpacing={1}>
      NÍVEL {level}
    </Pill>
  </div>
);

export const CounterPill: React.FC<{index: number; total: number; top: number; right: number; entry?: number}> = ({
  index,
  total,
  top,
  right,
  entry = 1,
}) => (
  <div style={{position: 'absolute', top, right, transform: `scale(${entry})`, transformOrigin: 'right center'}}>
    <Pill
      bg={COLORS.blue}
      size={42}
      height={76}
      borderWidth={7}
      depth={9}
      padding="0 30px"
      letterSpacing={1}
      fontFamily={FONT_DISPLAY}
    >
      {String(index).padStart(2, '0')}
      <span style={{opacity: 0.65, margin: '0 6px'}}>/</span>
      {String(total).padStart(2, '0')}
    </Pill>
  </div>
);

/** Barra de progresso do quiz inteiro. */
export const ProgressBar: React.FC<{value: number; top: number}> = ({value, top}) => {
  const w = 812;
  const h = 56;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div style={{position: 'absolute', top, left: (1080 - w) / 2, width: w}}>
      <div
        style={{
          position: 'relative',
          width: w,
          height: h,
          background: 'rgba(255,255,255,0.82)',
          border: `7px solid ${INK}`,
          borderRadius: 999,
          boxShadow: `0 8px 0 ${INK}`,
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: `${pct * 100}%`,
            background: `linear-gradient(90deg, ${COLORS.yellow} 0%, ${COLORS.green} 100%)`,
            borderRight: pct > 0.02 ? `6px solid ${INK}` : undefined,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 6,
            height: 12,
            background: 'rgba(255,255,255,0.35)',
            borderRadius: 999,
          }}
        />
      </div>
    </div>
  );
};

export const Footer: React.FC<{top: number}> = ({top}) => (
  <div
    style={{
      position: 'absolute',
      top,
      left: 0,
      right: 0,
      height: 76,
      background: 'rgba(18,16,14,0.82)',
      borderTop: `5px solid ${INK}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
      fontFamily: FONT_DISPLAY,
      color: '#fff',
      fontSize: 30,
      letterSpacing: 1.6,
    }}
  >
    QUIZ DO SENKU
    <span style={{opacity: 0.55}}>•</span>
    DESAFIO CIENTÍFICO
  </div>
);

/** Faixa de flash usada nas viradas. */
export const Flash: React.FC<{opacity: number}> = ({opacity}) =>
  opacity <= 0.001 ? null : (
    <div style={{position: 'absolute', inset: 0, background: '#fff', opacity, pointerEvents: 'none'}} />
  );

export const flashAt = (frame: number, start: number, duration: number) => {
  if (frame < start || frame > start + duration) return 0;
  return snap(frame, start, duration);
};
