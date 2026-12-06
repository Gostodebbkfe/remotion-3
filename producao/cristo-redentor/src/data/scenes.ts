// data/scenes.ts — roteiro v1 APROVADO (2026-12-01), herdado de producao/cristo-redentor/scene-plan.ts.
// Frames de animações/badges/câmera/áudio são LOCAIS à cena; startFrame é global. Os cortes vêm de
// utils/timing.ts (planejados antes do TTS; derivados da voz real depois — prepare_vo_local.py → vo.json).
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { FPS, HEIGHT, WIDTH, s, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "../utils/timing";

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 90 * FPS, theme: "low-poly-3d", language: "pt-BR" };

/** Valores a levar para utils/timing.ts: SECONDS, VO_KEYS, PLANNED_SECONDS, FIRST_VO, LEAD, GAPS. */
export const TIMING_PLAN = {
  seconds: 90,
  voKeys: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const,
  plannedSeconds: [8.5, 11.5, 12, 12, 10.5, 10.5, 13, 12], // soma 90 s → 255·345·360·360·315·315·390·360 = 2700 frames
  firstVo: 0.45,
  lead: 0.25,
  gaps: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
};

/** negative = problema (✖ vermelho), positive = solução (✔ verde), info = termo/neutro, warning = pergunta/atenção. */
export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };
export type CameraPlan = { projection: "perspective" | "orthographic"; movement: "dolly-in" | "dolly-out" | "vertical" | "orbit" | "tracking" | "split" | "hold"; keys: CameraKey[] };
export type SceneObject = { id: string; type: string; visible: boolean; state?: { start: string; end: string } };
export type SceneBadge = { text: string; variant: BadgeVariant; appearAt: number; disappearAt?: number; subtitle?: string; slot?: "center" | "left" | "right"; icon?: "?"; size?: "normal" | "large" };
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
const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const narration = (k: VoKey, status: AudioCue["status"]): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "ready" });
const lin = (target: string, startFrame: number, endFrame: number, from: number, to: number, easing: EaseName = "linear", unit: TrackAnimation["unit"] = "0-1"): TrackAnimation =>
  ({ type: "interpolate", target, startFrame, endFrame, from, to, easing, unit });
const spr = (target: string, startFrame: number, endFrame: number, from: number, to: number, damping = 12, unit: TrackAnimation["unit"] = "0-1"): TrackAnimation =>
  ({ type: "spring", target, startFrame, endFrame, from, to, damping, unit });

// ------------------------------------------------------------------ mundo (u3d) e poses compartilhadas
// Escala: 1 u3d = 3,75 m na estátua. Platô no topo em y=20; pedestal 20→22,1; figura 22,1→30,1; ombros y≈28,2;
// braços ±3,75 em x (7,5 u3d = 28 m); platô ≈ 4 u3d de largura (raio 2). Morro (710 m) esquematizado com 20 u3d.
export const WORLD = { summitY: 20, pedestalTop: 22.1, headTop: 30.1, shoulderY: 28.2, armHalfSpan: 3.75, plateauRadius: 2, baseRadius: 12 } as const;

const P = {
  // 1 · gancho: do Rio ao topo
  hookWide: orbit([0, 12, 0], 120, 30, 10),
  hookMid: orbit([0, 15, 0], 78, 30, 10),
  hookPush: orbit([0, 21, 0], 48, 28, 8),
  // 2 · trem: câmera LATERAL ao trilho (azimute do ponto + 70°), levemente abaixo, para ver o trem de lado subindo
  // alvo = ponto do trilho onde o trem estará na chave; azimute = perpendicular ao trilho (az do ponto + ~85°)
  railBase: orbit([11.0, 1.0, 6.1], 11.0, 140, 3),     // estação da base (u≈0)
  railTrack: orbit([8.4, 4.6, 6.6], 11.0, 132, 3),     // subindo (u≈0.25)
  railMid: orbit([5.2, 9.7, 6.0], 10.5, 124, 3),       // metade (u≈0.55)
  railTop: orbit([2.6, 16.4, 4.0], 10.0, 114, 4),      // chegando ao topo (u≈0.85)
  station: orbit([1.4, 20.0, 2.3], 9.0, 100, 7),       // estação do topo
  // 3 · projeto: cidade ao fundo, silhueta em contraluz
  cityView: orbit([0, 24, 0], 56, 0, -12),
  cityOrbit: orbit([0, 24.5, 0], 50, 6, -8),
  silhouette: orbit([0, 25, 0], 40, 12, -6),
  silhouetteEnd: orbit([0, 25, 0], 38, 20, -4),
  // 4 · base estreita e estrutura (corte)
  cutaway: orbit([0, 23, 0], 40, 0, 4),
  cutPush: orbit([0, 22.5, 0], 32, 4, 6),
  skeletonPush: orbit([0, 24.5, 0], 30, 10, 6),
  armStation: orbit([1.6, 24, 1.0], 16, 30, 12),
  // 5 · moldes: da estação do topo até a cabeça
  moldArrive: orbit([1.5, 21.0, 2.3], 12, 32, 18),     // vagões na estação
  moldParis: orbit([1.4, 21.8, 1.6], 11, 34, 16),
  moldLift: orbit([1.2, 23.5, 1.4], 14, 28, 14),
  moldPlace: orbit([0, 28.6, 0], 14, 15, 8),
  figureGray: orbit([0, 26, 0], 44, 20, 6),
  // 6 · mosaico: órbita próxima da superfície
  figureOrbit: orbit([0, 26, 0], 40, 26, 6),
  mosaicClose: orbit([0.3, 24.4, 0.9], 8.5, 12, 6),    // ~3 m da superfície: linha pedra/concreto passando
  mosaicDrift: orbit([0.4, 25.0, 0.9], 9.0, 6, 3),
  figureStone: orbit([0, 26, 0], 44, 22, 6),
  // 7 · tempestade: largo → mão direita → coroa → alpinistas
  stormWide: orbit([0, 24, 0], 48, -15, 4),
  stormPush: orbit([0, 25, 0], 40, -10, 2),
  handClose: orbit([3.3, 27.0, 0], 12, 30, 8),
  handDrift: orbit([3.1, 26.8, 0.2], 13, 22, 10),
  rods: orbit([0, 29.6, 0], 8, 10, 20),
  alpinists: orbit([2.2, 27.2, 0.6], 10, 45, 6),
  figureAfter: orbit([0, 25, 0], 46, 24, 8),
  // 8 · fecho
  finalMid: orbit([0, 21, 0], 60, 30, 10),
  finalWide: orbit([0, 15, 0], 96, 36, 14),
  finalEnd: orbit([0, 14, 0], 108, 42, 16),
};

