// scenesV8.ts — PROJETO NOVO v8 · "A jornada de uma pedra" (2026-12-14).
// Conceito: seguir UM bloco de granito (pedra-herói #cfc4ae) da pedreira à parede final.
// Cortes derivados da VO real (timing.ts: SCENE_FRAMES = VO_START - LEAD).
import { evaluateTrack, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { FPS, SCENE_FRAMES, s, voLocal, type VoKey } from "../utils/timing";
import type { BadgeVariant, CameraKey, CameraPlan, SceneBadge, SceneObject, AudioCue, CaptionBlock } from "./scenesV7";

export type ScenePlan8 = {
  id: string; startFrame: number; durationInFrames: number; voKey: VoKey; narration: string;
  camera: CameraPlan; objects: SceneObject[]; animations: TrackAnimation[]; badges: SceneBadge[];
  highlights: string[]; captions: CaptionBlock[]; audioCues: AudioCue[];
};

export const FADE8 = 24; // dissolve linear de 0,8 s: pares de alto contraste sem degrau final

const NARR: Record<VoKey, string> = {
  s1: "Entre dois abismos, no ombro de uma montanha, existe uma cidade que não devia existir. Quem colocou cada pedra dela no lugar?",
  s2: "Tudo começa na pedreira. Um bloco de granito, cinzelado por mãos humanas, separa-se da rocha-mãe. Ele ainda não sabe, mas vai atravessar a história.",
  s3: "Arrastado sobre troncos, cruzando ponte e rampa, o bloco vence a crista. Cordas, alavancas e dezenas de braços. Nenhuma roda. Nenhum deus.",
  s4: "Mas ninguém assenta pedra sobre terra fofa. Sob a cidade, sessenta por cento da obra: brita, dreno e contrapeso. Camadas que ninguém vê.",
  s5: "Na parede, o bloco encontra seu par, sem argamassa. Quando a terra treme, as pedras dançam um instante e reassentam, exatas.",
  s6: "Ao redor, a cidade respira: terraços que são caixas de cultivo, dezesseis fontes em fila, água descendo no declive calculado a olho.",
  s7: "Um século de silêncio. A floresta sobe nas paredes, a cidade esvazia, e a pedra fica esperando quem saiba ler.",
  s8: "Nunca foi magia. Hoje o mundo fila para ver, e encontra uma aula de engenharia que ainda funciona, pedra sobre pedra.",
};

const lin = (target: string, startFrame: number, endFrame: number, from: number, to: number, easing: EaseName = "linear"): TrackAnimation =>
  ({ type: "interpolate", target, startFrame, endFrame, from, to, easing, unit: "0-1" });
const narration = (k: VoKey): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status: "ready" });
const badge = (text: string, variant: BadgeVariant, atS: number, extra: Partial<SceneBadge> = {}): SceneBadge =>
  ({ text, variant, appearAt: s(atS), ...extra });
const cam = (movement: string): CameraPlan => ({ projection: "perspective", movement, keys: [] as CameraKey[] });
const objs = (...ids: string[]): SceneObject[] => ids.map((id) => ({ id, type: "prop", visible: true }));

const mk = (i: number, id: string, voKey: VoKey, animations: TrackAnimation[], badges: SceneBadge[], highlights: string[], movement: string): ScenePlan8 => ({
  id, startFrame: SCENE_FRAMES[i].from, durationInFrames: SCENE_FRAMES[i].durationInFrames, voKey,
  narration: NARR[voKey], camera: cam(movement), objects: objs(id), animations, badges, highlights,
  captions: [], audioCues: [narration(voKey)],
});

export const scenes8: ScenePlan8[] = [
  mk(0, "crista", "s1", [lin("city.on", 30, 170, 0, 1, "out")],
    [badge("UMA CIDADE IMPOSSÍVEL", "info", 1.2, { subtitle: "crista entre dois abismos" }), badge("QUEM CONSTRUIU?", "negative", 6.4)],
    ["MONTANHA", "CIDADE", "PEDRA"], "push-in baixo sobre a crista"),
  mk(1, "pedreira", "s2", [lin("cut.t", 40, 150, 0, 1, "inOut"), lin("rollers.t", 180, 300, 0, 1)],
    [badge("MÃOS HUMANAS", "positive", 1.6, { subtitle: "cinzel e alavanca" }), badge("GRANITO LOCAL", "info", 6.8, { subtitle: "a cem passos da obra" })],
    ["PEDREIRA", "GRANITO", "MÃOS", "HISTÓRIA"], "close lateral na face de rocha"),
  mk(2, "viagem", "s3", [lin("bridge.t", 10, 60, 0, 1), lin("ramp.t", 40, 130, 0, 1), lin("drag.t", 70, 320, 0, 1, "inOut")],
    [badge("SEM RODAS", "info", 1.8, { subtitle: "troncos · cordas · braços" }), badge("2,5 t POR BLOCO", "warning", 7.4)],
    ["TRONCOS", "PONTE", "RAMPA", "CRISTA", "CORDAS", "BRAÇOS", "RODA", "DEUS"], "travelling lateral seguindo o bloco"),
  mk(3, "subsolo", "s4", [lin("layers.t", 20, 190, 0, 1), lin("pour.t", 70, 230, 0, 1)],
    [badge("60% DA OBRA É INVISÍVEL", "info", 2.2, { subtitle: "brita · dreno · contrapeso" })],
    ["TERRA", "FOFA", "OBRA", "BRITA", "DRENO", "CONTRAPESO", "CAMADAS"], "descida fechada na trincheira"),
  mk(4, "parede", "s5", [lin("place.t", 40, 170, 0, 1, "inOut"), lin("quake.t", 210, 290, 0, 1)],
    [badge("SEM ARGAMASSA", "positive", 1.6, { subtitle: "pedra casada com pedra" }), badge("SISMO: DANÇA E REASSENTA", "warning", 7.2)],
    ["PAREDE", "BLOCO", "ARGAMASSA", "TERRA", "PEDRAS"], "frontal baixa na fiada"),
  mk(5, "cidade", "s6", [lin("flow.t", 20, 250, 0, 1), lin("grow.t", 40, 220, 0, 1)],
    [badge("16 FONTES · 1 NASCENTE", "info", 1.8, { subtitle: "declive calculado a olho" }), badge("TERRAÇOS = CAIXAS DE CULTIVO", "positive", 6.6)],
    ["CIDADE", "TERRAÇOS", "CULTIVO", "FONTES", "FILA", "ÁGUA", "DECLIVE"], "grua abrindo sobre a cidade"),
  mk(6, "silencio", "s7", [lin("veg.t", 30, 260, 0, 1), lin("exit.t", 60, 300, 0, 1)],
    [badge("~1550: A CIDADE ESVAZIA", "warning", 2.0), badge("A FLORESTA GUARDA", "info", 6.8)],
    ["SÉCULO", "SILÊNCIO", "FLORESTA", "PAREDES", "CIDADE", "PEDRA"], "deriva lenta, céu fechando"),
  mk(7, "hoje", "s8", [lin("crowd.t", 8, 300, 0, 1)],
    [badge("NUNCA FOI MAGIA", "positive", 0.3, { size: "large" }), badge("PATRIMÔNIO MUNDIAL", "info", 5.2, { subtitle: "engenharia que ainda funciona" })],
    ["MAGIA", "MUNDO", "AULA", "ENGENHARIA", "PEDRA"], "push-in final na parede"),
];

export const track8 = (name: string, frame: number, fallback = 0): number => evaluateTrack(scenes8 as never, name, frame, FPS, fallback);

export type { BadgeVariant, Vec3 };
