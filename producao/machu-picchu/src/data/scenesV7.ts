// scenesV7.ts — REMAKE v7 (roteiro novo + animações novas), escrito à mão em 2026-12-13.
// Oito sets fechados + crossfades. Regras de animação em docs/roteiro-v7.md:
// nada coplanar (folga >= 4 cm), nada estroboscópico (<= ~2 Hz), nada anda sozinho (agente
// aparece antes do movimento), trilhas com folga >= 2,5 m de props, 1 movimento de câmera por cena.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { FPS, HEIGHT, WIDTH, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "../utils/timing";

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 90 * FPS, theme: "low-poly-3d", language: "pt-BR" };

export const TIMING_PLAN = {
  seconds: 90,
  voKeys: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const,
  plannedSeconds: [11.9, 11, 11.3, 9.7, 10.6, 8.8, 7.9, 14.8],
  firstVo: 0.45,
  lead: 0.25,
  gaps: [0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 1.95], // pausa assinada antes de "Nunca foi magia."
};

export const FADE7 = 12;

export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };
export type CameraPlan = { projection: "perspective" | "orthographic"; movement: string; keys: CameraKey[] };
export type SceneObject = { id: string; type: string; visible: boolean };
export type SceneBadge = { text: string; variant: BadgeVariant; appearAt: number; disappearAt?: number; subtitle?: string; slot?: "center" | "left" | "right"; size?: "normal" | "large" };
export type CaptionBlock = { text: string; from: number; to: number };
export type AudioCue = { kind: "narration" | "sfx"; src: string; at: number; volume: number; status: "planned" | "ready" };
export type ScenePlan = {
  id: string; startFrame: number; durationInFrames: number; voKey: VoKey; narration: string;
  camera: CameraPlan; objects: SceneObject[]; animations: TrackAnimation[]; badges: SceneBadge[];
  highlights: string[]; captions: CaptionBlock[]; audioCues: AudioCue[];
};

const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;
const W = wordLocal;
const Wp = (k: VoKey, i: number, d: number) => W(k, i) + d;
const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const narration = (k: VoKey): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status: "ready" });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "ready" });
const lin = (target: string, startFrame: number, endFrame: number, from: number, to: number, easing: EaseName = "linear"): TrackAnimation =>
  ({ type: "interpolate", target, startFrame, endFrame, from, to, easing, unit: "0-1" });

/** Avalia um track nomeado em frame GLOBAL (o resolve soma o início da cena). */
export const track7 = (name: string, frame: number, fallback = 0): number => evaluateTrack(scenes7, name, frame, FPS, fallback);

const P = {
  hookWide: orbit([0, 3, 0], 96, 18, 15),
  hookPush: orbit([0, 2.5, 0], 74, 18, 13),
  trail: orbit([-8, 2, 6], 52, -16, 12),
  quarry: orbit([-17, 2, -12], 44, 20, 13),
  ramp: orbit([12, 3.5, 0], 46, -10, 10),
  top: orbit([24, 4, -6], 44, -14, 13),
  cutHigh: orbit([0, 1, 0], 64, 0, 14),
  cutLow: orbit([0, -2, 0], 50, 0, 6),
  terrA: orbit([-6, 4, 2], 74, -18, 12),
  terrB: orbit([6, 4, 0], 66, -6, 10),
  wallWide: orbit([0, 3.5, 0], 50, 0, 9),
  wallPush: orbit([0, 4.2, 0], 42, 0, 10),
  fountTop: orbit([0, 3, -6], 52, 8, 16),
  fountDown: orbit([0, 1.5, 4], 40, 0, 9),
  ruinClose: orbit([0, 2.5, 0], 60, 12, 12),
  ruinWide: orbit([0, 3, 0], 92, 12, 16),
  todayA: orbit([-2, 2.5, 6], 52, -8, 10),
  todayB: orbit([0, 3, 0], 84, -4, 14),
};

