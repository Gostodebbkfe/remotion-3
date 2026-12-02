// Contrato de dados da Fase 1: Cristo Redentor (90 s, 1080x1920, 30 fps = 2700 frames).
// Na Fase 2, este arquivo se torna `src/data/scenes.ts` (conectado a `utils/animation.ts` e `utils/timing.ts`).
// Todos os frames dentro das cenas (camera, animations, badges, captions, audioCues) são LOCAIS à cena;
// `startFrame` é GLOBAL e semiaberto [startFrame, startFrame + durationInFrames).

export type Vec3 = [number, number, number];
export type EaseName = "linear" | "inOut" | "out" | "in" | "soft";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SECONDS = 90;
export const DURATION = SECONDS * FPS; // 2700 frames

export const VO_KEYS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9"] as const;
export type VoKey = (typeof VO_KEYS)[number];

/** Durações planejadas antes do TTS (somam exatamente 90 s = 2700 frames). */
export const PLANNED_SECONDS: readonly number[] = [7.5, 8.0, 8.0, 10.0, 10.0, 11.0, 11.0, 11.5, 13.0];

const f = (seconds: number) => Math.round(seconds * FPS);
const s = (seconds: number) => Math.round(seconds * FPS);

/** Converte coordenadas orbitais (alvo, distância, azimute°, elevação°) em posição 3D determinística. */
const orbit = (target: Vec3, distance: number, azimuthDeg: number, elevationDeg: number): { position: Vec3; target: Vec3 } => {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const cosEl = Math.cos(el);
  return {
    target,
    position: [
      Number((target[0] + distance * cosEl * Math.sin(az)).toFixed(3)),
      Number((target[1] + distance * Math.sin(el)).toFixed(3)),
      Number((target[2] + distance * cosEl * Math.cos(az)).toFixed(3)),
    ],
  };
};

export const SCENE_FRAMES = VO_KEYS.map((_, i) => {
  const from = f(PLANNED_SECONDS.slice(0, i).reduce((a, b) => a + b, 0));
  const to = i < VO_KEYS.length - 1 ? f(PLANNED_SECONDS.slice(0, i + 1).reduce((a, b) => a + b, 0)) : DURATION;
  return { from, durationInFrames: to - from };
});

export type VideoConfig = {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  theme: string;
  language: string;
};

export const VIDEO: VideoConfig = {
  width: WIDTH,
  height: HEIGHT,
  fps: FPS,
  durationInFrames: DURATION,
  theme: "low-poly-3d-corcovado",
  language: "pt-BR",
};

export type BadgeVariant = "positive" | "negative" | "info" | "warning";

export type CameraKey = {
  at: number;
  position: Vec3;
  target: Vec3;
  zoom?: number;
  easing?: EaseName;
};

export type CameraPlan = {
  projection: "perspective" | "orthographic";
  movement: "dolly-in" | "dolly-out" | "vertical" | "orbit" | "tracking" | "split" | "hold";
  keys: CameraKey[];
};

export type SceneObject = {
  id: string;
  type: string;
  visible: boolean;
  state?: { start: string; end: string };
};

export type TrackAnimation = {
  type: "interpolate" | "spring";
  target: string;
  startFrame: number;
  endFrame: number;
  from?: number;
  to?: number;
  easing?: EaseName;
  damping?: number;
  unit?: "u3d" | "px" | "deg" | "rad" | "0-1";
};

export type SceneBadge = {
  text: string;
  variant: BadgeVariant;
  appearAt: number;
  disappearAt?: number;
  subtitle?: string;
  slot?: "center" | "left" | "right";
  icon?: "?";
  size?: "normal" | "large";
};

export type CaptionBlock = { text: string; from: number; to: number };

export type AudioCue = {
  kind: "narration" | "sfx";
  src: string;
  at: number;
  volume: number;
  status: "planned" | "ready";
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
  highlights: string[];
  captions: CaptionBlock[];
  audioCues: AudioCue[];
};

