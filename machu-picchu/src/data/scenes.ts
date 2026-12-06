// Scene plan — Machu Picchu (YouTube Shorts, 90 s, 1080×1920, 30 fps)
// Fase 1: roteiro aprovado vira este arquivo; na Fase 2 ele é copiado para
// src/data/scenes.ts do projeto Remotion (template remotion-problem-resolve-video)
// SEM tradução de tipos/dados. Pré-requisito na Fase 2: ajustar src/utils/timing.ts
// para SECONDS=90, VO_KEYS=["s1"…"s12"],
// PLANNED_SECONDS=[7, 7.5, 8, 7.5, 7.5, 7.5, 7.5, 8, 7, 7.5, 8, 7] (soma 90) e
// GAPS com 11 pausas de 0,55–0,65 s. Os cortes então vêm de SCENE_FRAMES
// (planejados antes do TTS, derivados da voz real depois).
//
// Frames de animações, badges, legendas, câmera e áudio são LOCAIS à cena;
// startFrame é global. Intervalos semiabertos [início, fim): somam 2700 frames.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { DURATION, FPS, HEIGHT, s, SCENE_FRAMES, voLocal, WIDTH, wordLocal, type VoKey } from "../utils/timing";

export type VideoConfig = {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  theme: string;
  language: string;
};

export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: DURATION, theme: "low-poly-3d", language: "pt-BR" };

/** negative = problema (✖ vermelho), positive = solução (✔ verde), info = termo/neutro, warning = pergunta/atenção. */
export type BadgeVariant = "positive" | "negative" | "info" | "warning";

/** Pose de passagem da câmera (a câmera interpola em coordenadas orbitais entre as chaves). */
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };

export type CameraPlan = {
  projection: "perspective" | "orthographic";
  movement: "dolly-in" | "dolly-out" | "vertical" | "orbit" | "tracking" | "split" | "hold";
  /** keys[0] é a pose inicial do plano; inclua uma chave no último frame para continuidade. */
  keys: CameraKey[];
};

/** Objeto persistente do sistema: ids estáveis entre cenas; `visible` controla a montagem. */
export type SceneObject = { id: string; type: string; visible: boolean; state?: { start: string; end: string } };

export type SceneBadge = {
  text: string;
  variant: BadgeVariant;
  appearAt: number;
  disappearAt?: number;
  subtitle?: string;
  /** Coluna central (padrão) ou metade esquerda/direita de uma tela dividida. */
  slot?: "center" | "left" | "right";
  icon?: "?";
  size?: "normal" | "large";
};

/** Legenda provisória (antes do TTS). Depois do alinhamento, as legendas vêm palavra a palavra de vo.json. */
export type CaptionBlock = { text: string; from: number; to: number };

export type AudioCue = {
  kind: "narration" | "sfx";
  /** Caminho em public/ (ex.: "audio/vo/s1.wav", "audio/sfx/whoosh.wav"). */
  src: string;
  at: number;
  volume: number;
  /** "planned" ainda não existe em disco e não é tocado; "ready" foi gerado/medido. */
  status: "ready" | "ready";
};

export type ScenePlan = {
  id: string;
  startFrame: number;
  durationInFrames: number;
  voKey: VoKey;
  narration: string;
  camera: CameraPlan;
  objects: SceneObject[];
  animations: TrackAnimation[];
  badges: SceneBadge[];
  /** Palavras-chave (MAIÚSCULAS, sem pontuação) coloridas na legenda. */
  highlights: string[];
  captions: CaptionBlock[];
  audioCues: AudioCue[];
};

const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;
const W = wordLocal;
const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const narration = (k: VoKey, status: AudioCue["status"]): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "ready" });

