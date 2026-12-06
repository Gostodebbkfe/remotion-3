// scenes.ts — dados do vídeo 2 (roteiro v1 aprovado em 2026-12-03). Origem: scene-plan.ts da Fase 1.
// Vídeo 2 ("A noite em que o Cristo acendeu"). Na Fase 2 este arquivo vira src/data/scenes.ts: os imports
// apontam para utils/ do projeto do vídeo 1 (producao/cristo-redentor/src/utils, copiados para cá), e
// utils/timing.ts deve ser configurado com TIMING_PLAN abaixo. Frames de animações/badges/câmera/áudio são
// LOCAIS à cena; startFrame é global.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { FPS, HEIGHT, WIDTH, s, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "../utils/timing";
import { GRID_POINT, MODEL_TARGET, VAT_TARGET, WIRES_TARGET } from "../components/studioConstants";

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 90 * FPS, theme: "low-poly-3d", language: "pt-BR" };

/** Valores a levar para utils/timing.ts: SECONDS, VO_KEYS, PLANNED_SECONDS, FIRST_VO, LEAD, GAPS. */
export const TIMING_PLAN = {
  seconds: 90,
  voKeys: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const,
  plannedSeconds: [12, 9, 11, 11, 10.5, 10.5, 12, 14], // soma 90 s → 360·270·330·330·315·315·360·420 = 2700 frames
  firstVo: 0.45,
  lead: 0.25,
  gaps: [0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45],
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
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "planned" });
const lin = (target: string, startFrame: number, endFrame: number, from: number, to: number, easing: EaseName = "linear", unit: TrackAnimation["unit"] = "0-1"): TrackAnimation =>
  ({ type: "interpolate", target, startFrame, endFrame, from, to, easing, unit });
const spr = (target: string, startFrame: number, endFrame: number, from: number, to: number, damping = 12, unit: TrackAnimation["unit"] = "0-1"): TrackAnimation =>
  ({ type: "spring", target, startFrame, endFrame, from, to, easing: "linear", damping, unit });

/** Mundo (mesmo do vídeo 1): 1 u3d = 3,75 m; topo do morro y=20; pés da estátua y=22,1; topo da cabeça y=30,1. */
export const WORLD = { summitY: 20, pedestalTop: 22.1, headTop: 30.1, shoulderY: 28.2, armHalfSpan: 3.75, plateauRadius: 2, baseRadius: 12 } as const;

/** Poses de câmera em comum entre cenas (a última chave de uma cena = primeira da seguinte). */
const P = {
  // s1 — gancho: diorama → platô com a silhueta-fantasma
  hookWide: orbit([0, 14, 0], 110, 32, 12),
  hookMid: orbit([0, 16, 0], 80, 30, 12),
  hookPush: orbit([0, 22, 0], 50, 28, 8),
  hookEnd: orbit([0, 23, 0], 42, 20, 6),
  // s2 — oficina (no céu, y = 70): modelo de 4 m (cabeça + tronco, sempre em foco) → folha quadriculada da parede
  officeWide: orbit(MODEL_TARGET, 3.4, 15, 8),
  officeWires: orbit(WIRES_TARGET, 3.0, -12, 4), // plano médio: cabeça + peito do Cristo de gesso cobertos de arames
  officeGrid: orbit(GRID_POINT, 4.6, -8, 3), // a folha inteira: o desenho do Cristo em 100 quadrados, grande
  // s3 — estação do topo: cabeça em 50 peças → topo da coluna
  station: orbit([1.6, 20.6, 2.2], 11, 32, 14),
  stationWide: orbit([1.3, 20.6, 2.4], 9, 58, 20),
  headTop: orbit([0, 28.6, 0], 12, 15, 8),
  // s4 — piscina de argamassa (oficina)
  vatWide: orbit(VAT_TARGET, 7.4, 18, 18),
  vatEnd: orbit(VAT_TARGET, 7.4, 30, 15),
  // s5 — corte do corpo: 13 lajes e braços em balanço
  cutAway: orbit([0, 24, 0], 40, 0, 4),
  armRoot: orbit([1.8, 25, 1.0], 22, 30, 10),
  // s6 — andaimes sobre o abismo; casca de cima para baixo
  scaffoldWide: orbit([0, 25, 0], 36, 28, 6),
  scaffoldTilt: orbit([0, 25, 0], 30, 28, -14), // de baixo: os andaimes no topo contra o céu
  figureEnd: orbit([0, 26, 0], 44, 20, 6),
  // s7 — noite de 1931: sinal de rádio Roma → Rio
  nightWide: orbit([0, 24, 0], 46, 20, 4),
  nightLit: orbit([0, 26, 0], 40, 26, 6),
  // s8 — hoje: refletores LED; recuo final
  ledMid: orbit([0, 21, 0], 64, 30, 10),
  ledFar: orbit([0, 14, 0], 108, 42, 16),
};

