import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame} from 'remotion';
import {AnswerPlate} from './components/AnswerPlate';
import {Background} from './components/Background';
import {Fonts} from './components/Fonts';
import {CounterPill, Footer, LevelPill, Logo} from './components/Header';
import {Finale} from './components/Finale';
import {Intro} from './components/Intro';
import {LevelIntro} from './components/LevelIntro';
import {Mascot, Expr} from './components/Mascot';
import {LevelChips, ProgressDots, ScoreChip} from './components/Progress';
import {QuestionCard} from './components/QuestionCard';
import {Timer} from './components/Timer';
import {
  AUDIO_SRC,
  FINALE_FRAMES,
  FINALE_START_FRAME,
  INTRO_FRAMES,
  QUESTIONS,
  QUIZ_END,
  TRANSITIONS,
} from './data/timeline';
import {LAYOUT} from './layout';
import {clamp, paletteFor} from './theme';

const TOTAL = QUIZ_END + FINALE_FRAMES;

export const Quiz: React.FC = () => {
  const frame = useCurrentFrame();

  const inIntro = frame < INTRO_FRAMES;
  const inFinale = frame >= FINALE_START_FRAME;
  const transition = TRANSITIONS.find((t) => frame >= t.start && frame < t.end);

  const current = QUESTIONS.find((q) => frame >= q.start && frame < q.end);
  const q = current ?? QUESTIONS[QUESTIONS.length - 1];

  const answered = QUESTIONS.filter((x) => frame >= x.revealStart).length;
  const lastAnswered = answered > 0 ? QUESTIONS[answered - 1].revealStart : -999;

  const level = q.level;
  // abertura usa a paleta roxa de capa; o amarelo do nível 1 bate forte na virada
  const levelForPalette = inIntro ? 3 : inFinale ? 4 : transition ? transition.levelId : level;
  const palette = paletteFor(levelForPalette);

  const showHud = !inIntro && !inFinale && !transition && !current ? false : !inIntro && !inFinale && !transition;

  const local = frame - q.start;
  const inTimer = Boolean(current) && frame >= q.timerStart && frame < q.revealStart;
  const inReveal = Boolean(current) && frame >= q.revealStart;

  const ratio = inTimer ? 1 - clamp((frame - q.timerStart) / (q.timerEnd - q.timerStart), 0, 1) : 1;

  let expr: Expr = 'base';
  if (inReveal) expr = 'laugh';
  else if (inTimer) expr = ratio > 0.4 ? 'base' : ratio > 0.16 ? 'grin' : 'shock';

  let exprSince = q.start;
  if (inTimer) {
    exprSince =
      ratio > 0.4
        ? q.timerStart
        : ratio > 0.16
          ? q.timerStart + Math.round((q.timerEnd - q.timerStart) * 0.6)
          : q.timerStart + Math.round((q.timerEnd - q.timerStart) * 0.84);
  }
  if (inReveal) exprSince = q.revealStart;

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Fonts />
      <Audio src={AUDIO_SRC} />

      <Background
        palette={palette}
        speed={inIntro ? 1.6 : inFinale ? 0.8 : transition ? 1.1 : 0.5}
      />

      {showHud ? (
        <>
          <div style={{position: 'absolute', top: LAYOUT.logoTop, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <Logo frame={frame} scale={0.72} />
          </div>

          <LevelPill level={level} top={LAYOUT.pills.top} left={LAYOUT.pills.sideX} />
          <CounterPill index={q.index} total={QUESTIONS.length} top={LAYOUT.pills.top} right={LAYOUT.pills.sideX} />

          <QuestionCard q={q} frame={frame} />

          {inTimer ? <Timer q={q} frame={frame} /> : null}
          {inReveal ? <AnswerPlate q={q} frame={frame} /> : null}

          <Mascot
            expr={expr}
            exprSince={exprSince}
            frame={frame}
            left={inReveal ? LAYOUT.mascot.left - 18 : LAYOUT.mascot.left}
            top={inReveal ? LAYOUT.mascot.top + 14 : LAYOUT.mascot.top}
            width={LAYOUT.mascot.width}
            scale={inReveal ? 0.97 : 1}
          />

          <ProgressDots total={QUESTIONS.length} answered={answered} lastAt={lastAnswered} frame={frame} />
          <ScoreChip score={answered} total={QUESTIONS.length} frame={frame} lastAt={lastAnswered} />
          <LevelChips current={level} top={LAYOUT.chips.top} />
          <Footer top={LAYOUT.footer.top} />
        </>
      ) : null}

      {inIntro ? <Intro frame={frame} /> : null}

      {transition ? <LevelIntro transition={transition} frame={frame} palette={palette} /> : null}

      {inFinale ? <Finale frame={frame - FINALE_START_FRAME} /> : null}
    </AbsoluteFill>
  );
};

export const QUIZ_TOTAL_FRAMES = TOTAL;