// Poses compartilhadas entre cenas (continuidade espacial: a última chave de uma
// cena é a primeira da seguinte). FOV 24° em 1080×1920: ~4516/distância px por
// unidade — assunto entre os badges (~262–470 px) e as legendas (~1360–1480 px).
const P = {
  wideFar: orbit([0, 1.2, 0], 56, 32, 20),
  postcard: orbit([0, 1.4, 0], 52, 18, 14),
  altitude: orbit([0, 2.2, -0.5], 30, 26, 16),
  altitudeEnd: orbit([0, 2.3, -0.5], 28, 24, 15),
  trailLow: orbit([-3.6, 0.9, 2.4], 17, 24, 14),
  trailHigh: orbit([-2.9, 1.9, 1.1], 13, 20, 12),
  quarry: orbit([-3.7, 0.8, 2.2], 12.5, 19, 12),
  quarryClose: orbit([-3.9, 0.9, 2.2], 11, 16, 10),
  transport: orbit([-2.6, 1.3, 1.8], 11, 22, 12),
  transportEnd: orbit([-1.2, 2.0, 1.2], 11, 20, 10),
  wall: orbit([1.5, 2, 2], 11, 15, 8),
  wallWide: orbit([1.2, 2, 1.5], 14, 24, 11),
  slope: orbit([0, 1, 0], 36, 20, 13),
  slopeHold: orbit([0, 1.2, 0], 34, 16, 12),
  terraces: orbit([0, 1.1, 1.6], 21, 20, 11),
  terracesHold: orbit([0, 1.25, 1.6], 18, 18, 10),
  city: orbit([0, 1.8, 0], 28, 24, 15),
  temple: orbit([1, 2.2, 1], 13, 18, 10),
  discovery: orbit([0, 1.4, 0], 32, 8, 12),
  discoveryEnd: orbit([0, 1.5, 0], 28, 14, 13),
  finalApproach: orbit([0, 1.3, 0], 44, 28, 17),
  final: orbit([0, 1.2, 0], 54, 36, 19),
};

