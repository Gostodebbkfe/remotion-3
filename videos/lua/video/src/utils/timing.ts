import vo from "../data/vo.json";

// Linha do tempo única do vídeo. Os cortes são derivados da duração REAL de cada fala:
// cada fala começa LEAD s depois do corte da sua cena e as falas encadeiam com GAPS.
// 10 s = 300 frames (0–299); a soma tem de fechar exatamente.

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SECONDS = 10;
export const DURATION = SECONDS * FPS;

export const f = (seconds: number) => Math.round(seconds * FPS);
/** Segundo local (dentro da cena) -> frame local. */
export const s = (seconds: number) => Math.round(seconds * FPS);

/** Uma fala por cena, na ordem das cenas. */
export const VO_KEYS = ["s1", "s2", "s3", "s4", "s5"] as const;
export type VoKey = (typeof VO_KEYS)[number];

/** A 1ª fala entra depois do whoosh de abertura (0,45 s). */
const FIRST_VO = 0.45;
/** O corte de cada cena acontece este tanto antes da 1ª sílaba da sua fala. */
const LEAD = 0.25;
/** Pausa entre o fim de uma fala e o início da próxima (len = cenas - 1). */
/** Pausas calibradas com a voz real: gancho com mais ar, demais falas encadeadas. */
const GAPS: number[] = [0.7, 0.3, 0.3, 0.3];

type VoWord = { text: string; start: number; end: number };
type VoLine = { text: string; seconds: number; words: VoWord[] };
const VO_DATA = vo as unknown as Partial<Record<string, VoLine>>;

/** true quando todas as falas já têm áudio medido. */
export const HAS_VO = VO_KEYS.every((k) => VO_DATA[k] !== undefined);

/** Início absoluto (s) de cada fala. */
const voStart = {} as Record<VoKey, number>;
{
  let t = FIRST_VO;
  VO_KEYS.forEach((key, i) => {
    voStart[key] = t;
    t += (VO_DATA[key]?.seconds ?? 0) + (GAPS[i] ?? 0);
  });
  // t = fim da última fala (+ gap); exige ao menos 0,25 s de respiro antes do fim do vídeo
  if (HAS_VO && t > SECONDS - 0.25) {
    throw new Error(`A narração (${t.toFixed(2)} s) não cabe em ${SECONDS} s: encurte o texto ou ajuste GAPS.`);
  }
}

export const VO_START: Readonly<Record<VoKey, number>> = voStart;

export const VO = VO_KEYS.filter((k) => VO_DATA[k]).map((id) => ({
  id,
  at: VO_START[id],
  seconds: VO_DATA[id]!.seconds,
  text: VO_DATA[id]!.text,
}));

/** Cortes das cenas em frames globais: [início, fim). Somam exatamente DURATION. */
export const SCENE_FRAMES = VO_KEYS.map((key, i) => {
  const next = VO_KEYS[i + 1];
  const from = i === 0 ? 0 : f(VO_START[key] - LEAD);
  const to = next ? f(VO_START[next] - LEAD) : DURATION;
  return { from, durationInFrames: to - from };
});

/** Palavras da fala com tempos (relativos ao início da fala), ou [] antes do TTS. */
export const voWords = (key: VoKey): VoWord[] => VO_DATA[key]?.words ?? [];

/**
 * Frame LOCAL (dentro da cena) em que a palavra `index` da fala começa.
 * Ex.: W("s5", 5) = quando "oito" é dito (= quando o badge 3,8 CM POR ANO entra).
 */
export const wordLocal = (key: VoKey, index: number) => {
  const scene = SCENE_FRAMES[VO_KEYS.indexOf(key)];
  const w = VO_DATA[key]?.words[index];
  const t = w ? w.start : index * (60 / 175);
  return f(VO_START[key] + t) - scene.from;
};

/** Frame local em que a fala da cena começa. */
export const voLocal = (key: VoKey) => f(VO_START[key]) - SCENE_FRAMES[VO_KEYS.indexOf(key)].from;
