import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { DURATION, FPS, HEIGHT, SCENE_FRAMES, WIDTH, hasVoLine, s, voLocal, wordLocal, type VoKey } from "../utils/timing";

export type { EaseName, TrackAnimation, Vec3, VoKey };

export type VideoConfig = {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  theme: string;
  language: string;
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

const W = (k: VoKey, index: number) => wordLocal(k, index);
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
  at: voLocal(k),
  volume: 1,
  status: hasVoLine(k) ? "ready" : "planned",
});
const sfx = (name: string, at: number, volume: number): AudioCue => ({
  kind: "sfx",
  src: `audio/sfx/${name}.wav`,
  at: Math.max(0, at),
  volume,
  status: "ready",
});

// ------------------------------------------------------------------ Configuração do vídeo

export const VIDEO: VideoConfig = {
  width: WIDTH,
  height: HEIGHT,
  fps: FPS,
  durationInFrames: DURATION,
  theme: "low-poly-3d-night",
  language: "pt-BR",
};

// ------------------------------------------------------------------ Poses compartilhadas (continuidade)

const P = {
  hookStart: orbit([-0.85, 2.7, 0.8], 21.5, 2, -2),
  hookEnd: orbit([-0.65, 2.9, 0.5], 23.0, 5, 2),
  introWide: orbit([-0.5, 1.8, 1.0], 29, 14, 13),
  roadSide: orbit([0, 1.6, 1.8], 22, 6, 7),
  carWindow: orbit([0.2, 2.75, 1.6], 23.5, 2, 1),
  twoWalkers: orbit([0, 1.8, 0.8], 35, 0, 24),
  topPost: orbit([1.2, 0.4, 2.2], 24, 6, 56),
  topLayers: orbit([0.8, 0.2, -0.6], 38, 10, 48),
  hook30Snap: orbit([0, 5.1, -4.0], 26, 0, 2),
  skyIllusion: orbit([0, 4.4, -2.5], 27, -5, 7),
  spaceEntry: orbit([0, 1.25, 0], 45, 0, 3),
  spaceStrip: orbit([0, 1.25, 0], 46, 8, 5),
  parallelView: orbit([0, 1.3, -0.8], 42, 4, 34),
  splitBase: orbit([0, 1.3, 1.2], 26, 0, 14),
  twinRoad: orbit([0.2, 1.6, 2.0], 20, -10, 13),
  brainFocus: orbit([0.0, 1.9, 1.4], 24, -15, 16),
  cornerTop: orbit([3.2, 0.8, 1.0], 29, 16, 42),
  earthSpin: orbit([0, 0.5, 0], 24.5, -12, 14),
  finalDiorama: orbit([0, 2.1, -0.4], 47, 10, 18),
  finalEnd: orbit([0, 2.1, -0.4], 49, 18, 20),
};

// ------------------------------------------------------------------ Array completo de cenas (16 cenas)

