import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Question, questions} from '../data/questions';
import {LOCAL} from '../data/timeline';
import {font, theme} from '../theme';
import {enter, shake} from '../utils/anim';
import {Bolt, Check, Cross} from './Icons';

const proximo = (v: number) => Math.round(v * 100) / 100;

const Rich: React.FC<{text: string; accent: string}> = ({text, accent}) => (
  <>
    {text.split('*').map((chunk, i) =>
      i % 2 === 1 ? (
        <span key={i} style={{color: accent}}>
          {chunk}
        </span>
      ) : (
        <span key={i}>{chunk}</span>
      ),
    )}
  </>
);

const Hud: React.FC<{index: number; accent: string; revealed: boolean}> = ({
  index,
  accent,
  revealed,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = enter(frame, fps, LOCAL.reveal - 1);
  const pill = enter(frame, fps, 2);
  const points = index + (revealed ? 1 : 0);
  const scorePop = revealed
    ? 1 + 0.22 * (1 - spring({frame: frame - LOCAL.reveal, fps, config: {damping: 10, stiffness: 260}}))
    : 1;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 118,
          left: 60,
          opacity: pill,
          transform: `translateY(${(1 - pill) * -20}px)`,
        }}
      >
        <div style={{display: 'flex', gap: 8, marginBottom: 12}}>
          {questions.map((q, i) => (
            <div
              key={q.short}
              style={{
                width: 46,
                height: 5,
                borderRadius: 99,
                background:
                  i < index ? 'rgba(255,255,255,0.55)' : i === index ? accent : 'rgba(255,255,255,0.16)',
              }}
            />
          ))}
        </div>
        <div
          style={{
            fontFamily: font.body,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 4,
            color: 'rgba(255,255,255,0.6)',
          }}
        >
          PERGUNTA {index + 1}/{questions.length}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 118,
          right: 60,
          opacity: pill,
          transform: `translateY(${(1 - pill) * -20}px)`,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          border: `2px solid ${revealed ? 'rgba(124,255,178,0.65)' : 'rgba(255,214,10,0.5)'}`,
          background: revealed ? 'rgba(34,197,94,0.18)' : 'rgba(255,255,255,0.06)',
          borderRadius: 999,
          padding: '10px 24px 10px 18px',
        }}
      >
        <Bolt size={26} color={theme.yellow} />
        <span
          style={{
            fontFamily: font.body,
            fontWeight: 900,
            fontSize: 20,
            letterSpacing: 2,
            color: 'rgba(255,255,255,0.62)',
          }}
        >
          PONTOS
        </span>
        <span
          style={{
            fontFamily: font.display,
            fontSize: 40,
            lineHeight: 1,
            color: revealed ? '#7CFFB2' : '#fff',
            transform: `scale(${scorePop})`,
            display: 'inline-block',
          }}
        >
          {points}
        </span>
      </div>

      {/* +0 voando para fora */}
      {revealed ? (
        <div
          style={{
            position: 'absolute',
            top: 206,
            right: 78,
            fontFamily: font.display,
            fontSize: 40,
            color: '#7CFFB2',
            opacity: interpolate(frame, [LOCAL.reveal, LOCAL.reveal + 10, LOCAL.reveal + 44], [0, 1, 0]),
            transform: `translateY(${interpolate(
              frame,
              [LOCAL.reveal, LOCAL.reveal + 44],
              [0, -46],
            )}px) scale(${0.7 + pop * 0.4})`,
          }}
        >
          +1
        </div>
      ) : null}
    </>
  );
};

