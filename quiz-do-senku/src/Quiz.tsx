import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame} from 'remotion';
import {AnswerPlate} from './components/AnswerPlate';
import {Background} from './components/Background';
import {Fonts} from './components/Fonts';
import {CounterPill, Flash, Footer, LevelPill, Logo} from './components/Header';
import {Intro} from './components/Intro';
import {Finale} from './components/Finale';
import {LevelBurst} from './components/LevelBurst';
import {Mascot, Expr} from './components/Mascot';
import {LevelChips, ProgressDots, ScoreChip} from './components/Progress';
import {QuestionCard} from './components/QuestionCard';
import {Timer} from './components/Timer';
import {
  AUDIO_SRC,
  FINALE_FRAMES,
  FINALE_START_FRAME,
  FPS,
  INTRO_FRAMES,
  LEVELS,
  QUESTIONS,
  QUESTIONS_BY_LEVEL,
  QUIZ_END,
} from './data/timeline';
import {LAYOUT} from './layout';
import {clamp, paletteFor} from './theme';

const TOTAL = QUIZ_END + FINALE_FRAMES;

export const Quiz: React.FC = () => {
  const frame = useCurrentFrame();

  const inIntro = frame < INTRO_FRAMES;
  const inFinale = frame >= FINALE_START_FRAME;

  const current = QUESTIONS.find((q) => frame >= q.start && frame < q.end);
  const last = QUESTIONS[QUESTIONS.length - 1];
  const q = current ?? (frame < INTRO_FRAMES ? QUESTIONS[0] : last);

  const answered = QUESTIONS.filter((x) => frame >= x.revealStart).length;
  const lastAnswered = answered > 0 ? QUESTIONS[answered - 1].revealStart : -999;

  const level = q.level;
  const palette = paletteFor(inFinale ? 4 : level);

  const local = frame - q.start;
  const inTimer = current && frame >= q.timerStart && frame < q.revealStart;
  const inReveal = current && frame >= q.revealStart;

  const ratio = inTimer ? 1 - clamp((frame - q.timerStart) / (q.timerEnd - q.timerStart), 0, 1) : 1;

  let expr: Expr = 'base';
  if (inReveal) expr = 'laugh';
  else if (inTimer) expr = ratio > 0.4 ? 'base' : ratio > 0.16 ? 'grin' : 'shock';
  else if (local >= 0 && local < q.cardIn) expr = 'base';

  // frame em que a expressão atual começou (para o "punch")
  let exprSince = q.start;
  if (inTimer) exprSince = ratio > 0.4 ? q.timerStart : ratio > 0.16 ? q.timerStart + Math.round((q.timerEnd - q.timerStart) * 0.6) : q.timerStart + Math.round((q.timerEnd - q.timerStart) * 0.84);
  if (inReveal) exprSince = q.revealStart;

  // passagem de nível (cobre a troca de paleta)
  const burstLevel = LEVELS.find((lv, i) => {
    if (i === 0) return false;
    const start = QUESTIONS_BY_LEVEL[i][0].start;
    return frame >= start && frame < start + lv.cardIn + 2;
  });

  const showHud = !inIntro && !inFinale;

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Fonts />
      <Audio src={AUDIO_SRC} />

      <Background palette={palette} speed={inIntro ? 1.6 : inFinale ? 0.8 : 0.5} />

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

      {burstLevel ? (
        <LevelBurst
          level={burstLevel}
          local={frame - QUESTIONS_BY_LEVEL[LEVELS.indexOf(burstLevel)][0].start}
          duration={burstLevel.cardIn + 2}
        />
      ) : null}

      {inFinale ? <Finale frame={frame - FINALE_START_FRAME} /> : null}

      {/* flash nas trocas de nível */}
      <Flash
        opacity={
          burstLevel
            ? Math.max(0, 1 - (frame - QUESTIONS_BY_LEVEL[LEVELS.indexOf(burstLevel)][0].start) / 3) * 0.85
            : 0
        }
      />
    </AbsoluteFill>
  );
};

export const QUIZ_TOTAL_FRAMES = TOTAL;
export const QUIZ_FPS = FPS;