export const scenes: ScenePlan[] = [
  // 1. GANCHO 1 — PESSOA OLHANDO PARA A LUA (00:00:00 – 00:03:00 | 0 – 90 | 3,0 s)
  {
    id: "scene-01-gancho-inicio",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Por que a Lua me segue?",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [
        key(0, P.hookStart),
        key(end(0), P.hookEnd, "soft"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true, state: { start: "já presente no frame 0", end: "montado" } },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "clouds", type: "nuvens-baixas", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true, state: { start: "acesos com halo suave", end: "acesos" } },
      { id: "trees", type: "faixa-proxima", visible: true },
      { id: "houses", type: "faixa-media", visible: true },
      { id: "mountains", type: "faixa-distante", visible: true },
      { id: "moon", type: "astro-lua", visible: true, state: { start: "cheia brilhando no topo do quadro", end: "pulso de brilho lunar" } },
      { id: "walkerA", type: "personagem", visible: true, state: { start: "parado em x=-2,2 olhando para cima", end: "cabeça erguida (+40°) contemplando a Lua" } },
      { id: "sightRays", type: "geometria-oticas", visible: true, state: { start: "linha pontilhada de olhar oculta", end: "conectando olhos à Lua" } },
      { id: "thoughtBubble", type: "overlay-2d", visible: true, state: { start: "surgindo acima de walkerA", end: "“Por que a Lua me segue?”" } },
    ],
    animations: [
      { type: "spring", target: "diorama.scale", startFrame: -4, endFrame: 30, from: 0.82, to: 1, damping: 12, unit: "0-1" },
      { type: "spring", target: "walkerA.scale", startFrame: -2, endFrame: 28, from: 0.6, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "walkerA.x", startFrame: 0, endFrame: 1, from: -2.2, to: -2.2, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "walkerA.headPitch", startFrame: 0, endFrame: 52, from: 18, to: 40, easing: "out", unit: "deg" },
      { type: "interpolate", target: "gazeLine.draw", startFrame: 8, endFrame: 48, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "thoughtBubble.scale", startFrame: 6, endFrame: 38, from: 0, to: 1, damping: 10, unit: "0-1" },
      { type: "interpolate", target: "thoughtBubble.scale", startFrame: end(0) - 12, endFrame: end(0), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "gazeLine.draw", startFrame: end(0) - 12, endFrame: end(0), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "space.bg", startFrame: 0, endFrame: 1, from: 0, to: 0, easing: "linear", unit: "0-1" },
    ],
    badges: [
      { text: "POR QUE ME SEGUE?", variant: "warning", icon: "?", appearAt: W("s1", 3), disappearAt: end(0) - 6 },
    ],
    highlights: ["LUA", "SEGUE"],
    captions: [
      { text: "Por que a Lua", from: voLocal("s1"), to: s(1.6) },
      { text: "me segue?", from: s(1.6), to: end(0) - 4 },
    ],
    audioCues: [
      narration("s1"),
      sfx("glow", 0, 0.24),
      sfx("pop-high", 6, 0.18),
      sfx("badge", W("s1", 3), 0.24),
    ],
  },

  // 2. INÍCIO DO ROTEIRO — TENTATIVA (00:03:00 – 00:07:15 | 90 – 225 | 4,5 s)
  {
    id: "scene-02-tentativa",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Quer deixá-la para trás? Parece que basta andar rápido ou acelerar.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [
        key(0, P.hookEnd),
        key(s(1.6), P.introWide, "soft"),
        key(end(1), P.roadSide, "soft"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "clouds", type: "nuvens-baixas", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true },
      { id: "trees", type: "faixa-proxima", visible: true },
      { id: "houses", type: "faixa-media", visible: true },
      { id: "mountains", type: "faixa-distante", visible: true },
      { id: "moon", type: "astro-lua", visible: true },
      { id: "walkerA", type: "personagem", visible: true, state: { start: "abaixa a cabeça e começa a andar em x=-2,2", end: "acelerando até x=+2,4" } },
    ],
    animations: [
      { type: "interpolate", target: "walkerA.headPitch", startFrame: 0, endFrame: 22, from: 40, to: 0, easing: "inOut", unit: "deg" },
      { type: "interpolate", target: "walkerA.x", startFrame: 12, endFrame: 89, from: -2.2, to: -0.2, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "walkerA.x", startFrame: 89, endFrame: end(1), from: -0.2, to: 2.4, easing: "in", unit: "u3d" },
      { type: "interpolate", target: "walkerA.step", startFrame: 12, endFrame: end(1), from: 0, to: 1, easing: "linear", unit: "0-1" },
    ],
    badges: [
      { text: "TENTANDO FUGIR", variant: "info", appearAt: W("s2", 7), disappearAt: end(1) - 6 },
    ],
    highlights: ["TRÁS", "ANDAR", "RÁPIDO", "ACELERAR"],
    captions: [
      { text: "Quer deixá-la", from: voLocal("s2"), to: s(1.1) },
      { text: "para trás?", from: s(1.1), to: s(1.8) },
      { text: "Parece que basta", from: s(1.8), to: s(2.9) },
      { text: "andar rápido", from: s(2.9), to: s(3.7) },
      { text: "ou acelerar.", from: s(3.7), to: end(1) - 4 },
    ],
    audioCues: [
      narration("s2"),
      sfx("whoosh-soft", 0, 0.26),
      sfx("badge", W("s2", 7), 0.24),
    ],
  },

  // 3. OBSTÁCULO 1 — JANELA DO CARRO (00:07:15 – 00:13:00 | 225 – 390 | 5,5 s)
  {
    id: "scene-03-obstaculo-janela",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "Só que postes e árvores passam voando, mas a Lua segue parada na janela.",
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [
        key(0, P.roadSide),
        key(s(1.1), P.carWindow, "soft"),
        key(s(4.2), orbit([0.1, 2.85, 1.5], 22.8, -2, 2), "linear"),
        key(end(2), P.carWindow, "soft"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "clouds", type: "nuvens-baixas", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true, state: { start: "deslizando rápido", end: "deslizando rápido" } },
      { id: "trees", type: "faixa-proxima", visible: true, state: { start: "deslizando rápido", end: "deslizando rápido" } },
      { id: "houses", type: "faixa-media", visible: true, state: { start: "deslizando médio", end: "deslizando médio" } },
      { id: "mountains", type: "faixa-distante", visible: true, state: { start: "quase imóveis", end: "quase imóveis" } },
      { id: "moon", type: "astro-lua", visible: true, state: { start: "fixa no enquadramento", end: "fixa no enquadramento" } },
      { id: "carMain", type: "veiculo", visible: true, state: { start: "entrando", end: "em cruzeiro" } },
      { id: "windowFrame", type: "overlay-2d", visible: true, state: { start: "transparente", end: "moldura lateral" } },
    ],
    animations: [
      { type: "spring", target: "carMain.scale", startFrame: 0, endFrame: 32, from: 0, to: 1, damping: 10, unit: "0-1" },
      { type: "interpolate", target: "carMain.x", startFrame: 0, endFrame: end(2), from: -0.4, to: 0.4, easing: "soft", unit: "u3d" },
      { type: "interpolate", target: "carMain.z", startFrame: 0, endFrame: 1, from: 3.2, to: 3.2, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "carMain.yaw", startFrame: 0, endFrame: 1, from: 0, to: 0, easing: "linear", unit: "deg" },
      { type: "interpolate", target: "scroll.offset", startFrame: 0, endFrame: end(2), from: 0, to: 28, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "windowFrame.opacity", startFrame: W("s3", 8), endFrame: W("s3", 11), from: 0, to: 0.85, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "windowFrame.opacity", startFrame: end(2) - 14, endFrame: end(2), from: 0.85, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "PARECE PERSEGUIÇÃO", variant: "negative", appearAt: W("s3", 11), disappearAt: end(2) - 6 },
    ],
    highlights: ["POSTES", "ÁRVORES", "VOANDO", "LUA", "PARADA"],
    captions: [
      { text: "Só que postes", from: voLocal("s3"), to: s(1.2) },
      { text: "e árvores passam", from: s(1.2), to: s(2.3) },
      { text: "voando, mas a Lua", from: s(2.3), to: s(3.6) },
      { text: "segue parada", from: s(3.6), to: s(4.6) },
      { text: "na janela.", from: s(4.6), to: end(2) - 4 },
    ],
    audioCues: [
      narration("s3"),
      sfx("whoosh", W("s3", 5), 0.24),
      sfx("whoosh", W("s3", 7), 0.2),
      sfx("badge", W("s3", 11), 0.26),
    ],
  },

  // 4. QUEBRA DA HIPÓTESE — DUAS PESSOAS (00:13:00 – 00:18:15 | 390 – 555 | 5,5 s)
  {
    id: "scene-04-hipotese-duas-pessoas",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "Será que te persegue? Duas pessoas em sentidos opostos veem o mesmo efeito.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [
        key(0, P.carWindow),
        key(s(1.3), P.twoWalkers, "soft"),
        key(s(4.2), orbit([0, 1.8, 0.6], 35, 10, 28), "soft"),
        key(end(3), P.twoWalkers, "soft"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "clouds", type: "nuvens-baixas", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true },
      { id: "trees", type: "faixa-proxima", visible: true },
      { id: "houses", type: "faixa-media", visible: true },
      { id: "mountains", type: "faixa-distante", visible: true },
      { id: "moon", type: "astro-lua", visible: true },
      { id: "walkerA", type: "personagem", visible: true, state: { start: "x=-0,8 indo à esquerda", end: "x=-5,4" } },
      { id: "walkerB", type: "personagem", visible: true, state: { start: "x=+0,8 indo à direita", end: "x=+5,4" } },
      { id: "sightRays", type: "geometria-oticas", visible: true, state: { start: "ocultos", end: "dois raios quase paralelos à Lua" } },
    ],
    animations: [
      { type: "interpolate", target: "carMain.scale", startFrame: 0, endFrame: 12, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "spring", target: "walkerA.scale", startFrame: 14, endFrame: 46, from: 0, to: 1, damping: 10, unit: "0-1" },
      { type: "spring", target: "walkerB.scale", startFrame: 20, endFrame: 52, from: 0, to: 1, damping: 10, unit: "0-1" },
      { type: "interpolate", target: "walkerA.x", startFrame: 38, endFrame: end(3) - 10, from: -0.8, to: -5.4, easing: "inOut", unit: "u3d" },
      { type: "interpolate", target: "walkerB.x", startFrame: 38, endFrame: end(3) - 10, from: 0.8, to: 5.4, easing: "inOut", unit: "u3d" },
      { type: "interpolate", target: "rayMoon.draw", startFrame: W("s4", 9), endFrame: W("s4", 11) + 10, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "rayMoonB.draw", startFrame: W("s4", 9) + 4, endFrame: W("s4", 11) + 14, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "rayMoonB.draw", startFrame: end(3) - 12, endFrame: end(3), from: 1, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "NÃO SEGUE OS DOIS", variant: "negative", appearAt: W("s4", 7), disappearAt: W("s4", 11) - 4 },
      { text: "ILUSÃO DE ÓTICA", variant: "info", appearAt: W("s4", 11), disappearAt: end(3) - 6 },
    ],
    highlights: ["PERSEGUE", "DUAS", "OPOSTOS", "MESMO", "EFEITO"],
    captions: [
      { text: "Será que", from: voLocal("s4"), to: s(1.0) },
      { text: "te persegue?", from: s(1.0), to: s(1.8) },
      { text: "Duas pessoas em", from: s(1.8), to: s(2.9) },
      { text: "sentidos opostos", from: s(2.9), to: s(4.0) },
      { text: "veem o mesmo.", from: s(4.0), to: end(3) - 4 },
    ],
    audioCues: [
      narration("s4"),
      sfx("whoosh-soft", 2, 0.25),
      sfx("pop-high", 20, 0.2),
      sfx("buzz", W("s4", 7), 0.22),
      sfx("badge", W("s4", 11), 0.26),
    ],
  },

  // 5. GEOMETRIA — OBJETO PRÓXIMO 45° (00:18:15 – 00:24:00 | 555 – 720 | 5,5 s)
  {
    id: "scene-05-angulo-perto",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "Teste num poste a dez metros. Ande dez metros: gira quarenta e cinco graus.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [
        key(0, P.twoWalkers),
        key(s(1.2), P.topPost, "soft"),
        key(s(4.2), orbit([1.4, 0.4, 2.2], 22, -6, 60), "soft"),
        key(end(4), P.topPost, "soft"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true, state: { start: "poste herói destacado", end: "destacado em (0, +1,4)" } },
      { id: "trees", type: "faixa-proxima", visible: true },
      { id: "houses", type: "faixa-media", visible: true },
      { id: "mountains", type: "faixa-distante", visible: true },
      { id: "walkerA", type: "personagem", visible: true, state: { start: "x=0, z=+3,2 (10 m do poste)", end: "x=+1,8 (andou 10 m)" } },
      { id: "groundRuler", type: "guia-escala", visible: true, state: { start: "oculto", end: "triângulo retângulo 10 m × 10 m" } },
      { id: "sightRays", type: "geometria-oticas", visible: true, state: { start: "raio inicial 0°", end: "raio girado 45°" } },
      { id: "angleArcs", type: "transferidor-3d", visible: true, state: { start: "0°", end: "45°" } },
    ],
    animations: [
      { type: "interpolate", target: "rayMoon.draw", startFrame: 0, endFrame: 12, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "walkerB.scale", startFrame: 0, endFrame: 10, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "walkerA.x", startFrame: 0, endFrame: 22, from: -5.4, to: 0, easing: "out", unit: "u3d" },
      { type: "interpolate", target: "ruler.draw", startFrame: W("s5", 2), endFrame: W("s5", 5) + 8, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "rayPost.draw", startFrame: W("s5", 2), endFrame: W("s5", 5) + 8, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "walkerA.x", startFrame: W("s5", 6), endFrame: W("s5", 12), from: 0, to: 1.8, easing: "inOut", unit: "u3d" },
      { type: "interpolate", target: "arcPost.angle", startFrame: W("s5", 6), endFrame: W("s5", 12), from: 0, to: 45, easing: "inOut", unit: "deg" },
    ],
    badges: [
      { text: "POSTE PERTO: 45°", variant: "info", subtitle: "10 m de lado → Δθ = 45°", appearAt: W("s5", 9), disappearAt: end(4) - 6 },
    ],
    highlights: ["POSTE", "DEZ", "METROS", "GIRA", "QUARENTA", "CINCO", "GRAUS"],
    captions: [
      { text: "Teste num poste", from: voLocal("s5"), to: s(1.3) },
      { text: "a dez metros.", from: s(1.3), to: s(2.4) },
      { text: "Ande dez metros:", from: s(2.4), to: s(3.6) },
      { text: "gira 45 graus.", from: s(3.6), to: end(4) - 4 },
    ],
    audioCues: [
      narration("s5"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("tick", W("s5", 6), 0.2),
      sfx("badge", W("s5", 9), 0.26),
      sfx("ding", W("s5", 12), 0.28),
    ],
  },

  // 6. TRÊS CAMADAS → PARALAXE (00:24:00 – 00:30:00 | 720 – 900 | 6,0 s)
  {
    id: "scene-06-camadas-paralaxe",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "A casa a cem metros gira quase seis graus; a montanha mal mexe. É paralaxe.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [
        key(0, P.topPost),
        key(s(1.3), P.topLayers, "soft"),
        key(s(4.8), orbit([0.8, 0.6, -1.0], 40, -6, 44), "soft"),
        key(end(5), P.topLayers, "soft"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true, state: { start: "arco 45° ativo", end: "45°" } },
      { id: "trees", type: "faixa-proxima", visible: true },
      { id: "houses", type: "faixa-media", visible: true, state: { start: "destaque casa 100 m", end: "arco ~5,7°" } },
      { id: "mountains", type: "faixa-distante", visible: true, state: { start: "destaque montanha 10 km", end: "arco ~0,06°" } },
      { id: "walkerA", type: "personagem", visible: true, state: { start: "x=0", end: "x=+1,8" } },
      { id: "groundRuler", type: "guia-escala", visible: true },
      { id: "sightRays", type: "geometria-oticas", visible: true, state: { start: "1 raio", end: "3 raios (vermelho, âmbar, violeta)" } },
      { id: "angleArcs", type: "transferidor-3d", visible: true, state: { start: "poste 45°", end: "45° / ~5,7° / ~0,06°" } },
    ],
    animations: [
      { type: "interpolate", target: "layers.highlight", startFrame: 8, endFrame: 32, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "walkerA.x", startFrame: 0, endFrame: 18, from: 1.8, to: 0, easing: "out", unit: "u3d" },
      { type: "interpolate", target: "arcPost.angle", startFrame: 0, endFrame: 18, from: 45, to: 0, easing: "out", unit: "deg" },
      { type: "interpolate", target: "rayHouse.draw", startFrame: W("s6", 1), endFrame: W("s6", 4), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "rayMountain.draw", startFrame: W("s6", 9), endFrame: W("s6", 11), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "walkerA.x", startFrame: W("s6", 1), endFrame: W("s6", 12), from: 0, to: 1.8, easing: "inOut", unit: "u3d" },
      { type: "interpolate", target: "arcPost.angle", startFrame: W("s6", 1), endFrame: W("s6", 12), from: 0, to: 45, easing: "inOut", unit: "deg" },
      { type: "interpolate", target: "arcHouse.angle", startFrame: W("s6", 1), endFrame: W("s6", 8), from: 0, to: 5.7, easing: "inOut", unit: "deg" },
      // Arco visual ampliado 10x (0,6° geométrico) para legibilidade no celular; rótulo exibe o valor real ~0,06°.
      { type: "interpolate", target: "arcMountain.angle", startFrame: W("s6", 10), endFrame: W("s6", 12), from: 0, to: 0.6, easing: "inOut", unit: "deg" },
    ],
    badges: [
      { text: "PARALAXE", variant: "positive", subtitle: "Ângulo muda com a distância", appearAt: W("s6", 13), disappearAt: end(5) - 4 },
    ],
    highlights: ["CASA", "SEIS", "GRAUS", "MONTANHA", "PARALAXE"],
    captions: [
      { text: "A casa a 100 m", from: voLocal("s6"), to: s(1.9) },
      { text: "gira quase 6°;", from: s(1.9), to: s(3.4) },
      { text: "a montanha", from: s(3.4), to: s(4.4) },
      { text: "mal mexe.", from: s(4.4), to: s(5.1) },
      { text: "É paralaxe.", from: s(5.1), to: end(5) - 4 },
    ],
    audioCues: [
      narration("s6"),
      sfx("click", W("s6", 1), 0.22),
      sfx("click", W("s6", 10), 0.22),
      sfx("shimmer", W("s6", 13), 0.26),
      sfx("badge", W("s6", 13), 0.28),
    ],
  },

  // 7. GANCHO 2 — RETENÇÃO EXATAMENTE AOS 30 SEGUNDOS (00:30:00 – 00:34:15 | 900 – 1035 | 4,5 s)
  {
    id: "scene-07-gancho-30s",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Espera! Agora vem o choque: quantas Terras cabem até a Lua?",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [
        key(0, P.topLayers),
        key(s(0.65), P.hook30Snap, "out"),
        key(s(3.6), orbit([0, 5.1, -4.0], 23.5, -5, 4), "soft"),
        key(end(6), P.skyIllusion, "soft"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "clouds", type: "nuvens-baixas", visible: true },
      { id: "mountains", type: "faixa-distante", visible: true },
      { id: "moon", type: "astro-lua", visible: true, state: { start: "destaque de impacto", end: "brilho alto no céu" } },
      { id: "guessCounter", type: "overlay-2d3d", visible: true, state: { start: "oculto", end: "ciclando palpites 2? → 5? → 10? → ??" } },
    ],
    animations: [
      { type: "interpolate", target: "rayPost.draw", startFrame: 0, endFrame: 10, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "rayHouse.draw", startFrame: 0, endFrame: 10, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "rayMountain.draw", startFrame: 0, endFrame: 10, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "ruler.draw", startFrame: 0, endFrame: 10, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "layers.highlight", startFrame: 0, endFrame: 12, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "space.bg", startFrame: 0, endFrame: 16, from: 0, to: 0.45, easing: "out", unit: "0-1" },
      { type: "spring", target: "guessCounter.open", startFrame: W("s7", 4), endFrame: W("s7", 4) + 32, from: 0, to: 1, damping: 9, unit: "0-1" },
      { type: "interpolate", target: "guessCounter.step", startFrame: W("s7", 5), endFrame: end(6) - 14, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "guessCounter.open", startFrame: end(6) - 12, endFrame: end(6), from: 1, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "QUANTAS TERRAS CABEM?", variant: "warning", icon: "?", subtitle: "Chute antes de ver!", appearAt: W("s7", 0), disappearAt: end(6) - 6 },
    ],
    highlights: ["ESPERA", "CHOQUE", "QUANTAS", "TERRAS", "LUA"],
    captions: [
      { text: "Espera!", from: voLocal("s7"), to: s(0.8) },
      { text: "Agora vem", from: s(0.8), to: s(1.6) },
      { text: "o choque:", from: s(1.6), to: s(2.3) },
      { text: "quantas Terras", from: s(2.3), to: s(3.3) },
      { text: "cabem até a Lua?", from: s(3.3), to: end(6) - 4 },
    ],
    audioCues: [
      narration("s7"),
      sfx("whoosh-big", 0, 0.3),
      sfx("thud", 8, 0.26),
      sfx("badge", W("s7", 0), 0.28),
      sfx("tick", W("s7", 5), 0.2),
      sfx("tick", W("s7", 7), 0.22),
      sfx("tick", W("s7", 9), 0.24),
    ],
  },

  // 8. OBSTÁCULO — ILUSÃO DE ESCALA NAS NUVENS (00:34:15 – 00:39:00 | 1035 – 1170 | 4,5 s)
  {
    id: "scene-08-obstaculo-escala",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "No céu, parece perto, logo atrás das nuvens. Só que não!",
    camera: {
      projection: "perspective",
      movement: "vertical",
      keys: [
        key(0, P.skyIllusion),
        key(s(3.0), orbit([0, 4.2, -3.5], 32, 6, 8), "soft"),
        key(end(7), P.spaceEntry, "inOut"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true, state: { start: "visível", end: "encolhendo no fim" } },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "clouds", type: "nuvens-baixas", visible: true, state: { start: "próximas da Lua falsa", end: "afastadas" } },
      { id: "lampPosts", type: "faixa-proxima", visible: true },
      { id: "houses", type: "faixa-media", visible: true },
      { id: "mountains", type: "faixa-distante", visible: true },
      { id: "moon", type: "astro-lua", visible: true, state: { start: "trazida perto das nuvens", end: "recuando ao espaço" } },
    ],
    animations: [
      { type: "interpolate", target: "space.bg", startFrame: 0, endFrame: 12, from: 0.45, to: 0, easing: "out", unit: "0-1" },
      { type: "spring", target: "moon.lowFalse", startFrame: W("s8", 2), endFrame: W("s8", 2) + 34, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "falseScaleX.draw", startFrame: W("s8", 8), endFrame: W("s8", 8) + 14, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "diorama.scale", startFrame: end(7) - 20, endFrame: end(7), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "space.bg", startFrame: end(7) - 24, endFrame: end(7), from: 0, to: 1, easing: "inOut", unit: "0-1" },
    ],
    badges: [
      { text: "ESCALA ENGANOSA", variant: "negative", appearAt: W("s8", 8), disappearAt: end(7) - 6 },
    ],
    highlights: ["PERTO", "ATRÁS", "NUVENS", "NÃO"],
    captions: [
      { text: "No céu, parece", from: voLocal("s8"), to: s(1.3) },
      { text: "perto, logo atrás", from: s(1.3), to: s(2.5) },
      { text: "das nuvens.", from: s(2.5), to: s(3.3) },
      { text: "Só que não!", from: s(3.3), to: end(7) - 4 },
    ],
    audioCues: [
      narration("s8"),
      sfx("buzz", W("s8", 8), 0.24),
      sfx("badge", W("s8", 8), 0.26),
      sfx("whoosh-big", end(7) - 22, 0.3),
    ],
  },

  // 9. PAYOFF DO GANCHO 2 — DISTÂNCIA REAL (30 TERRAS) (00:39:00 – 00:46:00 | 1170 – 1380 | 7,0 s)
  {
    id: "scene-09-distancia-real",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    voKey: "s9",
    narration: "Na média, são trezentos e oitenta e quatro mil quilômetros: cerca de trinta Terras lado a lado.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [
        key(0, P.spaceEntry),
        key(s(3.5), orbit([0, 1.25, 0], 44, -6, 3), "soft"),
        key(end(8), P.spaceStrip, "soft"),
      ],
    },
    objects: [
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "spaceSystem", type: "sistema-espacial", visible: true, state: { start: "Terra embaixo (y=-4,2) e Lua no topo (y=+5,4)", end: "escala de distância real" } },
      { id: "earthChain30", type: "escala-30-terras", visible: true, state: { start: "0 mini-Terras", end: "30 mini-Terras empilhadas" } },
    ],
    animations: [
      { type: "interpolate", target: "falseScaleX.draw", startFrame: 0, endFrame: 1, from: 1, to: 0, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "moon.lowFalse", startFrame: 0, endFrame: 1, from: 1, to: 0, easing: "linear", unit: "0-1" },
      { type: "spring", target: "space.scale", startFrame: 0, endFrame: 34, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "earthChain.count", startFrame: W("s9", 10), endFrame: end(8) - 18, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "~384.400 KM", variant: "positive", subtitle: "Média (~30 Terras)", appearAt: W("s9", 3), disappearAt: end(8) - 6 },
    ],
    highlights: ["MÉDIA", "TREZENTOS", "OITENTA", "QUATRO", "MIL", "TRINTA", "TERRAS"],
    captions: [
      { text: "Na média, são", from: voLocal("s9"), to: s(1.3) },
      { text: "384 mil km:", from: s(1.3), to: s(4.0) },
      { text: "cerca de 30", from: s(4.0), to: s(5.1) },
      { text: "Terras lado", from: s(5.1), to: s(5.9) },
      { text: "a lado.", from: s(5.9), to: end(8) - 4 },
    ],
    audioCues: [
      narration("s9"),
      sfx("glow", 4, 0.24),
      sfx("badge", W("s9", 3), 0.28),
      sfx("tick", W("s9", 12), 0.16),
      sfx("tick", W("s9", 14), 0.18),
      sfx("ding", end(8) - 20, 0.26),
    ],
  },

  // 10. CONSEQUÊNCIA GEOMÉTRICA — RAIOS PARALELOS (00:46:00 – 00:52:15 | 1380 – 1575 | 6,5 s)
  {
    id: "scene-10-angulo-lua",
    startFrame: sc(9).from,
    durationInFrames: sc(9).durationInFrames,
    voKey: "s10",
    narration: "Rodando dez quilômetros, o ângulo muda menos de dois milésimos de grau. Invisível a olho nu.",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [
        key(0, P.spaceStrip),
        key(s(1.6), P.parallelView, "soft"),
        key(s(5.0), orbit([0, 1.2, -0.8], 39, -5, 31), "soft"),
        key(end(9), P.splitBase, "inOut"),
      ],
    },
    objects: [
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "pedestal", type: "base-diorama", visible: true, state: { start: "retornando", end: "visível" } },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "carMain", type: "veiculo", visible: true, state: { start: "x=-4,5", end: "x=+4,5 (10 km esquemáticos)" } },
      { id: "moon", type: "astro-lua", visible: true, state: { start: "distante", end: "distante (esquemático)" } },
      { id: "sightRays", type: "geometria-oticas", visible: true, state: { start: "ocultos", end: "2 raios cianos paralelos + lupa 0,0015°" } },
    ],
    animations: [
      { type: "interpolate", target: "earthChain.count", startFrame: 0, endFrame: 16, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "space.scale", startFrame: 0, endFrame: 20, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "space.bg", startFrame: 8, endFrame: 34, from: 1, to: 0, easing: "inOut", unit: "0-1" },
      { type: "spring", target: "diorama.scale", startFrame: 14, endFrame: 46, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "spring", target: "carMain.scale", startFrame: 16, endFrame: 48, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "carMain.x", startFrame: 24, endFrame: 116, from: -4.5, to: 4.5, easing: "inOut", unit: "u3d" },
      { type: "interpolate", target: "rayParallel.draw", startFrame: 24, endFrame: 116, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "magnifier.open", startFrame: W("s10", 6), endFrame: W("s10", 6) + 34, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "magnifier.open", startFrame: end(9) - 16, endFrame: end(9), from: 1, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "RAIOS PARALELOS", variant: "positive", subtitle: "Δθ ≈ 0,0015° em 10 km", appearAt: W("s10", 8), disappearAt: end(9) - 6 },
    ],
    highlights: ["DEZ", "QUILÔMETROS", "ÂNGULO", "MILÉSIMOS", "GRAU", "INVISÍVEL"],
    captions: [
      { text: "Rodando 10 km,", from: voLocal("s10"), to: s(1.4) },
      { text: "o ângulo muda", from: s(1.4), to: s(2.5) },
      { text: "menos de 0,002°.", from: s(2.5), to: s(4.5) },
      { text: "Invisível", from: s(4.5), to: s(5.4) },
      { text: "a olho nu.", from: s(5.4), to: end(9) - 4 },
    ],
    audioCues: [
      narration("s10"),
      sfx("whoosh-soft", 10, 0.25),
      sfx("shimmer", W("s10", 8), 0.24),
      sfx("badge", W("s10", 8), 0.28),
    ],
  },

  // 11. TELA DIVIDIDA — POSTE × LUA (00:52:15 – 00:59:00 | 1575 – 1770 | 6,5 s)
  {
    id: "scene-11-comparacao-split",
    startFrame: sc(10).from,
    durationInFrames: sc(10).durationInFrames,
    voKey: "s11",
    narration: "Compare: o poste muda de ângulo e some atrás; a Lua mantém o ângulo sempre fixo.",
    camera: {
      projection: "perspective",
      movement: "split",
      keys: [
        key(0, P.splitBase),
        key(s(3.2), orbit([0, 1.3, 1.2], 25, 5, 14), "soft"),
        key(end(10), P.twinRoad, "inOut"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true },
      { id: "moon", type: "astro-lua", visible: true },
      { id: "carMain", type: "veiculo", visible: true },
      { id: "splitCompare", type: "tela-dividida-3d", visible: true, state: { start: "abrindo 2 painéis", end: "fechando 2 painéis" } },
    ],
    animations: [
      { type: "interpolate", target: "rayParallel.draw", startFrame: 0, endFrame: 12, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "spring", target: "split.open", startFrame: 0, endFrame: 32, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "carMain.x", startFrame: 40, endFrame: 42, from: 4.5, to: 0, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "split.carX", startFrame: 14, endFrame: end(10) - 20, from: -3.5, to: 3.5, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "split.focus", startFrame: W("s11", 9), endFrame: W("s11", 11), from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "split.open", startFrame: end(10) - 18, endFrame: end(10), from: 1, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "ÂNGULO MUDA", variant: "negative", slot: "left", subtitle: "Poste perto", appearAt: W("s11", 2), disappearAt: end(10) - 10 },
      { text: "ÂNGULO FIXO", variant: "positive", slot: "right", subtitle: "Lua longe", appearAt: W("s11", 10), disappearAt: end(10) - 10 },
    ],
    highlights: ["COMPARE", "POSTE", "MUDA", "LUA", "FIXO"],
    captions: [
      { text: "Compare: o poste", from: voLocal("s11"), to: s(1.4) },
      { text: "muda de ângulo", from: s(1.4), to: s(2.5) },
      { text: "e some atrás;", from: s(2.5), to: s(3.7) },
      { text: "a Lua mantém", from: s(3.7), to: s(4.8) },
      { text: "o ângulo fixo.", from: s(4.8), to: end(10) - 4 },
    ],
    audioCues: [
      narration("s11"),
      sfx("whoosh", 0, 0.25),
      sfx("badge", W("s11", 2), 0.24),
      sfx("badge", W("s11", 10), 0.26),
      sfx("whoosh-soft", end(10) - 18, 0.22),
    ],
  },

  // 12. NOVO OBSTÁCULO — ATALHO DO CÉREBRO (00:59:00 – 01:05:15 | 1770 – 1965 | 6,5 s)
  {
    id: "scene-12-atalho-cerebro",
    startFrame: sc(11).from,
    durationInFrames: sc(11).durationInFrames,
    voKey: "s12",
    narration: "Só que, se está parada, por que parece acompanhar? Por causa de um atalho do cérebro.",
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [
        key(0, P.twinRoad),
        key(s(3.2), orbit([0.1, 1.7, 1.7], 21, -15, 16), "soft"),
        key(end(11), P.brainFocus, "soft"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true, state: { start: "deslizando", end: "deslizando" } },
      { id: "trees", type: "faixa-proxima", visible: true },
      { id: "houses", type: "faixa-media", visible: true },
      { id: "mountains", type: "faixa-distante", visible: true },
      { id: "moon", type: "astro-lua", visible: true },
      { id: "carMain", type: "veiculo", visible: true, state: { start: "faixa externa", end: "emparelhado" } },
      { id: "carTwin", type: "veiculo", visible: true, state: { start: "entrando ao lado", end: "mesma velocidade" } },
      { id: "brainCue", type: "overlay-2d3d", visible: true, state: { start: "oculto", end: "surgindo no fim" } },
    ],
    animations: [
      { type: "interpolate", target: "scroll.offset", startFrame: 0, endFrame: end(11), from: 28, to: 52, easing: "linear", unit: "u3d" },
      { type: "spring", target: "carTwin.scale", startFrame: W("s12", 5), endFrame: W("s12", 5) + 32, from: 0, to: 1, damping: 10, unit: "0-1" },
      { type: "interpolate", target: "carTwin.x", startFrame: W("s12", 5), endFrame: W("s12", 11), from: -5.0, to: 0, easing: "out", unit: "u3d" },
      { type: "interpolate", target: "carTwin.opacity", startFrame: 0, endFrame: 1, from: 1, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "brainCue.opacity", startFrame: W("s12", 13), endFrame: end(11), from: 0, to: 0.65, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "ATALHO DO CÉREBRO?", variant: "warning", icon: "?", appearAt: W("s12", 13), disappearAt: end(11) - 6 },
    ],
    highlights: ["PARADA", "ACOMPANHAR", "ATALHO", "CÉREBRO"],
    captions: [
      { text: "Se está parada,", from: voLocal("s12"), to: s(1.8) },
      { text: "por que parece", from: s(1.8), to: s(2.9) },
      { text: "acompanhar?", from: s(2.9), to: s(3.9) },
      { text: "Por causa de um", from: s(3.9), to: s(5.1) },
      { text: "atalho do cérebro.", from: s(5.1), to: end(11) - 4 },
    ],
    audioCues: [
      narration("s12"),
      sfx("pop", W("s12", 5), 0.22),
      sfx("badge", W("s12", 13), 0.26),
    ],
  },

  // 13. SOLUÇÃO — REFERENCIAL VISUAL (01:05:15 – 01:11:15 | 1965 – 2145 | 6,0 s)
  {
    id: "scene-13-referencial",
    startFrame: sc(12).from,
    durationInFrames: sc(12).durationInFrames,
    voKey: "s13",
    narration: "Na Terra, algo fixo na janela enquanto a rua corre costuma andar junto com você.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [
        key(0, P.brainFocus),
        key(s(3.2), orbit([0.2, 2.2, 1.0], 24, -4, 22), "soft"),
        key(end(12), P.cornerTop, "inOut"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true, state: { start: "deslizando", end: "deslizando" } },
      { id: "trees", type: "faixa-proxima", visible: true },
      { id: "houses", type: "faixa-media", visible: true },
      { id: "mountains", type: "faixa-distante", visible: true },
      { id: "moon", type: "astro-lua", visible: true },
      { id: "carMain", type: "veiculo", visible: true },
      { id: "carTwin", type: "veiculo", visible: true, state: { start: "sólido ao lado", end: "translúcido comparado à Lua" } },
      { id: "sightRays", type: "geometria-oticas", visible: true, state: { start: "linha dourada ao carro", end: "sobe até a Lua" } },
      { id: "brainCue", type: "overlay-2d3d", visible: true, state: { start: "ativo", end: "saindo no fim" } },
    ],
    animations: [
      { type: "interpolate", target: "scroll.offset", startFrame: 0, endFrame: end(12) - 24, from: 52, to: 72, easing: "out", unit: "u3d" },
      { type: "interpolate", target: "brainCue.opacity", startFrame: 0, endFrame: 22, from: 0.65, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "carTwin.opacity", startFrame: W("s13", 8), endFrame: W("s13", 12), from: 1, to: 0.35, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "rayMoon.draw", startFrame: W("s13", 3), endFrame: W("s13", 8), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "carTwin.scale", startFrame: end(12) - 22, endFrame: end(12), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "brainCue.opacity", startFrame: end(12) - 20, endFrame: end(12), from: 1, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "REFERENCIAL VISUAL", variant: "positive", subtitle: "Atalho da percepção", appearAt: W("s13", 11), disappearAt: end(12) - 8 },
    ],
    highlights: ["FIXO", "JANELA", "RUA", "CORRE", "ANDAR", "JUNTO"],
    captions: [
      { text: "Na Terra, algo", from: voLocal("s13"), to: s(1.4) },
      { text: "fixo na janela", from: s(1.4), to: s(2.6) },
      { text: "enquanto a rua", from: s(2.6), to: s(3.6) },
      { text: "corre costuma", from: s(3.6), to: s(4.6) },
      { text: "andar com você.", from: s(4.6), to: end(12) - 4 },
    ],
    audioCues: [
      narration("s13"),
      sfx("shimmer", W("s13", 11), 0.24),
      sfx("badge", W("s13", 11), 0.28),
    ],
  },

  // 14. PROVA PRÁTICA — CURVA DE 90° (01:11:15 – 01:18:00 | 2145 – 2340 | 6,5 s)
  {
    id: "scene-14-teste-curva",
    startFrame: sc(13).from,
    durationInFrames: sc(13).durationInFrames,
    voKey: "s14",
    narration: "Quer provar? Faça uma curva de noventa graus. Seu olhar gira e ela troca de janela.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [
        key(0, P.cornerTop),
        key(s(3.2), orbit([4.2, 1.0, 0.8], 25, 28, 36), "soft"),
        key(s(5.3), orbit([4.5, 1.2, -0.4], 23, 18, 28), "soft"),
        key(end(13), P.earthSpin, "inOut"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true },
      { id: "road", type: "estrada-noturna", visible: true, state: { start: "curva de 90° à esquerda em x=+4,5", end: "ativa" } },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true },
      { id: "trees", type: "faixa-proxima", visible: true },
      { id: "houses", type: "faixa-media", visible: true },
      { id: "mountains", type: "faixa-distante", visible: true },
      { id: "moon", type: "astro-lua", visible: true, state: { start: "direção -z fixa", end: "agora no para-brisa" } },
      { id: "carMain", type: "veiculo", visible: true, state: { start: "indo em +x (yaw 0°)", end: "virado para -z (yaw 90°)" } },
      { id: "sightRays", type: "geometria-oticas", visible: true, state: { start: "raio lateral -z", end: "raio frontal -z" } },
      { id: "angleArcs", type: "transferidor-3d", visible: true, state: { start: "0°", end: "arco amarelo 90° no chão" } },
      { id: "windowFrame", type: "overlay-2d", visible: true, state: { start: "lateral", end: "para-brisa" } },
    ],
    animations: [
      { type: "interpolate", target: "carMain.x", startFrame: 8, endFrame: W("s14", 5), from: 0, to: 4.5, easing: "inOut", unit: "u3d" },
      { type: "interpolate", target: "carMain.yaw", startFrame: W("s14", 4), endFrame: W("s14", 11), from: 0, to: 90, easing: "inOut", unit: "deg" },
      { type: "interpolate", target: "arcCurve.angle", startFrame: W("s14", 4), endFrame: W("s14", 11), from: 0, to: 90, easing: "inOut", unit: "deg" },
      { type: "interpolate", target: "carMain.z", startFrame: W("s14", 10), endFrame: end(13) - 24, from: 3.2, to: -0.6, easing: "out", unit: "u3d" },
      { type: "interpolate", target: "windowFrame.opacity", startFrame: W("s14", 11), endFrame: W("s14", 13), from: 0, to: 0.78, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "windowFrame.mode", startFrame: W("s14", 11), endFrame: W("s14", 14), from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "windowFrame.opacity", startFrame: end(13) - 24, endFrame: end(13) - 10, from: 0.78, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "diorama.scale", startFrame: end(13) - 22, endFrame: end(13), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "space.bg", startFrame: end(13) - 24, endFrame: end(13), from: 0, to: 1, easing: "inOut", unit: "0-1" },
    ],
    badges: [
      { text: "TESTE DA CURVA", variant: "positive", subtitle: "Lua muda de janela", appearAt: W("s14", 4), disappearAt: end(13) - 10 },
    ],
    highlights: ["PROVAR", "CURVA", "NOVENTA", "GRAUS", "TROCA", "JANELA"],
    captions: [
      { text: "Quer provar?", from: voLocal("s14"), to: s(1.1) },
      { text: "Faça uma curva", from: s(1.1), to: s(2.2) },
      { text: "de 90 graus.", from: s(2.2), to: s(3.4) },
      { text: "Seu olhar gira", from: s(3.4), to: s(4.6) },
      { text: "e troca de janela.", from: s(4.6), to: end(13) - 4 },
    ],
    audioCues: [
      narration("s14"),
      sfx("whoosh", W("s14", 4), 0.24),
      sfx("badge", W("s14", 4), 0.26),
      sfx("ding", W("s14", 13), 0.28),
      sfx("whoosh-soft", end(13) - 22, 0.24),
    ],
  },

  // 15. NUANCE CIENTÍFICA — ROTAÇÃO DA TERRA (01:18:00 – 01:24:00 | 2340 – 2520 | 6,0 s)
  {
    id: "scene-15-rotacao-terra",
    startFrame: sc(14).from,
    durationInFrames: sc(14).durationInFrames,
    voKey: "s15",
    narration: "Se ela cruzar o céu após horas, é a rotação da Terra, não seus passos.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [
        key(0, P.earthSpin),
        key(s(3.4), orbit([0, 0.55, 0], 24.0, 10, 16), "soft"),
        key(end(14), P.finalDiorama, "inOut"),
      ],
    },
    objects: [
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "spaceSystem", type: "sistema-espacial", visible: true, state: { start: "Terra girando 0°", end: "Terra girou 90° (time-lapse 6 h)" } },
      { id: "rotationTrail", type: "arco-celeste", visible: true, state: { start: "oculto", end: "trilha ~14,5°/h (rotação 15°/h)" } },
    ],
    animations: [
      { type: "interpolate", target: "rayMoon.draw", startFrame: 0, endFrame: 1, from: 1, to: 0, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "arcCurve.angle", startFrame: 0, endFrame: 1, from: 90, to: 0, easing: "linear", unit: "deg" },
      { type: "spring", target: "space.scale", startFrame: 0, endFrame: 32, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "earth.spin", startFrame: 12, endFrame: end(14) - 24, from: 0, to: 90, easing: "inOut", unit: "deg" },
      { type: "interpolate", target: "rotationTrail.draw", startFrame: 16, endFrame: end(14) - 24, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "space.scale", startFrame: end(14) - 22, endFrame: end(14), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "space.bg", startFrame: end(14) - 24, endFrame: end(14), from: 1, to: 0, easing: "inOut", unit: "0-1" },
    ],
    badges: [
      { text: "ROTAÇÃO DA TERRA", variant: "info", subtitle: "Move o céu em horas (~14,5°/h)", appearAt: W("s15", 9), disappearAt: end(14) - 8 },
    ],
    highlights: ["CRUZAR", "CÉU", "HORAS", "ROTAÇÃO", "TERRA"],
    captions: [
      { text: "Se ela cruzar", from: voLocal("s15"), to: s(1.4) },
      { text: "o céu após horas,", from: s(1.4), to: s(2.9) },
      { text: "é a rotação", from: s(2.9), to: s(3.9) },
      { text: "da Terra,", from: s(3.9), to: s(4.7) },
      { text: "não seus passos.", from: s(4.7), to: end(14) - 4 },
    ],
    audioCues: [
      narration("s15"),
      sfx("glow", 14, 0.22),
      sfx("badge", W("s15", 9), 0.26),
      sfx("whoosh-soft", end(14) - 22, 0.24),
    ],
  },

  // 16. FECHAMENTO — RECOMPENSA NARRATIVA (01:24:00 – 01:30:00 | 2520 – 2700 | 6,0 s)
  {
    id: "scene-16-fechamento",
    startFrame: sc(15).from,
    durationInFrames: sc(15).durationInFrames,
    voKey: "s16",
    narration: "Pronto: tanta distância gera quase zero paralaxe. Agora você entende por que ela parece seguir.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [
        key(0, P.finalDiorama),
        key(end(15), P.finalEnd, "soft"),
      ],
    },
    objects: [
      { id: "pedestal", type: "base-diorama", visible: true, state: { start: "retornando", end: "maquete completa" } },
      { id: "road", type: "estrada-noturna", visible: true },
      { id: "stars", type: "campo-estrelas", visible: true },
      { id: "clouds", type: "nuvens-baixas", visible: true },
      { id: "lampPosts", type: "faixa-proxima", visible: true },
      { id: "trees", type: "faixa-proxima", visible: true },
      { id: "houses", type: "faixa-media", visible: true },
      { id: "mountains", type: "faixa-distante", visible: true },
      { id: "moon", type: "astro-lua", visible: true, state: { start: "brilho suave", end: "brilho final" } },
      { id: "walkerA", type: "personagem", visible: true, state: { start: "em x=-2,8", end: "caminhando em paz" } },
      { id: "carMain", type: "veiculo", visible: true, state: { start: "na curva x=+4,5", end: "em movimento suave" } },
      { id: "sightRays", type: "geometria-oticas", visible: true, state: { start: "ocultos", end: "raios paralelos suaves" } },
    ],
    animations: [
      { type: "spring", target: "diorama.scale", startFrame: 0, endFrame: 34, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "walkerA.x", startFrame: 0, endFrame: end(15), from: -2.8, to: -0.6, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "carMain.x", startFrame: 0, endFrame: 1, from: 4.5, to: 4.5, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "carMain.z", startFrame: 0, endFrame: end(15), from: 1.8, to: -0.2, easing: "soft", unit: "u3d" },
      { type: "interpolate", target: "carMain.yaw", startFrame: 0, endFrame: 1, from: 90, to: 90, easing: "linear", unit: "deg" },
      { type: "interpolate", target: "rayParallel.draw", startFrame: 18, endFrame: 56, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "final.labels", startFrame: 28, endFrame: 78, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "diorama.glow", startFrame: W("s16", 6), endFrame: W("s16", 6) + 24, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "fade", startFrame: end(15) - 20, endFrame: end(15), from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "PARALAXE LUNAR", variant: "info", size: "large", subtitle: "Por que a Lua parece te seguir?", appearAt: W("s16", 6), disappearAt: end(15) },
    ],
    highlights: ["DISTÂNCIA", "ZERO", "PARALAXE", "ENTENDE", "SEGUIR"],
    captions: [
      { text: "Pronto: tanta", from: voLocal("s16"), to: s(1.0) },
      { text: "distância gera", from: s(1.0), to: s(1.9) },
      { text: "quase zero", from: s(1.9), to: s(2.7) },
      { text: "paralaxe.", from: s(2.7), to: s(3.4) },
      { text: "Agora entende", from: s(3.4), to: s(4.3) },
      { text: "por que ela", from: s(4.3), to: s(5.0) },
      { text: "parece seguir.", from: s(5.0), to: end(15) - 6 },
    ],
    audioCues: [
      narration("s16"),
      sfx("badge", W("s16", 6), 0.26),
      sfx("final", W("s16", 8), 0.3),
    ],
  },
];

