// scenesV6.ts — GERADO a partir de scene-plan-v6.ts (gere com `python3 scripts/sync-plan-v6.py`);
// não editar na mão. Vídeo 9 v6: oito sets fechados (um mini-mundo por cena) + crossfades.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { FPS, HEIGHT, WIDTH, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "../utils/timing";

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

/** Crossfade entre cenas (DOM/Remotion): o set seguinte entra FADER quadros antes do corte. */
export const FADE6 = 12;

export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };
export type CameraPlan = { projection: "perspective" | "orthographic"; movement: string; keys: CameraKey[] };
export type SceneObject = { id: string; type: string; visible: boolean; state?: { start: string; end: string } };
export type SceneBadge = { text: string; variant: BadgeVariant; appearAt: number; disappearAt?: number; subtitle?: string; slot?: "center" | "left" | "right"; icon?: "?" ; size?: "normal" | "large" };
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

/** Peças nomeadas dos sets (ids usados por src/scenes6/). */
const OBJ = {
  base: { id: "base", type: "terrain", visible: true },
  ridge: { id: "ridge", type: "terrain", visible: true },
  city: { id: "city", type: "buildings", visible: true },
  roofs: { id: "roofs", type: "buildings", visible: true },
  faults: { id: "faults", type: "overlay", visible: true },
  mist: { id: "mist", type: "atmosphere", visible: true },
  trail: { id: "trail", type: "terrain", visible: true },
  porters: { id: "porters", type: "figures", visible: true },
  quarry: { id: "quarry", type: "terrain", visible: true },
  ramps: { id: "ramps", type: "terrain", visible: true },
  workers: { id: "workers", type: "figures", visible: true },
  terraces: { id: "terraces", type: "terrain", visible: true },
  cutaway: { id: "cutaway", type: "cutaway", visible: true },
  drains: { id: "drains", type: "water", visible: true },
  crops: { id: "crops", type: "vegetation", visible: true },
  wall: { id: "wall", type: "buildings", visible: true },
  canal: { id: "canal", type: "water", visible: true },
  fountains: { id: "fountains", type: "water", visible: true },
  forest: { id: "forest", type: "vegetation", visible: true },
  people: { id: "people", type: "figures", visible: true },
  tourists: { id: "tourists", type: "figures", visible: true },
  ghost: { id: "ghost", type: "buildings", visible: true },
};

/** Poses de câmera — UMA POR SET (ou por parada dentro do set). O trilho de cada cena só anda
    entre poses do próprio set; de uma cena para a outra há crossfade, não movimento contínuo.
    distâncias curtas (14–58 m) e alvos baixos: o set inteiro cabe no quadro em 9:16 o tempo todo. */
