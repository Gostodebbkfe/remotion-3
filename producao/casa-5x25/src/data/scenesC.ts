// scenesC.ts — "Casa 5×25: obra detalhe por detalhe" (2026-12). 8 cenas, 90 s, PT-BR.
// Mesma arquitetura do Burj/Machu: cortes derivados da VO real (timing.ts/vo.json),
// tracks locais por cena lidos por trackC(), badges por palavra da fala.
// Lote: 5 m de frente (x −2,5..2,5) × 25 m de fundo (z 0..25); rua/calçada em z > 25.
// Casa geminada: pé-direito 2,9 m × 2 pavimentos + platibanda; recuo frontal 3 m (z 22..25).
import { evaluateTrack, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { DURATION, FPS, SCENE_FRAMES, s, voLocal, wordLocal, type VoKey } from "../utils/timing";

export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type SceneBadge = { text: string; variant: BadgeVariant; appearAt: number; disappearAt?: number; subtitle?: string; slot?: "center" | "left" | "right"; icon?: "?"; size?: "normal" | "large" };
export type CaptionBlock = { text: string; from: number; to: number };
export type AudioCue = { kind: "narration" | "sfx"; src: string; at: number; volume: number; status: "planned" | "ready" };
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };
export type CameraPlan = { projection: "perspective" | "orthographic"; movement: string; keys: CameraKey[] };
export type SceneObject = { id: string; type: string; visible: boolean };

export type ScenePlanC = {
  id: string; startFrame: number; durationInFrames: number; voKey: VoKey; narration: string;
  camera: CameraPlan; objects: SceneObject[]; animations: TrackAnimation[]; badges: SceneBadge[];
  highlights: string[]; captions: CaptionBlock[]; audioCues: AudioCue[];
};

export const FADEC = 24; // dissolve de 0,8 s entre cenas

const NARR: Record<VoKey, string> = {
  s1: "Cinco metros de frente, vinte e cinco de fundo: um lote espremido entre vizinhos. O topógrafo marca os limites e o gabarito desenha no chão cada parede.",
  s2: "A retro abre um metro e oitenta de profundidade e os caminhões levam a terra. Nas sapatas, o solo compactado recebe brita e o lastro magro de concreto.",
  s3: "Vergalhões cortados e amarrados viram armaduras; o caminhão-betoneira despeja o concreto nas sapatas e nas vigas baldrame, que abraçam o terreno.",
  s4: "Bloco sobre bloco, a argamassa ergue paredes no prumo e na linha. O servente sobe blocos no carrinho; o pedreiro confere cada fiada com o nível.",
  s5: "Pilares e vigas recebem o escoramento de madeira; por cima, as placas da laje do segundo andar. O concreto bombeado fecha o teto numa diária.",
  s6: "Na cobertura, caimento, manta e impermeabilização; nas paredes, esquadrias, vidros e a porta de entrada. A casa ganha olhos e respira.",
  s7: "Por dentro, tubos e fios correm nas ranhuras; reboco, contrapiso, porcelanato e tinta. Cada acabamento esconde o trabalho de quem veio antes.",
  s8: "O caminhão de mudança encosta: cento e vinte e cinco metros quadrados erguidos passo a passo num cinco por vinte e cinco. Obra bem feita é detalhe.",
};

const lin = (target: string, startFrame: number, endFrame: number, from: number, to: number, easing: EaseName = "linear"): TrackAnimation =>
  ({ type: "interpolate", target, startFrame, endFrame, from, to, easing, unit: "0-1" });
const narration = (k: VoKey): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status: "ready" });
const badge = (text: string, variant: BadgeVariant, at: number, extra: Partial<SceneBadge> = {}): SceneBadge =>
  ({ text, variant, appearAt: at, ...extra });
const cam = (movement: string): CameraPlan => ({ projection: "perspective", movement, keys: [] as CameraKey[] });
const objs = (...ids: string[]): SceneObject[] => ids.map((id) => ({ id, type: "prop", visible: true }));

const mk = (i: number, id: string, voKey: VoKey, animations: TrackAnimation[], badges: SceneBadge[], highlights: string[], movement: string): ScenePlanC => ({
  id, startFrame: SCENE_FRAMES[i].from, durationInFrames: SCENE_FRAMES[i].durationInFrames, voKey,
  narration: NARR[voKey], camera: cam(movement), objects: objs(id), animations, badges, highlights,
  captions: [], audioCues: [narration(voKey)],
});

