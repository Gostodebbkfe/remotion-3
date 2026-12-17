import vo from "../data/vo.json";

// Linha do tempo única (90,0 s = 2700 frames @ 30 fps).
// - Gancho 1 (s1): 00:00:00 (frame 0)
// - Gancho 2 (s7): ancorado EXATAMENTE em 00:30:00 (frame 900) tanto no modo planejado quanto pós-TTS!

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SECONDS = 90;
export const DURATION = SECONDS * FPS; // 2700 frames

export const f = (seconds: number) => Math.round(seconds * FPS);
export const s = (seconds: number) => Math.round(seconds * FPS);

export const VO_KEYS = [
  "s1", "s2", "s3", "s4", "s5", "s6",
  "s7", "s8", "s9", "s10", "s11", "s12", "s13", "s14", "s15", "s16",
] as const;
export type VoKey = (typeof VO_KEYS)[number];

/** Bloco 1 (s1..s6) = 30,0 s exatos (900 f); Bloco 2 (s7..s16) = 60,0 s exatos (1800 f). */
export const PLANNED_SECONDS = [
  3.0, 4.5, 5.5, 5.5, 5.5, 6.0,
  4.5, 4.5, 7.0, 6.5, 6.5, 6.5, 6.0, 6.5, 6.0, 6.0,
] as const;

const HOOK2_INDEX = 6; // s7
const HOOK2_SEC = 30.0; // 00:30:00 -> frame 900
const FIRST_VO = 0.42;
const LEAD = 0.25;

// Pesos relativos de pausa entre cenas (s1->s2 tem respiro contemplativo maior após a pergunta do gancho)
const B1_GAP_WEIGHTS = [1.55, 1.0, 1.0, 1.0, 1.0, 0.85]; // inclui respiro antes de s7 em 30.0s
const B2_GAP_WEIGHTS = [1.05, 1.0, 1.15, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.4]; // último = outro

type VoWord = { text: string; start: number; end: number };
type VoLine = { file?: string; text: string; seconds: number; words: VoWord[] };
const VO_DATA = vo as unknown as Partial<Record<string, VoLine>>;

/** Verifica se uma fala específica já foi sintetizada em public/audio/vo/. */
export const hasVoLine = (key: VoKey): boolean => VO_DATA[key] !== undefined;

/** true quando TODAS as 16 falas já possuem áudio medido. */
export const HAS_VO = VO_KEYS.every((k) => VO_DATA[k] !== undefined);

const BLOCK1_READY = VO_KEYS.slice(0, HOOK2_INDEX).every((k) => VO_DATA[k] !== undefined);

const voStart = {} as Record<VoKey, number>;
const sceneBounds: Array<{ from: number; to: number }> = [];

// ---- Bloco 1 (s1..s6): fecha em EXATAMENTE 30,0 s (frame 900)
if (BLOCK1_READY) {
  const b1Keys = VO_KEYS.slice(0, HOOK2_INDEX);
  const speechSum = b1Keys.reduce((acc, k) => acc + VO_DATA[k]!.seconds, 0);
  const targetSpeechEnd = HOOK2_SEC + LEAD; // s7 começa em 30.0 + LEAD (corte de s7 = 30.0)
  const slack = targetSpeechEnd - FIRST_VO - speechSum;
  if (slack < 1.2) {
    throw new Error(`Bloco 1 (s1..s6) fala=${speechSum.toFixed(2)}s excede janela de 30s (slack=${slack.toFixed(2)}s).`);
  }
  const wSum = B1_GAP_WEIGHTS.reduce((a, b) => a + b, 0);
  let t = FIRST_VO;
  b1Keys.forEach((key, i) => {
    voStart[key] = t;
    t += VO_DATA[key]!.seconds + slack * (B1_GAP_WEIGHTS[i] / wSum);
  });
  b1Keys.forEach((key, i) => {
    const from = i === 0 ? 0 : f(voStart[key] - LEAD);
    const to = i === HOOK2_INDEX - 1 ? f(HOOK2_SEC) : f(voStart[b1Keys[i + 1]] - LEAD);
    sceneBounds.push({ from, to });
  });
} else {
  let acc = 0;
  for (let i = 0; i < HOOK2_INDEX; i++) {
    const key = VO_KEYS[i];
    voStart[key] = i === 0 ? FIRST_VO : acc + LEAD;
    const from = f(acc);
    acc += PLANNED_SECONDS[i];
    sceneBounds.push({ from, to: f(acc) });
  }
}

// ---- Bloco 2 (s7..s16): começa em EXATAMENTE 30,0 s (frame 900) e termina em 90,0 s (frame 2700)
const b2Keys = VO_KEYS.slice(HOOK2_INDEX);
if (HAS_VO) {
  const speechSum = b2Keys.reduce((acc, k) => acc + VO_DATA[k]!.seconds, 0);
  const startT = HOOK2_SEC + LEAD;
  const slack = SECONDS - startT - speechSum;
  if (slack < 2.2) {
    throw new Error(`Bloco 2 (s7..s16) fala=${speechSum.toFixed(2)}s excede janela de 60s (slack=${slack.toFixed(2)}s).`);
  }
  const wSum = B2_GAP_WEIGHTS.reduce((a, b) => a + b, 0);
  let t = startT;
  b2Keys.forEach((key, i) => {
    voStart[key] = t;
    t += VO_DATA[key]!.seconds + slack * (B2_GAP_WEIGHTS[i] / wSum);
  });
  b2Keys.forEach((key, i) => {
    const from = i === 0 ? f(HOOK2_SEC) : f(voStart[key] - LEAD);
    const to = i === b2Keys.length - 1 ? DURATION : f(voStart[b2Keys[i + 1]] - LEAD);
    sceneBounds.push({ from, to });
  });
} else {
  let acc = HOOK2_SEC;
  for (let i = 0; i < b2Keys.length; i++) {
    const key = b2Keys[i];
    voStart[key] = acc + LEAD;
    const from = f(acc);
    acc += PLANNED_SECONDS[HOOK2_INDEX + i];
    sceneBounds.push({ from, to: i === b2Keys.length - 1 ? DURATION : f(acc) });
  }
}

export const VO_START: Readonly<Record<VoKey, number>> = voStart;

export const VO = VO_KEYS.filter((k) => VO_DATA[k]).map((id) => ({
  id,
  at: VO_START[id],
  seconds: VO_DATA[id]!.seconds,
  text: VO_DATA[id]!.text,
}));

export const SCENE_FRAMES = sceneBounds.map(({ from, to }) => ({
  from,
  durationInFrames: to - from,
}));

export const voWords = (key: VoKey): VoWord[] => VO_DATA[key]?.words ?? [];

export const wordLocal = (key: VoKey, index: number) => {
  const idx = VO_KEYS.indexOf(key);
  const scene = SCENE_FRAMES[idx];
  const words = VO_DATA[key]?.words;
  const w = words && words.length > 0 ? words[Math.min(index, words.length - 1)] : undefined;
  const t = w ? w.start : index * (60 / 155);
  return Math.max(0, Math.min(scene.durationInFrames - 6, f(VO_START[key] + t) - scene.from));
};

export const voLocal = (key: VoKey) => {
  const idx = VO_KEYS.indexOf(key);
  return Math.max(0, f(VO_START[key]) - SCENE_FRAMES[idx].from);
};
