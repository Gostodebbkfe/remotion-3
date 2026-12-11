import {staticFile} from 'remotion';
import quiz from './quiz.json';

export const FPS = quiz.fps;
export const WIDTH = quiz.width;
export const HEIGHT = quiz.height;

export type Question = {
  category: string;
  text: string;
  answer: string;
  vo: string;
};

export type Level = {
  id: number;
  label: string;
  subtitle: string;
  accent: string;
  questionFrames: number;
  cardIn: number;
  timerFrames: number;
  timerSeconds: number;
  tickEvery: number;
  questions: Question[];
};

export type ScheduledQuestion = Question & {
  index: number; // 1..12
  level: number;
  start: number;
  frames: number;
  timerStart: number; // absoluto
  timerEnd: number;
  revealStart: number;
  end: number;
  seconds: number;
  tickEvery: number;
  cardIn: number;
  levelLabel: string;
};

export const INTRO_FRAMES = quiz.intro.frames;
export const FINALE_FRAMES = quiz.finale.frames;
export const FINALE_START = 0; // preenchido abaixo (const circular evitada)

export const LEVELS = quiz.levels as Level[];

const schedule: ScheduledQuestion[] = [];
let cursor = INTRO_FRAMES;
for (const level of LEVELS) {
  for (const q of level.questions) {
    schedule.push({
      ...q,
      index: schedule.length + 1,
      level: level.id,
      start: cursor,
      frames: level.questionFrames,
      timerStart: cursor + level.cardIn,
      timerEnd: cursor + level.cardIn + level.timerFrames,
      revealStart: cursor + level.cardIn + level.timerFrames,
      end: cursor + level.questionFrames,
      seconds: level.timerSeconds,
      tickEvery: level.tickEvery,
      cardIn: level.cardIn,
      levelLabel: level.label,
    });
    cursor += level.questionFrames;
  }
}

export const QUESTIONS = schedule;
export const QUIZ_END = cursor;
export const FINALE_START_FRAME = cursor;

export const AUDIO_SRC = staticFile('audio/final-mix.mp3');

/** Início absoluto de cada nível (para as transições em starburst). */
export const LEVEL_STARTS = LEVELS.map((_, i) => {
  const before = QUESTIONS.filter((q) => q.level <= i + 1);
  return i === 0 ? INTRO_FRAMES : before[before.length - LEVELS[i].questions.length].start;
});

export const QUESTIONS_BY_LEVEL = LEVELS.map((level) =>
  QUESTIONS.filter((q) => q.level === level.id),
);