const W = (k: VoKey, i: number) => wordLocal(k, i);

export const scenesC: ScenePlanC[] = [
  mk(0, "terreno", "s1", [lin("fence.t", 4, 120, 0, 1), lin("gab.t", 40, 240, 0, 1, "out")],
    [
      badge("LOTE 5 × 25 m · 125 m²", "info", W("s1", 7), { subtitle: "5 m de frente · 25 m de fundo" }),
      badge("GABARITO DE MADEIRA", "positive", W("s1", 17), { subtitle: "linhas e ponteletes antes de cavar" }),
    ],
    ["topógrafo com teodolito", "gabarito fechando o perímetro"], "push-in no gabarito"),
  mk(1, "escavacao", "s2", [lin("dig.t", 10, 250, 0, 1, "in")],
    [
      badge("ESCAVAÇÃO · 1,80 m", "info", W("s2", 4), { subtitle: "retro pequena em lote estreito" }),
      badge("SOLO COMPACTADO + BRITA", "positive", W("s2", 15), { subtitle: "lastro magro nas sapatas" }),
    ],
    ["retro escavando", "caçamba levando terra"], "descida no corte"),
  mk(2, "fundacao", "s3", [lin("rebar.t", 6, 140, 0, 1), lin("conc.t", 140, 310, 0, 1, "out")],
    [
      badge("ARMADURA · 8 A 16 mm", "info", W("s3", 3), { subtitle: "cortada, dobrada e amarrada à mão" }),
      badge("BETONEIRA · 18 m³", "positive", W("s3", 13), { subtitle: "sapatas e baldrame numa vez" }),
    ],
    ["gaiolas de vergalhão", "betoneira despejando"], "rente às sapatas"),
  mk(3, "alvenaria", "s4", [lin("wall.t", 8, 330, 0, 1)],
    [
      badge("BLOCOS · 4 200 UN", "info", W("s4", 4), { subtitle: "paredes de 14 cm na linha" }),
      badge("NÍVEL, LINHA E PRUMO", "positive", W("s4", 15), { subtitle: "cada fiada conferida" }),
    ],
    ["fiadas subindo", "servente no carrinho"], "lateral acompanhando a fiada"),
  mk(4, "laje", "s5", [lin("shore.t", 6, 120, 0, 1), lin("slab.t", 130, 310, 0, 1, "out")],
    [
      badge("LAJE 12 cm ESCORADA", "info", W("s5", 4), { subtitle: "pilares e vigas primeiro" }),
      badge("CONCRETO NUMA DIÁRIA", "positive", W("s5", 14), { subtitle: "bomba lança no teto" }),
    ],
    ["floresta de escoras", "laje fechando"], "3/4 alto"),
  mk(5, "cobertura", "s6", [lin("roof.t", 6, 150, 0, 1), lin("win.t", 150, 310, 0, 1, "out")],
    [
      badge("MANTA IMPERMEÁVEL", "info", W("s6", 4), { subtitle: "caimento para os ralos" }),
      badge("ESQUADRIAS E VIDROS", "positive", W("s6", 13), { subtitle: "a casa ganha olhos" }),
    ],
    ["manta na cobertura", "janelas encaixando"], "frontal subindo"),
  mk(6, "acabamento", "s7", [lin("fin.t", 10, 320, 0, 1)],
    [
      badge("HIDRÁULICA + ELÉTRICA", "info", W("s7", 4), { subtitle: "tubos e fios nas ranhuras" }),
      badge("REBOCO E PINTURA", "positive", W("s7", 12), { subtitle: "acabamento esconde o esforço" }),
    ],
    ["pintura em faixas", "eletricista na escada"], "close na fachada"),
  mk(7, "entrega", "s8", [lin("mov.t", 20, 210, 0, 1, "out")],
    [
      badge("CHAVES · 125 m²", "positive", W("s8", 5), { subtitle: "casa pronta no lote 5×25" }),
      badge("DO GABARITO À MUDANÇA", "info", W("s8", 16), { subtitle: "detalhe por detalhe" }),
    ],
    ["caminhão de mudança", "família entrando"], "pull-back final"),
];

export const trackC = (name: string, frame: number, fallback = 0): number => evaluateTrack(scenesC as never, name, frame, FPS, fallback);
export const track = trackC;
export const scenesCStart = (i: number) => scenesC[i].startFrame;
export { s };

export const VIDEO = { durationInFrames: DURATION };
