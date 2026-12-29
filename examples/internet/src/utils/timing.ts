import vo from "../data/vo.json";

// Linha do tempo única do vídeo (30 fps, 90 s = 2700 frames).
// A narração (scripts/voiceover.py + prepare_vo.py -> src/data/vo.json) define os cortes:
// cada fala começa LEAD segundos depois do corte da sua cena, e as falas são encadeadas
// com as pausas de GAPS. Mudar um valor aqui mantém cenas, legendas, efeitos e trilha em sincronia.

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SECONDS = 90;
export const DURATION = SECONDS * FPS;

export const f = (seconds: number) => Math.round(seconds * FPS);

export type VoKey = "s1" | "s2" | "s3" | "s4" | "s5" | "s6" | "s7" | "s8" | "s9" | "s10" | "s11" | "s12";
export const VO_KEYS: readonly VoKey[] = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12"];

/** Primeira fala entra depois do whoosh de abertura. */
const FIRST_VO = 0.45;
/** O corte de cada cena acontece este tanto antes da 1ª sílaba da sua fala. */
const LEAD = 0.3;
/** Respiro entre falas: o que sobra dos 90 s (descontada a narração e a entrada da
 *  primeira fala) é dividido igualmente entre os 11 intervalos. Assim a timeline fecha
 *  exatamente em SECONDS qualquer que seja a duração real da voz. */
const TOTAL_VO = VO_KEYS.reduce((sum, key) => sum + vo[key].seconds, 0);
/** Respiro no fim do vídeo: a última fala termina antes do corte final. */
const TAIL = 1.4;
const GAPS = Array.from(
  { length: VO_KEYS.length - 1 },
  () => Math.max(0.4, (SECONDS - TAIL - FIRST_VO - TOTAL_VO) / (VO_KEYS.length - 1)),
);

const voStart = {} as Record<VoKey, number>;
{
  let t = FIRST_VO;
  VO_KEYS.forEach((key, i) => {
    voStart[key] = t;
    t += vo[key].seconds + (GAPS[i] ?? 0);
  });
}

/** Segundo absoluto em que cada fala começa. */
export const VO_START: Readonly<Record<VoKey, number>> = voStart;

export const VO = VO_KEYS.map((id) => ({ id, at: VO_START[id], seconds: vo[id].seconds, text: vo[id].text }));

/** Cortes das 12 cenas em frames globais: [início, fim). Somam exatamente DURATION. */
export const SCENE_FRAMES = VO_KEYS.map((key, i) => {
  const from = i === 0 ? 0 : f(VO_START[key] - LEAD);
  const next = VO_KEYS[i + 1];
  const to = next ? f(VO_START[next] - LEAD) : DURATION;
  return { from, durationInFrames: to - from };
});

/** Frame (local à cena da fala) em que a palavra `index` da fala começa. */
export const wordLocal = (key: VoKey, index: number) => {
  const scene = SCENE_FRAMES[VO_KEYS.indexOf(key)];
  // índice fora da fala é erro de autoria: usa a última palavra em vez de estourar o render
  const words = vo[key].words;
  const i = Math.max(0, Math.min(index, words.length - 1));
  return f(VO_START[key] + words[i].start) - scene.from;
};

/** Frame local em que a fala da cena começa. */
export const voLocal = (key: VoKey) => f(VO_START[key]) - SCENE_FRAMES[VO_KEYS.indexOf(key)].from;

/** Segundo local (dentro da cena) -> frame local. Atalho para dados de cena legíveis. */
export const s = (seconds: number) => Math.round(seconds * FPS);