export const scenes: ScenePlan[] = [
  {
    id: "scene-01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Você vê Machu Picchu no topo da montanha e pensa: como construíram uma cidade ali?",
    camera: { projection: "perspective", movement: "dolly-in", keys: [key(0, P.wideFar), key(end(0), P.postcard, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true },
      { id: "huayna", type: "pico-huayna-picchu", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "ausente", end: "emergindo no frame 0" } },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
      { id: "river", type: "rio-urubamba", visible: true },
      { id: "clouds", type: "nuvens-andinas", visible: true },
    ],
    animations: [
      { type: "spring", target: "city.build", startFrame: -3, endFrame: 45, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "mountain.reveal", startFrame: 0, endFrame: s(2.5), from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "COMO CONSTRUÍRAM ISTO AQUI?", variant: "warning", icon: "?", appearAt: W("s1", 9), disappearAt: end(0) - 6 }],
    highlights: ["MACHU", "PICCHU", "MONTANHA", "CIDADE"],
    captions: [{ text: "Você vê Machu Picchu no topo da montanha e pensa: como construíram uma cidade ali?", from: voLocal("s1"), to: end(0) }],
    audioCues: [narration("s1", "ready"), sfx("whoosh-soft", 0, 0.3), sfx("badge", W("s1", 9), 0.28)],
  },
  {
    id: "scene-02-altitude",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Só que não há estrada até lá: 2.430 metros de altitude, ar rarefeito e encostas íngremes nos Andes.",
    camera: { projection: "perspective", movement: "dolly-in", keys: [key(0, P.postcard), key(s(4.0), P.altitude), key(end(1), P.altitudeEnd, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true },
      { id: "huayna", type: "pico-huayna-picchu", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "emergindo", end: "construída (longe)" } },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
      { id: "river", type: "rio-urubamba", visible: true },
      { id: "clouds", type: "nuvens-andinas", visible: true, state: { start: "baixa e rala", end: "envolvendo a crista" } },
    ],
    animations: [
      { type: "interpolate", target: "clouds.opacity", startFrame: W("s2", 7), endFrame: W("s2", 7) + 30, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "SEM ESTRADA", variant: "negative", appearAt: W("s2", 4), disappearAt: W("s2", 11) - 3 },
      { text: "2.430 M DE ALTITUDE", variant: "info", appearAt: W("s2", 7), disappearAt: end(1) - 6 },
    ],
    highlights: ["ESTRADA", "ALTITUDE", "ANDES"],
    captions: [{ text: "Só que não há estrada até lá: 2.430 metros de altitude, ar rarefeito e encostas íngremes nos Andes.", from: voLocal("s2"), to: end(1) }],
    audioCues: [narration("s2", "ready"), sfx("badge", W("s2", 4), 0.28), sfx("whoosh", W("s2", 7), 0.22)],
  },
  {
    id: "scene-03-caminho-inca",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "Os incas resolveram o acesso: criaram o Caminho Inca, com escadas de pedra subindo a montanha passo a passo.",
    camera: { projection: "perspective", movement: "vertical", keys: [key(0, P.altitudeEnd), key(s(2.0), P.trailLow), key(end(2), P.trailHigh, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true },
      { id: "huayna", type: "pico-huayna-picchu", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "construída (destino no alto)", end: "construída" } },
      { id: "trail", type: "caminho-inca-com-escadas", visible: true, state: { start: "ausente", end: "construído até a cidade" } },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "trail.build", startFrame: W("s3", 5), endFrame: W("s3", 16), easing: "out", unit: "0-1" },
      { type: "interpolate", target: "trail.glow", startFrame: W("s3", 7), endFrame: W("s3", 7) + 12, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "CAMINHO INCA", variant: "positive", appearAt: W("s3", 7), disappearAt: end(2) - 6 }],
    highlights: ["ACESSO", "CAMINHO", "INCA", "ESCADAS", "PEDRA"],
    captions: [{ text: "Os incas resolveram o acesso: criaram o Caminho Inca, com escadas de pedra subindo a montanha passo a passo.", from: voLocal("s3"), to: end(2) }],
    audioCues: [narration("s3", "ready"), sfx("badge", W("s3", 7), 0.28), sfx("pop", W("s3", 5), 0.2)],
  },
  {
    id: "scene-04-sem-ferro",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "Mas como erguer casas e templos de pedra sem ferro, sem roda e sem animais de carga?",
    camera: { projection: "perspective", movement: "orbit", keys: [key(0, P.trailHigh), key(s(2.5), P.quarry), key(end(3), P.quarryClose, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "construída (ao fundo)", end: "construída" } },
      { id: "trail", type: "caminho-inca-com-escadas", visible: true, state: { start: "construído", end: "construído" } },
      { id: "quarry", type: "pedreira-de-granito", visible: true, state: { start: "fora de cena", end: "em primeiro plano" } },
      { id: "stones", type: "blocos-brutos-de-granito", visible: true, state: { start: "ausentes", end: "blocos enormes na pedreira" } },
      { id: "workers", type: "trabalhadores-incas-esquematicos", visible: true, state: { start: "parados junto aos blocos", end: "parados junto aos blocos" } },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
    ],
    animations: [
      { type: "spring", target: "stones.appear", startFrame: W("s4", 2), endFrame: W("s4", 2) + 42, from: 0, to: 1, damping: 10, unit: "0-1" },
    ],
    badges: [
      { text: "SEM FERRO, SEM RODA", variant: "warning", icon: "?", appearAt: W("s4", 1), disappearAt: W("s4", 13) - 3 },
      { text: "PEDRAS ENORMES", variant: "negative", appearAt: W("s4", 7), disappearAt: end(3) - 6 },
    ],
    highlights: ["FERRO", "RODA", "ANIMAIS", "CARGA"],
    captions: [{ text: "Mas como erguer casas e templos de pedra sem ferro, sem roda e sem animais de carga?", from: voLocal("s4"), to: end(3) }],
    audioCues: [narration("s4", "ready"), sfx("badge", W("s4", 1), 0.28), sfx("thud", W("s4", 2), 0.3)],
  },
  {
    id: "scene-05-corte-transporte",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "Cortavam o granito com martelos de pedra, bronze e areia — e arrastavam os blocos com cordas e alavancas.",
    camera: { projection: "perspective", movement: "tracking", keys: [key(0, P.quarryClose), key(s(2.5), P.transport), key(end(4), P.transportEnd, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "construída (destino)", end: "construída" } },
      { id: "trail", type: "caminho-inca-com-escadas", visible: true, state: { start: "construído", end: "construído" } },
      { id: "quarry", type: "pedreira-de-granito", visible: true, state: { start: "em primeiro plano", end: "ficando para trás" } },
      { id: "stones", type: "bloco-de-granito-em-transporte", visible: true, state: { start: "na pedreira", end: "perto da cidade" } },
      { id: "workers", type: "trabalhadores-incas-esquematicos", visible: true, state: { start: "empurrando o bloco", end: "empurrando o bloco" } },
      { id: "ropes", type: "cordas-e-alavancas", visible: true, state: { start: "em uso", end: "em uso" } },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "stones.move", startFrame: W("s5", 11), endFrame: end(4) - 12, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "workers.carry", startFrame: W("s5", 11), endFrame: end(4) - 12, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "ropes.highlight", startFrame: W("s5", 15), endFrame: W("s5", 15) + 12, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "GRANITO", variant: "info", appearAt: W("s5", 2), disappearAt: W("s5", 10) - 3 },
      { text: "CORTE + TRANSPORTE", variant: "positive", appearAt: W("s5", 11), disappearAt: end(4) - 6 },
    ],
    highlights: ["GRANITO", "MARTELOS", "BRONZE", "AREIA", "BLOCOS", "CORDAS", "ALAVANCAS"],
    captions: [{ text: "Cortavam o granito com martelos de pedra, bronze e areia — e arrastavam os blocos com cordas e alavancas.", from: voLocal("s5"), to: end(4) }],
    audioCues: [narration("s5", "ready"), sfx("badge", W("s5", 11), 0.28), sfx("rumble-soft", W("s5", 11), 0.26)],
  },
  {
    id: "scene-06-encaixe",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "Depois, ajustavam cada bloco até encaixar sem argamassa — um encaixe que cede um pouco nos tremores.",
    camera: { projection: "perspective", movement: "orbit", keys: [key(0, P.transportEnd), key(s(2.0), P.wall), key(end(5), P.wallWide, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "parede em montagem", end: "parede encaixada" } },
      { id: "temple", type: "templo-de-pedra", visible: true },
      { id: "stones", type: "blocos-do-encaixe", visible: true, state: { start: "soltos junto à parede", end: "encaixados sem argamassa" } },
      { id: "workers", type: "trabalhadores-incas-esquematicos", visible: true, state: { start: "ajustando blocos", end: "ajustando blocos" } },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "stones.fit", startFrame: W("s6", 5), endFrame: s(6.0), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "wall.glow", startFrame: W("s6", 13), endFrame: W("s6", 13) + 14, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "wall.flex", startFrame: W("s6", 14), endFrame: W("s6", 14) + 18, from: 0, to: 1, easing: "soft", unit: "0-1" },
    ],
    badges: [{ text: "ENCAIXE SEM ARGAMASSA", variant: "positive", appearAt: W("s6", 5), disappearAt: end(5) - 6 }],
    highlights: ["BLOCO", "ENCAIXAR", "ARGAMASSA", "TREMORES"],
    captions: [{ text: "Depois, ajustavam cada bloco até encaixar sem argamassa — um encaixe que cede um pouco nos tremores.", from: voLocal("s6"), to: end(5) }],
    audioCues: [narration("s6", "ready"), sfx("clunk", W("s6", 5), 0.3), sfx("shimmer", W("s6", 13), 0.22)],
  },
  {
    id: "scene-07-chuva",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Mas cidade na encosta tem outro problema: a chuva lava o solo e a montanha pode desmoronar.",
    camera: { projection: "perspective", movement: "dolly-out", keys: [key(0, P.wallWide), key(s(3.0), P.slope), key(end(6), P.slopeHold, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true, state: { start: "encosta nua", end: "encosta sofrendo erosão" } },
      { id: "huayna", type: "pico-huayna-picchu", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "construída (no alto)", end: "construída" } },
      { id: "rain", type: "chuva-andina", visible: true, state: { start: "ausente", end: "caindo sobre a encosta" } },
      { id: "clouds", type: "nuvens-andinas", visible: true, state: { start: "claras", end: "escuras" } },
      { id: "erosion", type: "solo-escorrendo-e-deslizamento", visible: true, state: { start: "solo firme", end: "solo escorrendo, deslizamento esquemático" } },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "rain.intensity", startFrame: W("s7", 8), endFrame: W("s7", 8) + 20, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "clouds.dark", startFrame: W("s7", 8), endFrame: W("s7", 8) + 24, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "erosion.slide", startFrame: W("s7", 11), endFrame: s(6.5), from: 0, to: 1, easing: "linear", unit: "0-1" },
    ],
    badges: [{ text: "CHUVA LAVA O SOLO", variant: "negative", appearAt: W("s7", 8), disappearAt: end(6) - 6 }],
    highlights: ["ENCOSTA", "PROBLEMA", "CHUVA", "SOLO", "DESMORONAR"],
    captions: [{ text: "Mas cidade na encosta tem outro problema: a chuva lava o solo e a montanha pode desmoronar.", from: voLocal("s7"), to: end(6) }],
    audioCues: [narration("s7", "ready"), sfx("rain", W("s7", 8), 0.3), sfx("rumble-soft", W("s7", 11), 0.28)],
  },
  {
    id: "scene-08-terracos",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "Por isso fizeram terraços com muros de contenção e drenagem, que seguram a encosta e escoam a chuva.",
    camera: { projection: "perspective", movement: "dolly-in", keys: [key(0, P.slopeHold), key(s(2.5), P.terraces), key(end(7), P.terracesHold, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true, state: { start: "encosta nua e molhada", end: "encosta contida pelos terraços" } },
      { id: "huayna", type: "pico-huayna-picchu", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "construída (no alto)", end: "construída" } },
      { id: "terraces", type: "terraços-com-muros-de-contencao", visible: true, state: { start: "ausentes", end: "construídos degrau a degrau" } },
      { id: "drainage", type: "canais-de-drenagem", visible: true, state: { start: "sem destaque", end: "escoando a chuva" } },
      { id: "rain", type: "chuva-andina", visible: true, state: { start: "caindo", end: "diminuindo" } },
      { id: "clouds", type: "nuvens-andinas", visible: true },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "terraces.build", startFrame: W("s8", 3), endFrame: W("s8", 10), easing: "out", unit: "0-1" },
      { type: "interpolate", target: "drainage.glow", startFrame: W("s8", 9), endFrame: W("s8", 9) + 16, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "rain.intensity", startFrame: W("s8", 15), endFrame: end(7) - 8, from: 1, to: 0, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "TERRAÇOS", variant: "positive", appearAt: W("s8", 3), disappearAt: W("s8", 10) - 3 },
      { text: "CONTENÇÃO + DRENAGEM", variant: "info", appearAt: W("s8", 7), disappearAt: end(7) - 6 },
    ],
    highlights: ["TERRAÇOS", "CONTENÇÃO", "DRENAGEM", "ENCOSTA", "CHUVA"],
    captions: [{ text: "Por isso fizeram terraços com muros de contenção e drenagem, que seguram a encosta e escoam a chuva.", from: voLocal("s8"), to: end(7) }],
    audioCues: [narration("s8", "ready"), sfx("badge", W("s8", 3), 0.28), sfx("flow", W("s8", 9), 0.24)],
  },
  {
    id: "scene-09-pachacuti",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    voKey: "s9",
    narration: "Por volta de 1450, Pachacuti, imperador inca, mandou construir tudo como refúgio real — não só fortaleza.",
    camera: { projection: "perspective", movement: "dolly-out", keys: [key(0, P.terracesHold), key(s(2.5), P.city), key(end(8), P.temple, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true },
      { id: "huayna", type: "pico-huayna-picchu", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "construída", end: "construída (em destaque)" } },
      { id: "temple", type: "templo-de-pedra", visible: true, state: { start: "apagado", end: "em destaque" } },
      { id: "terraces", type: "terraços-com-muros-de-contencao", visible: true, state: { start: "construídos", end: "construídos" } },
      { id: "trail", type: "caminho-inca-com-escadas", visible: true, state: { start: "construído", end: "construído" } },
      { id: "river", type: "rio-urubamba", visible: true },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "city.highlight", startFrame: W("s9", 8), endFrame: W("s9", 8) + 14, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "temple.glow", startFrame: W("s9", 11), endFrame: W("s9", 11) + 16, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "PACHACUTI · c.1450", variant: "info", appearAt: W("s9", 4), disappearAt: W("s9", 10) - 3 },
      { text: "REFÚGIO REAL", variant: "positive", appearAt: W("s9", 11), disappearAt: end(8) - 6 },
    ],
    highlights: ["PACHACUTI", "IMPERADOR", "REFÚGIO", "REAL", "FORTALEZA"],
    captions: [{ text: "Por volta de 1450, Pachacuti, imperador inca, mandou construir tudo como refúgio real — não só fortaleza.", from: voLocal("s9"), to: end(8) }],
    audioCues: [narration("s9", "ready"), sfx("badge", W("s9", 4), 0.28), sfx("glow", W("s9", 11), 0.22)],
  },
  {
    id: "scene-10-1911",
    startFrame: sc(9).from,
    durationInFrames: sc(9).durationInFrames,
    voKey: "s10",
    narration: "Os espanhóis nunca a conquistaram. Em 1911, Hiram Bingham a revelou ao mundo, guiado por moradores locais.",
    camera: { projection: "perspective", movement: "orbit", keys: [key(0, P.temple), key(s(3.0), P.discovery), key(end(9), P.discoveryEnd, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true },
      { id: "huayna", type: "pico-huayna-picchu", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "construída (em destaque)", end: "revelada" } },
      { id: "temple", type: "templo-de-pedra", visible: true },
      { id: "terraces", type: "terraços-com-muros-de-contencao", visible: true, state: { start: "construídos", end: "construídos" } },
      { id: "trail", type: "caminho-inca-com-escadas", visible: true, state: { start: "construído", end: "construído" } },
      { id: "fog", type: "nevoa-de-montanha", visible: true, state: { start: "densa sobre as ruínas", end: "dissipada" } },
      { id: "vegetation", type: "floresta-de-montanha", visible: true, state: { start: "fechada sobre as ruínas", end: "clareando ao redor da cidade" } },
      { id: "bingham", type: "explorador-esquematico", visible: true, state: { start: "subindo o caminho", end: "chegando à cidade" } },
      { id: "guide", type: "morador-local-esquematico", visible: true, state: { start: "guiando no caminho", end: "guiando no caminho" } },
    ],
    animations: [
      { type: "interpolate", target: "fog.opacity", startFrame: W("s10", 6), endFrame: W("s10", 6) + 36, from: 1, to: 0, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "vegetation.clear", startFrame: W("s10", 10), endFrame: s(6.2), from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "NUNCA CONQUISTADA?", variant: "warning", icon: "?", appearAt: W("s10", 4), disappearAt: W("s10", 9) - 3 },
      { text: "1911 · BINGHAM", variant: "info", appearAt: W("s10", 8), disappearAt: end(9) - 6 },
    ],
    highlights: ["ESPANHÓIS", "CONQUISTARAM", "BINGHAM", "MUNDO", "MORADORES"],
    captions: [{ text: "Os espanhóis nunca a conquistaram. Em 1911, Hiram Bingham a revelou ao mundo, guiado por moradores locais.", from: voLocal("s10"), to: end(9) }],
    audioCues: [narration("s10", "ready"), sfx("whoosh", W("s10", 6), 0.24), sfx("badge", W("s10", 8), 0.28)],
  },
  {
    id: "scene-11-unesco",
    startFrame: sc(10).from,
    durationInFrames: sc(10).durationInFrames,
    voKey: "s11",
    narration: "Hoje é Patrimônio Mundial da UNESCO, desde 1983. Por isso visitas são limitadas: proteger a cidade é essencial.",
    camera: { projection: "perspective", movement: "dolly-out", keys: [key(0, P.discoveryEnd), key(s(3.0), P.city), key(end(10), P.finalApproach, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true },
      { id: "huayna", type: "pico-huayna-picchu", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "revelada", end: "protegida" } },
      { id: "temple", type: "templo-de-pedra", visible: true },
      { id: "terraces", type: "terraços-com-muros-de-contencao", visible: true, state: { start: "construídos", end: "construídos" } },
      { id: "trail", type: "caminho-inca-com-escadas", visible: true, state: { start: "construído", end: "construído" } },
      { id: "visitors", type: "visitantes-na-entrada", visible: true, state: { start: "ausentes", end: "fila pequena e contida na entrada" } },
      { id: "llamas", type: "lhamas-nos-terracos", visible: true, state: { start: "ausentes", end: "pastando nos terraços" } },
      { id: "river", type: "rio-urubamba", visible: true },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "visitors.glow", startFrame: W("s11", 12), endFrame: W("s11", 12) + 14, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "llamas.appear", startFrame: W("s11", 13), endFrame: W("s11", 13) + 36, from: 0, to: 1, damping: 11, unit: "0-1" },
    ],
    badges: [
      { text: "PATRIMÔNIO UNESCO · 1983", variant: "info", appearAt: W("s11", 5), disappearAt: W("s11", 11) - 3 },
      { text: "VISITAS LIMITADAS", variant: "warning", appearAt: W("s11", 12), disappearAt: end(10) - 6 },
    ],
    highlights: ["PATRIMÔNIO", "MUNDIAL", "UNESCO", "VISITAS", "LIMITADAS"],
    captions: [{ text: "Hoje é Patrimônio Mundial da UNESCO, desde 1983. Por isso visitas são limitadas: proteger a cidade é essencial.", from: voLocal("s11"), to: end(10) }],
    audioCues: [narration("s11", "ready"), sfx("badge", W("s11", 5), 0.28), sfx("ding", W("s11", 12), 0.24)],
  },
  {
    id: "scene-12-final",
    startFrame: sc(11).from,
    durationInFrames: sc(11).durationInFrames,
    voKey: "s12",
    narration: "Pronto: agora você entende como Machu Picchu ficou de pé — engenharia inca em equilíbrio com a montanha.",
    camera: { projection: "perspective", movement: "orbit", keys: [key(0, P.finalApproach), key(end(11), P.final, "soft")] },
    objects: [
      { id: "mountain", type: "montanha-andina", visible: true },
      { id: "huayna", type: "pico-huayna-picchu", visible: true },
      { id: "city", type: "cidade-de-granito", visible: true, state: { start: "protegida", end: "de pé, sistema completo" } },
      { id: "temple", type: "templo-de-pedra", visible: true },
      { id: "terraces", type: "terraços-com-muros-de-contencao", visible: true, state: { start: "construídos", end: "construídos" } },
      { id: "trail", type: "caminho-inca-com-escadas", visible: true, state: { start: "construído", end: "construído" } },
      { id: "river", type: "rio-urubamba", visible: true },
      { id: "llamas", type: "lhamas-nos-terracos", visible: true },
      { id: "vegetation", type: "floresta-de-montanha", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "final.glow", startFrame: W("s12", 10), endFrame: W("s12", 10) + 18, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "final.labels", startFrame: W("s12", 6), endFrame: W("s12", 6) + 42, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "fade", startFrame: end(11) - 18, endFrame: end(11), from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [{ text: "MACHU PICCHU", variant: "positive", size: "large", subtitle: "Engenharia inca nos Andes", appearAt: W("s12", 6), disappearAt: end(11) }],
    highlights: ["ENTENDE", "PICCHU", "ENGENHARIA", "INCA", "EQUILÍBRIO", "MONTANHA"],
    captions: [{ text: "Pronto: agora você entende como Machu Picchu ficou de pé — engenharia inca em equilíbrio com a montanha.", from: voLocal("s12"), to: end(11) }],
    audioCues: [narration("s12", "ready"), sfx("badge", W("s12", 6), 0.28), sfx("final", W("s12", 10), 0.3)],
  },
];

/** Valor de uma trilha de animação (ex.: "stones.fit") no frame global. */
export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);

/** Cena ativa no frame global. */
export const sceneAt = (frame: number) => {
  for (let i = scenes.length - 1; i >= 0; i--) {
    if (frame >= scenes[i].startFrame) return scenes[i];
  }
  return scenes[0];
};

export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);

// Verificação de integridade da timeline (executada ao importar): contígua, começa em 0, soma DURATION.
scenes.forEach((cur, i) => {
  const prev = scenes[i - 1];
  if (prev && prev.startFrame + prev.durationInFrames !== cur.startFrame) {
    throw new Error(`Buraco/sobreposição entre ${prev.id} e ${cur.id}`);
  }
});
const total = scenes.reduce((acc, cur) => acc + cur.durationInFrames, 0);
if (total !== DURATION || scenes[0].startFrame !== 0) {
  throw new Error(`As cenas somam ${total} frames (esperado ${DURATION})`);
}
