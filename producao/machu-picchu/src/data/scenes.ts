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
  quarryClose: { ...orbit([QUARRY[0], 6, QUARRY[1]], 110, 40, 22), zoom: 0.85 },   // a pedreira inteira, do sudeste
  quarryCloseT: { ...orbit([QUARRY[0], 6, QUARRY[1]], 110, 75, 22), zoom: 0.85 },  // turn da pedreira
  cutEast: orbit([80, -6, -20], 160, 60, 10),      // testemunho do subsolo, do leste, CLOSE
  cutEastT: orbit([80, -6, -20], 160, 55, 10),     // turn do corte (mantém o corte no quadro)
  terrSide: { ...orbit([0, -10, 160], 165, 350, 24), zoom: 0.72 },   // escadaria de terraços + cidade ao fundo
  terrSideT: { ...orbit([0, -10, 160], 170, 6, 22), zoom: 0.72 },     // turn dos terraços
  wallClose: orbit([-40, 4, -55], 42, 25, 10),     // close de um muro urbano
  wallCloseT: orbit([-40, 4, -55], 42, 45, 10),    // turn do muro (DEPOIS do sismo)
  springView: { ...orbit([SPRING[0] - 6, 48, SPRING[2] - 65], 130, 15, 16), zoom: 0.8 },   // CLOSE: nascente + canal descendo
  springViewT: { ...orbit([SPRING[0] - 6, 48, SPRING[2] - 65], 130, 340, 16), zoom: 0.8 }, // turn acompanhando o canal
  fountClose: { ...orbit([-25, 1, -10], 40, 5, 16), zoom: 0.75 },  // a escadaria de fontes em close
  todayWide: orbit([0, 24, -10], 240, 275, 14),    // cartão final, CLOSE
  todayWideT: orbit([0, 24, -10], 240, 310, 14),   // turn do crepúsculo
  ghostCut: orbit([95, 2, -20], 190, 62, 12),      // vista explodida CLOSE: o que há debaixo das pedras
  trailClose: { ...orbit([262, -86, 25], 85, 340, 30), zoom: 0.85 },  // etapa 1: vão do rio: a coluna de cargueiros na trilha
  trailMid: { ...orbit([248, -76, 15], 90, 340, 30), zoom: 0.9 },      // deriva subindo com a coluna
  slopeHigh: { ...orbit([40, -20, 60], 150, 350, 32), zoom: 0.8 },    // ponte haul->terraços: encosta + terraços, sem quadro vazio
  haulClose: { ...orbit([150, -20, 10], 110, 355, 26), zoom: 0.85 },  // etapa 3: arrasto/rampa no terço alto da encosta
  terrClose: { ...orbit([0, -10, 160], 170, 6, 22), zoom: 0.72 },     // etapa 4: escadaria de terraços + cidade no topo
  cityClose: { ...orbit([45, 4, -70], 40, 200, 8), zoom: 0.85 },      // etapa 5: a cidade nascendo no topo, eixo do templo
};
export const scenes: ScenePlan[] = [
  // ---------------------------------------------------------------- 1 · mitos
  {
    id: "01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Dois mil e quatrocentos e trinta metros no ar. Duas falhas geológicas no chão. Cinco séculos de chuva e terremoto, e nenhum muro caiu. Como?",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.hookWide), key(W("s1", 4), P.hookWide, "linear"), key(W("s1", 14), P.hookWideT, "linear"), key(end(0) - 1, P.hookWideT, "linear"),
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
      lin("mist.on", 0, W("s1", 8), 0.5, 0, "inOut"),
      lin("sun.low", 0, W("s1", 10), 1, 0, "inOut"),
      lin("rain", W("s1", 17), W("s1", 19), 0, 0.5, "linear"),
      lin("rain", W("s1", 20), W("s1", 23), 0.5, 0, "linear"),
      lin("quake.flash", W("s1", 18), W("s1", 19), 0, 1, "linear"),
      lin("quake.flash", W("s1", 19), W("s1", 21), 1, 0, "linear"),
      lin("terraces.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("city.rise", 0, end(0) - 1, 1, 1, "linear"),
      lin("roofs.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("forest.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("water.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("people.today", 0, end(0) - 1, 1, 1, "linear"),
      lin("people.build", 0, end(0) - 1, 0, 0, "linear"),
    ],
    badges: [
      { text: "LENDAS: DEUSES E ALIENS", variant: "negative", appearAt: W("s1", 2), subtitle: "é o que dizem", slot: "center" },
      { text: "5 SÉCULOS DE CHUVA", variant: "warning", appearAt: W("s1", 14), subtitle: "e sismos · 2.000 mm/ano · nenhum muro caiu", slot: "center" },
      { text: "A ENGENHARIA EXPLICA", variant: "positive", appearAt: W("s1", 24), slot: "center" },
    ],
    highlights: ["METROS", "FALHAS", "CHUVA", "MURO"],
    captions: [
      { text: "NENHUM MURO CAIU", from: W("s1", 21), to: W("s1", 24) },
      { text: "COMO?", from: W("s1", 24), to: end(0) - 2 },
    ],
    audioCues: [
      narration("s1", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("wind", 0, 0.16),
      sfx("badge", Wp("s1", 2, 1), 0.28),
      sfx("rain", W("s1", 17), 0.2),
      sfx("quake", W("s1", 18), 0.34),
      sfx("badge", Wp("s1", 14, 1), 0.28),
      sfx("badge", Wp("s1", 24, 1), 0.3),
    ],
  },
  // ---------------------------------------------------------------- 2 · mãos humanas
  {
    id: "02-pachacuti",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Mito um: seres de outro mundo. Em 1450, Pachacuti sobe com mãos humanas e um plano em quatro etapas. A trilha: cargueiros trazem o granito do rio às costas. A pedreira: a pedra sai a cem passos da obra. As rampas: degrau por degrau, o bloco vence a ladeira. E os terraços: o chão pronto, lá no topo.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookWideT), key(W("s2", 6), P.trailClose, "inOut"), key(W("s2", 16), P.trailMid, "inOut"), key(W("s2", 22), P.trailMid, "linear"), key(W("s2", 29), P.quarryClose, "inOut"), key(W("s2", 39), P.haulClose, "inOut"), key(W("s2", 44), P.slopeHigh, "inOut"), key(W("s2", 49), P.terrClose, "inOut"), key(end(1) - 1, P.terrClose, "linear"),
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
      lin("people.build", W("s2", 39), W("s2", 45), 0, 0.6, "linear"),
      lin("climb.draw", W("s2", 1), W("s2", 8), 0, 1, "linear"),
      lin("climb.walk", W("s2", 1), end(1) - 1, 0, 0.16, "linear"),
      lin("quarry.on", W("s2", 27), W("s2", 31), 0, 1, "inOut"),
      lin("terraces.on", W("s2", 47), W("s2", 51), 0, 1, "inOut"),
      lin("city.rise", W("s2", 51), end(1) - 1, 0, 1, "inOut"),
      lin("roofs.on", W("s2", 53), end(1) - 1, 0, 1, "linear"),
    ],
    badges: [
      { text: "MITO 1: OUTRO MUNDO", variant: "negative", appearAt: W("s2", 0), slot: "center" },
      { text: "MÃOS HUMANAS · ~1450", variant: "positive", appearAt: W("s2", 6), subtitle: "Pachacuti, o nono inca", slot: "center" },
      { text: "A OBRA SOBE EM 4 ETAPAS", variant: "info", appearAt: W("s2", 15), subtitle: "trilha · pedreira · rampas · topo", slot: "center" },
    ],
    highlights: ["MUNDO", "1450", "MÃOS", "ETAPAS"],
    captions: [
      { text: "MÃOS HUMANAS", from: W("s2", 6), to: W("s2", 15) },
      { text: "QUATRO ETAPAS", from: W("s2", 15), to: W("s2", 29) },
      { text: "PEDREIRA E RAMPAS", from: W("s2", 29), to: W("s2", 49) },
      { text: "TERRAÇOS E TOPO", from: W("s2", 49), to: end(1) - 2 },
    ],
    audioCues: [
      narration("s2", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s2", 0, 1), 0.28),
      sfx("wind", 0, 0.14),
      sfx("stone-set", W("s2", 6), 0.24),
      sfx("badge", Wp("s2", 6, 1), 0.28),
      sfx("badge", Wp("s2", 15, 1), 0.28),
      sfx("dig", W("s2", 29), 0.24),
      sfx("stone-set", W("s2", 40), 0.22),
      sfx("shimmer", W("s2", 49), 0.2),
    ],
  },
  // ---------------------------------------------------------------- 3 · subsolo
  {
    id: "03-subsolo",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "Mito dois: magia nos muros. Sessenta por cento da obra é o que ninguém vê: fundações, drenos e camadas de filtro bebendo a chuva.",
    camera: {
      projection: "perspective", movement: "tracking",
      keys: [
        key(0, P.terrClose), key(W("s3", 4), P.cutEast, "inOut"), key(W("s3", 5), P.cutEast, "linear"), key(W("s3", 13), P.cutEastT, "linear"), key(end(2) - 1, P.cutEastT, "linear"),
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
      lin("cut.open", W("s3", 11), W("s3", 14), 0, 1, "inOut"),
      lin("drains.build", W("s3", 15), W("s3", 21), 0, 1, "linear"),
      lin("cut.layers", W("s3", 21), W("s3", 23), 0, 0.55, "linear"),
      lin("quarry.on", 0, end(2) - 1, 1, 1, "linear"),
      lin("people.build", 0, end(2) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "MITO 2: MAGIA NOS MUROS", variant: "negative", appearAt: W("s3", 0), slot: "center" },
      { text: "60% DA OBRA: SUBSOLO", variant: "positive", appearAt: W("s3", 5), subtitle: "fundações + drenos (Wright)", slot: "center" },
      { text: "O QUE NINGUÉM VÊ", variant: "info", appearAt: W("s3", 16), subtitle: "fundações, drenos e camadas de filtro", slot: "center" },
    ],
    highlights: ["MAGIA", "NINGUÉM", "FUNDAÇÕES", "DRENOS"],
    captions: [
      { text: "60% DA OBRA", from: W("s3", 5), to: W("s3", 11) },
      { text: "O QUE NINGUÉM VÊ", from: W("s3", 11), to: W("s3", 16) },
      { text: "FILTRO E DRENOS", from: W("s3", 16), to: end(2) - 2 },
    ],
    audioCues: [
      narration("s3", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s3", 0, 1), 0.28),
      sfx("dig", W("s3", 2), 0.26),
      sfx("stone-set", W("s3", 15), 0.24),
      sfx("badge", Wp("s3", 5, 1), 0.28),
      sfx("shimmer", W("s3", 21), 0.2),
      sfx("badge", Wp("s3", 16, 1), 0.28),
      sfx("drain", W("s3", 16), 0.26),
    ],
  },
  // ---------------------------------------------------------------- 4 · terraços
  {
    id: "04-terracos",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "Mito três: só plantio. Setecentos terraços seguram a encosta: pedra, cascalho e areia filtram a água antes dela virar lama.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.cutEastT), key(W("s4", 4), P.terrSide, "inOut"), key(W("s4", 9), P.terrSideT, "inOut"), key(end(3) - 1, P.terrSideT, "linear"),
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
      lin("terraces.on", 0, W("s4", 3), 0, 1, "inOut"),
      lin("cut.layers", W("s4", 6), W("s4", 8), 0.55, 1, "inOut"),
      lin("crops.on", W("s4", 9), W("s4", 13), 0, 1, "linear"),
      lin("filter.flow", W("s4", 13), W("s4", 15), 0, 1, "linear"),
      lin("cut.off", W("s4", 16), W("s4", 18), 1, 0, "linear"),
      lin("people.build", 0, end(3) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "MITO 3: SÓ PLANTIO", variant: "negative", appearAt: W("s4", 0), slot: "center" },
      { text: "~700 TERRAÇOS SEGUROS", variant: "positive", appearAt: W("s4", 4), subtitle: "encosta segura + 4,9 ha de plantio", slot: "center" },
      { text: "CAMADAS-FILTRO", variant: "info", appearAt: W("s4", 13), subtitle: "pedra, cascalho e areia bebem a chuva", slot: "center" },
    ],
    highlights: ["PLANTIO", "TERRAÇOS", "ENCOSTA", "ÁGUA"],
    captions: [
      { text: "700 TERRAÇOS", from: W("s4", 4), to: W("s4", 13) },
      { text: "BEBEM A CHUVA", from: W("s4", 13), to: end(3) - 2 },
    ],
    audioCues: [
      narration("s4", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s4", 0, 1), 0.28),
      sfx("stone-set", W("s4", 5), 0.24),
      sfx("dig", W("s4", 8), 0.22),
      sfx("water-flow", W("s4", 13), 0.2),
      sfx("badge", Wp("s4", 13, 1), 0.28),
      sfx("badge", Wp("s4", 4, 1), 0.28),
      sfx("shimmer", W("s4", 19), 0.2),
    ],
  },
  // ---------------------------------------------------------------- 5 · encaixe
  {
    id: "05-pedras",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "Mito quatro: cola secreta. Não há cola: há encaixe. Polidas pedra contra pedra, as paredes dançam no terremoto e voltam ao lugar.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.terrSideT), key(W("s5", 4), P.wallClose, "inOut"), key(W("s5", 21), P.wallClose, "linear"), key(end(4) - 1, P.wallCloseT, "inOut"),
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
      lin("walls.fit", W("s5", 7), W("s5", 12), 0, 1, "linear"),
      lin("quake.on", W("s5", 15), W("s5", 17), 0, 1, "inOut"),
      lin("stones.dance", W("s5", 17), W("s5", 19), 0, 1, "linear"),
      lin("quake.on", W("s5", 19), W("s5", 21), 1, 0, "inOut"),
      lin("people.build", 0, end(4) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "MITO 4: COLA SECRETA", variant: "negative", appearAt: W("s5", 0), slot: "center" },
      { text: "ENCAIXE POLIDO, SEM COLA", variant: "positive", appearAt: W("s5", 7), subtitle: "blocos trapezoidais", slot: "center" },
      { text: "OS MUROS DANÇAM E VOLTAM", variant: "positive", appearAt: W("s5", 15), subtitle: "alvenaria seca anti-sismo", slot: "center" },
    ],
    highlights: ["COLA", "ENCAIXE", "PEDRA", "DANÇAM"],
    captions: [
      { text: "SEM COLA", from: W("s5", 4), to: W("s5", 9) },
      { text: "HÁ ENCAIXE", from: W("s5", 9), to: W("s5", 14) },
      { text: "OS MUROS DANÇAM", from: W("s5", 14), to: end(4) - 2 },
    ],
    audioCues: [
      narration("s5", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s5", 0, 1), 0.28),
      sfx("chisel", W("s5", 5), 0.24),
      sfx("stone-set", W("s5", 8), 0.26),
      sfx("badge", Wp("s5", 7, 1), 0.28),
      sfx("quake", W("s5", 15), 0.36),
      sfx("stone-set", W("s5", 19), 0.24),
      sfx("badge", Wp("s5", 15, 1), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 6 · água
  {
    id: "06-agua",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "Mito cinco: água por milagre. Setecentos e quarenta e nove metros de canal, três por cento de queda, dezesseis fontes: só gravidade.",
    camera: {
      projection: "perspective", movement: "tracking",
      keys: [
        key(0, P.wallCloseT), key(W("s6", 5), P.springView, "inOut"), key(W("s6", 12), P.springViewT, "linear"), key(W("s6", 18), P.fountClose, "inOut"), key(end(5) - 1, P.fountClose, "linear"),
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
      lin("water.on", W("s6", 5), W("s6", 6), 0, 1, "inOut"),
      lin("canal.draw", W("s6", 5), W("s6", 12), 0, 1, "linear"),
      lin("fountains.on", W("s6", 18), W("s6", 20), 0, 1, "linear"),
      lin("people.build", 0, end(5) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "MITO 5: ÁGUA POR MILAGRE", variant: "negative", appearAt: W("s6", 0), slot: "center" },
      { text: "CANAL: 749 M · 3%", variant: "info", appearAt: W("s6", 10), subtitle: "da nascente, 3% de queda, gravidade", slot: "center" },
      { text: "16 FONTES EM ESCADA", variant: "positive", appearAt: W("s6", 18), subtitle: "a 1ª é do imperador", slot: "center" },
    ],
    highlights: ["MILAGRE", "METROS", "QUEDA", "FONTES"],
    captions: [
      { text: "749 M DE CANAL", from: W("s6", 5), to: W("s6", 13) },
      { text: "3% DE QUEDA", from: W("s6", 13), to: W("s6", 18) },
      { text: "16 FONTES", from: W("s6", 18), to: end(5) - 2 },
    ],
    audioCues: [
      narration("s6", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s6", 0, 1), 0.28),
      sfx("water-flow", W("s6", 5), 0.24),
      sfx("badge", Wp("s6", 10, 1), 0.28),
      sfx("fountain", W("s6", 13), 0.24),
      sfx("fountain", W("s6", 18), 0.24),
      sfx("badge", Wp("s6", 18, 1), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 7 · floresta
  {
    id: "07-abandono",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Mito seis: acaso. Por volta de 1550, o império esvazia a cidade de propósito. A floresta cobre; a pedra espera.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.fountClose), key(W("s7", 3), P.cityFull, "inOut"), key(W("s7", 9), P.cityFull, "linear"), key(W("s7", 14), P.cityFullT, "inOut"), key(end(6) - 1, P.cityFullT, "linear"),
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
      lin("storm.amount", W("s7", 3), W("s7", 7), 0, 1, "inOut"),
      lin("rain", W("s7", 3), W("s7", 7), 0, 1, "linear"),
      lin("people.leave", W("s7", 9), W("s7", 17), 0, 1, "linear"),
      lin("people.build", 0, W("s7", 13), 1, 0, "linear"),
      lin("roofs.on", W("s7", 13), W("s7", 16), 1, 0, "inOut"),
      lin("forest.on", W("s7", 14), W("s7", 19), 0.2, 1, "inOut"),
      lin("mist.low", W("s7", 16), W("s7", 19), 0, 1, "linear"),
    ],
    badges: [
      { text: "MITO 6: ACASO", variant: "negative", appearAt: W("s7", 0), slot: "center" },
      { text: "~1550: ESVAZIADA", variant: "warning", appearAt: W("s7", 6), subtitle: "de propósito, com o império em guerra", slot: "center" },
      { text: "A PEDRA ESPERA", variant: "positive", appearAt: W("s7", 17), subtitle: "a floresta cobre · espanhóis: nenhum saque", slot: "center" },
    ],
    highlights: ["ACASO", "1550", "FLORESTA", "PEDRA"],
    captions: [
      { text: "ESVAZIADA", from: W("s7", 9), to: W("s7", 14) },
      { text: "DE PROPÓSITO", from: W("s7", 14), to: W("s7", 17) },
      { text: "A PEDRA ESPERA", from: W("s7", 17), to: end(6) - 2 },
    ],
    audioCues: [
      narration("s7", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s7", 0, 1), 0.28),
      sfx("storm", W("s7", 3), 0.3),
      sfx("badge", Wp("s7", 6, 1), 0.28),
      sfx("steps-away", W("s7", 9), 0.2),
      sfx("birds", W("s7", 14), 0.18),
      sfx("leaves", W("s7", 16), 0.2),
      sfx("badge", Wp("s7", 17, 1), 0.28),
      sfx("wind", W("s7", 19), 0.16),
    ],
  },
  // ---------------------------------------------------------------- 8 · verdade
  {
    id: "08-hoje",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "Em 1911, guias locais levam Bingham até ela. Patrimônio Mundial desde 1983. Nunca foi magia: foi engenharia. Agora você sabe.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.cityFullT), key(W("s8", 2), P.todayWide, "inOut"), key(W("s8", 8), P.todayWideT, "linear"), key(W("s8", 12), P.ghostCut, "inOut"), key(W("s8", 16), P.ghostCut, "soft"), key(end(7) - 1, P.todayWideT, "linear"),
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
      lin("storm.amount", 0, W("s8", 2), 1, 0, "inOut"),
      lin("rain", 0, W("s8", 2), 1, 0, "linear"),
      lin("sun.low", W("s8", 4), W("s8", 7), 0, 1, "inOut"),
      lin("ghost.on", W("s8", 12), W("s8", 15), 0, 1, "inOut"),
      lin("ghost.on", W("s8", 15), W("s8", 17), 1, 0.35, "inOut"),
      lin("mist.low", 0, end(7) - 1, 1, 0.35, "linear"),
      lin("people.today", 0, 4, 0, 1, "linear"),
    ],
    badges: [
      { text: "1911: GUIAS LOCAIS", variant: "info", appearAt: W("s8", 0), subtitle: "Bingham chegou com quem sempre soube", slot: "center" },
      { text: "UNESCO · 1983", variant: "positive", appearAt: W("s8", 12), subtitle: "Patrimônio da Humanidade", slot: "center" },
      { text: "DUAS FALHAS GEOLÓGICAS", variant: "info", appearAt: W("s8", 12), subtitle: "sobre duas falhas · 60% no subsolo", slot: "center" },
      { text: "NÃO FOI MAGIA", variant: "positive", appearAt: W("s8", 15), slot: "center" },
    ],
    highlights: ["1911", "1983", "MAGIA", "ENGENHARIA"],
    captions: [
      { text: "GUIAS SABIAM", from: W("s8", 2), to: W("s8", 12) },
      { text: "NÃO FOI MAGIA", from: W("s8", 12), to: W("s8", 17) },
      { text: "AGORA VOCÊ SABE", from: W("s8", 17), to: end(7) - 2 },
    ],
    audioCues: [
      narration("s8", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s8", 0, 1), 0.28),
      sfx("camera-click", W("s8", 1), 0.22),
      sfx("badge", Wp("s8", 8, 1), 0.28),
      sfx("shimmer", W("s8", 12), 0.22),
      sfx("badge", Wp("s8", 12, 1), 0.28),
      sfx("badge", Wp("s8", 15, 1), 0.3),
      sfx("final", W("s8", 17), 0.3),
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