export const scenes7: ScenePlan[] = [
  {
    id: "v7-1-hook", startFrame: sc(0).from, durationInFrames: sc(0).durationInFrames, voKey: "s1",
    narration: "Uma crista estreita entre dois picos, cercada de abismo. Tudo ali dizia não. Mesmo assim, por volta de 1450, nasceu uma cidade inteira nesse lugar improvável.",
    camera: { projection: "perspective", movement: "push lento", keys: [key(0, P.hookWide), key(end(0) - 1, P.hookPush, "inOut")] },
    objects: [], animations: [],
    badges: [
      { text: "COMO FOI CONSTRUÍDA?", variant: "info", appearAt: W("s1", 1), slot: "center", size: "large" },
      { text: "CIDADE INTEIRA · ~1450", variant: "positive", appearAt: W("s1", 19), slot: "center" },
    ],
    highlights: ["1450", "CIDADE"], captions: [],
    audioCues: [narration("s1"), sfx("whoosh-soft", 0, 0.25), sfx("wind", 0, 0.14), sfx("badge", Wp("s1", 1, 1), 0.28), sfx("badge", Wp("s1", 19, 1), 0.28)],
  },
  {
    id: "v7-2-maos", startFrame: sc(1).from, durationInFrames: sc(1).durationInFrames, voKey: "s2",
    narration: "Mito um: seres de outro mundo. Nada de deuses nem gigantes. Pachacuti chegou com pedreiros, tecelãs e engenheiros de carne e osso, e um plano em quatro etapas.",
    camera: {
      projection: "perspective", movement: "quatro paradas",
      keys: [
        key(0, P.trail), key(W("s2", 10), P.trail, "linear"), key(W("s2", 13), P.quarry, "inOut"),
        key(W("s2", 20), P.quarry, "linear"), key(W("s2", 22), P.ramp, "inOut"),
        key(W("s2", 26), P.ramp, "linear"), key(W("s2", 27), P.top, "inOut"), key(end(1) - 1, P.top, "linear"),
      ],
    },
    objects: [],
    animations: [
      lin("col.walk", 0, W("s2", 10), 0, 1),
      lin("block.out", W("s2", 11), W("s2", 20), 0, 1),
      lin("block.up", W("s2", 21), W("s2", 27), 0, 1),
      lin("crops.on", W("s2", 26), end(1) - 1, 0, 1),
    ],
    badges: [
      { text: "MITO 1: OUTRO MUNDO", variant: "negative", appearAt: W("s2", 0), slot: "center" },
      { text: "MÃOS HUMANAS", variant: "positive", appearAt: W("s2", 11), subtitle: "Pachacuti e a sua gente", slot: "center" },
      { text: "4 ETAPAS", variant: "info", appearAt: W("s2", 23), subtitle: "trilha · pedreira · rampas · topo", slot: "center" },
    ],
    highlights: ["MUNDO", "MÃOS", "ETAPAS"], captions: [],
    audioCues: [narration("s2"), sfx("whoosh-soft", 0, 0.22), sfx("badge", Wp("s2", 0, 1), 0.28), sfx("stone-set", W("s2", 12), 0.24), sfx("dig", W("s2", 14), 0.2), sfx("badge", Wp("s2", 11, 1), 0.28), sfx("badge", Wp("s2", 23, 1), 0.28)],
  },
  {
    id: "v7-3-subsolo", startFrame: sc(2).from, durationInFrames: sc(2).durationInFrames, voKey: "s3",
    narration: "Mito dois: magia nos muros. Sessenta por cento da obra ninguém vê: fundações profundas, drenos e camadas de filtro que bebem a chuva antes que ela derrube tudo.",
    camera: { projection: "perspective", movement: "tilt descendente", keys: [key(0, P.cutHigh), key(end(2) - 1, P.cutLow, "inOut")] },
    objects: [],
    animations: [lin("water.t", Math.round(end(2) * 0.15), Math.round(end(2) * 0.92), 0, 1)],
    badges: [
      { text: "MITO 2: MAGIA", variant: "negative", appearAt: W("s3", 0), slot: "center" },
      { text: "60% DA OBRA É INVISÍVEL", variant: "info", appearAt: W("s3", 5), subtitle: "fundações · drenos · filtro", slot: "center" },
    ],
    highlights: ["MAGIA", "60%"], captions: [],
    audioCues: [narration("s3"), sfx("badge", Wp("s3", 0, 1), 0.28), sfx("drain", W("s3", 6), 0.25), sfx("badge", Wp("s3", 5, 1), 0.28)],
  },
  {
    id: "v7-4-terracos", startFrame: sc(3).from, durationInFrames: sc(3).durationInFrames, voKey: "s4",
    narration: "Os terraços não são jardim: cada degrau é caixa de cultivo, dreno e contrapeso. A encosta inteira fica travada no lugar, estação após estação.",
    camera: { projection: "perspective", movement: "dolly lateral", keys: [key(0, P.terrA), key(end(3) - 1, P.terrB, "inOut")] },
    objects: [],
    animations: [lin("grow.t", Math.round(end(3) * 0.2), Math.round(end(3) * 0.85), 0, 1)],
    badges: [{ text: "TERRAÇOS NÃO SÃO JARDIM", variant: "info", appearAt: W("s4", 0), subtitle: "cultivo + dreno + contrapeso", slot: "center" }],
    highlights: ["JARDIM", "TRAVADA"], captions: [],
    audioCues: [narration("s4"), sfx("badge", Wp("s4", 0, 1), 0.28), sfx("leaves", W("s4", 6), 0.2)],
  },
  {
    id: "v7-5-pedras", startFrame: sc(4).from, durationInFrames: sc(4).durationInFrames, voKey: "s5",
    narration: "Na pedreira, o granito sai a cem passos da obra. Sem argamassa: as pedras casam uma com a outra. Quando a terra treme, os blocos dançam um instante, e reassentam.",
    camera: { projection: "perspective", movement: "push no painel", keys: [key(0, P.wallWide), key(end(4) - 1, P.wallPush, "inOut")] },
    objects: [],
    animations: [
      lin("fit.t", 0, Math.round(end(4) * 0.5), 0, 1),
      lin("quake.t", Math.round(end(4) * 0.58), Math.round(end(4) * 0.8), 0, 1),
    ],
    badges: [
      { text: "SEM ARGAMASSA", variant: "info", appearAt: W("s5", 10), slot: "center" },
      { text: "SISMO: DANÇA E REASSENTA", variant: "warning", appearAt: W("s5", 19), slot: "center" },
    ],
    highlights: ["ARGAMASSA", "TREME"], captions: [],
    audioCues: [narration("s5"), sfx("chisel", W("s5", 3), 0.25), sfx("badge", Wp("s5", 10, 1), 0.28), sfx("quake", W("s5", 19), 0.35), sfx("stone-set", W("s5", 21), 0.22)],
  },
  {
    id: "v7-6-agua", startFrame: sc(5).from, durationInFrames: sc(5).durationInFrames, voKey: "s6",
    narration: "Uma nascente no alto, dezesseis fontes em fila. Canais com declive calculado há cinco séculos ainda levam água viva atravessando a cidade.",
    camera: { projection: "perspective", movement: "desce a escada d'água", keys: [key(0, P.fountTop), key(end(5) - 1, P.fountDown, "inOut")] },
    objects: [],
    animations: [lin("flow.t", 0, end(5) - 1, 0, 1)],
    badges: [{ text: "16 FONTES · 1 NASCENTE", variant: "info", appearAt: W("s6", 4), subtitle: "declive calculado", slot: "center" }],
    highlights: ["16", "NASCENTE"], captions: [],
    audioCues: [narration("s6"), sfx("fountain", W("s6", 4), 0.3), sfx("water-flow", 0, 0.2), sfx("badge", Wp("s6", 4, 1), 0.28)],
  },
  {
    id: "v7-7-abandono", startFrame: sc(6).from, durationInFrames: sc(6).durationInFrames, voKey: "s7",
    narration: "Por volta de 1550, o império esvazia a cidade de propósito. A floresta cobre. A pedra espera.",
    camera: { projection: "perspective", movement: "pull-back", keys: [key(0, P.ruinClose), key(end(6) - 1, P.ruinWide, "inOut")] },
    objects: [],
    animations: [
      lin("veg.t", Math.round(end(6) * 0.25), end(6) - 1, 0, 1),
      lin("storm7", Math.round(end(6) * 0.3), end(6) - 1, 0, 1),
    ],
    badges: [{ text: "~1550: A CIDADE ESVAZIA", variant: "warning", appearAt: W("s7", 3), slot: "center" }],
    highlights: ["1550", "ESPERA"], captions: [],
    audioCues: [narration("s7"), sfx("leaves", 0, 0.25), sfx("wind", 0, 0.2), sfx("badge", Wp("s7", 3, 1), 0.28)],
  },
  {
    id: "v7-8-hoje", startFrame: sc(7).from, durationInFrames: sc(7).durationInFrames, voKey: "s8",
    narration: "Nunca foi magia. Foi projeto, teste e manutenção. Hoje é patrimônio mundial: cada degrau que você pisa é uma aula de engenharia que ainda funciona.",
    camera: { projection: "perspective", movement: "órbita lenta de saída", keys: [key(0, P.todayA), key(end(7) - 1, P.todayB, "inOut")] },
    objects: [],
    animations: [lin("storm7", 0, 40, 1, 0)], // céu limpa ao entrar no "hoje"
    badges: [
      { text: "NUNCA FOI MAGIA", variant: "positive", appearAt: W("s8", 0), slot: "center", size: "large" },
      { text: "PATRIMÔNIO MUNDIAL", variant: "info", appearAt: W("s8", 8), subtitle: "laboratório a céu aberto", slot: "center" },
    ],
    highlights: ["MAGIA", "PATRIMÔNIO"], captions: [],
    audioCues: [narration("s8"), sfx("shimmer", W("s8", 3), 0.2), sfx("badge", Wp("s8", 0, 1), 0.3), sfx("crowd", W("s8", 9), 0.15), sfx("camera-click", W("s8", 12), 0.22), sfx("final", end(7) - 40, 0.3)],
  },
];
