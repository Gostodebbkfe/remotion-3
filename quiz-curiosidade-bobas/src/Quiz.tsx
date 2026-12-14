import React from 'react';
import {AbsoluteFill, Audio, interpolate, useCurrentFrame} from 'remotion';
import {Fonts} from './components/Fonts';
import {Background} from './components/Background';
import {Acertos, Dots, Expr, Footer, Logo, TopBar} from './components/Header';
import {Globe} from './components/Globe';
import {QuestionCard} from './components/QuestionCard';
import {Options} from './components/Options';
import {Intro} from './components/Intro';
import {LevelIntro} from './components/LevelIntro';
import {Finale} from './components/Finale';
import {
  AUDIO_SRC,
  FINALE_FRAMES,
  FINALE_START_FRAME,
  INTRO_FRAMES,
  QUESTIONS,
  QUIZ_END,
  TRANSITIONS,
} from './data/timeline';
import {categoryColor} from './layout';
import {paletteFor} from './theme';

/** Expressão do globo durante uma pergunta: feliz, pânico no último segundo, festa no acerto. */
const exprFor = (frame: number, timerEnd: number, revealStart: number): Expr => {
  if (frame >= revealStart) return 'shout';
  if (timerEnd - frame <= 30) return 'shock';
  return 'think';
};

export const Quiz: React.FC = () => {
  const frame = useCurrentFrame();

  const inIntro = frame < INTRO_FRAMES;
  const inFinale = frame >= FINALE_START_FRAME;
  const transition = TRANSITIONS.find((t) => frame >= t.start && frame < t.end);
  const current = QUESTIONS.find((q) => frame >= q.start && frame < q.end);

  const level = inIntro ? 1 : inFinale ? 1 : transition ? transition.levelId : current ? current.level : 3;
  const palette = paletteFor(level);

  const answered = QUESTIONS.filter((q) => frame >= q.revealStart).length;
  const lastAnswered = answered > 0 ? QUESTIONS[answered - 1].revealStart : -999;

  return (
    <AbsoluteFill style={{background: '#E01B0C'}}>
      <Fonts />
      <Background palette={palette} speed={0.4} />

      {inIntro ? <Intro frame={frame} /> : null}

      {inFinale ? <Finale frame={frame - FINALE_START_FRAME} total={QUESTIONS.length} /> : null}

      {transition ? (
        <LevelIntro
          frame={frame}
          start={transition.start}
          end={transition.end}
          levelId={transition.levelId}
          title={transition.title}
          button={transition.button}
          subtitle={transition.subtitle}
          lines={transition.lines}
          note={transition.note}
        />
      ) : null}

      {!inIntro && !inFinale && !transition && current ? (
        <>
          <TopBar
            levelLabel={current.levelLabel}
            category={current.category}
            index={current.index}
            total={QUESTIONS.length}
            color={categoryColor(current.category)}
          />
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              transform: 'scale(0.52)',
              transformOrigin: '50% 0%',
            }}
          >
            <Logo frame={current.start + 40} />
          </div>

          <QuestionCard q={current} frame={frame} />
          <Options q={current} frame={frame} />

          <Globe
            expr={exprFor(frame, current.timerEnd, current.revealStart)}
            exprSince={frame >= current.revealStart ? current.revealStart : current.timerEnd - 30}
            frame={frame}
            left={2}
            bottom={600}
            size={340}
            rotate={frame >= current.revealStart ? -4 : 0}
          />

          <Dots total={QUESTIONS.length} answered={answered} lastAt={lastAnswered} frame={frame} />
          <Acertos answered={answered} total={QUESTIONS.length} frame={frame} />
          <Footer frame={frame} />
        </>
      ) : null}

      <Audio src={AUDIO_SRC} />
    </AbsoluteFill>
  );
};

export const QuizDuration = QUIZ_END + FINALE_FRAMES;
export const fade = interpolate;
