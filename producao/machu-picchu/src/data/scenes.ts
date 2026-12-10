// scenes.ts — dados do vídeo 8 (roteiro, Fase 1 2026-12-08). Origem: scene-plan.ts da raiz (gere com
// `python3 scripts/sync-plan.py`). Vídeo 8 ("Taj Mahal: como foi construído — e por que ainda está de pé"). Frames de animações/badges/câmera/
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { FPS, HEIGHT, WIDTH, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "../utils/timing";
import { QUARRY, SPRING } from "../components/siteConstants";

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 90 * FPS, theme: "low-poly-3d", language: "pt-BR" };

/** Valores espelhados em utils/timing.ts. */
export const TIMING_PLAN = {
  seconds: 90,
  voKeys: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const,
  plannedSeconds: [11.4, 9.2, 10, 11.5, 11, 10.1, 11, 11.6],
  firstVo: 0.45,
  lead: 0.25,
  gaps: [0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45],
};

export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };
export type CameraPlan = { projection: "perspective" | "orthographic"; movement: string; keys: CameraKey[] };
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
const Wp = (k: VoKey, i: number, d: number) => W(k, i) + d;
const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const narration = (k: VoKey, status: AudioCue["status"]): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "ready" });
const lin = (target: string, startFrame: number, endFrame: number, from: number, to: number, easing: EaseName = "linear"): TrackAnimation =>
  ({ type: "interpolate", target, startFrame, endFrame, from, to, easing, unit: "0-1" });

/** Objetos nomeados do mundo (ids usados pelo motor em src/components/). */
const OBJ = {
  ridge: { id: "ridge", type: "terrain", visible: true },
  river: { id: "river", type: "water", visible: true },
  mist: { id: "mist", type: "atmosphere", visible: true },
  faults: { id: "faults", type: "overlay", visible: true },
  route: { id: "route", type: "overlay", visible: true },
  city: { id: "city", type: "buildings", visible: true },
  roofs: { id: "roofs", type: "buildings", visible: true },
  underground: { id: "underground", type: "cutaway", visible: true },
  terraces: { id: "terraces", type: "terrain", visible: true },
  quarry: { id: "quarry", type: "terrain", visible: true },
  water: { id: "water", type: "water", visible: true },
  forest: { id: "forest", type: "vegetation", visible: true },
  people: { id: "people", type: "figures", visible: true },
  rain: { id: "rain", type: "atmosphere", visible: true },
};

/** Poses compartilhadas (a última chave de uma cena = primeira da seguinte). v4: cada cena termina num
    "turn" de maquete (pose T = mesmo alvo/dist/elev, az +30..40 graus) — o diorama gira devagar sob a narração.
    Arco de luz: sun.low 1 (amanhecer) no s1, dia claro no meio, storm no s7, sun.low 1 (crepúsculo) no s8. */
