import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { DURATION, FPS, HEIGHT, s, SCENE_FRAMES, voLocal, WIDTH, wordLocal, type VoKey } from "../utils/timing";

// Contrato de dados do vídeo da Lua. Frames de animações, badges, legendas, câmera e áudio são
// LOCAIS à cena; startFrame é global. Os cortes vêm de utils/timing.ts (derivados da voz real).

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

export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };

export type CameraPlan = {
  projection: "perspective" | "orthographic";
  movement: "dolly-in" | "dolly-out" | "vertical" | "orbit" | "tracking" | "split" | "hold";
  keys: CameraKey[];
};

export type SceneObject = { id: string; type: string; visible: boolean; state?: { start: string; end: string } };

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
export type AudioCue = { kind: "narration" | "sfx"; src: string; at: number; volume: number; status: "planned" | "ready" };

/** Rótulo 2D ancorado em um ponto 3D (extensão local do contrato). */
export type SceneLabel = {
  text: string;
  /** Ponto do mundo (pode ser relativo ao objeto, ver `anchor`). */
  point: Vec3;
  /** "fixed": ponto absoluto; "moon-far"/"moon-near": ponto na superfície da Lua, do lado oposto/próximo à Terra. */
  anchor?: "fixed" | "moon-far" | "moon-near";
  appearAt: number;
  disappearAt?: number;
  offset?: [number, number];
  accent?: string;
  size?: number;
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
  labels: SceneLabel[];
};

const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;
const W = wordLocal;
const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const narration = (k: VoKey): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status: "ready" });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "ready" });

// ---------------------------------------------------------------- geometria compartilhada (mundo)
/** Terra no centro; órbita da Lua no plano vertical XY (fica cheia e legível no quadro 9:16). */
export const EARTH = { radius: 0.95, y: 0.15 } as const;
export const MOON = { radius: 0.46 } as const;
/** Raio orbital base (unidades). Cresce aos poucos na cena 5 (recessão). */
export const ORBIT_R = 2.2;

/** Pose orbital em torno de um alvo (azimute 0 = de frente para a tela, +z). */
const P = {
  // enquadramento vertical: altura visível = 0,425 × distância; largura = 0,239 × distância.
  // Zona de leitura útil: y de 262 (badges) a 1300 (topo das legendas).
  wide: orbit([0, 1.15, 0], 26, 8, 9),
  wide2: orbit([0, 1.15, 0], 22.5, 12, 10),
  moonMid: orbit([0.95, 1.6, 0], 15, 6, 6),      // Lua grande no alto, Terra por baixo
  moonWide: orbit([0.8, 1.7, 0], 17.5, 10, 7),
  earthMid: orbit([0, 0.6, 0], 14.5, 4, 6),      // Terra no centro, Lua abaixo dos badges
  system: orbit([0, 1.15, 0], 24, 14, 9),
  system2: orbit([0, 1.75, 0], 26, 22, 10),
  final: orbit([0, 1.65, 0], 28, 8, 8),
  final2: orbit([0, 1.5, 0], 31, 2, 7),
};

