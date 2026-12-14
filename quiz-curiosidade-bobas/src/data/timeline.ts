import {staticFile} from 'remotion';
import quiz from './quiz.json';

export const FPS = quiz.fps;
export const BRAND = quiz.brand;
export const WIDTH = quiz.width;
export const HEIGHT = quiz.height;

export type Option = {key: string; text: string};

export type Question = {
  category: string;
  text: string;
  options: Option[];
  answer: string; // chave da alternativa correta ("A" | "B" | "C")
  vo: string;
};

export type LevelTransitionSpec = {
  frames: number;
  title: string;
  button: string;
  vo: string;
  // chamada "com recado": duas linhas grandes no cartão + bilhete embaixo
  lines?: string[];
  note?: string;
};

export type Level = {
  id: number;
  label: string;
  subtitle: string;
  questionFrames: number;
  cardIn: number;
  timerFrames: number;
  timerSeconds: number;
  tickEvery: number;
  questions: Question[];
  transition?: LevelTransitionSpec;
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

export type ScheduledTransition = LevelTransitionSpec & {
  levelId: number;
  levelLabel: string;
  subtitle: string;
  start: number;
  end: number;
};

export const INTRO_FRAMES = quiz.intro.frames;
export const FINALE_FRAMES = quiz.finale.frames;
export const LEVELS = quiz.levels as Level[];

const schedule: ScheduledQuestion[] = [];
const transitions: ScheduledTransition[] = [];
let cursor = INTRO_FRAMES;

for (const level of LEVELS) {
  if (level.transition) {
    transitions.push({
      ...level.transition,
      levelId: level.id,
      levelLabel: level.label,
      subtitle: level.subtitle,
      start: cursor,
      end: cursor + level.transition.frames,
    });
    cursor += level.transition.frames;
  }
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
export const TRANSITIONS = transitions;
export const QUIZ_END = cursor;
export const FINALE_START_FRAME = cursor;
export const TOTAL_FRAMES = QUIZ_END + FINALE_FRAMES;

export const AUDIO_SRC = staticFile('audio/final-mix.mp3');

export const QUESTIONS_BY_LEVEL = LEVELS.map((level) => QUESTIONS.filter((q) => q.level === level.id));

/** Início absoluto de cada nível (primeira pergunta). */
export const LEVEL_STARTS = QUESTIONS_BY_LEVEL.map((rows) => rows[0].start);
