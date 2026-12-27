import { clamp } from "./animation";
import { VO_START } from "./timing";

/** 0 = dia dourado · 1 = céu noturno. Só a cena 8 (alinhamento) fica em noite.
 *  Fonte única para o céu (Background) e para a luz (Lighting): antes o céu escurecia
 *  mas o sol continuava acesos e a pirâmide ficava branca de dia sobre um céu azul-noite. */
export const nightAt = (frame: number) => {
  const start = VO_START.s8 * 30 + 30;
  const end = VO_START.s8 * 30 + 140;
  const out = VO_START.s9 * 30 - 30;
  const inNight = clamp((frame - start) / (end - start), 0, 1);
  const outNight = 1 - clamp((frame - out) / 40, 0, 1);
  return inNight * outNight;
};
