import React from 'react';
import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {FONT_DISPLAY} from '../fonts';
import {COLORS, INK, snap} from '../theme';
import {makeBurst, Pill, StrokedText} from './Common';
import {Globe} from './Globe';

/** Tela de chamada entre níveis: "está preparado pro nível X?" → "ENTÃO VAMOS LÁ!".
 *  Quando a chamada traz um recado (`lines`/`note`), o cartão mostra o aviso e a
 *  estrela recebe o lembrete — usado na virada do nível 1 pro 2 deste vídeo. */
export const LevelIntro: React.FC<{
  frame: number;
  start: number;
  end: number;
  levelId: number;
  title: string;
  button: string;
  subtitle: string;
  lines?: string[];
  note?: string;
}> = ({frame, start, end, levelId, title, button, subtitle, lines, note}) => {
  const {fps} = useVideoConfig();
  const local = frame - start;
  const frames = end - start;
  const comRecado = Boolean(lines && lines.length);

  const burst = spring({frame: local - 2, fps, config: {damping: 12, mass: 0.6, stiffness: 130}});
  const card = spring({frame: local - 6, fps, config: {damping: 13, mass: 0.4, stiffness: 240}});
  // com recado: o bloco de baixo entra na hora do "acertou mais de uma?" e o
  // bilhete final no "recomece o vídeo!" — alinhado com a locução de 4,1 s
  const seal = snap(frame, start + (comRecado ? 62 : 30), 9);
  const sub = snap(frame, start + (comRecado ? 100 : 40), 9);
  const exit = interpolate(frame, [end - 9, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const linhas = comRecado
    ? (lines as string[])
    : title.includes('PRO NÍVEL')
      ? [title.split(' PRO NÍVEL')[0], `PRO NÍVEL${title.split('PRO NÍVEL')[1]}`]
      : [title];

  return (
    <AbsoluteFill style={{opacity: 1 - exit, transform: `scale(${1 + exit * 0.1})`}}>
      <svg
        width={1080}
        height={1080}
        viewBox="-540 -540 1080 1080"
        style={{
          position: 'absolute',
          left: -20,
          top: 340,
          transform: `scale(${0.55 + 0.35 * burst}) rotate(${local * 1.6}deg)`,
        }}
      >
        <polygon points={makeBurst(22, 520, 400, 2)} fill={COLORS.red} stroke={INK} strokeWidth={12} />
        <polygon points={makeBurst(22, 430, 340, 6)} fill="rgba(255,255,255,0.08)" stroke="none" />
      </svg>

      <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Pill bg={COLORS.blue} size={44} height={82} borderWidth={8} depth={10} padding="0 36px" letterSpacing={2}>
          NÍVEL {levelId}
        </Pill>
      </div>

      <div
        style={{
          position: 'absolute',
          top: comRecado ? 330 : 360,
          left: 70,
          width: 940,
          height: comRecado ? 330 : 300,
          transform: `translateY(${(1 - card) * 70}px) scale(${0.84 + 0.16 * card})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: COLORS.white,
            borderRadius: 40,
            border: `9px solid ${COLORS.gold}`,
            boxShadow: `0 0 0 7px ${INK}, 0 16px 0 rgba(70,15,0,0.3)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 40px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{textAlign: 'center'}}>
            {linhas.map((line) => (
              <div
                key={line}
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: comRecado ? 78 : 76,
                  color: line.includes('ERRAR') ? COLORS.red : INK,
                  lineHeight: 1.04,
                  whiteSpace: 'nowrap',
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: comRecado ? 690 : 700,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <div style={{transform: `scale(${seal}) rotate(-3deg)`}}>
          <div
            style={{
              background: COLORS.gold,
              border: `9px solid ${INK}`,
              borderRadius: 26,
              padding: comRecado ? '8px 30px 14px' : '8px 38px 14px',
              boxShadow: `0 12px 0 rgba(70,15,0,0.35), inset 0 -8px 0 rgba(0,0,0,0.18)`,
            }}
          >
            <StrokedText
              size={comRecado ? 52 : 66}
              fill={COLORS.white}
              stroke={INK}
              strokeWidth={9}
              fontFamily={FONT_DISPLAY}
            >
              {button}
            </StrokedText>
          </div>
        </div>
        <div style={{opacity: sub, transform: `scale(${0.8 + 0.2 * sub})`}}>
          <Pill
            bg={note ? COLORS.red : COLORS.green}
            size={note ? 48 : 30}
            height={note ? 76 : 58}
            borderWidth={6}
            depth={7}
            padding="0 24px"
            letterSpacing={1}
          >
            {note ?? subtitle}
          </Pill>
        </div>
      </div>

      <Globe expr="shout" exprSince={start + 4} frame={frame} left={6} bottom={200} size={420} />

    </AbsoluteFill>
  );
};
