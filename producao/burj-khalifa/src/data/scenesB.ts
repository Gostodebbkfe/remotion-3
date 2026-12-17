// scenesB.ts — "Burj Khalifa: a agulha do deserto" (2026-12). 8 cenas, 90 s, PT-BR.
// Mesma arquitetura do v8 de Machu Picchu: cortes derivados da VO real (timing.ts/vo.json),
// tracks locais por cena lidos por trackB(), badges por palavra da fala.
import { evaluateTrack, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { DURATION, FPS, SCENE_FRAMES, s, voLocal, wordLocal, type VoKey } from "../utils/timing";

export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type SceneBadge = { text: string; variant: BadgeVariant; appearAt: number; disappearAt?: number; subtitle?: string; slot?: "center" | "left" | "right"; icon?: "?"; size?: "normal" | "large" };
export type CaptionBlock = { text: string; from: number; to: number };
export type AudioCue = { kind: "narration" | "sfx"; src: string; at: number; volume: number; status: "planned" | "ready" };
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };
export type CameraPlan = { projection: "perspective" | "orthographic"; movement: string; keys: CameraKey[] };
export type SceneObject = { id: string; type: string; visible: boolean };

export type ScenePlanB = {
  id: string; startFrame: number; durationInFrames: number; voKey: VoKey; narration: string;
  camera: CameraPlan; objects: SceneObject[]; animations: TrackAnimation[]; badges: SceneBadge[];
  highlights: string[]; captions: CaptionBlock[]; audioCues: AudioCue[];
};

export const FADEB = 24; // dissolve de 0,8 s entre cenas

const NARR: Record<VoKey, string> = {
  s1: "No deserto de Dubai, uma agulha de aço e vidro atravessa as nuvens: oitocentos e vinte e oito metros. Como o Burj Khalifa ficou de pé onde nada crescia?",
  s2: "Tudo começa embaixo: cento e noventa e quatro estacas a cinquenta metros, numa areia que mente, e um raft de concreto derramado de uma vez, sem emendas.",
  s3: "A subida é um recorde: concreto bombeado a seiscentos e um metros, mais alto que qualquer bomba já levou. Forma que salta, guindaste que escala, núcleo que puxa.",
  s4: "Vista de cima, uma flor de três pétalas: as asas recuam em espiral conforme o prédio sobe, confundindo o vento. Em túnel de vento, a torre aprendeu a dançar.",
  s5: "Por fora, vinte e seis mil painéis de vidro vestem o alumínio que reflete um sol de cinquenta graus. Gondolas sobem e descem limpando um céu que virou espelho.",
  s6: "No topo, um pináculo de aço selou o número mágico: oitocentos e vinte e oito metros. Duas vezes e meia a Torre Eiffel, de pé sobre a areia.",
  s7: "Em quatro de janeiro de dois mil e dez, as luzes acendem e o nome muda: Burj Dubai vira Burj Khalifa, homenagem a quem pagou a conta quando o mundo travou.",
  s8: "Hoje, elevadores a dez metros por segundo levam o mundo ao centésimo quadragésimo oitavo andar. Lá embaixo, a fonte dança. Nunca foi sorte: foi engenharia.",
};

const lin = (target: string, startFrame: number, endFrame: number, from: number, to: number, easing: EaseName = "linear"): TrackAnimation =>
  ({ type: "interpolate", target, startFrame, endFrame, from, to, easing, unit: "0-1" });
const narration = (k: VoKey): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status: "ready" });
const badge = (text: string, variant: BadgeVariant, at: number, extra: Partial<SceneBadge> = {}): SceneBadge =>
  ({ text, variant, appearAt: at, ...extra });
const cam = (movement: string): CameraPlan => ({ projection: "perspective", movement, keys: [] as CameraKey[] });
const objs = (...ids: string[]): SceneObject[] => ids.map((id) => ({ id, type: "prop", visible: true }));

const mk = (i: number, id: string, voKey: VoKey, animations: TrackAnimation[], badges: SceneBadge[], highlights: string[], movement: string): ScenePlanB => ({
  id, startFrame: SCENE_FRAMES[i].from, durationInFrames: SCENE_FRAMES[i].durationInFrames, voKey,
  narration: NARR[voKey], camera: cam(movement), objects: objs(id), animations, badges, highlights,
  captions: [], audioCues: [narration(voKey)],
});

