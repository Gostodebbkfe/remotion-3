export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const HOOK_FRAMES = 164;
export const ROUND_FRAMES = 210;
export const ROUND_COUNT = 4;
export const FINALE_FRAMES = 240;

export const TOTAL_FRAMES =
  HOOK_FRAMES + ROUND_FRAMES * ROUND_COUNT + FINALE_FRAMES;

/** Frames locais dentro de cada rodada */
export const LOCAL = {
  cardIn: 0,
  question: 4,
  options: 8,
  countdownStart: 55,
  countdownEnd: 145,
  reveal: 145,
  banner: 157,
  exit: 202,
};

export const roundStart = (i: number) => HOOK_FRAMES + i * ROUND_FRAMES;
export const revealAt = (i: number) => roundStart(i) + LOCAL.reveal;
export const finaleStart = HOOK_FRAMES + ROUND_COUNT * ROUND_FRAMES;
