// Contrato de dados — Como as pirâmides foram construídas? (Fase 1)
// Este arquivo vira src/data/scenes.ts na Fase 2 sem tradução (references/scene-plan-contract.md).
// Frames de animações, badges, legendas, câmera e áudio são LOCAIS à cena; startFrame é global.
// Os cortes vêm de PLANNED_SECONDS (roteiro aprovado); após o TTS, utils/timing.ts deriva SCENE_FRAMES da voz real.

export type Vec3 = [number, number, number];
export type EaseName = "linear" | "inOut" | "out" | "in" | "soft";

export type VideoConfig = {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  theme: string;
  language: string;
};

export const VIDEO: VideoConfig = {
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 2700,
  theme: "cel-low-poly-piramides",
  language: "pt-BR",
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SECONDS = 90;
export const DURATION = SECONDS * FPS;

export const f = (seconds: number) => Math.round(seconds * FPS);
export const s = (seconds: number) => Math.round(seconds * FPS);

export const VO_KEYS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12"] as const;
export type VoKey = (typeof VO_KEYS)[number];

/** Durações planejadas no roteiro (s), uma por cena; somam SECONDS. */
export const PLANNED_SECONDS = [7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5];

/** Cortes planejados em frames globais: [início, fim). Somam exatamente DURATION. */
export const SCENE_FRAMES = VO_KEYS.map((_, i) => {
  const from = f(PLANNED_SECONDS.slice(0, i).reduce((a, b) => a + b, 0));
  const to = i + 1 < VO_KEYS.length ? f(PLANNED_SECONDS.slice(0, i + 1).reduce((a, b) => a + b, 0)) : DURATION;
  return { from, durationInFrames: to - from };
});

const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;

/** Estimativa provisória do frame local da palavra `index` (~155 palavras/min); realinhar após o TTS. */
export const W = (key: VoKey, index: number) => Math.round(index * (60 / 155) * FPS);
export const voLocal = (_key: VoKey) => s(0.25);

/** Pose orbital: azimute 0° = de frente (+z), positivo = vindo da direita; elevação positiva = de cima. */
export const orbit = (target: Vec3, distance: number, azimuthDeg: number, elevationDeg: number) => {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const position: Vec3 = [
    target[0] + distance * Math.sin(az) * Math.cos(el),
    target[1] + distance * Math.sin(el),
    target[2] + distance * Math.cos(az) * Math.cos(el),
  ];
  return { position, target };
};

export type BadgeVariant = "positive" | "negative" | "info" | "warning";

export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };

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

const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const narration = (k: VoKey): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status: "planned" });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "planned" });

// Poses compartilhadas (continuidade espacial; chave final de cada cena = inicial da próxima).
const P = {
  plateauWide: orbit([0, 1, 0], 34, 28, 20),
  plateauPush: orbit([0, 1, 0], 26, 32, 20),
  pyramidOut: orbit([0, 2, 0], 38, 36, 16),
  blockClose: orbit([0, 0, 0], 14, -18, 14),
  nile: orbit([0, 0, 0], 30, 12, 18),
  sledge: orbit([0, 0, 0], 18, 22, 12),
  rampSide: orbit([0, 2, 0], 26, 8, 10),
  rampGiant: orbit([0, 2, 0], 40, 30, 22),
  alignTop: orbit([0, 0, 0], 24, 0, 55),
  cut: orbit([0, 1, 0], 20, 0, 8),
  casing: orbit([0, 2, 0], 28, 24, 16),
  crew: orbit([0, 0, 0], 20, -14, 12),
  finalWide: orbit([0, 2, 0], 44, 32, 24),
};