const W = (k: VoKey, i: number) => wordLocal(k, i);

export const scenesB: ScenePlanB[] = [
  mk(0, "agulha", "s1", [lin("grow.t", 14, 250, 0, 1, "out")],
    [
      badge("828 m · O TOPO DO MUNDO", "info", W("s1", 8), { subtitle: "Dubai · Emirados Árabes Unidos" }),
      badge("MAIS ALTO DESDE 2010", "positive", W("s1", 17), { subtitle: "nenhum prédio passou dele" }),
    ],
    ["torre crescendo entre nuvens", "skyline distante"], "push-in vertical"),
  mk(1, "fundacoes", "s2", [lin("piles.t", 8, 150, 0, 1), lin("raft.t", 150, 260, 0, 1, "out")],
    [
      badge("194 ESTACAS · 50 m", "info", W("s2", 4), { subtitle: "areia que mente: sedimento solto" }),
      badge("RAFT DE 3,7 m · SEM EMENDAS", "positive", W("s2", 15), { subtitle: "concreto derramado de uma vez" }),
    ],
    ["cutaway do subsolo", "estacas descendo"], "descida no cutaway"),
  mk(2, "bomba", "s3", [lin("climb.t", 6, 300, 0, 1), lin("bucket.t", 0, 300, 0, 1)],
    [
      badge("BOMBA RECORDE: 601 m", "info", W("s3", 5), { subtitle: "concreto subiu mais que qualquer prédio" }),
      badge("FORMA QUE SALTA", "positive", W("s3", 16), { subtitle: "o núcleo sobe em saltos de andar" }),
    ],
    ["núcleo subindo", "guindaste no topo"], "acompanha a subida"),
  mk(3, "flor", "s4", [lin("wings.t", 8, 280, 0, 1)],
    [
      badge("PLANTA EM Y · 3 ASAS", "info", W("s4", 4), { subtitle: "inspirada na flor himenocális" }),
      badge("ESPIRAL ANTI-VENTO", "positive", W("s4", 15), { subtitle: "recuos em espiral confundem rajadas" }),
    ],
    ["planta em Y", "recuos em espiral"], "órbita alta"),
  mk(4, "pele", "s5", [lin("gond.t", 10, 320, 0, 1)],
    [
      badge("26 000 PAINÉIS DE VIDRO", "info", W("s5", 4), { subtitle: "alumínio reflete o sol de 50 °C" }),
      badge("50 °C LÁ FORA", "warning", W("s5", 15), { subtitle: "vidro testado no deserto" }),
    ],
    ["fachada de vidro", "gôndolas descendo"], "travelling na fachada"),
  mk(5, "recordes", "s6", [lin("bars.t", 16, 190, 0, 1, "out"), lin("spire.t", 196, 290, 0, 1, "out")],
    [
      badge("828 m = 2,5× EIFFEL", "info", W("s6", 8), { subtitle: "Empire State: 443 m", slot: "right" }),
      badge("PINÁCULO DE AÇO", "positive", W("s6", 15), { subtitle: "selou a altura final", slot: "right" }),
    ],
    ["comparação de alturas", "pináculo esticando"], "grua lateral"),
  mk(6, "estreia", "s7", [lin("lights.t", 8, 200, 0, 1)],
    [
      badge("4 JAN 2010 · A ESTREIA", "info", W("s7", 3), { subtitle: "foguetes sobre o deserto" }),
      badge("DE BURJ DUBAI A BURJ KHALIFA", "positive", W("s7", 14), { subtitle: "homenagem ao xeque Khalifa" }),
    ],
    ["janelas acendendo", "fogo de artifício"], "noite: push-in"),
  mk(7, "hoje", "s8", [lin("elev.t", 24, 210, 0, 1, "in")],
    [
      badge("ELEVADORES: 10 m/s", "info", W("s8", 3), { subtitle: "ao 148º andar em minutos" }),
      badge("NUNCA FOI SORTE", "positive", W("s8", 17), { subtitle: "engenharia que ainda funciona" }),
    ],
    ["fonte na base", "elevador subindo"], "pull-back final"),
];

export const trackB = (name: string, frame: number, fallback = 0): number => evaluateTrack(scenesB as never, name, frame, FPS, fallback);
export const track = trackB;
export const scenesBStart = (i: number) => scenesB[i].startFrame;
export { s };

export const VIDEO = { durationInFrames: DURATION };
