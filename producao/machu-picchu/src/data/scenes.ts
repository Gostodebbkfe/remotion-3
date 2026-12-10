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
  plannedSeconds: [11, 10.5, 12, 11.5, 12, 11, 11, 11],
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

/** Poses compartilhadas (a última chave de uma cena = primeira da seguinte). DIA claro com névoa de crista. */
const P = {
  hookWide: orbit([0, 14, -15], 300, 75, 13),      // do N (lado do Huayna): a cidade na crista, os dois picos, o cânion
  ridgeHigh: orbit([0, 40, 0], 760, 270, 20),   // mais alto e afastado: a crista inteira e a curva do Urubamba
  flyOver: orbit([0, 40, 0], 740, 10, 60),      // v3.1: varredura s1 PASSA SOBRE o cume (az -90->75 linear mergulhava no cone do Machu em f~334)
  mapTop: orbit([0, 0, 20], 1350, 190, 52),       // quase de topo: mapa da crista (rota Cusco-selva, picos)
  cutEast: orbit([80, -6, -20], 260, 60, 10),     // do leste: o testemunho do subsolo ao lado da cidade
  terrSide: orbit([0, -4, 150], 260, 130, 22),    // sobre os terraços agrícolas do sul
  quarryClose: orbit([QUARRY[0], 6, QUARRY[1]], 95, 55, 10),  // dentro da pedreira na encosta leste
  wallClose: orbit([-40, 4, -55], 48, 25, 6),     // close de um muro do setor urbano (pedras trapezoidais)
  springView: orbit([SPRING[0], 45, SPRING[2] - 90], 230, 80, 12),// a nascente e o canal descendo a encosta
  fountClose: orbit([-25, 2, -10], 55, 15, 8),    // a escadaria de fontes em close
  cityFull: orbit([0, 26, -20], 380, 300, 16),    // a cidade completa com telhados, do noroeste
  todayWide: orbit([0, 24, -10], 420, 275, 14),     // o cartão final de hoje
  ghostCut: orbit([95, 2, -20], 300, 62, 12),     // corte fantasmas: o que há debaixo das pedras
};
export const scenes: ScenePlan[] = [
  // ---------------------------------------------------------------- 1 · gancho
  {
    id: "01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Peru, 1450: a 2.430 metros, entre dois picos e sobre duas falhas geológicas, os incas erguem uma cidade de pedra. Cinco séculos de chuva e terremotos — e nenhum muro caiu. Como?",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.hookWide), key(W("s1", 2), P.hookWide, "linear"), key(W("s1", 9), P.ridgeHigh, "inOut"), key(W("s1", 20), P.ridgeHigh, "linear"), key(W("s1", 26), P.flyOver, "inOut"), key(W("s1", 30), P.hookWide, "soft"), key(end(0) - 1, P.hookWide, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      { ...OBJ.mist, state: { start: "mist.on", end: "mist.part" } },
      { ...OBJ.faults, state: { start: "faults", end: "faults" } },
      OBJ.city,
      { ...OBJ.rain, state: { start: "rain", end: "rain" } },
    ],
    animations: [
      lin("mist.on", 0, W("s1", 4), 0.35, 0, "inOut"),
      lin("faults", W("s1", 9), W("s1", 12), 0, 1, "inOut"),
      lin("faults", W("s1", 18), W("s1", 20), 1, 0, "linear"),
      lin("rain", W("s1", 21), W("s1", 23), 0, 0.5, "linear"),
      lin("rain", W("s1", 27), W("s1", 29), 0.5, 0, "linear"),
      lin("quake.flash", W("s1", 25), W("s1", 26), 0, 1, "linear"),
      lin("quake.flash", W("s1", 26), W("s1", 28), 1, 0, "linear"),
      lin("terraces.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("city.rise", 0, end(0) - 1, 1, 1, "linear"),
      lin("roofs.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("forest.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("water.on", 0, end(0) - 1, 1, 1, "linear"),
      lin("people.today", 0, end(0) - 1, 1, 1, "linear"),
      lin("people.build", 0, end(0) - 1, 0, 0, "linear"),
    ],
    badges: [
      { text: "2.430 M DE ALTITUDE", variant: "info", appearAt: W("s1", 3), subtitle: "entre dois picos", slot: "center" },
      { text: "DUAS FALHAS GEOLÓGICAS", variant: "negative", appearAt: W("s1", 11), subtitle: "o sítio fica sobre um graben", slot: "center" },
      { text: "5 SÉCULOS DE CHUVA", variant: "warning", appearAt: W("s1", 21), subtitle: "e terremotos · 2.000 mm/ano", slot: "center" },
      { text: "COMO?", variant: "warning", appearAt: W("s1", 31), slot: "center" },
    ],
    highlights: ["FALHAS", "CHUVA", "MURO", "COMO"],
    captions: [
      { text: "NENHUM MURO CAIU", from: W("s1", 28), to: W("s1", 31) },
      { text: "COMO?", from: W("s1", 31), to: end(0) - 2 },
    ],
    audioCues: [
      narration("s1", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("wind", 0, 0.16),
      sfx("badge", Wp("s1", 3, 1), 0.28),
      sfx("rumble-low", W("s1", 11), 0.3),
      sfx("badge", Wp("s1", 11, 1), 0.28),
      sfx("rain", W("s1", 22), 0.2),
      sfx("quake", W("s1", 25), 0.34),
      sfx("badge", Wp("s1", 21, 1), 0.28),
      sfx("badge", Wp("s1", 31, 1), 0.3),
    ],
  },
  // ---------------------------------------------------------------- 2 · Pachacuti
  {
    id: "02-pachacuti",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Pachacuti, o nono inca, escolhe esta crista: rota entre Cusco e a selva, picos sagrados no horizonte. Machu Picchu nasce retiro real e santuário — praças, templos e jardins suspensos.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.hookWide), key(4, P.mapTop, "inOut"), key(W("s2", 16), P.mapTop, "linear"), key(W("s2", 19), P.cityFull, "inOut"), key(end(1) - 1, P.cityFull, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      { ...OBJ.route, state: { start: "route", end: "route" } },
      { ...OBJ.city, state: { start: "city.rise", end: "city.rise" } },
      OBJ.people,
    ],
    animations: [
      lin("city.rise", 0, 3, 1, 0, "linear"),
      lin("terraces.on", 0, 2, 1, 0, "linear"),
      lin("roofs.on", 0, 2, 1, 0, "linear"),
      lin("water.on", 0, 2, 1, 0, "linear"),
      lin("people.today", 0, 2, 1, 0, "linear"),
      lin("forest.on", 0, 4, 1, 0.2, "inOut"),
      lin("route", W("s2", 7), W("s2", 10), 0, 1, "inOut"),
      lin("route", W("s2", 16), W("s2", 18), 1, 0, "linear"),
      lin("city.rise", W("s2", 19), W("s2", 28), 0, 1, "inOut"),
      lin("roofs.on", W("s2", 21), W("s2", 28), 0, 1, "linear"),
      lin("people.build", W("s2", 19), W("s2", 28), 0, 0.5, "linear"),
    ],
    badges: [
      { text: "PACHACUTI · NONO INCA", variant: "info", appearAt: W("s2", 0), subtitle: "~1450", slot: "center" },
      { text: "ROTA CUSCO–SELVA", variant: "info", appearAt: W("s2", 9), subtitle: "crista entre os picos", slot: "center" },
      { text: "RETIRO REAL E SANTUÁRIO", variant: "positive", appearAt: W("s2", 20), subtitle: "praças, templos, jardins", slot: "center" },
    ],
    highlights: ["CRISTA", "SELVA", "RETIRO", "JARDINS"],
    captions: [
      { text: "A CIDADE NASCE", from: W("s2", 19), to: W("s2", 26) },
      { text: "JARDINS SUSPENSOS", from: W("s2", 26), to: end(1) - 2 },
    ],
    audioCues: [
      narration("s2", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s2", 0, 1), 0.28),
      sfx("wind", 0, 0.14),
      sfx("badge", Wp("s2", 9, 1), 0.28),
      sfx("stone-set", W("s2", 20), 0.24),
      sfx("badge", Wp("s2", 20, 1), 0.28),
      sfx("shimmer", W("s2", 28), 0.2),
    ],
  },
  // ---------------------------------------------------------------- 3 · subsolo
  {
    id: "03-subsolo",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "Mas a maior parte da obra ninguém vê: por baixo, fundações e drenos subterrâneos de cascalho. Sessenta por cento do esforço está no subsolo. Sem ele, a montanha deslizaria.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.cityFull), key(W("s3", 8), P.cutEast, "inOut"), key(W("s3", 23), P.cutEast, "linear"), key(W("s3", 26), P.cutEast, "soft"), key(end(2) - 1, P.cutEast, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      OBJ.city,
      { ...OBJ.underground, state: { start: "cut.open", end: "cut.open" } },
      { ...OBJ.rain, state: { start: "rain", end: "rain" } },
      OBJ.people,
    ],
    animations: [
      lin("cut.open", W("s3", 8), W("s3", 11), 0, 1, "inOut"),
      lin("drains.build", W("s3", 10), W("s3", 16), 0, 1, "linear"),
      lin("cut.layers", W("s3", 16), W("s3", 18), 0, 0.55, "linear"),
      lin("slide.ghost", W("s3", 26), W("s3", 28), 0, 1, "inOut"),
      lin("slide.ghost", W("s3", 28), end(2) - 1, 1, 0, "inOut"),
      lin("people.build", 0, end(2) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "60% DA OBRA: SUBSOLO", variant: "positive", appearAt: W("s3", 16), subtitle: "fundações + drenos (Wright)", slot: "center" },
      { text: "DRENOS DE CASCALHO", variant: "info", appearAt: W("s3", 12), subtitle: "sobra da pedreira vira dreno", slot: "left" },
      { text: "A MONTANHA DESLIZARIA", variant: "negative", appearAt: W("s3", 26), subtitle: "sem fundações e drenos", slot: "center" },
    ],
    highlights: ["BAIXO", "DRENOS", "SUBSOLO", "MONTANHA"],
    captions: [
      { text: "O QUE NINGUÉM VÊ", from: W("s3", 4), to: W("s3", 16) },
      { text: "60% NO SUBSOLO", from: W("s3", 16), to: W("s3", 24) },
      { text: "DESLIZARIA", from: W("s3", 24), to: end(2) - 2 },
    ],
    audioCues: [
      narration("s3", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("dig", W("s3", 9), 0.26),
      sfx("stone-set", W("s3", 11), 0.24),
      sfx("badge", Wp("s3", 12, 1), 0.28),
      sfx("badge", Wp("s3", 16, 1), 0.28),
      sfx("shimmer", W("s3", 18), 0.2),
      sfx("slide", W("s3", 27), 0.3),
      sfx("badge", Wp("s3", 26, 1), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 4 · terraços
  {
    id: "04-terracos",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "Setecentos terraços sobem a encosta: por dentro, camadas de pedra, cascalho, areia e solo — um filtro que bebe a chuva. Os terraços seguram a montanha e alimentam a cidade.",
    camera: {
      projection: "perspective", movement: "tracking",
      keys: [
        key(0, P.cutEast), key(W("s4", 12), P.cutEast, "linear"), key(W("s4", 21), P.terrSide, "inOut"), key(end(3) - 1, P.terrSide, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      OBJ.terraces,
      { ...OBJ.underground, state: { start: "cut.layers", end: "cut.off" } },
      { ...OBJ.rain, state: { start: "rain", end: "rain" } },
      OBJ.city,
      OBJ.people,
    ],
    animations: [
      lin("terraces.on", 0, W("s4", 4), 0, 1, "inOut"),
      lin("cut.layers", W("s4", 6), W("s4", 8), 0.55, 1, "inOut"),
      lin("filter.flow", W("s4", 17), W("s4", 20), 0, 1, "linear"),
      lin("cut.off", W("s4", 20), W("s4", 22), 1, 0, "linear"),
      lin("crops.on", W("s4", 27), W("s4", 29), 0, 1, "linear"),
      lin("people.build", 0, end(3) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "~700 TERRAÇOS", variant: "positive", appearAt: W("s4", 0), subtitle: "seguram a encosta", slot: "center" },
      { text: "CAMADAS-FILTRO", variant: "info", appearAt: W("s4", 7), subtitle: "pedra · cascalho · areia · solo", slot: "left" },
      { text: "SEGURAM + ALIMENTAM", variant: "positive", appearAt: W("s4", 22), subtitle: "4,9 ha de plantio", slot: "center" },
    ],
    highlights: ["TERRAÇOS", "CAMADAS", "CHUVA", "CIDADE"],
    captions: [
      { text: "FILTRO DE CHUVA", from: W("s4", 15), to: W("s4", 21) },
      { text: "SEGURAM A ENCOSTA", from: W("s4", 21), to: end(3) - 2 },
    ],
    audioCues: [
      narration("s4", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("stone-set", W("s4", 1), 0.24),
      sfx("badge", Wp("s4", 0, 1), 0.28),
      sfx("dig", W("s4", 7), 0.22),
      sfx("badge", Wp("s4", 7, 1), 0.28),
      sfx("water-flow", W("s4", 18), 0.2),
      sfx("badge", Wp("s4", 22, 1), 0.28),
      sfx("shimmer", W("s4", 28), 0.2),
    ],
  },
  // ---------------------------------------------------------------- 5 · pedras
  {
    id: "05-pedras",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "O granito vem da própria montanha: uma pedreira no meio da cidade. Pedras encaixadas sem argamassa: trapezoidais, inclinadas para dentro — quando a terra treme, os muros dançam e voltam ao lugar.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.terrSide), key(W("s5", 6), P.quarryClose, "inOut"), key(W("s5", 13), P.wallClose, "inOut"), key(end(4) - 1, P.wallClose, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      { ...OBJ.quarry, state: { start: "quarry.on", end: "quarry.on" } },
      OBJ.city,
      OBJ.terraces,
      OBJ.people,
    ],
    animations: [
      lin("quarry.on", 0, W("s5", 7), 0, 1, "inOut"),
      lin("walls.fit", W("s5", 12), W("s5", 16), 0, 1, "linear"),
      lin("quake.on", W("s5", 22), W("s5", 24), 0, 1, "inOut"),
      lin("quake.on", W("s5", 28), W("s5", 31), 1, 0, "inOut"),
      lin("stones.dance", W("s5", 25), W("s5", 29), 0, 1, "linear"),
      lin("people.build", 0, end(4) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "PEDREIRA NA MONTANHA", variant: "info", appearAt: W("s5", 6), subtitle: "granito do próprio sítio", slot: "center" },
      { text: "SEM ARGAMASSA", variant: "positive", appearAt: W("s5", 14), subtitle: "trapezoidais, p/ dentro", slot: "center" },
      { text: "OS MUROS DANÇAM E VOLTAM", variant: "positive", appearAt: W("s5", 26), subtitle: "alvenaria seca anti-sismo", slot: "center" },
    ],
    highlights: ["MONTANHA", "PEDRAS", "ARGAMASSA", "TREME"],
    captions: [
      { text: "A TERRA TREME", from: W("s5", 21), to: W("s5", 26) },
      { text: "OS MUROS DANÇAM", from: W("s5", 26), to: end(4) - 2 },
    ],
    audioCues: [
      narration("s5", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("chisel", W("s5", 6), 0.24),
      sfx("badge", Wp("s5", 6, 1), 0.28),
      sfx("chisel", W("s5", 9), 0.22),
      sfx("stone-set", W("s5", 13), 0.26),
      sfx("badge", Wp("s5", 14, 1), 0.28),
      sfx("quake", W("s5", 23), 0.36),
      sfx("stone-set", W("s5", 29), 0.24),
      sfx("badge", Wp("s5", 26, 1), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 6 · água
  {
    id: "06-agua",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "Da nascente, um canal de setecentos e cinquenta metros: dezesseis fontes em escada, a primeira do imperador. E cento e vinte e nove drenos levam a tormenta embora.",
    camera: {
      projection: "perspective", movement: "tracking",
      keys: [
        key(0, P.wallClose), key(W("s6", 1), P.springView, "inOut"), key(W("s6", 9), P.fountClose, "inOut"), key(W("s6", 24), P.cityFull, "soft"), key(end(5) - 1, P.cityFull, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      OBJ.city,
      OBJ.terraces,
      { ...OBJ.water, state: { start: "water.on", end: "water.on" } },
      { ...OBJ.rain, state: { start: "rain", end: "rain" } },
      OBJ.people,
    ],
    animations: [
      lin("water.on", W("s6", 1), W("s6", 3), 0, 1, "inOut"),
      lin("canal.draw", W("s6", 3), W("s6", 8), 0, 1, "linear"),
      lin("fountains.on", W("s6", 9), W("s6", 13), 0, 1, "linear"),
      lin("drains.on", W("s6", 18), W("s6", 23), 0, 1, "linear"),
      lin("rain", W("s6", 25), W("s6", 27), 0, 1, "linear"),
      lin("rain", end(5) - 6, end(5) - 1, 1, 0, "linear"),
      lin("people.build", 0, end(5) - 1, 1, 1, "linear"),
    ],
    badges: [
      { text: "CANAL: 749 M · 3%", variant: "info", appearAt: W("s6", 3), subtitle: "da nascente, por gravidade", slot: "center" },
      { text: "16 FONTES EM ESCADA", variant: "positive", appearAt: W("s6", 9), subtitle: "a 1ª é do imperador", slot: "center" },
      { text: "129 DRENOS URBANOS", variant: "positive", appearAt: W("s6", 18), subtitle: "a tormenta vai embora", slot: "center" },
    ],
    highlights: ["NASCENTE", "CANAL", "FONTES", "DRENOS"],
    captions: [
      { text: "A 1ª: O IMPERADOR", from: W("s6", 13), to: W("s6", 24) },
      { text: "ADEUS, TORMENTA", from: W("s6", 24), to: end(5) - 2 },
    ],
    audioCues: [
      narration("s6", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("water-flow", W("s6", 1), 0.24),
      sfx("badge", Wp("s6", 3, 1), 0.28),
      sfx("fountain", W("s6", 10), 0.24),
      sfx("badge", Wp("s6", 9, 1), 0.28),
      sfx("fountain", W("s6", 14), 0.2),
      sfx("drain", W("s6", 23), 0.26),
      sfx("badge", Wp("s6", 18, 1), 0.28),
      sfx("storm", W("s6", 26), 0.3),
    ],
  },
  // ---------------------------------------------------------------- 7 · abandono
  {
    id: "07-abandono",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Por volta de 1550, com o império em guerra, a cidade é esvaziada. A floresta a cobre, e os espanhóis nunca a encontram: nenhum saque, nenhuma reforma.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.cityFull), key(W("s7", 12), P.cityFull, "linear"), key(W("s7", 14), P.ridgeHigh, "inOut"), key(end(6) - 1, P.ridgeHigh, "linear"),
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
    ],
    animations: [
      lin("people.leave", W("s7", 9), W("s7", 13), 0, 1, "linear"),
      lin("people.build", 0, W("s7", 12), 1, 0, "linear"),
      lin("roofs.on", W("s7", 13), W("s7", 17), 1, 0, "inOut"),
      lin("forest.on", W("s7", 14), W("s7", 20), 0.2, 1, "inOut"),
      lin("mist.low", W("s7", 16), W("s7", 20), 0, 1, "linear"),
    ],
    badges: [
      { text: "~1550: CIDADE ESVAZIADA", variant: "warning", appearAt: W("s7", 3), subtitle: "o império em guerra", slot: "center" },
      { text: "NUNCA A ENCONTRAM", variant: "positive", appearAt: W("s7", 19), subtitle: "espanhóis: nenhum saque/reforma", slot: "center" },
    ],
    highlights: ["GUERRA", "FLORESTA", "ESPANHÓIS", "SAQUE"],
    captions: [
      { text: "A FLORESTA COBRE", from: W("s7", 14), to: W("s7", 23) },
      { text: "NENHUM SAQUE", from: W("s7", 23), to: end(6) - 2 },
    ],
    audioCues: [
      narration("s7", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", Wp("s7", 3, 1), 0.28),
      sfx("steps-away", W("s7", 10), 0.2),
      sfx("birds", W("s7", 15), 0.18),
      sfx("leaves", W("s7", 16), 0.2),
      sfx("badge", Wp("s7", 19, 1), 0.28),
      sfx("wind", W("s7", 23), 0.16),
    ],
  },
  // ---------------------------------------------------------------- 8 · hoje
  {
    id: "08-hoje",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "Revelada ao mundo em 1911, Patrimônio da Humanidade em 1983. O segredo nunca esteve nas pedras: esteve no que há debaixo delas. Agora você sabe.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.ridgeHigh), key(W("s8", 3), P.todayWide, "inOut"), key(W("s8", 15), P.ghostCut, "inOut"), key(W("s8", 21), P.ghostCut, "linear"), key(W("s8", 24), P.todayWide, "soft"), key(end(7) - 1, P.todayWide, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.river,
      OBJ.city,
      OBJ.forest,
      { ...OBJ.underground, state: { start: "ghost.on", end: "ghost.on" } },
      { ...OBJ.mist, state: { start: "mist.low", end: "mist.low" } },
      OBJ.people,
    ],
    animations: [
      lin("ghost.on", W("s8", 16), W("s8", 19), 0, 1, "inOut"),
      lin("ghost.on", W("s8", 21), W("s8", 23), 1, 0.35, "inOut"),
      lin("mist.low", 0, end(7) - 1, 1, 0.35, "linear"),
      lin("people.today", 0, 4, 0, 1, "linear"),
    ],
    badges: [
      { text: "1911: REVELADA AO MUNDO", variant: "info", appearAt: W("s8", 4), slot: "center" },
      { text: "PATRIMÔNIO DA HUMANIDADE", variant: "positive", appearAt: W("s8", 9), subtitle: "UNESCO · 1983", slot: "center" },
      { text: "O SEGREDO: DEBAIXO DELAS", variant: "positive", appearAt: W("s8", 18), subtitle: "60% da obra, no subsolo", slot: "center" },
    ],
    highlights: ["MUNDO", "PATRIMÔNIO", "PEDRAS", "DEBAIXO"],
    captions: [
      { text: "SEGREDO: SUBSOLO", from: W("s8", 16), to: W("s8", 22) },
      { text: "AGORA VOCÊ SABE", from: W("s8", 22), to: end(7) - 2 },
    ],
    audioCues: [
      narration("s8", "ready"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("camera-click", W("s8", 4), 0.22),
      sfx("badge", Wp("s8", 4, 1), 0.28),
      sfx("badge", Wp("s8", 9, 1), 0.28),
      sfx("shimmer", W("s8", 17), 0.22),
      sfx("badge", Wp("s8", 18, 1), 0.28),
      sfx("crowd", W("s8", 20), 0.14),
      sfx("final", W("s8", 22), 0.3),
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