const P = {
  // set 1 · maquete da cidade sobre a crista (set ~52 m de largura: câmera a 130–170 m)
  hookWide: orbit([0, 2, 1], 105, 18, 22),
  hookPush: orbit([0, 2, 0], 84, 18, 18),
  // set 2 · quatro zonas lado a lado; uma parada por etapa (cada zona ~14–18 m de largura)
  trailPose: orbit([-13, 2, 0], 58, -14, 11),
  quarryPose: orbit([2, 2, -4], 44, 18, 13),
  rampPose: orbit([12, 3.5, 0], 48, -10, 10),
  topPose: orbit([24, 4, -6], 46, -14, 13),
  // set 3 · corte do subsolo (26 m de largura, 15 m de profundidade visível)
  cutFront: orbit([0, 0, 0], 92, 0, 8),
  cutLow: orbit([0, -2, 0], 78, 0, 3),
  // set 4 · escadaria de terraços (30 m de largura, 13 m de altura)
  terrWide: orbit([0, 5, 2], 105, 0, 14),
  terrHigh: orbit([0, 8, 0], 95, 0, 20),
  // set 5 · painel de muro poligonal (17 m de largura)
  wallWide: orbit([0, 3.5, 0], 52, 0, 9),
  wallPush: orbit([0, 3.5, 0], 40, 0, 8),
  // set 6 · escadaria das 16 fontes (34 m de comprimento no eixo z)
  fountWide: orbit([0, 1.5, -2], 60, 0, 14),
  fountClose: orbit([0, 0.5, 2], 22, 0, 6),
  // set 7/8 · ruínas + floresta (60 m de diâmetro com as árvores)
  ruinWide: orbit([0, 2, 1], 100, 14, 18),
  ruinHigh: orbit([0, 2.5, 0], 115, 14, 24),
  todayWide: orbit([0, 2, 1], 100, -10, 18),
  todayPush: orbit([-2, 2, 7], 48, -6, 10),
  todayEnd: orbit([0, 2.5, 0], 90, -8, 14),
};
export const scenes6: ScenePlan[] = [
  // ---------------------------------------------------------------- 1 · mitos
  {
    id: "01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Dois mil e quatrocentos e trinta metros no ar. Duas falhas geológicas no chão. Cinco séculos de chuva e terremoto, e nenhum muro caiu. Como?",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookWide), key(end(0) - 1, P.hookPush, "linear"),
      ],
    },
    objects: [
      OBJ.base,
      OBJ.ridge,
      OBJ.city,
      OBJ.roofs,
      OBJ.faults,
      OBJ.mist,
    ],
    animations: [
      lin("mist.on", 0, W("s1", 6), 0, 0.7, "inOut"),
      lin("mist.on", W("s1", 6), W("s1", 12), 0.7, 0.22, "linear"),
      lin("quake.flash", W("s1", 18), W("s1", 19), 0, 1, "linear"),
      lin("quake.flash", W("s1", 19), W("s1", 21), 1, 0, "linear"),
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
      projection: "perspective", movement: "quatro paradas",
      keys: [
        key(0, P.trailPose), key(W("s2", 29), P.trailPose, "linear"), key(W("s2", 33), P.quarryPose, "inOut"), key(W("s2", 39), P.quarryPose, "linear"), key(W("s2", 41), P.rampPose, "inOut"), key(W("s2", 46), P.rampPose, "linear"), key(W("s2", 48), P.topPose, "inOut"), key(end(1) - 1, P.topPose, "linear"),
      ],
    },
    objects: [
      OBJ.base,
      OBJ.trail,
      OBJ.porters,
      OBJ.quarry,
      OBJ.workers,
      OBJ.ramps,
      OBJ.terraces,
    ],
    animations: [
      lin("col.walk", 0, W("s2", 29), 0, 1, "linear"),
      lin("block.out", W("s2", 34), W("s2", 40), 0, 1, "linear"),
      lin("block.up", W("s2", 41), W("s2", 46), 0, 1, "linear"),
      lin("crops.on", W("s2", 48), end(1) - 1, 0, 1, "linear"),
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
      projection: "perspective", movement: "tilt-down",
      keys: [
        key(0, P.cutFront), key(W("s3", 16), P.cutLow, "inOut"), key(end(2) - 1, P.cutLow, "linear"),
      ],
    },
    objects: [
      OBJ.base,
      OBJ.cutaway,
      OBJ.wall,
      OBJ.drains,
    ],
    animations: [
      lin("drains.build", W("s3", 15), W("s3", 21), 0, 1, "linear"),
      lin("cut.layers", W("s3", 21), W("s3", 23), 0, 1, "linear"),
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
      projection: "perspective", movement: "rise",
      keys: [
        key(0, P.terrWide), key(end(3) - 1, P.terrHigh, "linear"),
      ],
    },
    objects: [
      OBJ.base,
      OBJ.terraces,
      OBJ.crops,
      OBJ.wall,
    ],
    animations: [
      lin("crops.on", W("s4", 9), W("s4", 13), 0, 1, "linear"),
      lin("filter.flow", W("s4", 13), W("s4", 15), 0, 1, "linear"),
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
      projection: "perspective", movement: "push-in",
      keys: [
        key(0, P.wallWide), key(W("s5", 14), P.wallWide, "linear"), key(W("s5", 17), P.wallPush, "inOut"), key(end(4) - 1, P.wallPush, "linear"),
      ],
    },
    objects: [
      OBJ.base,
      OBJ.wall,
      OBJ.workers,
    ],
    animations: [
      lin("quake.on", W("s5", 15), W("s5", 17), 0, 1, "linear"),
      lin("stones.dance", W("s5", 17), W("s5", 19), 0, 1, "linear"),
      lin("quake.on", W("s5", 19), W("s5", 21), 1, 0, "linear"),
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
      projection: "perspective", movement: "tilt-down",
      keys: [
        key(0, P.fountWide), key(W("s6", 13), P.fountWide, "linear"), key(W("s6", 18), P.fountClose, "inOut"), key(end(5) - 1, P.fountClose, "linear"),
      ],
    },
    objects: [
      OBJ.base,
      OBJ.canal,
      OBJ.fountains,
      OBJ.wall,
    ],
    animations: [
      lin("canal.draw", W("s6", 5), W("s6", 12), 0, 1, "linear"),
      lin("fountains.on", W("s6", 18), W("s6", 20), 0, 1, "linear"),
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
      projection: "perspective", movement: "pull-out",
      keys: [
        key(0, P.ruinWide), key(end(6) - 1, P.ruinHigh, "linear"),
      ],
    },
    objects: [
      OBJ.base,
      OBJ.ridge,
      OBJ.city,
      OBJ.roofs,
      OBJ.forest,
      OBJ.people,
      OBJ.mist,
    ],
    animations: [
      lin("storm", W("s7", 3), W("s7", 7), 0, 1, "linear"),
      lin("storm", W("s7", 7), W("s7", 11), 1, 0.25, "linear"),
      lin("storm", W("s7", 17), W("s7", 19), 0.25, 0, "linear"),
      lin("people.leave", W("s7", 9), W("s7", 17), 0, 1, "linear"),
      lin("roofs.out", W("s7", 13), W("s7", 16), 0, 1, "linear"),
      lin("trees.on", W("s7", 14), W("s7", 19), 0, 1, "linear"),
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
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.todayWide), key(W("s8", 12), P.todayWide, "linear"), key(W("s8", 15), P.todayPush, "inOut"), key(W("s8", 18), P.todayPush, "linear"), key(end(7) - 1, P.todayEnd, "linear"),
      ],
    },
    objects: [
      OBJ.base,
      OBJ.ridge,
      OBJ.city,
      OBJ.forest,
      OBJ.tourists,
      OBJ.ghost,
    ],
    animations: [
      lin("ghost.on", W("s8", 12), W("s8", 15), 0, 1, "linear"),
      lin("ghost.on", W("s8", 15), W("s8", 17), 1, 0.35, "linear"),
      lin("fade", W("s8", 18), end(7) - 1, 0, 1, "inOut"),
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

export const SCENES6 = scenes6;
export const ALL_AUDIO_CUES = scenes6.flatMap((sc) => sc.audioCues.map((c) => ({ ...c, at: c.at + sc.startFrame })));

/** Valor de uma trilha de animação (ex., "trees.on") no frame global. */
export const track6 = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes6, target, frame, FPS, fallback);

/** Cena ativa no frame global. */
export const sceneAt = (frame: number) => {
  for (let i = scenes6.length - 1; i >= 0; i--) if (frame >= scenes6[i].startFrame) return scenes6[i];
  return scenes6[0];
};
export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);
