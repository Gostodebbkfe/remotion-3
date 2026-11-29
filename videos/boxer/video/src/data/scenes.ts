import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { DURATION, FPS, HEIGHT, s, SCENE_FRAMES, voLocal, WIDTH, wordLocal, type VoKey } from "../utils/timing";

// Contrato de dados do vídeo do motor BOXER (10 s, 1080×1920).
// Frames de animações, badges, rótulos, câmera e áudio são LOCAIS à cena; startFrame é global.
// Os cortes vêm de utils/timing.ts (derivados da duração real da narração).

export type VideoConfig = {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  theme: string;
  language: string;
};

export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: DURATION, theme: "low-poly-tech", language: "pt-BR" };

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

/** Rótulo 2D ancorado em um ponto 3D. */
export type SceneLabel = {
  text: string;
  point: Vec3;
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

// ---------------------------------------------------------------- geometria do motor (unidades do mundo)
//
// Virabrequim no eixo Z; cilindros em ±X (bancos opostos); os dois pares em planos Z distintos
// para que um par fique à frente na câmera. O motor inteiro é inclinado no World (leitura vertical).
export const ENGINE = {
  crankRadius: 0.5,
  /** metade da distância entre os planos dos dois pares (pistões 0/2 em −, 1/3 em +) */
  bankOffset: 0.34,
  /** comprimento do cilindro (jaqueta) ao longo de X */
  cylinderLen: 1.6,
} as const;

/** Fase por pistão (graus de virabrequim): 0 e 2 juntos; 1 e 3 juntos, 180° depois. */
export const FIRING = { p1: 0, p2: 180, p3: 0, p4: 180 } as const;

/** Ordem de ignição didática do flat-four: 1-3-2-4 (pares alternando). */
export const FIRING_ORDER = [0, 2, 1, 3] as const;

/** Pose orbital em torno de um alvo (azimute 0 = de frente para a tela, +z). */
const P = {
  // altura visível = 0,425 × distância; largura = 0,239 × distância.
  // Zona útil: y de 262 px (badges) a ~1230 px (topo das legendas). Motor: ~3,8 × 2,4 unidades.
  // Alvo abaixo do centro do quadro para o motor ocupar a faixa livre e não ficar "flutuando".
  wide: orbit([0, -0.75, 0], 27.2, 0, 2),
  wideIn: orbit([0, -0.75, 0], 24.6, 4, 4),
  threeQuarter: orbit([0, -0.75, 0], 24.8, 20, 8),
  pairFront: orbit([0, -0.75, 0], 24.3, 14, 7),
  crankClose: orbit([0, -0.75, 0], 25.5, 8, 4),
  banksTop: orbit([0, -0.75, 0], 22.3, 34, 14),
  hero: orbit([0, -0.75, 0], 28.4, 16, 8),
  heroFinal: orbit([0, -0.75, 0], 32.1, 6, 4),
};

export const scenes: ScenePlan[] = [
  {
    id: "scene-01-deitados",
    startFrame: sc(0).from,
    durationInFrames: end(0),
    voKey: "s1",
    narration: "No boxer, os pistões deitam.",
    camera: { projection: "perspective", movement: "dolly-in", keys: [key(0, P.wide, "soft"), key(end(0), P.wideIn, "soft")] },
    objects: [
      { id: "crankcase", type: "carter", visible: true },
      { id: "crank", type: "virabrequim", visible: true, state: { start: "girando devagar", end: "girando" } },
      { id: "bankL", type: "banco-esquerdo", visible: true },
      { id: "bankR", type: "banco-direito", visible: true },
      { id: "pistons", type: "pistoes-4", visible: true, state: { start: "deitados", end: "deitados" } },
    ],
    animations: [
      { type: "interpolate", target: "crank.angle", startFrame: 0, endFrame: end(0), from: 0, to: 1.05, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "case.appear", startFrame: 0, endFrame: 12, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "bank.appear", startFrame: 4, endFrame: 20, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "piston.appear", startFrame: 8, endFrame: 26, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "PISTÕES DEITADOS", variant: "info", appearAt: Math.max(6, end(0) - 40), disappearAt: end(0) - 2 }],
    highlights: ["BOXER", "PISTÕES", "DEITAM"],
    captions: [{ text: "No boxer, os pistões deitam.", from: voLocal("s1"), to: end(0) }],
    labels: [],
    audioCues: [narration("s1"), sfx("whoosh-soft", 0, 0.28), sfx("badge", W("s1", 5), 0.24)],
  },
  {
    id: "scene-02-opostos",
    startFrame: sc(1).from,
    durationInFrames: end(1),
    voKey: "s2",
    narration: "Dois a dois, frente a frente.",
    camera: { projection: "perspective", movement: "tracking", keys: [key(0, P.threeQuarter, "soft"), key(end(1), P.banksTop, "soft")] },
    objects: [
      { id: "crankcase", type: "carter", visible: true },
      { id: "crank", type: "virabrequim", visible: true },
      { id: "bankL", type: "banco-esquerdo", visible: true, state: { start: "inclinado", end: "em oposição" } },
      { id: "bankR", type: "banco-direito", visible: true, state: { start: "inclinado", end: "em oposição" } },
      { id: "pistons", type: "pistoes-4", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "crank.angle", startFrame: 0, endFrame: end(1), from: 1.05, to: 2.05, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "bank.separation", startFrame: 2, endFrame: 26, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "180° ENTRE OS BANCOS", variant: "warning", icon: "?", appearAt: Math.max(6, end(1) - 40), disappearAt: end(1) - 2 }],
    highlights: ["DOIS", "OPOSTOS", "FRENTE"],
    captions: [{ text: "Dois a dois, frente a frente.", from: voLocal("s2"), to: end(1) }],
    labels: [
      { text: "BANCO A", point: [-1.55, 0.55, -0.34], appearAt: W("s2", 0), disappearAt: end(1) - 2, offset: [-150, -60], accent: "#53d6ff", size: 30 },
      { text: "BANCO B", point: [1.55, 0.55, 0.34], appearAt: W("s2", 1), disappearAt: end(1) - 2, offset: [150, -60], accent: "#ff9f5a", size: 30 },
    ],
    audioCues: [narration("s2"), sfx("shimmer", W("s2", 0), 0.18), sfx("badge", W("s2", 3), 0.26)],
  },
  {
    id: "scene-03-pino",
    startFrame: sc(2).from,
    durationInFrames: end(2),
    voKey: "s3",
    narration: "Cada par divide um pino.",
    camera: { projection: "perspective", movement: "dolly-in", keys: [key(0, P.banksTop, "soft"), key(end(2), P.crankClose, "soft")] },
    objects: [
      { id: "crankcase", type: "carter", visible: true },
      { id: "crank", type: "virabrequim", visible: true, state: { start: "um pino por par", end: "pino em evidência" } },
      { id: "bankL", type: "banco-esquerdo", visible: true },
      { id: "bankR", type: "banco-direito", visible: true },
      { id: "pistons", type: "pistoes-4", visible: true },
      { id: "conrods", type: "bielas", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "crank.angle", startFrame: 0, endFrame: end(2), from: 2.05, to: 3.15, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "rod.highlight", startFrame: W("s3", 2), endFrame: W("s3", 2) + 14, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "pin.pulse", startFrame: W("s3", 3), endFrame: W("s3", 3) + 30, from: 0, to: 1, damping: 9, unit: "0-1" },
    ],
    badges: [{ text: "UM PINO POR PAR", variant: "positive", appearAt: Math.max(6, end(2) - 40), disappearAt: end(2) - 2 }],
    highlights: ["CADA", "PAR", "PINO"],
    captions: [{ text: "Cada par divide um pino.", from: voLocal("s3"), to: end(2) }],
    labels: [
      { text: "PINOS", point: [0.15, -0.15, -0.34], appearAt: W("s3", 2), disappearAt: end(2) - 2, offset: [-200, 110], accent: "#f8c815", size: 30 },
      { text: "BIELAS", point: [0.95, 0.35, 0.34], appearAt: W("s3", 4), disappearAt: end(2) - 2, offset: [180, 100], accent: "#53d6ff", size: 28 },
    ],
    audioCues: [narration("s3"), sfx("metal", W("s3", 2), 0.26), sfx("badge", W("s3", 3), 0.24)],
  },
  {
    id: "scene-04-alternado",
    startFrame: sc(3).from,
    durationInFrames: end(3),
    voKey: "s4",
    narration: "Um sobe enquanto o outro desce.",
    camera: { projection: "perspective", movement: "orbit", keys: [key(0, P.crankClose, "soft"), key(end(3), P.pairFront, "soft")] },
    objects: [
      { id: "crankcase", type: "carter", visible: true },
      { id: "crank", type: "virabrequim", visible: true },
      { id: "bankL", type: "banco-esquerdo", visible: true },
      { id: "bankR", type: "banco-direito", visible: true },
      { id: "pistons", type: "pistoes-4", visible: true, state: { start: "alternando", end: "alternando" } },
      { id: "conrods", type: "bielas", visible: true },
      { id: "combustion", type: "combustao", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "crank.angle", startFrame: 0, endFrame: end(3), from: 3.15, to: 4.45, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "combustion.p1", startFrame: W("s4", 1), endFrame: W("s4", 1) + 10, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "combustion.p2", startFrame: W("s4", 4), endFrame: W("s4", 4) + 10, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "ALTERNADOS", variant: "info", subtitle: "1 e 4 sobem · 2 e 3 descem", appearAt: Math.max(6, end(3) - 44), disappearAt: end(3) - 2 }],
    highlights: ["SOBE", "OUTRO", "DESCE"],
    captions: [{ text: "Um sobe enquanto o outro desce.", from: voLocal("s4"), to: end(3) }],
    labels: [],
    audioCues: [narration("s4"), sfx("pressure", W("s4", 1), 0.24), sfx("pressure", W("s4", 4), 0.2), sfx("badge", W("s4", 3), 0.24)],
  },
  {
    id: "scene-05-vibracao",
    startFrame: sc(4).from,
    durationInFrames: end(4),
    voKey: "s5",
    narration: "Baixo, curto e sem vibração.",
    camera: { projection: "perspective", movement: "dolly-out", keys: [key(0, P.pairFront, "soft"), key(end(4) - 8, P.hero, "soft"), key(end(4), P.heroFinal, "soft")] },
    objects: [
      { id: "crankcase", type: "carter", visible: true },
      { id: "crank", type: "virabrequim", visible: true },
      { id: "bankL", type: "banco-esquerdo", visible: true },
      { id: "bankR", type: "banco-direito", visible: true },
      { id: "pistons", type: "pistoes-4", visible: true },
      { id: "conrods", type: "bielas", visible: true },
      { id: "measures", type: "cotas", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "crank.angle", startFrame: 0, endFrame: end(4), from: 4.45, to: 5.4, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "dimension.appear", startFrame: W("s5", 1), endFrame: W("s5", 1) + 14, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "ground.appear", startFrame: W("s5", 3), endFrame: W("s5", 3) + 16, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "fade", startFrame: end(4) - 7, endFrame: end(4), from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [{ text: "BAIXO E CURTO", variant: "positive", appearAt: Math.max(6, end(4) - 44), disappearAt: end(4) - 2 }],
    highlights: ["BAIXO", "CURTO", "VIBRAÇÃO"],
    captions: [{ text: "Baixo, curto e sem vibração.", from: voLocal("s5"), to: end(4) }],
    labels: [
      { text: "CURSO", point: [1.9, 0.0, 0.34], appearAt: W("s5", 1), disappearAt: end(4) - 2, offset: [190, -40], accent: "#f8c815", size: 30 },
      { text: "4 EM LINHA CURTA", point: [0, -0.75, 0], appearAt: W("s5", 3), disappearAt: end(4) - 2, offset: [0, 120], accent: "#20b85a", size: 30 },
    ],
    audioCues: [narration("s5"), sfx("whoosh-big", 0, 0.26), sfx("badge", W("s5", 3), 0.26), sfx("ding", W("s5", 6), 0.2)],
  },
];

/** Valor de uma trilha de animação no frame global. */
export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);

/** Cena ativa no frame global. */
export const sceneAt = (frame: number) => {
  for (let i = scenes.length - 1; i >= 0; i--) {
    if (frame >= scenes[i].startFrame) return scenes[i];
  }
  return scenes[0];
};

export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);

// Integridade: contígua, começa em 0, soma DURATION.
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