const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;
const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({
  at,
  ...pose,
  easing,
});
const narration = (k: VoKey): AudioCue => ({
  kind: "narration",
  src: `audio/vo/${k}.wav`,
  at: s(0.25),
  volume: 1,
  status: "planned",
});
const sfx = (name: string, at: number, volume: number): AudioCue => ({
  kind: "sfx",
  src: `audio/sfx/${name}.wav`,
  at,
  volume,
  status: "planned",
});

// Poses compartilhadas entre os cortes das cenas para continuidade espacial perfeita (keys[last] === next.keys[0]).
const P = {
  s1Start: orbit([0, 1.2, 0], 26, 32, 20),
  s1End: orbit([0, 1.4, 0], 17, 22, 16),
  s2Mid: orbit([-1.2, -0.8, 0.5], 23, -24, 18),
  s2End: orbit([0, 0.9, 0.2], 15, -10, 14),
  s3End: orbit([0, 0.6, 0.3], 12, 14, 6),
  s4End: orbit([0, 3.6, 0], 16, 20, 10),
  s5End: orbit([0, 4.3, 0], 13.5, 8, 4),
  s6Mid: orbit([0.4, 4.1, 0.4], 6.8, -16, 8),
  s6End: orbit([0, 3.5, 0], 12, -12, 10),
  s7End: orbit([0, 2.8, 0], 18, 24, 12),
  s8End: orbit([0, 3.4, 0], 14, -28, 15),
  s9End: orbit([0, 2.5, 0], 34, 32, 22),
};