const OBJ = {
  mountain: { id: "mountain", type: "morro-low-poly", visible: true },
  plateau: { id: "plateau", type: "platô-de-granito", visible: true },
  city: { id: "city", type: "baía-e-cidade", visible: true },
  clouds: { id: "clouds", type: "nuvens", visible: true },
  railway: { id: "railway", type: "trilho-com-cremalheira", visible: true },
  train: { id: "train", type: "locomotiva-e-vagões", visible: true },
};

export const scenes: ScenePlan[] = [
  // ---------------------------------------------------------------- 1 · gancho
  {
    id: "scene-01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Você quer erguer uma estátua de 30 metros no topo de um morro de 710 metros. Parece que basta esculpir e subir.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [key(0, P.hookWide), key(s(3.5), P.hookMid, "soft"), key(end(0), P.hookPush, "soft")],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.city, OBJ.clouds,
      { ...OBJ.railway, state: { start: "parado na base", end: "parado na base" } },
      { ...OBJ.train, state: { start: "na estação da base", end: "na estação da base" } },
      { id: "ghost", type: "silhueta-braços-abertos", visible: true, state: { start: "invisível", end: "silhueta ciano pulsando no platô" } },
    ],
    animations: [
      spr("ghost.opacity", -6, 36, 0, 1, 12),
      spr("ghost.scale", -6, 50, 0.92, 1, 12),
      lin("clouds.drift", 0, end(0), 0, 1, "linear", "u3d"),
    ],
    badges: [{ text: "COMO ERGUER 30 METROS?", variant: "warning", icon: "?", appearAt: W("s1", 2), disappearAt: end(0) - 6 }],
    highlights: ["ESTÁTUA", "30", "METROS", "710", "MORRO"],
    captions: [
      { text: "Você quer erguer", from: W("s1", 0), to: W("s1", 3) },
      { text: "uma estátua de 30", from: W("s1", 3), to: W("s1", 7) },
      { text: "metros no topo de", from: W("s1", 7), to: W("s1", 11) },
      { text: "um morro de 710", from: W("s1", 11), to: W("s1", 15) },
      { text: "metros. Parece", from: W("s1", 15), to: W("s1", 17) },
      { text: "que basta", from: W("s1", 17), to: W("s1", 19) },
      { text: "esculpir e subir.", from: W("s1", 19), to: end(0) },
    ],
    audioCues: [narration("s1", "ready"), sfx("whoosh-soft", 0, 0.3), sfx("wind", s(0.8), 0.16), sfx("badge", W("s1", 2), 0.28)],
  },
  // ---------------------------------------------------------------- 2 · acesso: trem do Corcovado
  {
    id: "scene-02-trem",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Só que o pico é estreito, cercado de mata, sem estrada. A solução já existia: o Trem do Corcovado, de cremalheira, subindo a serra desde 1884. Foi ele que levou as peças.",
    camera: {
      projection: "perspective", movement: "tracking",
      keys: [
        // a câmera acompanha o trem: chaves nos mesmos instantes em que ele passa por u = 0,25/0,55/0,85
        key(0, P.hookPush), key(s(1.6), P.railBase, "soft"), key(W("s2", 16), P.railBase, "linear"),
        key(Math.round(W("s2", 16) + (end(1) - 12 - W("s2", 16)) * 0.25), P.railTrack, "linear"),
        key(Math.round(W("s2", 16) + (end(1) - 12 - W("s2", 16)) * 0.55), P.railMid, "linear"),
        key(Math.round(W("s2", 16) + (end(1) - 12 - W("s2", 16)) * 0.85), P.railTop, "linear"),
        key(end(1), P.station, "linear"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.city, OBJ.railway,
      { ...OBJ.train, state: { start: "na estação da base", end: "no topo, carregado de peças" } },
      { id: "ghost", type: "silhueta-braços-abertos", visible: true, state: { start: "visível no platô", end: "esmaecida" } },
    ],
    animations: [
      lin("train.progress", W("s2", 16), end(1) - 12, 0, 1, "linear"),
      lin("railway.glow", W("s2", 20), W("s2", 20) + 12, 0, 1, "out"),
      lin("railway.glow", end(1) - s(1.0), end(1) - s(0.3), 1, 0, "inOut"),
      lin("ghost.opacity", end(1) - 12, end(1), 1, 0, "inOut"),
    ],
    badges: [
      { text: "SEM ESTRADA ATÉ O PICO", variant: "negative", appearAt: W("s2", 5), disappearAt: W("s2", 16) - 3 },
      { text: "TREM DO CORCOVADO · 1884", variant: "positive", subtitle: "Foi ele que levou as peças", appearAt: W("s2", 16), disappearAt: end(1) - 4 },
    ],
    highlights: ["PICO", "ESTREITO", "MATA", "ESTRADA", "TREM", "CORCOVADO", "CREMALHEIRA", "1884", "PEÇAS"],
    captions: [
      { text: "Só que o pico é", from: W("s2", 0), to: W("s2", 5) },
      { text: "estreito, cercado", from: W("s2", 5), to: W("s2", 7) },
      { text: "de mata, sem", from: W("s2", 7), to: W("s2", 9) },
      { text: "estrada. A", from: W("s2", 9), to: W("s2", 11) },
      { text: "solução já", from: W("s2", 11), to: W("s2", 13) },
      { text: "existia: o Trem", from: W("s2", 13), to: W("s2", 16) },
      { text: "do Corcovado,", from: W("s2", 16), to: W("s2", 19) },
      { text: "de cremalheira,", from: W("s2", 19), to: W("s2", 21) },
      { text: "subindo a serra", from: W("s2", 21), to: W("s2", 24) },
      { text: "desde 1884. Foi", from: W("s2", 24), to: W("s2", 26) },
      { text: "ele que levou", from: W("s2", 26), to: W("s2", 29) },
      { text: "as peças.", from: W("s2", 29), to: end(1) },
    ],
    audioCues: [
      narration("s2", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("badge", W("s2", 5), 0.28), sfx("badge", W("s2", 16), 0.28),
      sfx("rumble-soft", W("s2", 16), 0.22), sfx("rack", W("s2", 16) + s(1.0), 0.14), sfx("rack", W("s2", 16) + s(2.0), 0.14),
      sfx("rack", W("s2", 16) + s(3.0), 0.14), sfx("clank", end(1) - 12, 0.2),
    ],
  },
  // ---------------------------------------------------------------- 3 · silhueta legível: do projeto original aos braços abertos
  {
    id: "scene-03-silhueta",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "E como fazer uma figura que a cidade reconheça de baixo? O projeto original tinha cruz, globo e coração. Mas detalhe some de longe. Então o desenho se simplificou: braços abertos, 28 metros.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.station), key(s(1.3), P.cityView, "soft"), key(s(6.0), P.cityOrbit, "linear"),
        key(s(8.5), P.silhouette, "soft"), key(end(2), P.silhouetteEnd, "linear"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.city, OBJ.clouds, OBJ.railway, { ...OBJ.train, state: { start: "no topo", end: "no topo" } },
      { id: "ghostOriginal", type: "silhueta-projeto-original", visible: true, state: { start: "invisível", end: "esmaecida (cruz, globo, coração)" } },
      { id: "ghost", type: "silhueta-braços-abertos", visible: true, state: { start: "invisível", end: "silhueta ciano de braços abertos" } },
    ],
    animations: [
      spr("ghostOriginal.opacity", s(0.8), s(2.2), 0, 1, 12),
      lin("ghostOriginal.detail", W("s3", 21), W("s3", 24), 1, 0.3, "out"),
      lin("ghostOriginal.opacity", W("s3", 21), W("s3", 28), 1, 0, "inOut"),
      lin("ghost.opacity", W("s3", 29), Math.min(W("s3", 31) + 6, end(2) - 4), 0, 1, "out"),
      spr("ghost.scale", W("s3", 29), Math.min(W("s3", 29) + 30, end(2) - 2), 0.92, 1, 12),
    ],
    badges: [
      { text: "DETALHE SOME DE LONGE", variant: "negative", appearAt: W("s3", 21), disappearAt: W("s3", 29) - 3 },
      { text: "BRAÇOS ABERTOS · 28 M", variant: "positive", subtitle: "Art déco · desenho simplificado", appearAt: W("s3", 29), disappearAt: end(2) - 4 },
    ],
    highlights: ["CRUZ", "GLOBO", "CORAÇÃO", "DETALHE", "LONGE", "SIMPLIFICOU", "BRAÇOS", "ABERTOS", "28", "METROS"],
    captions: [
      { text: "E como fazer uma", from: W("s3", 0), to: W("s3", 4) },
      { text: "figura que a", from: W("s3", 4), to: W("s3", 7) },
      { text: "cidade reconheça", from: W("s3", 7), to: W("s3", 9) },
      { text: "de baixo? O", from: W("s3", 9), to: W("s3", 11) },
      { text: "projeto original", from: W("s3", 11), to: W("s3", 13) },
      { text: "tinha cruz, globo", from: W("s3", 13), to: W("s3", 17) },
      { text: "e coração. Mas", from: W("s3", 17), to: W("s3", 20) },
      { text: "detalhe some", from: W("s3", 20), to: W("s3", 22) },
      { text: "de longe. Então", from: W("s3", 22), to: W("s3", 25) },
      { text: "o desenho se", from: W("s3", 25), to: W("s3", 28) },
      { text: "simplificou:", from: W("s3", 28), to: W("s3", 29) },
      { text: "braços abertos,", from: W("s3", 29), to: Math.min(W("s3", 31), end(2) - 10) },
      { text: "28 metros.", from: Math.min(W("s3", 31), end(2) - 10), to: end(2) },
    ],
    audioCues: [
      narration("s3", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("wind", s(1.3), 0.14), sfx("badge", W("s3", 21), 0.28),
      sfx("badge", W("s3", 29), 0.28), sfx("shimmer", W("s3", 29), 0.22),
    ],
  },
  // ---------------------------------------------------------------- 4 · braços sobre o vazio → concreto armado
  {
    id: "scene-04-concreto",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "Só que braços abertos ficam sobre o vazio! A base do pico tem 15 metros, menos da metade do necessário. Heitor da Silva Costa respondeu com concreto armado: um esqueleto fincado na rocha.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.silhouetteEnd), key(s(1.5), P.cutaway, "soft"), key(W("s4", 13) + 10, P.cutPush, "linear"),
        key(W("s4", 26), P.skeletonPush, "soft"), key(end(3), P.armStation, "soft"),
      ],
    },
    objects: [
      { id: "mountain", type: "morro-low-poly", visible: true, state: { start: "inteiro", end: "metade frontal removida (corte)" } },
      { id: "cut", type: "metade-frontal-do-morro", visible: true, state: { start: "opaca", end: "transparente" } },
      OBJ.plateau, OBJ.city, OBJ.railway, { ...OBJ.train, state: { start: "no topo", end: "no topo" } },
      { id: "measure", type: "cotas-3d", visible: true, state: { start: "ocultas", end: "ocultas" } },
      { id: "ghost", type: "silhueta-braços-abertos", visible: true, state: { start: "visível", end: "invisível" } },
      { id: "skeleton", type: "esqueleto-de-concreto-armado", visible: true, state: { start: "inexistente", end: "fundação na rocha + coluna + 2 vigas até as mãos" } },
    ],
    animations: [
      lin("cut.reveal", 0, s(1.5), 0, 1, "out"),
      lin("cut.reveal", end(3) - s(1.0), end(3), 1, 0, "inOut"),
      lin("measure.span", W("s4", 2), W("s4", 2) + 24, 0, 1, "out"),
      lin("measure.base", W("s4", 13), W("s4", 13) + 14, 0, 1, "out"),
      lin("measure.span", W("s4", 26), W("s4", 26) + 12, 1, 0, "inOut"),
      lin("measure.base", W("s4", 26), W("s4", 26) + 12, 1, 0, "inOut"),
      lin("ghost.opacity", W("s4", 26), W("s4", 26) + s(0.8), 1, 0.35, "inOut"),
      lin("ghost.opacity", end(3) - s(0.75), end(3) - 6, 0.35, 0, "inOut"),
      // o esqueleto sobe em "respondeu com concreto armado": mostrar antes de nomear
      lin("skeleton.anchor", W("s4", 24), W("s4", 24) + 14, 0, 1, "out"),
      lin("skeleton.spine", W("s4", 24) + 6, Math.min(W("s4", 24) + s(2.2), end(3) - 20), 0, 1, "out"),
      lin("skeleton.arms", Math.min(W("s4", 24) + s(1.2), end(3) - 40), end(3) - s(0.3), 0, 1, "linear"),
    ],
    badges: [
      { text: "BRAÇOS SOBRE O VÁCIO", variant: "negative", appearAt: W("s4", 7), disappearAt: W("s4", 26) - 3 },
      { text: "CONCRETO ARMADO", variant: "positive", subtitle: "Heitor da Silva Costa", appearAt: W("s4", 26), disappearAt: end(3) - 4 },
    ],
    highlights: ["VAZIO", "BASE", "PICO", "15", "METROS", "METADE", "NECESSÁRIO", "HEITOR", "SILVA", "COSTA", "CONCRETO", "ARMADO", "ESQUELETO", "FINCADO", "ROCHA"],
    captions: [
      { text: "Só que braços", from: W("s4", 0), to: W("s4", 2) },
      { text: "abertos ficam", from: W("s4", 2), to: W("s4", 4) },
      { text: "sobre o vazio!", from: W("s4", 4), to: W("s4", 8) },
      { text: "A base do pico", from: W("s4", 8), to: W("s4", 11) },
      { text: "tem 15 metros,", from: W("s4", 11), to: W("s4", 15) },
      { text: "menos da metade", from: W("s4", 15), to: W("s4", 17) },
      { text: "do necessário.", from: W("s4", 17), to: W("s4", 20) },
      { text: "Heitor da Silva", from: W("s4", 20), to: W("s4", 23) },
      { text: "Costa respondeu", from: W("s4", 23), to: W("s4", 25) },
      { text: "com concreto", from: W("s4", 25), to: W("s4", 27) },
      { text: "armado: um", from: W("s4", 27), to: W("s4", 28) },
      { text: "esqueleto fincado", from: W("s4", 28), to: W("s4", 30) },
      { text: "na rocha.", from: W("s4", 30), to: end(3) },
    ],
    audioCues: [
      narration("s4", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("crumble", s(0.6), 0.2), sfx("badge", W("s4", 7), 0.28),
      sfx("badge", W("s4", 26), 0.28), sfx("clank", W("s4", 29), 0.26), sfx("clank", W("s4", 29) + s(1.2), 0.22), sfx("thud", W("s4", 30), 0.24),
    ],
  },
  // ---------------------------------------------------------------- 5 · rosto e mãos: moldes de gesso de Paris
  {
    id: "scene-05-moldes",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "Rosto e mãos: detalhe demais para modelar ali. Paul Landowski fez em Paris moldes de gesso em tamanho real. Subiram de trem e serviram de forma para o concreto.",
    camera: {
      projection: "perspective", movement: "vertical",
      keys: [
        key(0, P.armStation), key(s(1.3), P.moldArrive, "soft"), key(W("s5", 12), P.moldParis, "linear"),
        key(W("s5", 19), P.moldLift, "soft"), key(W("s5", 23) + 15, P.moldPlace, "soft"), key(end(4), P.figureGray, "soft"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.railway, { ...OBJ.train, state: { start: "no topo com as peças", end: "descarregado" } },
      { id: "skeleton", type: "esqueleto-de-concreto-armado", visible: true, state: { start: "montado", end: "montado" } },
      { id: "molds", type: "moldes-de-gesso", visible: true, state: { start: "nos vagões", end: "cabeça no topo da coluna, mãos nas pontas das vigas" } },
      { id: "shell", type: "casca-de-concreto", visible: true, state: { start: "inexistente", end: "figura cinza completa" } },
    ],
    animations: [
      lin("molds.lift", W("s5", 19), W("s5", 19) + s(1.8), 0, 1, "inOut"),
      spr("molds.place", W("s5", 23), W("s5", 23) + 30, 0, 1, 12),
      lin("shell.build", W("s5", 23), end(4) - 2, 0, 1, "linear"),
      lin("train.visible", end(4) - 16, end(4) - 4, 1, 0, "inOut"),
    ],
    badges: [
      { text: "PAUL LANDOWSKI", variant: "info", subtitle: "Escultor francês", appearAt: W("s5", 9), disappearAt: end(4) - 4 },
      { text: "MOLDES DE GESSO · PARIS", variant: "positive", subtitle: "Cabeça e mãos em tamanho real", appearAt: W("s5", 13), disappearAt: end(4) - 4 },
    ],
    highlights: ["ROSTO", "MÃOS", "DETALHE", "PAUL", "LANDOWSKI", "PARIS", "MOLDES", "GESSO", "TAMANHO", "REAL", "TREM", "FORMA", "CONCRETO"],
    captions: [
      { text: "Rosto e mãos:", from: W("s5", 0), to: W("s5", 3) },
      { text: "detalhe demais", from: W("s5", 3), to: W("s5", 5) },
      { text: "para modelar ali.", from: W("s5", 5), to: W("s5", 8) },
      { text: "Paul Landowski", from: W("s5", 8), to: W("s5", 10) },
      { text: "fez em Paris", from: W("s5", 10), to: W("s5", 13) },
      { text: "moldes de gesso", from: W("s5", 13), to: W("s5", 16) },
      { text: "em tamanho real.", from: W("s5", 16), to: W("s5", 19) },
      { text: "Subiram de trem", from: W("s5", 19), to: W("s5", 22) },
      { text: "e serviram de", from: W("s5", 22), to: W("s5", 25) },
      { text: "forma para o", from: W("s5", 25), to: Math.min(W("s5", 28), end(4) - 10) },
      { text: "concreto.", from: Math.min(W("s5", 28), end(4) - 10), to: end(4) },
    ],
    audioCues: [
      narration("s5", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("badge", W("s5", 9), 0.28), sfx("badge", W("s5", 13), 0.28),
      sfx("hydraulic", W("s5", 19), 0.2), sfx("clunk", W("s5", 23), 0.26), sfx("fill", W("s5", 23) + s(0.5), 0.18),
    ],
  },
  // ---------------------------------------------------------------- 6 · pele: mosaico de pedra-sabão
  {
    id: "scene-06-pedra-sabao",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "Faltava a pele. Concreto puro ficaria cinza sob sol, chuva e maresia. A resposta veio de Minas: pedra-sabão, leve e resistente, cortada em triângulos de 3 centímetros, num mosaico.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.figureGray), key(s(3.0), P.figureOrbit, "linear"), key(W("s6", 17) + 8, P.mosaicClose, "soft"),
        key(s(7.5), P.mosaicDrift, "linear"), key(end(5), P.figureStone, "soft"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.city, OBJ.railway, { ...OBJ.train, state: { start: "no topo", end: "no topo" } },
      { id: "shell", type: "casca-de-concreto", visible: true, state: { start: "cinza, completa", end: "revestida" } },
      { id: "mosaic", type: "mosaico-de-pedra-sabão", visible: true, state: { start: "triângulos cinza", end: "todos em pedra-sabão" } },
      { id: "weather", type: "sol-chuva-maresia", visible: true, state: { start: "ausente", end: "ausente" } },
    ],
    animations: [
      lin("weather.intensity", 0, s(1.0), 0, 1, "out"),
      lin("weather.intensity", W("s6", 17), W("s6", 17) + s(1.0), 1, 0, "inOut"),
      lin("mosaic.cover", W("s6", 17), end(5) - s(0.5), 0, 1, "linear"),
      lin("mosaic.glow", Math.min(W("s6", 28), end(5) - s(1.5)), Math.min(W("s6", 28), end(5) - s(1.5)) + 12, 0, 1, "out"),
      lin("mosaic.glow", end(5) - s(0.5), end(5) - s(0.1), 1, 0, "inOut"),
    ],
    badges: [
      { text: "FALTA A PELE", variant: "warning", icon: "?", appearAt: W("s6", 2), disappearAt: W("s6", 17) - 3 },
      { text: "PEDRA-SABÃO", variant: "positive", subtitle: "Triângulos de 3 cm · Minas Gerais", appearAt: W("s6", 17), disappearAt: end(5) - 4 },
    ],
    highlights: ["PELE", "CONCRETO", "CINZA", "SOL", "CHUVA", "MARESIA", "MINAS", "PEDRA-SABÃO", "LEVE", "RESISTENTE", "TRIÂNGULOS", "3", "CENTÍMETROS", "MOSAICO"],
    captions: [
      { text: "Faltava a pele.", from: W("s6", 0), to: W("s6", 3) },
      { text: "Concreto puro", from: W("s6", 3), to: W("s6", 5) },
      { text: "ficaria cinza sob", from: W("s6", 5), to: W("s6", 8) },
      { text: "sol, chuva e", from: W("s6", 8), to: W("s6", 11) },
      { text: "maresia. A", from: W("s6", 11), to: W("s6", 13) },
      { text: "resposta veio", from: W("s6", 13), to: W("s6", 15) },
      { text: "de Minas:", from: W("s6", 15), to: W("s6", 17) },
      { text: "pedra-sabão, leve", from: W("s6", 17), to: W("s6", 19) },
      { text: "e resistente,", from: W("s6", 19), to: W("s6", 21) },
      { text: "cortada em", from: W("s6", 21), to: W("s6", 23) },
      { text: "triângulos de 3", from: W("s6", 23), to: Math.min(W("s6", 26), end(5) - 24) },
      { text: "centímetros, num", from: Math.min(W("s6", 26), end(5) - 24), to: Math.min(W("s6", 28), end(5) - 10) },
      { text: "mosaico.", from: Math.min(W("s6", 28), end(5) - 10), to: end(5) },
    ],
    audioCues: [
      narration("s6", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("rain", s(0.3), 0.16), sfx("badge", W("s6", 2), 0.28),
      sfx("badge", W("s6", 17), 0.28), sfx("shimmer", W("s6", 17), 0.24), sfx("tick", W("s6", 17) + s(0.8), 0.12),
      sfx("tick", W("s6", 17) + s(1.6), 0.12), sfx("tick", W("s6", 17) + s(2.4), 0.12),
    ],
  },
  // ---------------------------------------------------------------- 7 · raios: para-raios e restauradores alpinistas
  {
    id: "scene-07-raios",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Pronto? Quase. No ponto mais alto da região, caem cerca de 6 raios por ano. Em 2014, um raio quebrou dedos da mão direita. A resposta: mais para-raios e alpinistas trocando pedrinha por pedrinha.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.figureStone), key(s(1.0), P.stormWide, "soft"), key(W("s7", 12) - 10, P.stormPush, "linear"),
        key(W("s7", 12) + 20, P.handClose, "soft"), key(W("s7", 19) + 30, P.handDrift, "linear"), key(W("s7", 27), P.rods, "soft"),
        key(W("s7", 29), P.alpinists, "soft"), key(end(6), P.figureAfter, "soft"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.city, OBJ.railway, { ...OBJ.train, state: { start: "no topo", end: "no topo" } },
      { id: "shell", type: "casca-de-concreto", visible: true, state: { start: "revestida", end: "revestida" } },
      { id: "mosaic", type: "mosaico-de-pedra-sabão", visible: true, state: { start: "completo", end: "completo (pedrinha reposta)" } },
      { id: "storm", type: "nuvens-de-tempestade", visible: true, state: { start: "ausente", end: "ausente" } },
      { id: "lightning", type: "raios", visible: true, state: { start: "ausente", end: "ausente" } },
      { id: "chip", type: "lasca-de-pedra-sabão", visible: true, state: { start: "presa no dedo", end: "caída" } },
      { id: "rods", type: "para-raios", visible: true, state: { start: "ausentes", end: "coroa e pontas dos dedos" } },
      { id: "alpinists", type: "restauradores-alpinistas", visible: true, state: { start: "fora de cena", end: "pendurados sob o braço" } },
      { id: "sun", type: "luz-quente", visible: true, state: { start: "encoberta", end: "de volta" } },
    ],
    animations: [
      lin("storm.cover", 0, s(1.5), 0, 1, "out"),
      lin("storm.cover", W("s7", 27), end(6) - s(0.5), 1, 0, "inOut"),
      lin("lightning.flash", W("s7", 12), W("s7", 12) + 2, 0, 1, "out"),
      lin("lightning.flash", W("s7", 12) + 2, W("s7", 12) + 9, 1, 0, "inOut"),
      lin("lightning.flash", W("s7", 19), W("s7", 19) + 2, 0, 1, "out"),
      lin("lightning.flash", W("s7", 19) + 2, W("s7", 19) + 10, 1, 0, "inOut"),
      lin("chip.fall", W("s7", 19) + 4, W("s7", 19) + 4 + s(1.4), 0, 1, "in"),
      spr("rods.install", W("s7", 27), W("s7", 27) + 30, 0, 1, 11),
      lin("rods.glow", W("s7", 27) + 28, W("s7", 27) + 40, 0, 1, "out"),
      lin("rods.glow", W("s7", 27) + 40, Math.min(W("s7", 27) + 70, end(6) - 2), 1, 0, "inOut"),
      lin("alpinists.descend", W("s7", 29), end(6) - s(0.8), 0, 1, "soft"),
      lin("tile.replace", W("s7", 30), end(6) - s(0.3), 0, 1, "linear"),
    ],
    badges: [
      { text: "CERCA DE 6 RAIOS POR ANO", variant: "negative", subtitle: "Ponto mais alto da região", appearAt: W("s7", 12), disappearAt: W("s7", 27) - 3 },
      { text: "DEDO QUEBRADO · 2014", variant: "negative", appearAt: W("s7", 19), disappearAt: W("s7", 27) - 3 },
      { text: "PARA-RAIOS + ALPINISTAS", variant: "positive", subtitle: "Pedra-sabão da pedreira original", appearAt: W("s7", 27), disappearAt: end(6) - 4 },
    ],
    highlights: ["PONTO", "ALTO", "REGIÃO", "6", "RAIOS", "ANO", "2014", "RAIO", "QUEBROU", "DEDOS", "MÃO", "DIREITA", "PARA-RAIOS", "ALPINISTAS", "PEDRINHA"],
    captions: [
      { text: "Pronto? Quase.", from: W("s7", 0), to: W("s7", 2) },
      { text: "No ponto mais", from: W("s7", 2), to: W("s7", 6) },
      { text: "alto da região,", from: W("s7", 6), to: W("s7", 9) },
      { text: "caem cerca de 6", from: W("s7", 9), to: W("s7", 13) },
      { text: "raios por ano.", from: W("s7", 13), to: W("s7", 16) },
      { text: "Em 2014, um raio", from: W("s7", 16), to: W("s7", 19) },
      { text: "quebrou dedos da", from: W("s7", 19), to: W("s7", 22) },
      { text: "mão direita.", from: W("s7", 22), to: W("s7", 25) },
      { text: "A resposta: mais", from: W("s7", 25), to: W("s7", 27) },
      { text: "para-raios e", from: W("s7", 27), to: W("s7", 29) },
      { text: "alpinistas", from: W("s7", 29), to: W("s7", 30) },
      { text: "trocando pedrinha", from: W("s7", 30), to: W("s7", 32) },
      { text: "por pedrinha.", from: W("s7", 32), to: end(6) },
    ],
    audioCues: [
      narration("s7", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("rumble-soft", s(0.4), 0.22),
      sfx("thunder", W("s7", 12), 0.42), sfx("zap", W("s7", 12) + 1, 0.3), sfx("badge", W("s7", 12), 0.28),
      sfx("thunder", W("s7", 19), 0.46), sfx("zap", W("s7", 19) + 1, 0.3), sfx("crumble", W("s7", 19) + 4, 0.2), sfx("badge", W("s7", 19), 0.28),
      sfx("badge", W("s7", 27), 0.28), sfx("ding", W("s7", 27) + 28, 0.22), sfx("click", W("s7", 30), 0.16),
    ],
  },
  // ---------------------------------------------------------------- 8 · fecho: o monumento completo
  {
    id: "scene-08-fecho",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "E é assim que o Cristo Redentor segue de pé desde 12 de outubro de 1931: 30 metros de estátua, 28 de braços abertos, uma das Novas Sete Maravilhas do Mundo.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.figureAfter), key(s(3.0), P.finalMid, "soft"), key(W("s8", 15), P.finalWide, "linear"), key(end(7), P.finalEnd, "soft"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.city, OBJ.clouds, OBJ.railway, { ...OBJ.train, state: { start: "no topo", end: "no topo" } },
      { id: "shell", type: "casca-de-concreto", visible: true, state: { start: "revestida", end: "revestida" } },
      { id: "mosaic", type: "mosaico-de-pedra-sabão", visible: true, state: { start: "completo", end: "completo, brilho suave" } },
      { id: "rods", type: "para-raios", visible: true, state: { start: "instalados", end: "instalados" } },
      { id: "sun", type: "luz-quente", visible: true, state: { start: "fim de tarde", end: "fim de tarde" } },
    ],
    animations: [
      lin("final.glow", W("s8", 6), W("s8", 6) + 20, 0, 1, "out"),
      lin("sun.warm", 0, s(6), 0, 1, "linear"),
      lin("fade", end(7) - 18, end(7), 0, 1, "in"),
    ],
    badges: [
      { text: "CRISTO REDENTOR", variant: "info", size: "large", subtitle: "12 de outubro de 1931", appearAt: W("s8", 6) },
      { text: "NOVAS 7 MARAVILHAS", variant: "info", subtitle: "Eleito em 2007", appearAt: W("s8", 26) },
    ],
    highlights: ["CRISTO", "REDENTOR", "PÉ", "12", "OUTUBRO", "1931", "30", "METROS", "ESTÁTUA", "28", "BRAÇOS", "ABERTOS", "NOVAS", "SETE", "MARAVILHAS", "MUNDO"],
    captions: [
      { text: "E é assim que o", from: W("s8", 0), to: W("s8", 5) },
      { text: "Cristo Redentor", from: W("s8", 5), to: W("s8", 7) },
      { text: "segue de pé desde", from: W("s8", 7), to: W("s8", 11) },
      { text: "12 de outubro", from: W("s8", 11), to: W("s8", 15) },
      { text: "de 1931:", from: W("s8", 15), to: W("s8", 16) },
      { text: "30 metros de", from: W("s8", 16), to: W("s8", 19) },
      { text: "estátua, 28 de", from: W("s8", 19), to: W("s8", 22) },
      { text: "braços abertos,", from: W("s8", 22), to: W("s8", 24) },
      { text: "uma das Novas", from: W("s8", 24), to: W("s8", 27) },
      { text: "Sete Maravilhas", from: W("s8", 27), to: W("s8", 29) },
      { text: "do Mundo.", from: W("s8", 29), to: end(7) },
    ],
    audioCues: [
      narration("s8", "ready"), sfx("whoosh-big", 0, 0.3), sfx("shimmer", W("s8", 6), 0.22), sfx("final", end(7) - s(1.2), 0.3),
    ],
  },
];

/** Valor de uma trilha de animação (ex.: "skeleton.arms") no frame global. */
export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);

/** Cena ativa no frame global. */
export const sceneAt = (frame: number) => {
  for (let i = scenes.length - 1; i >= 0; i--) if (frame >= scenes[i].startFrame) return scenes[i];
  return scenes[0];
};
export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);

// Verificação de integridade da timeline (executada ao importar): contígua, começa em 0, soma DURATION.
scenes.forEach((cur, i) => {
  const prev = scenes[i - 1];
  if (prev && prev.startFrame + prev.durationInFrames !== cur.startFrame) throw new Error(`Buraco/sobreposição entre ${prev.id} e ${cur.id}`);
});
const total = scenes.reduce((acc, cur) => acc + cur.durationInFrames, 0);
if (total !== VIDEO.durationInFrames || scenes[0].startFrame !== 0) throw new Error(`As cenas somam ${total} frames (esperado ${VIDEO.durationInFrames})`);