// ------------------------------------------------------------------ Checagem de integridade da timeline

scenes.forEach((cur, i) => {
  const prev = scenes[i - 1];
  if (prev && prev.startFrame + prev.durationInFrames !== cur.startFrame) {
    throw new Error(`Buraco/sobreposição entre ${prev.id} e ${cur.id}`);
  }
});

const totalFrames = scenes.reduce((acc, cur) => acc + cur.durationInFrames, 0);
if (totalFrames !== DURATION || scenes[0].startFrame !== 0) {
  throw new Error(`As cenas somam ${totalFrames} frames (esperado ${DURATION})`);
}

/** Avalia uma trilha (ex.: "walkerA.x") no frame global. */
export const track = (target: string, frame: number, fallback = 0) =>
  evaluateTrack(scenes, target, frame, FPS, fallback);

/** Cena ativa no frame global. */
export const sceneAt = (frame: number): ScenePlan =>
  scenes.find((c) => frame >= c.startFrame && frame < c.startFrame + c.durationInFrames) ??
  scenes[scenes.length - 1];

/** Indica se um objeto persistente está visível no frame global. */
export const isVisible = (id: string, frame: number): boolean => {
  const cur = sceneAt(frame);
  return cur.objects.some((o) => o.id === id && o.visible);
};