export const scenes: ScenePlan[] = [
  // CENA 1: 00:00:00 - 00:07:15 (0 - 225)
  {
    id: "scene-01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration:
      "Você quer erguer uma estátua gigante no topo de um penhasco de setecentos metros. Mas, se ela for de pedra maciça, pesa demais e racha na primeira ventania.",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [
        key(0, P.s1Start),
        key(s(4.0), orbit([0, 1.5, 0], 20, 26, 18), "soft"),
        key(end(0), P.s1End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true, state: { start: "surgindo", end: "exposto ao vento" } },
      { id: "clouds", type: "nuvens-baixas", visible: true },
      { id: "solidStatueDummy", type: "estatua-macica-teste", visible: true, state: { start: "pousa no pico", end: "racha e desaparece" } },
      { id: "windStreams", type: "particulas-vento", visible: true, state: { start: "calmo", end: "ventania" } },
    ],
    animations: [
      { type: "spring", target: "corcovado.scale", startFrame: 0, endFrame: 32, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "spring", target: "dummy.drop", startFrame: 24, endFrame: 60, from: 0, to: 1, damping: 9, unit: "0-1" },
      { type: "interpolate", target: "wind.intensity", startFrame: 115, endFrame: 155, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "dummy.crack", startFrame: 145, endFrame: 195, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "dummy.tilt", startFrame: 145, endFrame: 195, from: 0, to: 6, easing: "out", unit: "deg" },
      { type: "interpolate", target: "dummy.fade", startFrame: 200, endFrame: 222, from: 1, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "ESTÁTUA NO PENHASCO?", variant: "warning", icon: "?", appearAt: 18, disappearAt: 120 },
      { text: "PEDRA MACIÇA = PESO + RACHADURAS", variant: "negative", appearAt: 126, disappearAt: 218 },
    ],
    highlights: ["GIGANTE", "PENHASCO", "MACIÇA", "RACHA", "VENTANIA"],
    captions: [
      { text: "Você quer erguer uma estátua gigante", from: 8, to: 75 },
      { text: "no topo de um penhasco de 700 metros.", from: 75, to: 125 },
      { text: "Mas, se ela for de pedra maciça,", from: 125, to: 168 },
      { text: "pesa demais e racha na primeira ventania.", from: 168, to: 220 },
    ],
    audioCues: [
      narration("s1"),
      sfx("whoosh-soft", 0, 0.32),
      sfx("thud", 36, 0.34),
      sfx("wind-gust", 115, 0.28),
      sfx("crack", 148, 0.35),
      sfx("badge", 126, 0.26),
    ],
  },

  // CENA 2: 00:07:15 - 00:15:15 (225 - 465)
  {
    id: "scene-02-logistica-trem",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration:
      "E pior: lá em cima mal cabe um canteiro de obras e caminhão não sobe. Então você usa o trenzinho de cremalheira na encosta para levar cimento, aço e operários.",
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [
        key(0, P.s1End),
        key(s(2.6), P.s2Mid, "inOut"),
        key(end(1), P.s2End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "clouds", type: "nuvens-baixas", visible: true },
      { id: "steepSlopeMarker", type: "alerta-inclinacao", visible: true, state: { start: "visivel", end: "oculto" } },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true, state: { start: "instalando", end: "ativo" } },
      { id: "cargoTrain", type: "vagao-carga", visible: true, state: { start: "base da encosta", end: "chega ao topo" } },
      { id: "workDepot", type: "canteiro-topo", visible: true, state: { start: "ausente", end: "montado" } },
    ],
    animations: [
      { type: "interpolate", target: "wind.intensity", startFrame: 0, endFrame: 30, from: 1, to: 0.2, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "slope.alert", startFrame: 12, endFrame: 45, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "slope.alert", startFrame: 85, endFrame: 105, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "railway.build", startFrame: 95, endFrame: 135, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "train.climb", startFrame: 115, endFrame: 220, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "spring", target: "depot.scale", startFrame: 195, endFrame: 232, from: 0, to: 1, damping: 11, unit: "0-1" },
    ],
    badges: [
      { text: "SEM ACESSO NO TOPO", variant: "negative", appearAt: 15, disappearAt: 98 },
      { text: "TREM DE CREMALHEIRA", variant: "positive", subtitle: "Transporte pela encosta", appearAt: 104, disappearAt: 234 },
    ],
    highlights: ["CANTEIRO", "CAMINHÃO", "TRENZINHO", "CREMALHEIRA", "CIMENTO", "AÇO"],
    captions: [
      { text: "E pior: lá em cima mal cabe um canteiro", from: 8, to: 65 },
      { text: "e caminhão não sobe.", from: 65, to: 102 },
      { text: "Então você usa o trenzinho de cremalheira", from: 102, to: 168 },
      { text: "para levar cimento, aço e operários.", from: 168, to: 234 },
    ],
    audioCues: [
      narration("s2"),
      sfx("badge", 15, 0.25),
      sfx("train-chug", 115, 0.3),
      sfx("badge", 104, 0.28),
    ],
  },

  // CENA 3: 00:15:15 - 00:23:15 (465 - 705)
  {
    id: "scene-03-fundacao-granito",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration:
      "Só que no pico quase não tem terra para cavar fundação. Por isso, você ancora um pedestal de oito metros direto na rocha de granito do morro.",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [
        key(0, P.s2End),
        key(s(3.2), orbit([0, 0.5, 0.3], 13, 8, 8), "inOut"),
        key(end(2), P.s3End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito-corte", visible: true, state: { start: "inteiro", end: "corte transversal" } },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true },
      { id: "anchorRods", type: "chumbadores-aco", visible: true, state: { start: "ausentes", end: "cravados no granito" } },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true, state: { start: "ausente", end: "erguido (8 m)" } },
      { id: "loadArrows", type: "setas-carga-estrutural", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "rock.cutaway", startFrame: 15, endFrame: 50, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "anchors.drive", startFrame: 95, endFrame: 145, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "pedestal.rise", startFrame: 130, endFrame: 195, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "loadArrows.opacity", startFrame: 180, endFrame: 215, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "SEM SOLO PARA ESTACAS", variant: "negative", appearAt: 14, disappearAt: 95 },
      { text: "FUNDAÇÃO DIRETA NO GRANITO", variant: "positive", subtitle: "Pedestal de 8 m ancorado", appearAt: 102, disappearAt: 234 },
    ],
    highlights: ["TERRA", "FUNDAÇÃO", "PEDESTAL", "OITO", "ROCHA", "GRANITO"],
    captions: [
      { text: "Só que no pico quase não tem terra", from: 8, to: 62 },
      { text: "para cavar fundação.", from: 62, to: 98 },
      { text: "Por isso, você ancora um pedestal de 8 m", from: 98, to: 168 },
      { text: "direto na rocha de granito do morro.", from: 168, to: 234 },
    ],
    audioCues: [
      narration("s3"),
      sfx("drill-rock", 95, 0.28),
      sfx("thud", 132, 0.32),
      sfx("badge", 102, 0.28),
    ],
  },

  // CENA 4: 00:23:15 - 00:33:15 (705 - 1005)
  {
    id: "scene-04-esqueleto-concreto",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration:
      "Agora, como levantar trinta metros de altura sem esmagar a base? Você troca o bloco maciço por um esqueleto oco de concreto armado, com quatro pilares e doze andares internos.",
    camera: {
      projection: "perspective",
      movement: "vertical",
      keys: [
        key(0, P.s3End),
        key(s(4.0), orbit([0, 2.4, 0], 15, 18, 9), "inOut"),
        key(end(3), P.s4End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "fourPillars", type: "quatro-pilares-concreto", visible: true, state: { start: "base", end: "30 m erguidos" } },
      { id: "twelveDecks", type: "doze-platos-escadas", visible: true, state: { start: "0 niveis", end: "12 niveis + coracao" } },
      { id: "tunicShell", type: "casca-tunica-raio-x", visible: true, state: { start: "invisivel", end: "raio-x 32%" } },
    ],
    animations: [
      { type: "interpolate", target: "rock.cutaway", startFrame: 0, endFrame: 35, from: 1, to: 0.25, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "loadArrows.opacity", startFrame: 0, endFrame: 25, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "pillars.grow", startFrame: 90, endFrame: 185, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "decks.reveal", startFrame: 115, endFrame: 215, from: 0, to: 12, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "tunic.xray", startFrame: 195, endFrame: 255, from: 0, to: 0.32, easing: "soft", unit: "0-1" },
    ],
    badges: [
      { text: "30 METROS SEM ESMAGAR A BASE?", variant: "warning", icon: "?", appearAt: 12, disappearAt: 92 },
      { text: "CONCRETO ARMADO OCO", variant: "positive", subtitle: "4 pilares + 12 platôs internos", appearAt: 98, disappearAt: 292 },
    ],
    highlights: ["TRINTA", "ESQUELETO", "OCO", "CONCRETO", "ARMADO", "QUATRO", "DOZE"],
    captions: [
      { text: "Agora, como levantar 30 metros de altura", from: 8, to: 65 },
      { text: "sem esmagar a base?", from: 65, to: 96 },
      { text: "Você troca o bloco maciço por um esqueleto oco", from: 96, to: 185 },
      { text: "de concreto armado: 4 pilares e 12 andares.", from: 185, to: 292 },
    ],
    audioCues: [
      narration("s4"),
      sfx("riser-build", 90, 0.28),
      sfx("badge", 98, 0.28),
    ],
  },

  // CENA 5: 00:33:15 - 00:43:15 (1005 - 1305)
  {
    id: "scene-05-bracos-balanco",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration:
      "Mas os braços abertos medem vinte e oito metros e funcionam como duas asas puxando tudo no vento! Então uma viga-treliça atravessa de ombro a ombro, equilibrando um braço no outro.",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [
        key(0, P.s4End),
        key(s(3.5), orbit([0, 4.3, 0], 14.5, 12, 6), "inOut"),
        key(end(4), P.s5End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "fourPillars", type: "quatro-pilares-concreto", visible: true },
      { id: "twelveDecks", type: "doze-platos-escadas", visible: true },
      { id: "tunicShell", type: "casca-tunica-raio-x", visible: true },
      { id: "armCantileverTruss", type: "viga-trelica-28m", visible: true, state: { start: "ausente", end: "travada ombro a ombro" } },
      { id: "sculptedHeadAndHands", type: "cabeca-maos-moldadas", visible: true, state: { start: "ausentes", end: "instaladas" } },
      { id: "torsionArrows", type: "setas-vento-equilibrio", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "wind.intensity", startFrame: 15, endFrame: 65, from: 0.2, to: 0.9, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "windTorque.show", startFrame: 20, endFrame: 75, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "windTorque.show", startFrame: 140, endFrame: 165, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "spring", target: "armTruss.extend", startFrame: 135, endFrame: 205, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "spring", target: "headHands.mount", startFrame: 195, endFrame: 255, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "balanceArrows.glow", startFrame: 210, endFrame: 265, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "BRAÇOS DE 28 m = ALAVANCA NO VENTO", variant: "negative", appearAt: 18, disappearAt: 132 },
      { text: "VIGA-TRELIÇA EM BALANÇO", variant: "positive", subtitle: "Um braço contrabalança o outro", appearAt: 138, disappearAt: 292 },
    ],
    highlights: ["BRAÇOS", "VINTE", "OITO", "VENTO", "TRELIÇA", "EQUILIBRANDO"],
    captions: [
      { text: "Mas os braços abertos medem 28 metros", from: 8, to: 72 },
      { text: "e puxam tudo como asas no vento!", from: 72, to: 134 },
      { text: "Então uma viga-treliça vai de ombro a ombro,", from: 134, to: 215 },
      { text: "equilibrando um braço no outro.", from: 215, to: 292 },
    ],
    audioCues: [
      narration("s5"),
      sfx("wind-gust", 20, 0.3),
      sfx("riser-build", 135, 0.3),
      sfx("badge", 138, 0.28),
    ],
  },

  // CENA 6: 00:43:15 - 00:54:15 (1305 - 1635)
  {
    id: "scene-06-pedra-sabao",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration:
      "Só que o sol forte e a chuva ácida fariam o concreto nu trincar todo por fora. A saída é cobrir o corpo inteiro com milhões de triângulos de pedra-sabão: ela repele a água e não dilata até quebrar.",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [
        key(0, P.s5End),
        key(s(4.2), P.s6Mid, "inOut"),
        key(end(5), P.s6End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "tunicShell", type: "casca-concreto", visible: true, state: { start: "concreto exposto", end: "coberto" } },
      { id: "soapstoneMosaic", type: "mosaico-pedra-sabao", visible: true, state: { start: "0%", end: "100% revestido" } },
      { id: "zoomCalloutTile", type: "lupa-pastilhas-triangulares", visible: true, state: { start: "fechada", end: "detalhe malha" } },
    ],
    animations: [
      { type: "interpolate", target: "wind.intensity", startFrame: 0, endFrame: 30, from: 0.9, to: 0.15, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "balanceArrows.glow", startFrame: 0, endFrame: 25, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "heat.stress", startFrame: 20, endFrame: 85, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "heat.stress", startFrame: 125, endFrame: 150, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "tunic.xray", startFrame: 135, endFrame: 195, from: 0.32, to: 0, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "mosaic.cover", startFrame: 130, endFrame: 260, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "spring", target: "tileCallout.scale", startFrame: 150, endFrame: 195, from: 0, to: 1, damping: 10, unit: "0-1" },
      { type: "interpolate", target: "tileCallout.scale", startFrame: 295, endFrame: 320, from: 1, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "SOL E CHUVA TRINCAM O CONCRETO", variant: "negative", appearAt: 16, disappearAt: 124 },
      { text: "MOSAICO DE PEDRA-SABÃO", variant: "positive", subtitle: "Impermeável + juntas absorvem dilatação", appearAt: 130, disappearAt: 322 },
    ],
    highlights: ["SOL", "CHUVA", "TRINCAR", "TRIÂNGULOS", "PEDRA-SABÃO", "DILATA"],
    captions: [
      { text: "Só que o sol forte e a chuva ácida", from: 8, to: 68 },
      { text: "fariam o concreto nu trincar por fora.", from: 68, to: 126 },
      { text: "A saída: milhões de triângulos de pedra-sabão,", from: 126, to: 230 },
      { text: "que repelem a água e não quebram no calor.", from: 230, to: 322 },
    ],
    audioCues: [
      narration("s6"),
      sfx("crack", 45, 0.24),
      sfx("tile-shimmer", 130, 0.3),
      sfx("badge", 130, 0.28),
    ],
  },

  // CENA 7: 00:54:15 - 01:05:15 (1635 - 1965)
  {
    id: "scene-07-para-raios",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration:
      "Mas ser o ponto mais alto do Rio atrai dezenas de raios por ano! Se um raio estoura na pedra, arranca dedos e pedaços da cabeça. Então uma coroa de para-raios na cabeça e nos braços desvia a descarga por cabos até a terra.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [
        key(0, P.s6End),
        key(s(3.8), orbit([0, 3.8, 0], 16, 16, 14), "inOut"),
        key(end(6), P.s7End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "soapstoneMosaic", type: "estatua-revestida", visible: true },
      { id: "stormClouds", type: "nuvens-tempestade", visible: true },
      { id: "lightningBolts", type: "raios-descarga", visible: true },
      { id: "lightningCrown", type: "coroa-para-raios-cabos", visible: true, state: { start: "ausente", end: "instalada e aterrando" } },
    ],
    animations: [
      { type: "interpolate", target: "sky.storm", startFrame: 0, endFrame: 45, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "bolt1.flash", startFrame: 65, endFrame: 80, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "bolt1.flash", startFrame: 80, endFrame: 100, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "spring", target: "spda.install", startFrame: 165, endFrame: 215, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "bolt2.conduct", startFrame: 225, endFrame: 285, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "sky.storm", startFrame: 295, endFrame: 328, from: 1, to: 0.15, easing: "inOut", unit: "0-1" },
    ],
    badges: [
      { text: "ALVO DE DEZENAS DE RAIOS/ANO", variant: "negative", appearAt: 20, disappearAt: 160 },
      { text: "COROA DE PARA-RAIOS + ATERRAMENTO", variant: "positive", subtitle: "Desvia a descarga até a rocha", appearAt: 166, disappearAt: 322 },
    ],
    highlights: ["ALTO", "RAIOS", "CABEÇA", "COROA", "PARA-RAIOS", "DESCARGA", "TERRA"],
    captions: [
      { text: "Mas o ponto mais alto atrai dezenas de raios!", from: 8, to: 78 },
      { text: "Sem proteção, o raio arranca dedos e pedra.", from: 78, to: 162 },
      { text: "Então uma coroa de para-raios na cabeça e braços", from: 162, to: 248 },
      { text: "desvia a descarga por cabos até a terra.", from: 248, to: 322 },
    ],
    audioCues: [
      narration("s7"),
      sfx("thunder-crack", 65, 0.36),
      sfx("badge", 166, 0.28),
      sfx("electric-zap", 225, 0.32),
    ],
  },

  // CENA 8: 01:05:15 - 01:17:00 (1965 - 2310)
  {
    id: "scene-08-acesso-interno",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration:
      "E quando o tempo castiga alguma pastilha lá no alto? Aquela escadaria por dentro leva os técnicos até escotilhas nos ombros e na cabeça para fazer reparos com segurança.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [
        key(0, P.s7End),
        key(s(5.0), orbit([0, 3.6, 0], 15, -6, 14), "inOut"),
        key(end(7), P.s8End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "soapstoneMosaic", type: "estatua-com-recorte-lateral", visible: true },
      { id: "twelveDecks", type: "escadaria-interna-coracao", visible: true },
      { id: "lightningCrown", type: "coroa-para-raios-cabos", visible: true },
      { id: "shoulderHatch", type: "escotilha-tecnica-ombro", visible: true, state: { start: "fechada", end: "aberta para inspecao" } },
    ],
    animations: [
      { type: "interpolate", target: "sky.storm", startFrame: 0, endFrame: 35, from: 0.15, to: 0, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "maint.cutaway", startFrame: 20, endFrame: 65, from: 0, to: 0.6, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "stairs.pathProgress", startFrame: 95, endFrame: 215, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "spring", target: "hatch.open", startFrame: 205, endFrame: 250, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "repair.sparkle", startFrame: 245, endFrame: 305, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "maint.cutaway", startFrame: 295, endFrame: 338, from: 0.6, to: 0, easing: "inOut", unit: "0-1" },
    ],
    badges: [
      { text: "MANUTENÇÃO A 38 METROS", variant: "info", appearAt: 18, disappearAt: 105 },
      { text: "ACESSO INTERNO E ESCOTILHAS", variant: "positive", subtitle: "Inspeção pelos 12 níveis internos", appearAt: 112, disappearAt: 336 },
    ],
    highlights: ["PASTILHA", "ESCADARIA", "DENTRO", "ESCOTILHAS", "OMBROS", "REPAROS"],
    captions: [
      { text: "E quando o tempo castiga alguma pastilha lá no alto?", from: 8, to: 105 },
      { text: "A escadaria por dentro leva os técnicos", from: 105, to: 195 },
      { text: "até escotilhas nos ombros e na cabeça", from: 195, to: 272 },
      { text: "para fazer reparos com segurança.", from: 272, to: 338 },
    ],
    audioCues: [
      narration("s8"),
      sfx("hatch-click", 205, 0.28),
      sfx("badge", 112, 0.28),
    ],
  },

  // CENA 9: 01:17:00 - 01:30:00 (2310 - 2700)
  {
    id: "scene-09-consagracao-final",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    voKey: "s9",
    narration:
      "Fundação na rocha, esqueleto oco de concreto, braços em balanço, pele de pedra-sabão e escudo contra raios. Pronto: é essa engenharia invisível que mantém o Cristo Redentor de braços abertos há quase um século!",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [
        key(0, P.s8End),
        key(s(6.5), orbit([0, 2.8, 0], 25, 6, 19), "inOut"),
        key(end(8), P.s9End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "soapstoneMosaic", type: "cristo-completo", visible: true },
      { id: "lightningCrown", type: "coroa-para-raios-cabos", visible: true },
      { id: "clouds", type: "nuvens-douradas", visible: true },
      { id: "summaryLabels", type: "rotulos-ancorados-3d", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "sun.goldenHour", startFrame: 0, endFrame: 120, from: 0, to: 1, easing: "soft", unit: "0-1" },
      { type: "interpolate", target: "summary.pulse", startFrame: 15, endFrame: 175, from: 0, to: 5, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "finalLabels.opacity", startFrame: 60, endFrame: 130, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "finalLabels.opacity", startFrame: 330, endFrame: 365, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "fade", startFrame: 372, endFrame: 390, from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [
      {
        text: "CRISTO REDENTOR",
        subtitle: "Engenharia invisível ✔",
        variant: "info",
        size: "large",
        appearAt: 180,
        disappearAt: 372,
      },
    ],
    highlights: ["ROCHA", "CONCRETO", "BALANÇO", "PEDRA-SABÃO", "RAIOS", "CRISTO", "REDENTOR"],
    captions: [
      { text: "Fundação na rocha, esqueleto oco de concreto,", from: 8, to: 92 },
      { text: "braços em balanço, pele de pedra-sabão e para-raios.", from: 92, to: 182 },
      { text: "Pronto: é essa engenharia invisível que mantém", from: 182, to: 280 },
      { text: "o Cristo Redentor de pé há quase um século!", from: 280, to: 372 },
    ],
    audioCues: [
      narration("s9"),
      sfx("chime-final", 180, 0.32),
    ],
  },
];

// Verificação determinística de integridade (contíguo, começa em 0, soma DURATION = 2700).
scenes.forEach((cur, i) => {
  const prev = scenes[i - 1];
  if (prev && prev.startFrame + prev.durationInFrames !== cur.startFrame) {
    throw new Error(`Buraco ou sobreposição entre ${prev.id} e ${cur.id}`);
  }
});
const totalFrames = scenes.reduce((acc, cur) => acc + cur.durationInFrames, 0);
if (totalFrames !== DURATION || scenes[0].startFrame !== 0) {
  throw new Error(`As cenas somam ${totalFrames} frames (esperado ${DURATION})`);
}