export const scenes: ScenePlan[] = [
  {
    id: "scene-01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Como empilhar dois milhões de blocos e formar a maior pirâmide do Egito, sem guindastes?",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, P.plateauWide), key(end(0), P.plateauPush, "soft")],
    },
    objects: [
      { id: "desert", type: "plato-gize", visible: true },
      { id: "nile", type: "rio", visible: true },
      { id: "pyramid", type: "piramide-completa", visible: true, state: { start: "miniatura", end: "completa" } },
      { id: "workers", type: "equipe", visible: false },
    ],
    animations: [
      { type: "spring", target: "pyramid.reveal", startFrame: -10, endFrame: 45, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "sun.glow", startFrame: 30, endFrame: 90, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "COMO EMPILHAR 2,5 T?", variant: "warning", appearAt: 20, disappearAt: 210, icon: "?" }],
    highlights: ["EMPILHAR", "BLOCOS", "PIRÂMIDE", "GUINDASTES"],
    captions: [{ text: "Como empilhar dois milhões de blocos?", from: voLocal("s1"), to: 110 }],
    audioCues: [narration("s1"), sfx("whoosh-soft", 0, 0.3), sfx("badge", 20, 0.28)],
  },
  {
    id: "scene-02-escala",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "A Grande Pirâmide de Quéops tem cento e quarenta e sete metros de altura e base de duzentos e trinta metros.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.plateauPush), key(end(1), P.pyramidOut, "soft")],
    },
    objects: [
      { id: "desert", type: "plato-gize", visible: true },
      { id: "pyramid", type: "piramide-completa", visible: true, state: { start: "completa", end: "completa" } },
    ],
    animations: [
      { type: "interpolate", target: "ruler.height", startFrame: 60, endFrame: 150, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "ruler.base", startFrame: 120, endFrame: 190, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "pyramid.glow", startFrame: 70, endFrame: 95, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "GRANDE PIRÂMIDE DE QUÉOPS", variant: "info", appearAt: 25, disappearAt: 215 }],
    highlights: ["QUÉOPS", "ALTURA", "BASE"],
    captions: [{ text: "147 metros de altura, 230 de base.", from: voLocal("s2"), to: end(1) }],
    audioCues: [narration("s2"), sfx("badge", 25, 0.28)],
  },
  {
    id: "scene-03-bloco",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "Cada bloco pesa duas toneladas e meia. Sozinho, ninguém levanta. E a pedra nem estava perto da obra.",
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [key(0, P.pyramidOut), key(60, P.blockClose, "soft"), key(end(2), P.blockClose, "linear")],
    },
    objects: [
      { id: "desert", type: "plato-gize", visible: true },
      { id: "block", type: "bloco-2-5t", visible: true, state: { start: "no chão", end: "no chão" } },
      { id: "workers", type: "equipe", visible: true },
      { id: "quarry", type: "pedreira", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "block.wobble", startFrame: 30, endFrame: 90, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "block.lift", startFrame: 30, endFrame: 120, from: 0, to: 0.06, easing: "linear", unit: "u3d" },
      { type: "spring", target: "distance.arrow", startFrame: 120, endFrame: 165, from: 0, to: 1, damping: 10, unit: "0-1" },
    ],
    badges: [
      { text: "2,5 TONELADAS — NINGUÉM LEVANTA SOZINHO", variant: "negative", appearAt: 15, disappearAt: 130 },
      { text: "PEDRA LONGE", variant: "warning", appearAt: 135, disappearAt: 215, icon: "?" },
    ],
    highlights: ["BLOCO", "TONELADAS", "PEDRA", "OBRA"],
    captions: [{ text: "Cada bloco pesa 2,5 toneladas.", from: voLocal("s3"), to: 110 }],
    audioCues: [narration("s3"), sfx("clunk", 30, 0.3), sfx("badge", 15, 0.28)],
  },
  {
    id: "scene-04-nilo",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "A solução começava no rio Nilo. Barcos levavam blocos das pedreiras até perto de Gizé.",
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [key(0, P.blockClose), key(60, P.nile, "soft"), key(end(3), P.nile, "linear")],
    },
    objects: [
      { id: "nile", type: "rio", visible: true },
      { id: "boat", type: "barco", visible: true, state: { start: "na pedreira", end: "perto de Gizé" } },
      { id: "quarry", type: "pedreira", visible: true },
      { id: "pyramid", type: "piramide-em-construcao", visible: true, state: { start: "3 camadas", end: "3 camadas" } },
    ],
    animations: [
      { type: "interpolate", target: "boat.progress", startFrame: 40, endFrame: 200, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "boat.bob", startFrame: 0, endFrame: 225, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "pyramid.layers", startFrame: 60, endFrame: 180, from: 0, to: 3, easing: "inOut", unit: "u3d" },
    ],
    badges: [{ text: "TRANSPORTE PELO NILO", variant: "positive", appearAt: 20, disappearAt: 215 }],
    highlights: ["SOLUÇÃO", "NILO", "BARCOS", "PEDREIRAS", "GIZÉ"],
    captions: [{ text: "A solução começava no Nilo.", from: voLocal("s4"), to: 120 }],
    audioCues: [narration("s4"), sfx("water", 40, 0.28), sfx("badge", 20, 0.28)],
  },
  {
    id: "scene-05-treno",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "No canteiro, equipes arrastavam os blocos em trenós de madeira sobre areia molhada. A água reduzia o atrito.",
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [key(0, P.nile), key(60, P.sledge, "soft"), key(end(4), P.sledge, "linear")],
    },
    objects: [
      { id: "desert", type: "plato-gize", visible: true },
      { id: "sledge", type: "treno", visible: true, state: { start: "início", end: "canteiro" } },
      { id: "block", type: "bloco-2-5t", visible: true },
      { id: "workers", type: "equipe", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "sledge.progress", startFrame: 30, endFrame: 190, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "sand.wet", startFrame: 50, endFrame: 150, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "workers.pull", startFrame: 30, endFrame: 190, from: 0, to: 1, easing: "linear", unit: "0-1" },
    ],
    badges: [{ text: "TRENÓ + AREIA MOLHADA", variant: "positive", appearAt: 25, disappearAt: 215 }],
    highlights: ["CANTEIRO", "TRENÓS", "AREIA", "MOLHADA", "ATRITO"],
    captions: [{ text: "Trenós sobre areia molhada.", from: voLocal("s5"), to: end(4) }],
    audioCues: [narration("s5"), sfx("drag", 30, 0.26), sfx("badge", 25, 0.28)],
  },
  {
    id: "scene-06-rampa-reta",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "Mas como subir até o topo? Uma hipótese forte é uma rampa reta de terra e tijolos que crescia junto.",
    camera: {
      projection: "perspective",
      movement: "vertical",
      keys: [key(0, P.sledge), key(60, P.rampSide, "soft"), key(end(5), P.rampSide, "linear")],
    },
    objects: [
      { id: "pyramid", type: "piramide-em-construcao", visible: true, state: { start: "3 camadas", end: "6 camadas" } },
      { id: "ramp", type: "rampa-reta", visible: true, state: { start: "baixa", end: "alta" } },
      { id: "sledge", type: "treno", visible: true },
      { id: "workers", type: "equipe", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "pyramid.layers", startFrame: 30, endFrame: 160, from: 3, to: 6, easing: "inOut", unit: "u3d" },
      { type: "interpolate", target: "ramp.height", startFrame: 30, endFrame: 180, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "sledge.rise", startFrame: 80, endFrame: 200, from: 0, to: 1, easing: "linear", unit: "0-1" },
    ],
    badges: [
      { text: "COMO SUBIR?", variant: "warning", appearAt: 15, disappearAt: 90, icon: "?" },
      { text: "RAMPA RETA — HIPÓTESE", variant: "info", appearAt: 95, disappearAt: 215 },
    ],
    highlights: ["SUBIR", "TOPO", "HIPÓTESE", "RAMPA", "RETA"],
    captions: [{ text: "Uma hipótese: rampa reta.", from: voLocal("s6"), to: end(5) }],
    audioCues: [narration("s6"), sfx("rumble-soft", 30, 0.24), sfx("badge", 95, 0.28)],
  },
  {
    id: "scene-07-tres-rampas",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Com a pirâmide alta, a rampa ficava gigante. Por isso há outras teorias: rampa em espiral e rampa interna.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.rampSide), key(end(6), P.rampGiant, "soft")],
    },
    objects: [
      { id: "pyramid", type: "piramide-em-construcao", visible: true, state: { start: "6 camadas", end: "9 camadas" } },
      { id: "ramp", type: "rampa-reta", visible: true, state: { start: "alta", end: "gigante" } },
    ],
    animations: [
      { type: "interpolate", target: "ramp.giant", startFrame: 30, endFrame: 90, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "ramp.split", startFrame: 100, endFrame: 180, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "pyramid.layers", startFrame: 30, endFrame: 150, from: 6, to: 9, easing: "inOut", unit: "u3d" },
    ],
    badges: [
      { text: "RAMPA GIGANTE", variant: "negative", appearAt: 20, disappearAt: 100 },
      { text: "TRÊS HIPÓTESES", variant: "info", appearAt: 105, disappearAt: 215 },
    ],
    highlights: ["PIRÂMIDE", "RAMPA", "TEORIAS", "ESPIRAL", "INTERNA"],
    captions: [{ text: "Rampa gigante? Outras teorias.", from: voLocal("s7"), to: end(6) }],
    audioCues: [narration("s7"), sfx("rumble-soft", 30, 0.24), sfx("badge", 105, 0.28)],
  },
  {
    id: "scene-08-alinhamento",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "E o alinhamento perfeito? Mediam com água parada, cordas esticadas e as estrelas, seguindo os pontos cardeais.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.rampGiant), key(60, P.alignTop, "soft"), key(end(7), P.alignTop, "linear")],
    },
    objects: [
      { id: "alignment", type: "ferramentas-alinhamento", visible: true },
      { id: "stars", type: "estrelas", visible: true },
      { id: "pyramid", type: "piramide-em-construcao", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "align.rotate", startFrame: 60, endFrame: 170, from: 2, to: 0, easing: "inOut", unit: "deg" },
      { type: "interpolate", target: "align.water", startFrame: 30, endFrame: 90, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "align.star", startFrame: 90, endFrame: 150, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "ALINHAMENTO CARDEAL", variant: "positive", appearAt: 30, disappearAt: 215 }],
    highlights: ["ALINHAMENTO", "ÁGUA", "CORDAS", "ESTRELAS", "CARDEAIS"],
    captions: [{ text: "Água, corda e estrelas.", from: voLocal("s8"), to: end(7) }],
    audioCues: [narration("s8"), sfx("water", 30, 0.24), sfx("badge", 30, 0.28)],
  },
  {
    id: "scene-09-interior",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    voKey: "s9",
    narration: "Por dentro, a câmara do rei usava granito de Assuã, trazido de oitocentos quilômetros. O teto tinha vigas enormes.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.alignTop), key(60, P.cut, "soft"), key(end(8), P.cut, "linear")],
    },
    objects: [
      { id: "pyramid", type: "piramide-em-corte", visible: true },
      { id: "interior", type: "camara-do-rei", visible: true, state: { start: "oculta", end: "revelada" } },
    ],
    animations: [
      { type: "interpolate", target: "cut.reveal", startFrame: 20, endFrame: 80, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "chamber.glow", startFrame: 80, endFrame: 140, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "granite.enter", startFrame: 100, endFrame: 190, from: 0, to: 1, easing: "linear", unit: "0-1" },
    ],
    badges: [{ text: "CÂMARA DO REI — GRANITO", variant: "info", appearAt: 25, disappearAt: 215 }],
    highlights: ["DENTRO", "CÂMARA", "GRANITO", "ASSUÃ", "VIGAS"],
    captions: [{ text: "Granito de Assuã, 800 km.", from: voLocal("s9"), to: end(8) }],
    audioCues: [narration("s9"), sfx("clunk", 100, 0.28), sfx("badge", 25, 0.28)],
  },
  {
    id: "scene-10-revestimento",
    startFrame: sc(9).from,
    durationInFrames: sc(9).durationInFrames,
    voKey: "s10",
    narration: "Por fora, um revestimento branco de calcário de Tura cobria tudo. Era uma pirâmide brilhante, lisa como espelho.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.cut), key(60, P.casing, "soft"), key(end(9), P.casing, "linear")],
    },
    objects: [
      { id: "pyramid", type: "piramide-em-corte", visible: true },
      { id: "casing", type: "revestimento-tura", visible: true, state: { start: "ausente", end: "completo" } },
    ],
    animations: [
      { type: "interpolate", target: "casing.cover", startFrame: 30, endFrame: 170, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "casing.shine", startFrame: 150, endFrame: 210, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "cut.reveal", startFrame: 20, endFrame: 70, from: 1, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [{ text: "REVESTIMENTO DE TURA", variant: "positive", appearAt: 30, disappearAt: 215 }],
    highlights: ["FORA", "REVESTIMENTO", "TURA", "BRILHANTE", "ESPELHO"],
    captions: [{ text: "Revestimento branco de Tura.", from: voLocal("s10"), to: end(9) }],
    audioCues: [narration("s10"), sfx("shimmer", 150, 0.26), sfx("badge", 30, 0.28)],
  },
  {
    id: "scene-11-trabalhadores",
    startFrame: sc(10).from,
    durationInFrames: sc(10).durationInFrames,
    voKey: "s11",
    narration: "Não foram escravos nem alienígenas. Eram trabalhadores pagos, em equipes organizadas, com comida, ferramentas e engenharia.",
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [key(0, P.casing), key(60, P.crew, "soft"), key(end(10), P.crew, "linear")],
    },
    objects: [
      { id: "crew", type: "equipes", visible: true },
      { id: "pyramid", type: "piramide-completa", visible: true },
      { id: "workers", type: "equipe", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "crew.march", startFrame: 30, endFrame: 190, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "myth.strike", startFrame: 40, endFrame: 100, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "crew.glow", startFrame: 140, endFrame: 200, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "SEM ESCRAVOS", variant: "negative", appearAt: 15, disappearAt: 90 },
      { text: "TRABALHADORES PAGOS", variant: "positive", appearAt: 95, disappearAt: 215 },
    ],
    highlights: ["ESCRAVOS", "ALIENÍGENAS", "TRABALHADORES", "EQUIPES", "ENGENHARIA"],
    captions: [{ text: "Trabalhadores pagos, organizados.", from: voLocal("s11"), to: end(10) }],
    audioCues: [narration("s11"), sfx("badge", 95, 0.28)],
  },
  {
    id: "scene-12-final",
    startFrame: sc(11).from,
    durationInFrames: sc(11).durationInFrames,
    voKey: "s12",
    narration: "E assim, bloco por bloco, com rio, trenó e rampa, nasceu a maior pirâmide da história. Agora você entende como!",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.crew), key(end(11), P.finalWide, "soft")],
    },
    objects: [
      { id: "desert", type: "plato-gize", visible: true },
      { id: "nile", type: "rio", visible: true },
      { id: "boat", type: "barco", visible: true },
      { id: "sledge", type: "treno", visible: true },
      { id: "ramp", type: "rampa-reta", visible: true },
      { id: "pyramid", type: "piramide-completa", visible: true, state: { start: "completa", end: "completa" } },
      { id: "casing", type: "revestimento-tura", visible: true },
    ],
    animations: [
      { type: "spring", target: "final.reveal", startFrame: -10, endFrame: 60, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "final.glow", startFrame: 60, endFrame: 100, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "fade", startFrame: 206, endFrame: 225, from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [{ text: "A MAIOR PIRÂMIDE DA HISTÓRIA", variant: "info", appearAt: 25, disappearAt: 215, size: "large" }],
    highlights: ["BLOCO", "RIO", "TRENÓ", "RAMPA", "PIRÂMIDE", "HISTÓRIA"],
    captions: [{ text: "Bloco por bloco, nasceu a pirâmide.", from: voLocal("s12"), to: end(11) }],
    audioCues: [narration("s12"), sfx("final", 60, 0.3), sfx("badge", 25, 0.28)],
  },
];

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