const P = {
  hookWide: orbit([0, 14, -15], 300, 75, 13),      // close do monumento construído (gancho)
  hookWideT: orbit([0, 14, -15], 300, 45, 13),     // turn do gancho (az 75 -> 45, sem cruzar a pedreira)
  ridgeHighT: orbit([0, 40, 0], 760, 290, 20),    // turn leve do wide da crista (fundo do diagrama de subida da s2)
  ridgeHigh: orbit([0, 40, 0], 760, 270, 20),      // alto e afastado: a crista inteira
  cityFull: orbit([0, 26, -20], 200, 300, 16),     // a cidade completa, do noroeste, CLOSE
  cityFullT: orbit([0, 26, -20], 200, 335, 16),    // turn da cidade (NNO)
  quarryClose: orbit([QUARRY[0], 6, QUARRY[1]], 95, 55, 10),   // dentro da pedreira
  quarryCloseT: orbit([QUARRY[0], 6, QUARRY[1]], 95, 95, 10),  // turn da pedreira
  cutEast: orbit([80, -6, -20], 160, 60, 10),      // testemunho do subsolo, do leste, CLOSE
  cutEastT: orbit([80, -6, -20], 160, 95, 10),     // turn do corte
  terrSide: orbit([0, -4, 150], 150, 120, 20),     // CLOSE sobre os terraços do sul
  terrSideT: orbit([0, -4, 150], 150, 140, 20),    // turn dos terraços
  wallClose: orbit([-40, 4, -55], 48, 25, 6),      // close de um muro urbano
  wallCloseT: orbit([-40, 4, -55], 48, 60, 6),     // turn do muro (durante o sismo)
  springView: orbit([SPRING[0], 45, SPRING[2] - 90], 140, 80, 12),  // CLOSE: nascente + canal
  springViewT: orbit([SPRING[0], 45, SPRING[2] - 90], 140, 115, 12),// turn acompanhando o canal
  fountClose: orbit([-25, 2, -10], 55, 15, 8),     // a escadaria de fontes em close
  todayWide: orbit([0, 24, -10], 240, 275, 14),    // cartão final, CLOSE
  todayWideT: orbit([0, 24, -10], 240, 310, 14),   // turn do crepúsculo
  ghostCut: orbit([95, 2, -20], 190, 62, 12),      // vista explodida CLOSE: o que há debaixo das pedras
  trailClose: { ...orbit([225, -63, 15], 55, 90, 50), zoom: 0.62 },   // etapa 1: ziguezague da trilha visto de cima, carregadores
  haulClose: { ...orbit([180, -42, 20], 50, 90, 45), zoom: 0.7 },     // etapa 3: rampas/arrasto encosta acima
  terrClose: { ...orbit([0, -2, 150], 90, 30, 14), zoom: 0.8 },       // etapa 4: terraços-plataforma do sudeste, degraus + cidade
  cityClose: { ...orbit([45, 4, -70], 40, 200, 8), zoom: 0.85 },      // etapa 5: a cidade nascendo no topo, eixo do templo
};
export const scenes: ScenePlan[] = [
  // ---------------------------------------------------------------- 1 · mitos
  {
    id: "01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Dizem que Machu Picchu foi erguida por deuses, gigantes ou alienígenas. Cinco séculos de chuva e terremotos, e nenhum muro caiu. Nenhuma lenda explica isso. A engenharia explica.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.hookWide), key(W("s1", 2), P.hookWide, "linear"), key(W("s1", 8), P.hookWideT, "linear"), key(end(0) - 1, P.hookWideT, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      { ...OBJ.mist, state: { start: "mist.on", end: "mist.part" } },
      OBJ.city,
      { ...OBJ.rain, state: { start: "rain", end: "rain" } },
    ],
    animations: [
      lin("mist.on", 0, W("s1", 6), 0.5, 0, "inOut"),
      lin("sun.low", 0, W("s1", 10), 1, 0, "inOut"),
      lin("rain", W("s1", 14), W("s1", 16), 0, 0.5, "linear"),
      lin("rain", W("s1", 19), W("s1", 21), 0.5, 0, "linear"),
      lin("quake.flash", W("s1", 15), W("s1", 16), 0, 1, "linear"),
      lin("quake.flash", W("s1", 16), W("s1", 18), 1, 0, "linear"),
      lin("terraces.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("city.rise", 0, end(0) - 1, 1, 1, "linear"),
      lin("roofs.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("forest.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("water.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("people.today", 0, end(0) - 1, 1, 1, "linear"),
      lin("people.build", 0, end(0) - 1, 0, 0, "linear"),
    ],
    badges: [
      { text: "LENDAS: DEUSES E ALIENS", variant: "negative", appearAt: W("s1", 4), subtitle: "é o que dizem", slot: "center" },
      { text: "5 SÉCULOS DE CHUVA", variant: "warning", appearAt: W("s1", 11), subtitle: "e sismos · 2.000 mm/ano · nenhum muro caiu", slot: "center" },
      { text: "A ENGENHARIA EXPLICA", variant: "positive", appearAt: W("s1", 25), slot: "center" },
    ],
    highlights: ["DEUSES", "CHUVA", "MURO", "ENGENHARIA"],
    captions: [
      { text: "NENHUM MURO CAIU", from: W("s1", 18), to: W("s1", 25) },
      { text: "A ENGENHARIA", from: W("s1", 25), to: W("s1", 27) },
      { text: "EXPLICA", from: W("s1", 27), to: end(0) - 2 },
    ],
    audioCues: [
      narration("s1", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("wind", 0, 0.16),
      sfx("badge", Wp("s1", 4, 1), 0.28),
      sfx("rain", W("s1", 14), 0.2),
      sfx("quake", W("s1", 15), 0.34),
      sfx("badge", Wp("s1", 11, 1), 0.28),
      sfx("badge", Wp("s1", 25, 1), 0.3),
    ],
  },
  // ---------------------------------------------------------------- 2 · mãos humanas
  {
    id: "02-pachacuti",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Mito um: seres de outro mundo. Em 1450, Pachacuti traz mãos humanas. A obra sobe em etapas: trilha do rio, pedreira, rampas e terraços-plataforma, cidade no topo.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookWideT), key(W("s2", 6), P.trailClose, "inOut"), key(W("s2", 16), P.trailClose, "linear"), key(W("s2", 19), P.quarryClose, "inOut"), key(W("s2", 21), P.haulClose, "inOut"), key(W("s2", 23), P.terrClose, "inOut"), key(W("s2", 24), P.cityClose, "inOut"), key(end(1) - 1, P.cityClose, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      { ...OBJ.city, state: { start: "city.rise", end: "city.rise" } },
      { ...OBJ.quarry, state: { start: "quarry.on", end: "quarry.on" } },
      OBJ.terraces,
      OBJ.people,
    ],
    animations: [
      lin("city.rise", 0, 4, 1, 0, "linear"),
      lin("terraces.on", 0, 3, 1, 0, "linear"),
      lin("roofs.on", 0, 3, 1, 0, "linear"),
      lin("water.on", 0, 3, 1, 0, "linear"),
      lin("people.today", 0, 3, 1, 0, "linear"),
      lin("forest.on", 0, 4, 1, 0.2, "inOut"),
      lin("people.build", W("s2", 20), W("s2", 24), 0, 0.6, "linear"),
      lin("climb.draw", W("s2", 1), W("s2", 10), 0, 1, "linear"),
      lin("climb.walk", W("s2", 1), end(1) - 1, 0, 1, "linear"),
      lin("quarry.on", W("s2", 16), W("s2", 19), 0, 1, "inOut"),
      lin("terraces.on", W("s2", 21), W("s2", 23), 0, 1, "inOut"),
      lin("city.rise", W("s2", 24), end(1) - 1, 0, 1, "inOut"),
      lin("roofs.on", W("s2", 25), end(1) - 1, 0, 1, "linear"),
    ],
    badges: [
      { text: "MITO 1: OUTRO MUNDO", variant: "negative", appearAt: W("s2", 0), slot: "center" },
      { text: "MÃOS HUMANAS · ~1450", variant: "positive", appearAt: W("s2", 6), subtitle: "Pachacuti, o nono inca", slot: "center" },
      { text: "A OBRA SOBE EM ETAPAS", variant: "info", appearAt: W("s2", 12), subtitle: "trilha · pedreira · rampas · topo", slot: "center" },
    ],
    highlights: ["MUNDO", "1450", "MÃOS", "ETAPAS"],
    captions: [
      { text: "MÃOS HUMANAS", from: W("s2", 6), to: W("s2", 12) },
      { text: "SOBE EM ETAPAS", from: W("s2", 12), to: W("s2", 24) },
      { text: "CIDADE NO TOPO", from: W("s2", 24), to: end(1) - 2 },
    ],
    audioCues: [
      narration("s2", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s2", 0, 1), 0.28),
      sfx("wind", 0, 0.14),
      sfx("stone-set", W("s2", 6), 0.24),
      sfx("badge", Wp("s2", 6, 1), 0.28),
      sfx("badge", Wp("s2", 12, 1), 0.28),
      sfx("dig", W("s2", 19), 0.24),
      sfx("stone-set", W("s2", 21), 0.22),
      sfx("shimmer", W("s2", 24), 0.2),
    ],
  },
  // ---------------------------------------------------------------- 3 · subsolo
  {
    id: "03-subsolo",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "Mito dois: magia segurando os muros. A mágica está enterrada: sessenta por cento da obra é subsolo — fundações, camadas de filtro e cento e vinte e nove drenos.",
    camera: {
      projection: "perspective", movement: "tracking",
      keys: [
        key(0, P.cityClose), key(W("s3", 5), P.cutEast, "inOut"), key(W("s3", 10), P.cutEast, "linear"), key(W("s3", 16), P.cutEastT, "linear"), key(end(2) - 1, P.cutEastT, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      OBJ.quarry,
      OBJ.city,
      { ...OBJ.underground, state: { start: "cut.open", end: "cut.open" } },
      OBJ.people,
    ],
    animations: [
      lin("cut.open", W("s3", 6), W("s3", 9), 0, 1, "inOut"),
      lin("drains.build", W("s3", 9), W("s3", 16), 0, 1, "linear"),
      lin("cut.layers", W("s3", 16), W("s3", 18), 0, 0.55, "linear"),
      lin("quarry.on", 0, end(2) - 1, 1, 1, "linear"),
      lin("people.build", 0, end(2) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "MITO 2: MAGIA NOS MUROS", variant: "negative", appearAt: W("s3", 0), slot: "center" },
      { text: "60% DA OBRA: SUBSOLO", variant: "positive", appearAt: W("s3", 10), subtitle: "fundações + drenos (Wright)", slot: "center" },
      { text: "129 DRENOS DE CASCALHO", variant: "info", appearAt: W("s3", 23), subtitle: "129 drenos: a água vai embora", slot: "center" },
    ],
    highlights: ["MAGIA", "ENTERRADA", "SUBSOLO", "DRENOS"],
    captions: [
      { text: "A MÁGICA: SUBSOLO", from: W("s3", 6), to: W("s3", 13) },
      { text: "60% ENTERRADO", from: W("s3", 13), to: W("s3", 23) },
      { text: "129 DRENOS", from: W("s3", 23), to: end(2) - 2 },
    ],
    audioCues: [
      narration("s3", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s3", 0, 1), 0.28),
      sfx("dig", W("s3", 7), 0.26),
      sfx("stone-set", W("s3", 9), 0.24),
      sfx("badge", Wp("s3", 10, 1), 0.28),
      sfx("shimmer", W("s3", 17), 0.2),
      sfx("badge", Wp("s3", 23, 1), 0.28),
      sfx("drain", W("s3", 24), 0.26),
    ],
  },
  // ---------------------------------------------------------------- 4 · terraços
  {
    id: "04-terracos",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "Mito três: terraços só para plantio. Eles alimentam, mas sua tarefa secreta é beber a chuva: cada degrau é uma camada-filtro que segura a encosta. Setecentos terraços.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.cutEastT), key(W("s4", 6), P.terrSide, "inOut"), key(W("s4", 16), P.terrSideT, "inOut"), key(end(3) - 1, P.terrSideT, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      OBJ.terraces,
      { ...OBJ.underground, state: { start: "cut.layers", end: "cut.off" } },
      OBJ.city,
      OBJ.people,
    ],
    animations: [
      lin("terraces.on", 0, W("s4", 4), 0, 1, "inOut"),
      lin("cut.layers", W("s4", 6), W("s4", 8), 0.55, 1, "inOut"),
      lin("crops.on", W("s4", 6), W("s4", 9), 0, 1, "linear"),
      lin("filter.flow", W("s4", 13), W("s4", 16), 0, 1, "linear"),
      lin("cut.off", W("s4", 20), W("s4", 22), 1, 0, "linear"),
      lin("people.build", 0, end(3) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "MITO 3: SÓ PLANTIO", variant: "negative", appearAt: W("s4", 0), slot: "center" },
      { text: "CAMADAS-FILTRO", variant: "info", appearAt: W("s4", 13), subtitle: "camadas-filtro que bebem a chuva", slot: "center" },
      { text: "~700 TERRAÇOS SEGUROS", variant: "positive", appearAt: W("s4", 22), subtitle: "encosta segura + 4,9 ha de plantio", slot: "center" },
    ],
    highlights: ["PLANTIO", "CHUVA", "CAMADA-FILTRO", "TERRAÇOS"],
    captions: [
      { text: "BEBEM A CHUVA", from: W("s4", 13), to: W("s4", 25) },
      { text: "700 TERRAÇOS", from: W("s4", 25), to: end(3) - 2 },
    ],
    audioCues: [
      narration("s4", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s4", 0, 1), 0.28),
      sfx("stone-set", W("s4", 2), 0.24),
      sfx("dig", W("s4", 8), 0.22),
      sfx("water-flow", W("s4", 13), 0.2),
      sfx("badge", Wp("s4", 13, 1), 0.28),
      sfx("badge", Wp("s4", 22, 1), 0.28),
      sfx("shimmer", W("s4", 26), 0.2),
    ],
  },
  // ---------------------------------------------------------------- 5 · encaixe
  {
    id: "05-pedras",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "Mito quatro: argamassa secreta. Não há cola: os blocos se encaixam polidos, como quebra-cabeça. No terremoto, os muros dançam e reassentam — pedra por pedra, sem nada para rachar.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.terrSideT), key(W("s5", 4), P.wallClose, "inOut"), key(W("s5", 14), P.wallCloseT, "linear"), key(end(4) - 1, P.wallCloseT, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.quarry,
      OBJ.city,
      OBJ.terraces,
      OBJ.people,
    ],
    animations: [
      lin("walls.fit", W("s5", 7), W("s5", 11), 0, 1, "linear"),
      lin("quake.on", W("s5", 14), W("s5", 16), 0, 1, "inOut"),
      lin("stones.dance", W("s5", 16), W("s5", 20), 0, 1, "linear"),
      lin("quake.on", W("s5", 20), W("s5", 24), 1, 0, "inOut"),
      lin("people.build", 0, end(4) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "MITO 4: COLA SECRETA", variant: "negative", appearAt: W("s5", 0), slot: "center" },
      { text: "ENCAIXE POLIDO, SEM COLA", variant: "positive", appearAt: W("s5", 7), subtitle: "blocos trapezoidais", slot: "center" },
      { text: "OS MUROS DANÇAM E VOLTAM", variant: "positive", appearAt: W("s5", 18), subtitle: "alvenaria seca anti-sismo", slot: "center" },
    ],
    highlights: ["COLA", "POLIDOS", "TERREMOTO", "DANÇAM"],
    captions: [
      { text: "SEM COLA", from: W("s5", 4), to: W("s5", 16) },
      { text: "OS MUROS DANÇAM", from: W("s5", 16), to: W("s5", 21) },
      { text: "E REASSENTAM", from: W("s5", 21), to: end(4) - 2 },
    ],
    audioCues: [
      narration("s5", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s5", 0, 1), 0.28),
      sfx("chisel", W("s5", 5), 0.24),
      sfx("stone-set", W("s5", 9), 0.26),
      sfx("badge", Wp("s5", 7, 1), 0.28),
      sfx("quake", W("s5", 14), 0.36),
      sfx("stone-set", W("s5", 20), 0.24),
      sfx("badge", Wp("s5", 18, 1), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 6 · água
  {
    id: "06-agua",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "Mito cinco: água por milagre. Milagre é hidráulica: a nascente alimenta um canal de setecentos e quarenta e nove metros que desce, em três por cento de queda, por dezesseis fontes.",
    camera: {
      projection: "perspective", movement: "tracking",
      keys: [
        key(0, P.wallCloseT), key(W("s6", 5), P.springView, "inOut"), key(W("s6", 12), P.springViewT, "linear"), key(W("s6", 26), P.fountClose, "inOut"), key(end(5) - 1, P.fountClose, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      OBJ.city,
      OBJ.terraces,
      { ...OBJ.water, state: { start: "water.on", end: "water.on" } },
      OBJ.people,
    ],
    animations: [
      lin("water.on", W("s6", 5), W("s6", 7), 0, 1, "inOut"),
      lin("canal.draw", W("s6", 5), W("s6", 11), 0, 1, "linear"),
      lin("fountains.on", W("s6", 26), W("s6", 29), 0, 1, "linear"),
      lin("people.build", 0, end(5) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "MITO 5: ÁGUA POR MILAGRE", variant: "negative", appearAt: W("s6", 0), slot: "center" },
      { text: "CANAL: 749 M · 3%", variant: "info", appearAt: W("s6", 8), subtitle: "da nascente, 3% de queda, gravidade", slot: "center" },
      { text: "16 FONTES EM ESCADA", variant: "positive", appearAt: W("s6", 28), subtitle: "a 1ª é do imperador", slot: "center" },
    ],
    highlights: ["MILAGRE", "HIDRÁULICA", "CANAL", "FONTES"],
    captions: [
      { text: "É HIDRÁULICA", from: W("s6", 5), to: W("s6", 14) },
      { text: "749 M · 3%", from: W("s6", 14), to: W("s6", 28) },
      { text: "16 FONTES", from: W("s6", 28), to: end(5) - 2 },
    ],
    audioCues: [
      narration("s6", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s6", 0, 1), 0.28),
      sfx("water-flow", W("s6", 6), 0.24),
      sfx("badge", Wp("s6", 8, 1), 0.28),
      sfx("fountain", W("s6", 14), 0.24),
      sfx("fountain", W("s6", 28), 0.24),
      sfx("badge", Wp("s6", 28, 1), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 7 · floresta
  {
    id: "07-abandono",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Mito seis: cidade perdida por acaso. Por volta de 1550 o império desaba e ela é esvaziada de propósito. A floresta cobre as praças — e encontra os muros de pé.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.fountClose), key(W("s7", 6), P.cityFull, "inOut"), key(W("s7", 14), P.cityFull, "linear"), key(W("s7", 19), P.cityFullT, "inOut"), key(end(6) - 1, P.cityFullT, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      OBJ.city,
      { ...OBJ.roofs, state: { start: "roofs.on", end: "roofs.off" } },
      { ...OBJ.forest, state: { start: "forest.none", end: "forest.full" } },
      OBJ.people,
      { ...OBJ.mist, state: { start: "mist.low", end: "mist.low" } },
      { ...OBJ.rain, state: { start: "rain", end: "rain" } },
    ],
    animations: [
      lin("storm.amount", W("s7", 4), W("s7", 8), 0, 1, "inOut"),
      lin("rain", W("s7", 4), W("s7", 8), 0, 1, "linear"),
      lin("people.leave", W("s7", 14), W("s7", 17), 0, 1, "linear"),
      lin("people.build", 0, W("s7", 16), 1, 0, "linear"),
      lin("roofs.on", W("s7", 16), W("s7", 20), 1, 0, "inOut"),
      lin("forest.on", W("s7", 19), W("s7", 26), 0.2, 1, "inOut"),
      lin("mist.low", W("s7", 20), W("s7", 25), 0, 1, "linear"),
    ],
    badges: [
      { text: "MITO 6: ACASO", variant: "negative", appearAt: W("s7", 0), slot: "center" },
      { text: "~1550: ESVAZIADA", variant: "warning", appearAt: W("s7", 7), subtitle: "de propósito, com o império em guerra", slot: "center" },
      { text: "MUROS FICAM DE PÉ", variant: "positive", appearAt: W("s7", 25), subtitle: "a floresta cobre · espanhóis: nenhum saque", slot: "center" },
    ],
    highlights: ["ACASO", "1550", "FLORESTA", "MUROS"],
    captions: [
      { text: "ESVAZIADA", from: W("s7", 14), to: W("s7", 19) },
      { text: "DE PROPÓSITO", from: W("s7", 19), to: W("s7", 26) },
      { text: "MUROS DE PÉ", from: W("s7", 26), to: end(6) - 2 },
    ],
    audioCues: [
      narration("s7", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s7", 0, 1), 0.28),
      sfx("storm", W("s7", 4), 0.3),
      sfx("badge", Wp("s7", 7, 1), 0.28),
      sfx("steps-away", W("s7", 14), 0.2),
      sfx("birds", W("s7", 19), 0.18),
      sfx("leaves", W("s7", 20), 0.2),
      sfx("badge", Wp("s7", 25, 1), 0.28),
      sfx("wind", W("s7", 26), 0.16),
    ],
  },
  // ---------------------------------------------------------------- 8 · verdade
  {
    id: "08-hoje",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "Em 1911 Bingham chega guiado por quem sempre soube onde ela estava. Patrimônio mundial desde 1983, Machu Picchu abre o subsolo: não foi magia — foi a montanha bem construída.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.cityFullT), key(W("s8", 3), P.todayWide, "inOut"), key(W("s8", 12), P.todayWideT, "linear"), key(W("s8", 18), P.ghostCut, "inOut"), key(W("s8", 24), P.ghostCut, "soft"), key(end(7) - 1, P.todayWideT, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      OBJ.city,
      OBJ.forest,
      { ...OBJ.underground, state: { start: "ghost.on", end: "ghost.on" } },
      { ...OBJ.mist, state: { start: "mist.low", end: "mist.low" } },
      { ...OBJ.rain, state: { start: "rain", end: "rain" } },
      OBJ.people,
    ],
    animations: [
      lin("storm.amount", 0, W("s8", 3), 1, 0, "inOut"),
      lin("rain", 0, W("s8", 3), 1, 0, "linear"),
      lin("sun.low", W("s8", 4), W("s8", 8), 0, 1, "inOut"),
      lin("ghost.on", W("s8", 18), W("s8", 21), 0, 1, "inOut"),
      lin("ghost.on", W("s8", 21), W("s8", 23), 1, 0.35, "inOut"),
      lin("mist.low", 0, end(7) - 1, 1, 0.35, "linear"),
      lin("people.today", 0, 4, 0, 1, "linear"),
    ],
    badges: [
      { text: "1911: GUIAS LOCAIS", variant: "info", appearAt: W("s8", 0), subtitle: "Bingham chegou com quem sempre soube", slot: "center" },
      { text: "UNESCO · 1983", variant: "positive", appearAt: W("s8", 12), subtitle: "Patrimônio da Humanidade", slot: "center" },
      { text: "DUAS FALHAS GEOLÓGICAS", variant: "info", appearAt: W("s8", 18), subtitle: "sobre duas falhas · 60% no subsolo", slot: "center" },
      { text: "NÃO FOI MAGIA", variant: "positive", appearAt: W("s8", 21), slot: "center" },
    ],
    highlights: ["1911", "1983", "MAGIA", "MONTANHA"],
    captions: [
      { text: "GUIAS SABIAM", from: W("s8", 3), to: W("s8", 21) },
      { text: "NÃO FOI MAGIA", from: W("s8", 21), to: W("s8", 25) },
      { text: "AGORA VOCÊ SABE", from: W("s8", 25), to: end(7) - 2 },
    ],
    audioCues: [
      narration("s8", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s8", 0, 1), 0.28),
      sfx("camera-click", W("s8", 1), 0.22),
      sfx("badge", Wp("s8", 12, 1), 0.28),
      sfx("shimmer", W("s8", 18), 0.22),
      sfx("badge", Wp("s8", 18, 1), 0.28),
      sfx("badge", Wp("s8", 21, 1), 0.3),
      sfx("final", W("s8", 25), 0.3),
    ],
  },
];

export const SCENES = scenes;
export default SCENES;
export const ALL_AUDIO_CUES = scenes.flatMap((sc) => sc.audioCues.map((c) => ({ ...c, at: c.at + sc.startFrame })));

/** Valor de uma trilha de animação (ex., "terraces.build") no frame global. */
export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);

/** Cena ativa no frame global. */
export const sceneAt = (frame: number) => {
  for (let i = scenes.length - 1; i >= 0; i--) if (frame >= scenes[i].startFrame) return scenes[i];
  return scenes[0];
};
export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);