const OBJ = {
  mountain: { id: "mountain", type: "morro-low-poly", visible: true },
  plateau: { id: "plateau", type: "platô-de-granito", visible: true },
  city: { id: "city", type: "baía-e-cidade", visible: true },
  clouds: { id: "clouds", type: "nuvens", visible: true },
  railway: { id: "railway", type: "trilho-com-cremalheira", visible: true },
  train: { id: "train", type: "locomotiva-e-vagões", visible: true },
  ghost: { id: "ghost", type: "silhueta-fantasma-ciano", visible: true },
};

// Verificação de integridade da timeline (executada ao importar): contígua, começa em 0, soma DURATION.
export const scenes: ScenePlan[] = [
  // ---------------------------------------------------------------- 1 · gancho: esculpir à distância
  {
    id: "scene-01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Você tem que fazer uma estátua de 30 metros. Mas o escultor está em Paris, e nunca vai pisar no Rio. Como ele esculpe algo que não vai ver pronto?",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookWide), key(s(3.5), P.hookMid, "soft"), key(s(8), P.hookPush, "soft"), key(end(0), P.hookEnd, "linear"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.city, OBJ.clouds, OBJ.railway, OBJ.train,
      { ...OBJ.ghost, state: { start: "surge no platô (frame 0)", end: "silhueta ciano completa" } },
      { id: "studio", type: "oficina-low-poly-no-céu", visible: true, state: { start: "quadro 2D na lateral", end: "oficina em tela cheia" } },
      { id: "routeLine", type: "arco-pontilhado-paris-rio", visible: true, state: { start: "0 %", end: "some ao fim da cena" } },
    ],
    animations: [
      spr("ghost.opacity", -6, 36, 0, 1, 12),
      spr("ghost.scale", -6, 50, 0.92, 1, 12),
      spr("parisBox.enter", W("s1", 14) - 6, W("s1", 14) + 24, 0, 1, 12),
      lin("routeLine.progress", W("s1", 14), W("s1", 20), 0, 1, "inOut"),
      lin("routeLine.progress", end(0) - 10, end(0) - 2, 1, 0, "linear"),
      lin("clouds.drift", 0, end(0), 0, 1, "linear", "u3d"),
    ],
    badges: [
      { text: "COMO ESCULPIR DE LONGE?", variant: "warning", icon: "?", appearAt: W("s1", 23), disappearAt: end(0) - 6 },
    ],
    highlights: ["ESTÁTUA", "30", "METROS", "ESCULTOR", "PARIS", "RIO", "ESCULPE", "PRONTO"],
    captions: [
      { text: "Você tem que", from: W("s1", 0), to: W("s1", 3) },
      { text: "fazer uma estátua", from: W("s1", 3), to: W("s1", 6) },
      { text: "de 30 metros.", from: W("s1", 6), to: W("s1", 9) },
      { text: "Mas o escultor", from: W("s1", 9), to: W("s1", 12) },
      { text: "está em Paris, e", from: W("s1", 12), to: W("s1", 16) },
      { text: "nunca vai", from: W("s1", 16), to: W("s1", 18) },
      { text: "pisar no Rio.", from: W("s1", 18), to: W("s1", 21) },
      { text: "Como ele", from: W("s1", 21), to: W("s1", 23) },
      { text: "esculpe algo", from: W("s1", 23), to: W("s1", 25) },
      { text: "que não vai ver", from: W("s1", 25), to: W("s1", 28) },
      { text: "pronto?", from: W("s1", 28), to: end(0) },
    ],
    audioCues: [
      narration("s1", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("wind", s(1), 0.14), sfx("badge", W("s1", 23), 0.28),
      sfx("shimmer", W("s1", 14), 0.2),
    ],
  },
  // ---------------------------------------------------------------- 2 · oficina de Paris: modelo de 4 m e quadrículas
  {
    id: "scene-02-quadriculas",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "A resposta: um modelo de gesso de 4 metros, coberto de arames. Cada arame virou um desenho quadriculado, ampliado quase oito vezes.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookEnd), key(15, P.officeWide, "soft"), key(W("s2", 9) - 6, P.officeWide, "linear"), key(W("s2", 11) + 2, P.officeWires, "soft"),
        key(W("s2", 15) - 4, P.officeWires, "linear"), key(W("s2", 17) + 6, P.officeGrid, "soft"), key(end(1), P.officeGrid, "linear"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.ghost,
      { id: "studio", type: "oficina-low-poly-no-céu", visible: true, state: { start: "modelo de gesso no banco", end: "modelo esmaece, grade ampliada" } },
      { id: "model4m", type: "modelo-de-gesso-4m", visible: true, state: { start: "no centro da oficina", end: "esmaece ao ser ampliado" } },
      { id: "wires", type: "arames-sobre-o-modelo", visible: true, state: { start: "0", end: "24 arames" } },
      { id: "gridPaper", type: "folha-quadriculada-na-parede", visible: true, state: { start: "parede lisa", end: "desenho em 100 quadrados, ampliado ×7,5" } },
    ],
    animations: [
      lin("wires.count", s(1), W("s2", 11), 0, 24, "linear", "count"),
      lin("grid.reveal", W("s2", 12), W("s2", 12) + 20, 0, 1, "inOut"),
      lin("grid.scale", W("s2", 18), W("s2", 18) + 24, 1, 7.5, "soft", "x"),
      lin("model4m.opacity", W("s2", 18), W("s2", 18) + 24, 1, 0, "linear"),
    ],
    badges: [
      { text: "MODELO DE GESSO · 4 M", variant: "positive", subtitle: "Ampliado por quadrículas · quase 8×", appearAt: W("s2", 7), disappearAt: end(1) - 4 },
    ],
    highlights: ["RESPOSTA", "MODELO", "GESSO", "4", "METROS", "ARAMES", "DESENHO", "QUADRICULADO", "AMPLIADO", "OITO", "VEZES"],
    captions: [
      { text: "A resposta: um", from: W("s2", 0), to: W("s2", 3) },
      { text: "modelo de gesso", from: W("s2", 3), to: W("s2", 6) },
      { text: "de 4 metros,", from: W("s2", 6), to: W("s2", 9) },
      { text: "coberto de", from: W("s2", 9), to: W("s2", 11) },
      { text: "arames. Cada", from: W("s2", 11), to: W("s2", 13) },
      { text: "arame virou um", from: W("s2", 13), to: W("s2", 16) },
      { text: "desenho", from: W("s2", 16), to: W("s2", 17) },
      { text: "quadriculado,", from: W("s2", 17), to: W("s2", 18) },
      { text: "ampliado quase", from: W("s2", 18), to: W("s2", 20) },
      { text: "oito vezes.", from: W("s2", 20), to: end(1) },
    ],
    audioCues: [
      narration("s2", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("tick", s(1), 0.2), sfx("tick", s(1.3), 0.2), sfx("tick", s(1.6), 0.2),
      sfx("badge", W("s2", 7), 0.28), sfx("shimmer", W("s2", 18) + 6, 0.24),
    ],
  },
  // ---------------------------------------------------------------- 3 · cabeça de 30 t em 50 peças numeradas
  {
    id: "scene-03-cabeca-50-pecas",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "Só que a cabeça tinha 3 metros e meio e pesava 30 toneladas. Não subia inteira. Então veio em 50 peças numeradas, remontada lá em cima.",
    camera: {
      projection: "perspective", movement: "vertical",
      keys: [
        key(0, P.officeGrid), key(12, P.station, "soft"), key(W("s3", 5), P.stationWide, "soft"), key(W("s3", 19) + 16, P.stationWide, "linear"), key(W("s3", 22) + 4, P.headTop, "soft"), key(end(2), P.headTop, "linear"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.railway, { ...OBJ.train, state: { start: "no topo com caixas", end: "descarregado" } },
      { id: "skeleton", type: "esqueleto-de-concreto-armado", visible: true, state: { start: "coluna montada", end: "coluna montada" } },
      { id: "headMold", type: "cabeça-de-gesso-lisa-ou-50-blocos", visible: true, state: { start: "cabeça única já sobre as caixas", end: "50 blocos → cabeça lisa no topo da coluna" } },
      { id: "crates", type: "caixas-numeradas", visible: true, state: { start: "no vagão", end: "vazias" } },
      OBJ.ghost,
    ],
    animations: [
      // a cabeça de gesso JÁ está sobre as caixas quando a câmera chega (sob a ficha de localização) — nada "surge"
      spr("head.appear", 0, 10, 0, 1, 12),
      // a folha quadriculada volta ao tamanho normal (escondida pela ficha) para a oficina da cena 4
      lin("grid.scale", 0, 1, 7.5, 1, "linear"),
      lin("head.slide", W("s3", 14), W("s3", 14) + 24, 0, 1, "inOut"),
      lin("head.split", W("s3", 19), W("s3", 19) + 20, 0, 1, "inOut"),
      lin("head.assemble", W("s3", 22), end(2) - 10, 0, 1, "inOut"),
      lin("train.progress", 0, s(2.5), 0, 1, "inOut"),
      lin("skeleton.anchor", 0, 10, 1, 1, "linear"),
      lin("skeleton.spine", 0, 10, 1, 1, "linear"),
      // a silhueta-fantasma fica só como referência (30 %) enquanto a cabeça real é montada; some na remontagem
      lin("ghost.opacity", 0, 10, 1, 0.3, "linear"),
      lin("ghost.opacity", W("s3", 22), W("s3", 22) + 12, 0.3, 0, "linear"),
    ],
    badges: [
      { text: "NÃO SUBIA INTEIRA", variant: "negative", appearAt: W("s3", 14), disappearAt: W("s3", 19) - 3 },
      { text: "50 PEÇAS NUMERADAS", variant: "positive", subtitle: "Remontada no topo · cabeça 3,75 m / 30 t", appearAt: W("s3", 19), disappearAt: end(2) - 4 },
    ],
    highlights: ["CABEÇA", "3", "METROS", "MEIO", "30", "TONELADAS", "INTEIRA", "50", "PEÇAS", "NUMERADAS", "REMONTADA", "CIMA"],
    captions: [
      { text: "Só que a cabeça", from: W("s3", 0), to: W("s3", 4) },
      { text: "tinha 3 metros", from: W("s3", 4), to: W("s3", 7) },
      { text: "e meio e pesava", from: W("s3", 7), to: W("s3", 11) },
      { text: "30 toneladas.", from: W("s3", 11), to: W("s3", 13) },
      { text: "Não subia", from: W("s3", 13), to: W("s3", 15) },
      { text: "inteira.", from: W("s3", 15), to: W("s3", 16) },
      { text: "Então veio em", from: W("s3", 16), to: W("s3", 19) },
      { text: "50 peças", from: W("s3", 19), to: W("s3", 20) },
      { text: "numeradas,", from: W("s3", 20), to: W("s3", 22) },
      { text: "remontada lá", from: W("s3", 22), to: W("s3", 24) },
      { text: "em cima.", from: W("s3", 24), to: end(2) },
    ],
    audioCues: [
      narration("s3", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("clunk", W("s3", 3), 0.2), sfx("rumble-soft", W("s3", 14), 0.2),
      sfx("badge", W("s3", 14), 0.28), sfx("clank", W("s3", 19) + 6, 0.26), sfx("badge", W("s3", 19), 0.28),
      sfx("clank", W("s3", 22) + 10, 0.26), sfx("clank", W("s3", 22) + 20, 0.26), sfx("shimmer", end(2) - 14, 0.24),
    ],
  },
  // ---------------------------------------------------------------- 4 · gesso → concreto: negativo de argamassa
  {
    id: "scene-04-negativo",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "E como transformar gesso em concreto no topo de um morro? Cada peça entrou numa piscina de argamassa. Secou, quebrou-se o gesso, e o molde ficou pronto.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.headTop), key(12, P.vatWide, "soft"), key(end(3), P.vatEnd, "linear"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau,
      { id: "studio", type: "oficina-low-poly-no-céu", visible: true, state: { start: "tanque vazio", end: "negativo pronto, concreto despejado" } },
      { id: "headMold", type: "cabeça-de-gesso-50-blocos", visible: true, state: { start: "no topo da coluna", end: "no topo da coluna" } },
      { id: "skeleton", type: "esqueleto-de-concreto-armado", visible: true, state: { start: "montado com a cabeça", end: "montado com a cabeça" } },
      { id: "vat", type: "piscina-de-argamassa", visible: true, state: { start: "vazia", end: "cheia" } },
      { id: "plasterBlock", type: "peça-de-gesso", visible: true, state: { start: "suspensa sobre o tanque", end: "retirada" } },
      { id: "debris", type: "cacos-de-gesso", visible: true, state: { start: "nenhum", end: "explosão e desaparecimento" } },
      { id: "negative", type: "molde-negativo", visible: true, state: { start: "oculto dentro do gesso", end: "revelado; concreto despejado no topo" } },
    ],
    animations: [
      lin("vat.fill", 0, 12, 0, 1, "inOut"),
      lin("block.dip", W("s4", 13), W("s4", 13) + 20, 0, 1, "inOut"),
      lin("dial.turn", W("s4", 18), W("s4", 19), 0, 1, "inOut"),
      lin("block.lift", W("s4", 19), W("s4", 19) + 10, 0, 1, "inOut"),
      lin("debris.burst", W("s4", 19), W("s4", 19) + 14, 0, 1, "out"),
      lin("debris.burst", W("s4", 19) + 14, W("s4", 19) + 40, 1, 0, "linear"),
      lin("negative.reveal", W("s4", 19) + 8, W("s4", 19) + 20, 0, 1, "inOut"),
      lin("pour.progress", W("s4", 25) - 10, end(3) - 6, 0, 1, "linear"),
    ],
    badges: [
      { text: "GESSO → CONCRETO?", variant: "warning", icon: "?", appearAt: W("s4", 5), disappearAt: W("s4", 13) - 3 },
      { text: "MOLDE = NEGATIVO", variant: "positive", subtitle: "Argamassa em vez de gesso · São Gonçalo", appearAt: W("s4", 25), disappearAt: end(3) - 4 },
    ],
    highlights: ["GESSO", "CONCRETO", "TOPO", "MORRO", "PEÇA", "PISCINA", "ARGAMASSA", "SECOU", "FICOU", "MOLDE", "PRONTO"],
    captions: [
      { text: "E como", from: W("s4", 0), to: W("s4", 2) },
      { text: "transformar gesso", from: W("s4", 2), to: W("s4", 4) },
      { text: "em concreto", from: W("s4", 4), to: W("s4", 6) },
      { text: "no topo de um", from: W("s4", 6), to: W("s4", 9) },
      { text: "morro? Cada peça", from: W("s4", 9), to: W("s4", 13) },
      { text: "entrou numa", from: W("s4", 13), to: W("s4", 15) },
      { text: "piscina de", from: W("s4", 15), to: W("s4", 17) },
      { text: "argamassa. Secou,", from: W("s4", 17), to: W("s4", 19) },
      { text: "quebrou-se o", from: W("s4", 19), to: W("s4", 21) },
      { text: "gesso, e o molde", from: W("s4", 21), to: W("s4", 24) },
      { text: "ficou pronto.", from: W("s4", 24), to: end(3) },
    ],
    audioCues: [
      narration("s4", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("fill", 0, 0.18), sfx("badge", W("s4", 5), 0.28),
      sfx("rumble-soft", W("s4", 13), 0.16), sfx("crumble", W("s4", 19), 0.26), sfx("thud", W("s4", 19) + 8, 0.24),
      sfx("badge", W("s4", 25), 0.28), sfx("fill", W("s4", 25) - 6, 0.18),
    ],
  },
  // ---------------------------------------------------------------- 5 · braços em balanço: 13 andares de lajes
  {
    id: "scene-05-balanço",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "Faltavam os braços: 28 metros, sem apoio nenhum embaixo. Um prédio de 13 andares por dentro, com lajes, sustenta os dois braços em balanço.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.vatEnd), key(15, P.cutAway, "soft"), key(W("s5", 12), P.cutAway, "linear"), key(W("s5", 23), P.armRoot, "soft"), key(end(4), P.armRoot, "linear"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau,
      { id: "cut", type: "corte-do-corpo", visible: true, state: { start: "fechado", end: "fechado" } },
      { id: "headMold", type: "cabeça-de-gesso-50-blocos", visible: true, state: { start: "no topo da coluna", end: "no topo da coluna" } },
      { id: "skeleton", type: "esqueleto-de-concreto-armado", visible: true, state: { start: "coluna montada", end: "coluna montada" } },
      { id: "floors", type: "13-lajes-internas", visible: true, state: { start: "apagadas", end: "acesas" } },
      { id: "beams", type: "vigas-dos-braços", visible: true, state: { start: "balançando", end: "travadas (balanço)" } },
      { id: "forceArrows", type: "setas-de-força", visible: true, state: { start: "ocultas", end: "visíveis na raiz" } },
      OBJ.city, OBJ.clouds,
    ],
    animations: [
      lin("cut.reveal", 0, s(1.5), 0, 1, "inOut"),
      lin("beams.wobble", W("s5", 6), W("s5", 6) + 20, 0, 1, "inOut"),
      lin("beams.wobble", W("s5", 6) + 20, W("s5", 6) + 40, 1, 0, "inOut"),
      lin("floors.light", W("s5", 12), W("s5", 13) + 20, 0, 13, "linear", "count"),
      spr("beams.lock", W("s5", 23), W("s5", 23) + 20, 0, 1, 12),
      lin("arrows.reveal", W("s5", 23) + 10, W("s5", 23) + 24, 0, 1, "inOut"),
      lin("cut.reveal", end(4) - s(1), end(4), 1, 0, "inOut"),
    ],
    badges: [
      { text: "28 M SOBRE O VAZIO", variant: "negative", appearAt: W("s5", 6), disappearAt: W("s5", 12) - 3 },
      { text: "BRAÇOS EM BALANÇO", variant: "positive", subtitle: "13 andares de lajes · cálculos de Caquot", appearAt: W("s5", 12), disappearAt: end(4) - 4 },
    ],
    highlights: ["BRAÇOS", "28", "METROS", "APOIO", "PRÉDIO", "13", "ANDARES", "DENTRO", "LAJES", "SUSTENTA", "BALANÇO"],
    captions: [
      { text: "Faltavam", from: W("s5", 0), to: W("s5", 1) },
      { text: "os braços: 28", from: W("s5", 1), to: W("s5", 4) },
      { text: "metros, sem apoio", from: W("s5", 4), to: W("s5", 7) },
      { text: "nenhum embaixo.", from: W("s5", 7), to: W("s5", 9) },
      { text: "embaixo. Um", from: W("s5", 9), to: W("s5", 11) },
      { text: "prédio de 13", from: W("s5", 11), to: W("s5", 13) },
      { text: "andares por", from: W("s5", 13), to: W("s5", 15) },
      { text: "por dentro,", from: W("s5", 15), to: W("s5", 16) },
      { text: "com lajes,", from: W("s5", 16), to: W("s5", 18) },
      { text: "sustenta os dois", from: W("s5", 18), to: W("s5", 21) },
      { text: "braços em", from: W("s5", 21), to: W("s5", 23) },
      { text: "balanço.", from: W("s5", 23), to: end(4) },
          ],
    audioCues: [
      narration("s5", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("crumble", 0, 0.2), sfx("badge", W("s5", 6), 0.28),
      sfx("tick", W("s5", 12), 0.18), sfx("tick", W("s5", 12) + 6, 0.18), sfx("tick", W("s5", 12) + 12, 0.18),
      sfx("hydraulic", W("s5", 23), 0.2), sfx("badge", W("s5", 23), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 6 · andaimes sobre o abismo; de cima para baixo
  {
    id: "scene-06-andaimes",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "Tudo isso em andaimes, sobre um abismo de 700 metros. O mestre de obras morou cinco anos no topo. A estátua nasceu de cima para baixo.",
    camera: {
      projection: "perspective", movement: "vertical",
      keys: [
        key(0, P.armRoot), key(12, P.scaffoldWide, "soft"), key(W("s6", 6) - 6, P.scaffoldWide, "linear"), key(W("s6", 6) + 10, P.scaffoldTilt, "soft"), key(W("s6", 6) + 40, P.scaffoldWide, "soft"),
        key(W("s6", 23), P.figureEnd, "soft"), key(end(5), P.figureEnd, "linear"),
      ],
    },
    objects: [
      OBJ.mountain, OBJ.plateau, OBJ.city, OBJ.clouds,
      { id: "scaffold", type: "andaimes-de-madeira-e-ferro", visible: true, state: { start: "montados em 3 níveis", end: "removidos" } },
      { id: "workers", type: "operários-no-andaime", visible: true, state: { start: "8 figuras", end: "8 figuras" } },
      { id: "crane", type: "guindaste-de-cabos", visible: true, state: { start: "erguendo peça", end: "parado" } },
      { id: "cabin", type: "casinha-de-obra", visible: true, state: { start: "janela apagada", end: "janela acesa" } },
      { id: "shell", type: "casca-de-concreto", visible: true, state: { start: "inexistente", end: "figura cinza completa (cabeça primeiro)" } },
      { id: "skeleton", type: "esqueleto-de-concreto-armado", visible: true, state: { start: "montado", end: "recoberto" } },
      { id: "headMold", type: "cabeça-de-gesso-50-blocos", visible: true, state: { start: "no topo da coluna", end: "coberta pela casca" } },
      { id: "floors", type: "13-lajes-e-vigas-dos-braços", visible: true, state: { start: "vigas nos braços", end: "recobertas" } },
    ],
    animations: [
      lin("scaffold.build", 0, s(1.8), 0, 1, "inOut"),
      lin("crane.lift", s(1), W("s6", 6), 0, 1, "inOut"),
      lin("cabin.light", W("s6", 14), W("s6", 14) + 10, 0, 1, "inOut"),
      lin("cabin.light", W("s6", 14) + 10, W("s6", 14) + 30, 1, 0, "inOut"),
      lin("cabin.light", W("s6", 14) + 30, W("s6", 14) + 40, 0, 1, "inOut"),
      lin("shell.build", W("s6", 23), end(5) - 8, 0, 1, "linear"),
      lin("scaffold.remove", end(5) - 20, end(5) - 4, 0, 1, "inOut"),
      lin("mosaic.cover", end(5) - s(1), end(5) - 6, 0, 1, "linear"),
    ],
    // shell.build recorta a casca DESCENDO do topo da cabeça (y 30,1) até os pés (y 22,1) — inverso do vídeo 1.
    badges: [
      { text: "SOBRE O ABISMO", variant: "warning", icon: "?", appearAt: W("s6", 6), disappearAt: W("s6", 14) - 3 },
      { text: "DE CIMA PARA BAIXO", variant: "positive", subtitle: "Heitor Levy · 5 anos morando no topo", appearAt: W("s6", 23), disappearAt: end(5) - 4 },
    ],
    highlights: ["ANDAIMES", "ABISMO", "700", "METROS", "MESTRE", "OBRAS", "MOROU", "CINCO", "ANOS", "TOPO", "NASCEU", "CIMA", "BAIXO"],
    captions: [
      { text: "Tudo isso em", from: W("s6", 0), to: W("s6", 3) },
      { text: "andaimes, sobre", from: W("s6", 3), to: W("s6", 5) },
      { text: "um abismo de 700", from: W("s6", 5), to: W("s6", 9) },
      { text: "metros. O mestre", from: W("s6", 9), to: W("s6", 11) },
      { text: "de obras morou", from: W("s6", 11), to: W("s6", 14) },
      { text: "cinco anos", from: W("s6", 14), to: W("s6", 16) },
      { text: "no topo.", from: W("s6", 16), to: W("s6", 19) },
      { text: "A estátua nasceu", from: W("s6", 19), to: W("s6", 22) },
      { text: "de cima para", from: W("s6", 22), to: W("s6", 25) },
      { text: "baixo.", from: W("s6", 25), to: end(5) },
    ],
    audioCues: [
      narration("s6", "ready"), sfx("whoosh-big", 0, 0.3), sfx("rack", s(1), 0.2), sfx("rack", s(1.5), 0.2), sfx("badge", W("s6", 6), 0.28),
      sfx("wind", W("s6", 6), 0.16), sfx("click", W("s6", 14), 0.24), sfx("badge", W("s6", 23), 0.28),
      sfx("rack", W("s6", 23) + 8, 0.2), sfx("fill", end(5) - 16, 0.16),
    ],
  },
  // ---------------------------------------------------------------- 7 · noite de 1931: o sinal de rádio (duas versões)
  {
    id: "scene-07-inauguracao",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Na inauguração, 12 de outubro de 1931, as luzes teriam sido acesas por um sinal de rádio vindo de Roma. Outros dizem: mau tempo, e foi aceso no Rio.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.figureEnd), key(s(1.2), P.nightWide, "soft"), key(W("s7", 26), P.nightLit, "soft"), key(end(6), P.nightLit, "linear"),
      ],
    },
    objects: [
      { id: "night", type: "céu-noturno-e-luzes-da-cidade", visible: true, state: { start: "0 %", end: "100 %" } },
      OBJ.mountain, OBJ.plateau, OBJ.city,
      { id: "shell", type: "estátua-completa-revestida", visible: true, state: { start: "silhueta escura", end: "iluminada" } },
      { id: "floodlights", type: "refletores-de-1931", visible: true, state: { start: "apagados", end: "acesos (com apagão na versão 2)" } },
      { id: "signalMap", type: "mapa-esquemático-roma-rio", visible: true, state: { start: "ausente", end: "ruptura do sinal" } },
      { id: "rainClouds", type: "nuvens-de-chuva-no-mapa", visible: true, state: { start: "ausentes", end: "cruzam o mapa" } },
    ],
    animations: [
      lin("night.amount", 0, s(1.2), 0, 1, "inOut"),
      lin("signal.progress", W("s7", 14), W("s7", 14) + s(2), 0, 1, "linear"),
      lin("lights.on", W("s7", 14) + s(2), W("s7", 14) + s(2) + 6, 0, 1, "out"),
      lin("signal.break", W("s7", 20), W("s7", 20) + 12, 0, 1, "inOut"),
      lin("lights.on", W("s7", 26) - 6, W("s7", 26) - 2, 1, 0, "inOut"),
      lin("lights.on", W("s7", 26) - 2, W("s7", 26) + 4, 0, 1, "out"),
      lin("final.glow", W("s7", 26) + 4, end(6), 0, 1, "linear"),
    ],
    badges: [
      { text: "12 · 10 · 1931", variant: "info", appearAt: W("s7", 2), disappearAt: end(6) - 6 },
      { text: "VERSÃO 1: SINAL DE ROMA", variant: "positive", subtitle: "Marconi · 22h20 · via Coltano, Pisa", appearAt: W("s7", 14), disappearAt: W("s7", 20) - 2 },
      { text: "VERSÃO 2: ACESO NO RIO", variant: "warning", icon: "?", appearAt: W("s7", 20), disappearAt: end(6) - 4 },
    ],
    highlights: ["INAUGURAÇÃO", "12", "OUTUBRO", "1931", "LUZES", "RÁDIO", "ROMA", "OUTROS", "MAU", "TEMPO", "RIO"],
    captions: [
      { text: "Na inauguração,", from: W("s7", 0), to: W("s7", 2) },
      { text: "12 de outubro", from: W("s7", 2), to: W("s7", 5) },
      { text: "de 1931, as luzes", from: W("s7", 5), to: W("s7", 9) },
      { text: "teriam sido", from: W("s7", 9), to: W("s7", 11) },
      { text: "acesas por um", from: W("s7", 11), to: W("s7", 14) },
      { text: "sinal de rádio", from: W("s7", 14), to: W("s7", 17) },
      { text: "vindo de Roma.", from: W("s7", 17), to: W("s7", 20) },
      { text: "Outros dizem:", from: W("s7", 20), to: W("s7", 22) },
      { text: "mau tempo,", from: W("s7", 22), to: W("s7", 24) },
      { text: "e foi aceso", from: W("s7", 24), to: W("s7", 26) },
      { text: "no Rio.", from: W("s7", 26), to: end(6) },
    ],
    audioCues: [
      narration("s7", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("badge", W("s7", 2), 0.28), sfx("radio-beep", W("s7", 14), 0.3),
      sfx("radio-beep", W("s7", 14) + 20, 0.3), sfx("radio-beep", W("s7", 14) + 40, 0.3), sfx("badge", W("s7", 14), 0.28),
      sfx("power-hum", W("s7", 14) + s(2), 0.28), sfx("ding", W("s7", 14) + s(2) + 6, 0.24),
      sfx("thunder", W("s7", 20), 0.26), sfx("zap", W("s7", 20) + 6, 0.24), sfx("badge", W("s7", 20), 0.28),
      sfx("power-hum", W("s7", 26) - 2, 0.28), sfx("ding", W("s7", 26) + 4, 0.24),
    ],
  },
  // ---------------------------------------------------------------- 8 · hoje: 142 refletores LED; fecho
  {
    id: "scene-08-hoje",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "Hoje são 142 refletores de LED, controlados até por celular. Quase cem anos depois, o Cristo continua aceso. Agora você sabe como ele foi feito.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.nightLit), key(W("s8", 13), P.ledMid, "soft"), key(W("s8", 18), P.ledFar, "soft"), key(end(7), P.ledFar, "linear"),
      ],
    },
    objects: [
      { id: "night", type: "céu-noturno-e-luzes-da-cidade", visible: true, state: { start: "100 %", end: "100 %" } },
      OBJ.mountain, OBJ.plateau, OBJ.city,
      { id: "shell", type: "estátua-completa-iluminada", visible: true, state: { start: "iluminada", end: "brilho suave" } },
      { id: "ledRow", type: "fileira-de-refletores-led", visible: true, state: { start: "4 refletores de 1931", end: "refletores LED (esquemático)" } },
      { id: "phone", type: "ícone-de-smartphone", visible: true, state: { start: "ausente", end: "pulsa" } },
      { id: "summaryIcons", type: "6-ícones-resumo", visible: true, state: { start: "ocultos", end: "6 ✔" } },
    ],
    animations: [
      lin("led.count", W("s8", 2), W("s8", 2) + 20, 280, 142, "inOut", "count"),
      lin("phone.pulse", W("s8", 9), W("s8", 9) + 16, 0, 1, "inOut"),
      lin("phone.pulse", W("s8", 9) + 16, W("s8", 9) + 32, 1, 0, "inOut"),
      lin("lights.tint", W("s8", 9) + 8, W("s8", 9) + 16, 0, 1, "inOut"),
      lin("lights.tint", W("s8", 9) + 16, W("s8", 9) + 28, 1, 0, "inOut"),
      lin("final.glow", W("s8", 20), W("s8", 20) + 20, 0, 1, "inOut"),
      lin("summary.reveal", W("s8", 20), W("s8", 20) + 36, 0, 6, "linear", "count"),
      lin("fade", end(7) - 18, end(7), 0, 1, "linear"),
    ],
    badges: [
      { text: "142 REFLETORES LED", variant: "info", subtitle: "Eram 280 · −68% de consumo · 2022", appearAt: W("s8", 2), disappearAt: W("s8", 20) - 4 },
      { text: "CONTINUA ACESO", variant: "positive", size: "large", appearAt: W("s8", 17) },
    ],
    highlights: ["HOJE", "142", "REFLETORES", "LED", "CELULAR", "CEM", "ANOS", "CRISTO", "CONTINUA", "ACESO", "AGORA", "SABE", "FEITO"],
    captions: [
      { text: "Hoje são 142", from: W("s8", 0), to: W("s8", 3) },
      { text: "refletores", from: W("s8", 3), to: W("s8", 4) },
      { text: "de LED,", from: W("s8", 4), to: W("s8", 6) },
      { text: "controlados até", from: W("s8", 6), to: W("s8", 8) },
      { text: "por celular.", from: W("s8", 8), to: W("s8", 10) },
      { text: "Quase cem anos", from: W("s8", 10), to: W("s8", 13) },
      { text: "depois, o Cristo", from: W("s8", 13), to: W("s8", 16) },
      { text: "continua aceso.", from: W("s8", 16), to: W("s8", 18) },
      { text: "Agora você sabe", from: W("s8", 18), to: W("s8", 21) },
      { text: "como ele foi", from: W("s8", 21), to: W("s8", 24) },
      { text: "feito.", from: W("s8", 24), to: end(7) },
    ],
    audioCues: [
      narration("s8", "ready"), sfx("whoosh-soft", 0, 0.25), sfx("badge", W("s8", 2), 0.28), sfx("ding", W("s8", 9) + 8, 0.24),
      sfx("badge", W("s8", 17), 0.28), sfx("shimmer", W("s8", 20), 0.24), sfx("final", end(7) - 30, 0.3),
    ],
  },
];

// Verificação de integridade da timeline (executada ao importar): contígua, começa em 0, soma DURATION.
scenes.forEach((cur, i) => {
  const prev = scenes[i - 1];
  if (prev && prev.startFrame + prev.durationInFrames !== cur.startFrame) throw new Error(`Buraco/sobreposição entre ${prev.id} e ${cur.id}`);
});
const total = scenes.reduce((acc, cur) => acc + cur.durationInFrames, 0);
if (total !== VIDEO.durationInFrames || scenes[0].startFrame !== 0) throw new Error(`As cenas somam ${total} frames (esperado ${VIDEO.durationInFrames})`);

export const SCENES = scenes;
export const ALL_AUDIO_CUES = scenes.flatMap((sc) => sc.audioCues.map((c) => ({ ...c, at: c.at + sc.startFrame })));

/** Valor de uma trilha de animação (ex.: "head.split") no frame global. */
export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);

/** Cena ativa no frame global. */
export const sceneAt = (frame: number) => {
  for (let i = scenes.length - 1; i >= 0; i--) if (frame >= scenes[i].startFrame) return scenes[i];
  return scenes[0];
};
export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);