export const scenes: ScenePlan[] = [
  {
    id: "scene-01-mesma-cara",
    startFrame: sc(0).from,
    durationInFrames: end(0),
    voKey: "s1",
    narration: "A Lua mostra a mesma cara.",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, P.wide, "soft"), key(end(0), P.wide2, "soft")],
    },
    objects: [
      { id: "sun", type: "sol-lowpoly", visible: true },
      { id: "earth", type: "terra", visible: true, state: { start: "girando devagar", end: "girando" } },
      { id: "orbitRing", type: "anel-de-orbita", visible: true },
      { id: "refLine", type: "linha-terra-lua", visible: true },
      { id: "moon", type: "lua-face-marcada", visible: true, state: { start: "face virada para a Terra", end: "face desviada (giro livre)" } },
    ],
    animations: [
      { type: "interpolate", target: "moon.orbitAngle", startFrame: 2, endFrame: end(0), from: 1.12, to: 1.36, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "moon.spinDrift", startFrame: 4, endFrame: end(0), from: 0, to: 0.8, easing: "soft", unit: "rad" },
      { type: "interpolate", target: "earth.spinAngle", startFrame: 0, endFrame: end(0), from: 0, to: 0.35, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "refLine.opacity", startFrame: 4, endFrame: 20, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "A LUA NÃO GIRA?", variant: "warning", icon: "?", appearAt: Math.max(4, end(0) - 34), disappearAt: end(0) - 2 }],
    highlights: ["LUA", "MESMA", "CARA"],
    captions: [{ text: "A Lua mostra a mesma cara.", from: voLocal("s1"), to: end(0) }],
    labels: [],
    audioCues: [narration("s1"), sfx("whoosh-soft", 0, 0.3), sfx("badge", W("s1", 4), 0.26)],
  },
  {
    id: "scene-02-ela-gira",
    startFrame: sc(1).from,
    durationInFrames: end(1),
    voKey: "s2",
    narration: "Só que ela gira.",
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [key(0, P.moonMid, "soft"), key(end(1), P.moonWide, "soft")],
    },
    objects: [
      { id: "sun", type: "sol-lowpoly", visible: true },
      { id: "earth", type: "terra", visible: true },
      { id: "orbitRing", type: "anel-de-orbita", visible: true },
      { id: "refLine", type: "linha-terra-lua", visible: true },
      { id: "moon", type: "lua-face-marcada", visible: true, state: { start: "girando livre", end: "face travada na Terra" } },
    ],
    animations: [
      { type: "interpolate", target: "moon.orbitAngle", startFrame: 0, endFrame: end(1), from: 1.36, to: 1.52, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "moon.spinDrift", startFrame: 0, endFrame: 14, from: 0.8, to: 0, easing: "soft", unit: "rad" },
      { type: "interpolate", target: "earth.spinAngle", startFrame: 0, endFrame: end(1), from: 0.35, to: 0.55, easing: "linear", unit: "rad" },
    ],
    badges: [{ text: "ELA GIRA", variant: "positive", appearAt: Math.max(4, end(1) - 34), disappearAt: end(1) - 2 }],
    highlights: ["GIRA"],
    captions: [{ text: "Só que ela gira.", from: voLocal("s2"), to: end(1) }],
    labels: [
      { text: "LADO OCULTO", point: [0, 0, 0], anchor: "moon-far", appearAt: W("s2", 0), disappearAt: end(1) - 2, offset: [-150, -20], accent: "#2f7df6", size: 30 },
    ],
    audioCues: [narration("s2"), sfx("pop", W("s2", 3), 0.22), sfx("badge", W("s2", 3), 0.26)],
  },
  {
    id: "scene-03-mesmo-tempo",
    startFrame: sc(2).from,
    durationInFrames: end(2),
    voKey: "s3",
    narration: "No ritmo da volta.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.earthMid, "soft"), key(end(2), orbit([0, 1.5, 0], 19, 14, 9), "soft")],
    },
    objects: [
      { id: "sun", type: "sol-lowpoly", visible: true },
      { id: "earth", type: "terra", visible: true },
      { id: "orbitRing", type: "anel-de-orbita", visible: true },
      { id: "refLine", type: "linha-terra-lua", visible: true },
      { id: "tide", type: "mare-gravidade", visible: true },
      { id: "moon", type: "lua-face-marcada", visible: true, state: { start: "travada", end: "travada, acompanhando a volta" } },
    ],
    animations: [
      { type: "interpolate", target: "moon.orbitAngle", startFrame: 0, endFrame: end(2), from: 1.52, to: 1.66, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "earth.spinAngle", startFrame: 0, endFrame: end(2), from: 0.55, to: 0.8, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "tide.appear", startFrame: 2, endFrame: 16, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "forceLines.appear", startFrame: W("s3", 0), endFrame: W("s3", 0) + 12, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "MESMO TEMPO", variant: "info", subtitle: "rotação síncrona", appearAt: Math.max(4, end(2) - 34), disappearAt: end(2) - 2 }],
    highlights: ["RITMO", "VOLTA"],
    captions: [{ text: "No ritmo da volta.", from: voLocal("s3"), to: end(2) }],
    labels: [{ text: "27 DIAS", point: [-2.3, 0.1, 0.1], anchor: "fixed", appearAt: W("s3", 3), offset: [0, -70], accent: "#53d6ff", size: 30 }],
    audioCues: [narration("s3"), sfx("shimmer", W("s3", 0), 0.2), sfx("badge", W("s3", 2), 0.28)],
  },
  {
    id: "scene-04-travou",
    startFrame: sc(3).from,
    durationInFrames: end(3),
    voKey: "s4",
    narration: "A gravidade travou o relógio.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, orbit([0, 1.5, 0], 19, 14, 9), "soft"), key(end(3), orbit([0, 1.75, 0], 26, 22, 10), "soft")],
    },
    objects: [
      { id: "sun", type: "sol-lowpoly", visible: true },
      { id: "earth", type: "terra", visible: true },
      { id: "orbitRing", type: "anel-de-orbita", visible: true },
      { id: "refLine", type: "linha-terra-lua", visible: true },
      { id: "tide", type: "mare-gravidade", visible: true },
      { id: "moon", type: "lua-face-marcada", visible: true, state: { start: "travada", end: "travada" } },
    ],
    animations: [
      { type: "interpolate", target: "moon.orbitAngle", startFrame: 0, endFrame: end(3), from: 1.66, to: 1.78, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "earth.spinAngle", startFrame: 0, endFrame: end(3), from: 0.8, to: 1.0, easing: "linear", unit: "rad" },
      { type: "spring", target: "tide.pulse", startFrame: W("s4", 2), endFrame: W("s4", 2) + 30, from: 0, to: 1, damping: 9, unit: "0-1" },
    ],
    badges: [{ text: "GRAVIDADE TRAVOU", variant: "positive", appearAt: Math.max(4, end(3) - 34), disappearAt: end(3) - 2 }],
    highlights: ["GRAVIDADE", "TRAVOU", "RELÓGIO"],
    captions: [{ text: "A gravidade travou o relógio.", from: voLocal("s4"), to: end(3) }],
    labels: [],
    audioCues: [narration("s4"), sfx("pressure", W("s4", 2), 0.26), sfx("badge", W("s4", 2), 0.28)],
  },
  {
    id: "scene-05-afasta",
    startFrame: sc(4).from,
    durationInFrames: end(4),
    voKey: "s5",
    narration: "E ela se afasta três vírgula oito por ano.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.system2, "soft"), key(s(1.0), P.final, "soft"), key(end(4), P.final2, "soft")],
    },
    objects: [
      { id: "sun", type: "sol-lowpoly", visible: true },
      { id: "earth", type: "terra", visible: true },
      { id: "orbitRing", type: "anel-de-orbita", visible: true },
      { id: "refLine", type: "linha-terra-lua", visible: true },
      { id: "observatory", type: "observatorio-laser", visible: true, state: { start: "aponta para a Lua", end: "medindo" } },
      { id: "laser", type: "laser-medicao", visible: true },
      { id: "recession", type: "seta-recessao", visible: true },
      { id: "moon", type: "lua-face-marcada", visible: true, state: { start: "travada", end: "travada, mais longe" } },
    ],
    animations: [
      { type: "interpolate", target: "moon.orbitAngle", startFrame: 0, endFrame: end(4), from: 1.78, to: 1.92, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "earth.spinAngle", startFrame: 0, endFrame: end(4), from: 1.0, to: 1.12, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "moon.orbitRadius", startFrame: 6, endFrame: 42, from: ORBIT_R, to: ORBIT_R + 0.16, easing: "soft", unit: "u3d" },
      { type: "interpolate", target: "laser.opacity", startFrame: W("s5", 1), endFrame: W("s5", 1) + 8, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "recession.scale", startFrame: W("s5", 3), endFrame: W("s5", 3) + 22, from: 0, to: 1, damping: 10, unit: "0-1" },
      { type: "interpolate", target: "fade", startFrame: end(4) - 7, endFrame: end(4), from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [{ text: "3,8 CM POR ANO", variant: "warning", appearAt: Math.max(4, end(4) - 34), disappearAt: end(4) - 2 }],
    highlights: ["AFASTA", "ANO"],
    captions: [{ text: "E ela se afasta três vírgula oito por ano.", from: voLocal("s5"), to: end(4) }],
    labels: [
      { text: "TERRA", point: [0, 0.15, 0], anchor: "fixed", appearAt: 2, disappearAt: end(4) - 2, offset: [190, 40], accent: "#5aa7f0", size: 30 },
      { text: "LUA", point: [0, 0, 0], anchor: "moon-near", appearAt: 6, disappearAt: end(4) - 2, offset: [150, -40], accent: "#e8edf5", size: 30 },
    ],
    audioCues: [narration("s5"), sfx("whoosh-big", 0, 0.28), sfx("laser", W("s5", 1), 0.2), sfx("badge", W("s5", 4), 0.26), sfx("ding", W("s5", 7), 0.2)],
  },
];

/** Valor de uma trilha de animação (ex.: "moon.orbitAngle") no frame global. */
export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);

/** Cena ativa no frame global. */
export const sceneAt = (frame: number) => {
  for (let i = scenes.length - 1; i >= 0; i--) {
    if (frame >= scenes[i].startFrame) return scenes[i];
  }
  return scenes[0];
};

export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);

// Verificação de integridade (executada ao importar): contígua, começa em 0, soma DURATION.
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