export const Round: React.FC<{question: Question; index: number; accent: string}> = ({
  question,
  index,
  accent,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const revealed = frame >= LOCAL.reveal;
  const cardIn = enter(frame, fps, 0, {damping: 16, stiffness: 150});
  const qIn = enter(frame, fps, LOCAL.question);
  const quake = shake(frame, LOCAL.reveal, 16, 14);
  const punch = interpolate(frame, [0, 9], [1.045, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const push = interpolate(frame, [0, 210], [1, 1.014]);
  const flash = interpolate(frame, [0, 3, 9], [0.5, 0.5, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exit = 0;

  const remaining = interpolate(frame, [LOCAL.countdownStart, LOCAL.countdownEnd], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const countdown =
    frame < LOCAL.countdownStart
      ? 3
      : Math.min(3, Math.max(1, 3 - Math.floor((frame - LOCAL.countdownStart) / 30)));
  const secondTick = (frame - LOCAL.countdownStart) % 30;
  const tickPop = frame >= LOCAL.countdownStart ? spring({
    frame: secondTick,
    fps,
    config: {damping: 12, stiffness: 320, mass: 0.4},
  }) : 0;

  const timerOp = interpolate(
    frame,
    [LOCAL.countdownStart - 12, LOCAL.countdownStart, LOCAL.reveal + 2, LOCAL.reveal + 12],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const timerColor =
    remaining > 0.66 ? accent : remaining > 0.33 ? theme.yellow : theme.red;

  const bannerIn = spring({
    frame: frame - LOCAL.banner,
    fps,
    config: {damping: 11, stiffness: 220, mass: 0.6},
  });

  const answerIn = spring({
    frame: frame - (LOCAL.reveal + 4),
    fps,
    config: {damping: 13, stiffness: 190},
  });

  return (
    <AbsoluteFill
      style={{
        opacity: 1,
        transform: `scale(${punch * push})`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: accent,
          opacity: flash,
          zIndex: 50,
        }}
      />
      <Hud index={index} accent={accent} revealed={revealed} />

      <AbsoluteFill
        style={{transform: `translate(${quake.x}px, ${quake.y}px)`}}
      >
        {/* urgência no último segundo */}
        {frame >= LOCAL.countdownEnd - 30 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(ellipse 62% 52% at 50% 46%, transparent 42%, rgba(255,45,45,${
                0.16 + 0.2 * Math.abs(Math.sin((frame - (LOCAL.countdownEnd - 30)) * 0.28))
              }) 100%)`,
              opacity: revealed ? 0 : 1,
            }}
          />
        ) : null}
        {/* cartão da pergunta */}
        <div
          style={{
            position: 'absolute',
            top: 330,
            left: 60,
            right: 60,
            minHeight: 390,
            borderRadius: 46,
            background:
              'linear-gradient(160deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.045) 55%, rgba(255,255,255,0.07) 100%)',
            border: '2px solid rgba(255,255,255,0.16)',
            boxShadow:
              '0 34px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '48px 52px',
            opacity: cardIn,
            transform: `translateY(${(1 - cardIn) * -50}px) scale(${0.93 + cardIn * 0.07})`,
          }}
        >
          <div
            style={{
              fontFamily: font.display,
              fontSize: 86,
              lineHeight: 1.03,
              letterSpacing: 1,
              textAlign: 'center',
              color: '#fff',
              opacity: qIn,
              transform: `translateY(${(1 - qIn) * 26}px)`,
              textShadow: '0 10px 30px rgba(0,0,0,0.4)',
            }}
          >
            <Rich text={question.prompt} accent={accent} />
          </div>
        </div>

        {/* barra de tempo */}
        <div
          style={{
            position: 'absolute',
            top: 800,
            left: 60,
            width: 792,
            height: 20,
            borderRadius: 999,
            background: 'rgba(255,255,255,0.12)',
            overflow: 'hidden',
            opacity: timerOp,
          }}
        >
          <div
            style={{
              width: `${proximo(remaining) * 100}%`,
              height: '100%',
              borderRadius: 999,
              background: `linear-gradient(90deg, ${timerColor}, ${timerColor}dd)`,
              boxShadow: `0 0 24px ${timerColor}66`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              justifyContent: 'space-evenly',
            }}
          >
            {[0, 1, 2].map((i) => (
              <div key={i} style={{width: 2, background: 'rgba(0,0,0,0.28)'}} />
            ))}
          </div>
        </div>

        {/* número do contador */}
        <div
          style={{
            position: 'absolute',
            top: 742,
            left: 884,
            width: 136,
            height: 136,
            borderRadius: 34,
            border: `3px solid ${revealed ? 'rgba(255,255,255,0.14)' : timerColor}`,
            background: revealed ? 'rgba(255,255,255,0.04)' : `${timerColor}1a`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: timerOp,
            transform: `scale(${1 + (1 - tickPop) * 0.12})`,
          }}
        >
          <span
            style={{
              fontFamily: font.display,
              fontSize: 84,
              lineHeight: 1,
              color: revealed ? 'rgba(255,255,255,0.35)' : timerColor,
            }}
          >
            {revealed ? 0 : countdown}
          </span>
        </div>

        {/* alternativas */}
        {question.options.map((option, i) => {
          const inSpring = enter(frame, fps, LOCAL.options + i * 7, {
            damping: 15,
            stiffness: 200,
          });
          const isCorrect = i === question.correct;
          const spotlight = revealed && isCorrect;
          const dimmed = revealed && !isCorrect;

          return (
            <div
              key={option}
              style={{
                position: 'absolute',
                top: 900 + i * 178,
                left: 60,
                right: 60,
                height: 156,
                borderRadius: 38,
                padding: '0 30px 0 22px',
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                background: spotlight
                  ? `linear-gradient(135deg, ${theme.green} 0%, ${theme.greenDeep} 100%)`
                  : 'linear-gradient(150deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.045) 100%)',
                border: spotlight
                  ? '3px solid rgba(220,255,230,0.85)'
                  : '2px solid rgba(255,255,255,0.15)',
                boxShadow: spotlight
                  ? '0 20px 60px rgba(34,197,94,0.45)'
                  : '0 16px 40px rgba(0,0,0,0.28)',
                opacity: (dimmed ? 0.3 : 1) * inSpring,
                transform: `translateX(${(1 - inSpring) * -70}px) scale(${
                  spotlight ? 1 + 0.03 * answerIn : dimmed ? 0.985 : 1
                })`,
              }}
            >
              <div
                style={{
                  width: 66,
                  height: 66,
                  borderRadius: 999,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: spotlight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.09)',
                  border: `2px solid ${spotlight ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.2)'}`,
                  fontFamily: font.body,
                  fontWeight: 900,
                  fontSize: 30,
                  color: spotlight ? '#fff' : 'rgba(255,255,255,0.78)',
                }}
              >
                {String.fromCharCode(65 + i)}
              </div>

              <div
                style={{
                  fontFamily: font.body,
                  fontWeight: 900,
                  fontSize: 54,
                  color: '#fff',
                  flex: 1,
                  textShadow: '0 6px 18px rgba(0,0,0,0.3)',
                }}
              >
                {option}
              </div>

              {spotlight ? (
                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: 999,
                    background: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${answerIn})`,
                  }}
                >
                  <Check size={38} color={theme.greenDeep} strokeWidth={5} />
                </div>
              ) : null}
            </div>
          );
        })}

        {/* selo de revelação */}
        {frame >= LOCAL.banner ? (
          <div
            style={{
              position: 'absolute',
              top: 1490,
              left: 60,
              right: 60,
              height: 148,
              borderRadius: 34,
              background: `linear-gradient(120deg, #7CFFB2 0%, ${theme.green} 55%, ${theme.greenDeep} 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 20,
              transform: `scale(${0.7 + bannerIn * 0.3}) rotate(${-1.4 + (1 - bannerIn) * 4}deg)`,
              opacity: Math.min(1, bannerIn * 1.6),
              boxShadow: '0 24px 70px rgba(34,197,94,0.45)',
            }}
          >
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 999,
                background: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Check size={36} color={theme.greenDeep} strokeWidth={6} />
            </div>
            <div
              style={{
                fontFamily: font.display,
                fontSize: 62,
                color: theme.ink,
                letterSpacing: 0.5,
                lineHeight: 1,
              }}
            >
              RESPOSTA CERTA
            </div>
          </div>
        ) : null}

        {frame < LOCAL.reveal ? (
          <div
            style={{
              position: 'absolute',
              top: 1680,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: font.body,
              fontWeight: 800,
              fontSize: 26,
              letterSpacing: 5,
              color: 'rgba(255,255,255,0.26)',
            }}
          >
            RESPONDA CERTO
          </div>
        ) : null}

        {frame >= LOCAL.banner + 10 ? (
          <div
            style={{
              position: 'absolute',
              top: 1672,
              left: 60,
              right: 60,
              textAlign: 'center',
              fontFamily: font.body,
              fontWeight: 800,
              fontSize: 30,
              letterSpacing: 2,
              color: 'rgba(255,255,255,0.55)',
              opacity: Math.min(1, (frame - LOCAL.banner - 10) / 10),
            }}
          >
            CONTA SEUS ACERTOS
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
