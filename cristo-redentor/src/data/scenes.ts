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
const W = wordLocal;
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
  status: "ready",
});
const sfx = (name: string, at: number, volume: number): AudioCue => ({
  kind: "sfx",
  src: `audio/sfx/${name}.wav`,
  at: Math.max(0, at),
  volume,
  status: "ready",
});

// Poses-chave compartilhadas entre cortes (continuidade espacial exata: fim da cena i === início da cena i+1).
// Enquadramento calibrado para FOV=24° em 1080x1920 (altura visível ≈ 0.425 * d), mantendo o assunto
// entre os badges no topo (~262-420 px) e as legendas embaixo (~1360-1490 px).
const P = {
  s1Start: orbit([0, 0.8, 0], 25, 30, 19),
  s1End: orbit([0, 1.35, 0], 17.5, 20, 15),
  s2Mid: orbit([-1.65, -0.95, 0.55], 21.5, -24, 17),
  s2End: orbit([-0.55, 0.45, 0.25], 16.5, -14, 15),
  s3End: orbit([0, 0.55, 0.3], 13.5, 14, 7),
  s4End: orbit([0, 3.1, 0], 18, 20, 10),
  s5End: orbit([0, 3.85, 0], 16.5, 8, 5),
  s6Mid: orbit([0.3, 3.35, 0.35], 11.2, -14, 8),
  s6End: orbit([0, 3.15, 0], 15.5, -12, 10),
  s7End: orbit([0, 2.75, 0], 21, 22, 12),
  s8End: orbit([0, 3.2, 0], 15.5, -26, 14),
  s9End: orbit([0, 2.35, 0], 30, 28, 20),
};

export const scenes: ScenePlan[] = [
  // CENA 1: Gancho e tentativa ingênua (estátua de pedra maciça no penhasco)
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
        key(W("s1", 14), orbit([0, 1.4, 0], 20, 24, 17), "inOut"),
        key(end(0), P.s1End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true, state: { start: "surgindo", end: "exposto ao vento" } },
      { id: "clouds", type: "nuvens-baixas", visible: true },
      { id: "solidStatueDummy", type: "estatua-macica-teste", visible: true, state: { start: "pousa no pico", end: "racha e sai" } },
      { id: "windStreams", type: "particulas-vento", visible: true, state: { start: "brisa", end: "ventania" } },
    ],
    animations: [
      { type: "spring", target: "corcovado.scale", startFrame: -8, endFrame: 34, from: 0.7, to: 1, damping: 13, unit: "0-1" },
      { type: "spring", target: "dummy.drop", startFrame: W("s1", 2), endFrame: W("s1", 2) + 42, from: 0, to: 1, damping: 9, unit: "0-1" },
      { type: "interpolate", target: "wind.intensity", startFrame: W("s1", 19), endFrame: W("s1", 26), from: 0.15, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "dummy.crack", startFrame: W("s1", 21), endFrame: W("s1", 27), from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "dummy.tilt", startFrame: W("s1", 23), endFrame: W("s1", 27) + 12, from: 0, to: 7, easing: "out", unit: "deg" },
      { type: "interpolate", target: "dummy.fade", startFrame: end(0) - 24, endFrame: end(0) - 3, from: 1, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "ESTÁTUA NO PENHASCO?", variant: "warning", icon: "?", appearAt: W("s1", 4), disappearAt: W("s1", 14) - 4 },
      { text: "PEDRA MACIÇA = RACHA", variant: "negative", subtitle: "Peso excessivo + ventania", appearAt: W("s1", 19), disappearAt: end(0) - 6 },
    ],
    highlights: ["GIGANTE", "PENHASCO", "MACIÇA", "RACHA", "VENTANIA"],
    captions: [],
    audioCues: [
      narration("s1"),
      sfx("whoosh-soft", 0, 0.28),
      sfx("thud", W("s1", 2) + 12, 0.3),
      sfx("badge", W("s1", 4), 0.24),
      sfx("wind-gust", W("s1", 20), 0.26),
      sfx("crack", W("s1", 24), 0.32),
      sfx("badge", W("s1", 19), 0.25),
    ],
  },

  // CENA 2: Logística extrema (trem de cremalheira na encosta)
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
        key(W("s2", 12), P.s2Mid, "inOut"),
        key(end(1), P.s2End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "clouds", type: "nuvens-baixas", visible: true },
      { id: "steepSlopeMarker", type: "alerta-inclinacao", visible: true },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true },
      { id: "cargoTrain", type: "vagao-carga", visible: true },
      { id: "workDepot", type: "canteiro-topo", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "wind.intensity", startFrame: 0, endFrame: 28, from: 1, to: 0.2, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "slope.alert", startFrame: W("s2", 4), endFrame: W("s2", 8), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "slope.alert", startFrame: W("s2", 15), endFrame: W("s2", 18), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "railway.build", startFrame: W("s2", 16), endFrame: W("s2", 21), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "train.climb", startFrame: W("s2", 19), endFrame: end(1) - 16, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "spring", target: "depot.scale", startFrame: W("s2", 25), endFrame: W("s2", 25) + 42, from: 0, to: 1, damping: 11, unit: "0-1" },
    ],
    badges: [
      { text: "CAMINHÃO NÃO SOBE", variant: "negative", subtitle: "Encosta íngreme sem espaço", appearAt: W("s2", 8), disappearAt: W("s2", 15) },
      { text: "TREM DE CREMALHEIRA", variant: "positive", subtitle: "Cimento, aço e equipe pelo trilho", appearAt: W("s2", 19), disappearAt: end(1) - 6 },
    ],
    highlights: ["CANTEIRO", "CAMINHÃO", "TRENZINHO", "CREMALHEIRA", "CIMENTO", "AÇO"],
    captions: [],
    audioCues: [
      narration("s2"),
      sfx("badge", W("s2", 8), 0.24),
      sfx("badge", W("s2", 19), 0.26),
      sfx("train-chug", W("s2", 19), 0.26),
    ],
  },

  // CENA 3: Fundação direta na rocha de granito + pedestal de 8 m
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
        key(W("s3", 11), orbit([0, 0.45, 0.3], 14, 10, 8), "inOut"),
        key(end(2), P.s3End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito-corte", visible: true },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true },
      { id: "workDepot", type: "canteiro-topo", visible: true },
      { id: "anchorRods", type: "chumbadores-aco", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "loadArrows", type: "setas-carga-estrutural", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "depot.scale", startFrame: 0, endFrame: 28, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "rock.cutaway", startFrame: W("s3", 3), endFrame: W("s3", 10), from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "anchors.drive", startFrame: W("s3", 14), endFrame: W("s3", 20), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "pedestal.rise", startFrame: W("s3", 16), endFrame: W("s3", 16) + 46, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "loadArrows.opacity", startFrame: W("s3", 21), endFrame: W("s3", 25), from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "SEM SOLO PARA ESTACAS", variant: "negative", appearAt: W("s3", 5), disappearAt: W("s3", 12) },
      { text: "FUNDAÇÃO NO GRANITO", variant: "positive", subtitle: "Pedestal de 8 m ancorado na rocha", appearAt: W("s3", 16), disappearAt: end(2) - 6 },
    ],
    highlights: ["TERRA", "FUNDAÇÃO", "PEDESTAL", "OITO", "ROCHA", "GRANITO"],
    captions: [],
    audioCues: [
      narration("s3"),
      sfx("badge", W("s3", 5), 0.24),
      sfx("drill-rock", W("s3", 14), 0.25),
      sfx("thud", W("s3", 16) + 10, 0.28),
      sfx("badge", W("s3", 16), 0.26),
    ],
  },

  // CENA 4: Estrutura oca de concreto armado (4 pilares + 12 platôs)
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
        key(W("s4", 12), orbit([0, 2.2, 0], 16.5, 18, 9), "inOut"),
        key(end(3), P.s4End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true },
      { id: "anchorRods", type: "chumbadores-aco", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "fourPillars", type: "quatro-pilares-concreto", visible: true },
      { id: "twelveDecks", type: "doze-platos-escadas", visible: true },
      { id: "tunicShell", type: "casca-tunica-raio-x", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "rock.cutaway", startFrame: 0, endFrame: 35, from: 1, to: 0.25, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "loadArrows.opacity", startFrame: 0, endFrame: 24, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "pillars.grow", startFrame: W("s4", 16), endFrame: W("s4", 25), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "decks.reveal", startFrame: W("s4", 22), endFrame: W("s4", 29) + 15, from: 0, to: 12, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "tunic.xray", startFrame: W("s4", 18), endFrame: W("s4", 26), from: 0, to: 0.34, easing: "soft", unit: "0-1" },
    ],
    badges: [
      { text: "30 m SEM ESMAGAR A BASE?", variant: "warning", icon: "?", appearAt: W("s4", 2), disappearAt: W("s4", 12) },
      { text: "CONCRETO ARMADO OCO", variant: "positive", subtitle: "4 pilares + 12 platôs internos", appearAt: W("s4", 18), disappearAt: end(3) - 6 },
    ],
    highlights: ["TRINTA", "ESQUELETO", "OCO", "CONCRETO", "ARMADO", "QUATRO", "DOZE"],
    captions: [],
    audioCues: [
      narration("s4"),
      sfx("badge", W("s4", 2), 0.24),
      sfx("riser-build", W("s4", 16), 0.26),
      sfx("badge", W("s4", 18), 0.26),
    ],
  },

  // CENA 5: Os braços de 28 m e a viga-treliça em balanço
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
        key(W("s5", 17), orbit([0, 3.85, 0], 17.5, 12, 6), "inOut"),
        key(end(4), P.s5End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "fourPillars", type: "quatro-pilares-concreto", visible: true },
      { id: "twelveDecks", type: "doze-platos-escadas", visible: true },
      { id: "tunicShell", type: "casca-tunica-raio-x", visible: true },
      { id: "armCantileverTruss", type: "viga-trelica-28m", visible: true },
      { id: "sculptedHeadAndHands", type: "cabeca-maos-moldadas", visible: true },
      { id: "windStreams", type: "particulas-vento", visible: true },
      { id: "torsionArrows", type: "setas-vento-equilibrio", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "wind.intensity", startFrame: W("s5", 8), endFrame: W("s5", 17), from: 0.2, to: 0.9, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "windTorque.show", startFrame: W("s5", 5), endFrame: W("s5", 14), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "windTorque.show", startFrame: W("s5", 19), endFrame: W("s5", 22), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "spring", target: "armTruss.extend", startFrame: W("s5", 19), endFrame: W("s5", 19) + 48, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "spring", target: "headHands.mount", startFrame: W("s5", 23), endFrame: W("s5", 23) + 44, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "balanceArrows.glow", startFrame: W("s5", 25), endFrame: W("s5", 30), from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "BRAÇOS DE 28 m NO VENTO", variant: "negative", subtitle: "Alavanca e torção nas pontas", appearAt: W("s5", 4), disappearAt: W("s5", 18) },
      { text: "VIGA-TRELIÇA EM BALANÇO", variant: "positive", subtitle: "Um braço equilibra o outro", appearAt: W("s5", 20), disappearAt: end(4) - 6 },
    ],
    highlights: ["BRAÇOS", "VINTE", "OITO", "VENTO", "VIGA-TRELIÇA", "EQUILIBRANDO"],
    captions: [],
    audioCues: [
      narration("s5"),
      sfx("wind-gust", W("s5", 10), 0.25),
      sfx("badge", W("s5", 4), 0.24),
      sfx("riser-build", W("s5", 19), 0.26),
      sfx("badge", W("s5", 20), 0.26),
    ],
  },

  // CENA 6: Sol/chuva ácida e o mosaico de triângulos de pedra-sabão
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
        key(W("s6", 16), P.s6Mid, "inOut"),
        key(end(5), P.s6End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "fourPillars", type: "quatro-pilares-concreto", visible: true },
      { id: "twelveDecks", type: "doze-platos-escadas", visible: true },
      { id: "armCantileverTruss", type: "viga-trelica-28m", visible: true },
      { id: "sculptedHeadAndHands", type: "cabeca-maos-moldadas", visible: true },
      { id: "tunicShell", type: "casca-concreto", visible: true },
      { id: "soapstoneMosaic", type: "mosaico-pedra-sabao", visible: true },
      { id: "zoomCalloutTile", type: "lupa-pastilhas-triangulares", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "wind.intensity", startFrame: 0, endFrame: 28, from: 0.9, to: 0.12, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "balanceArrows.glow", startFrame: 0, endFrame: 24, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "heat.stress", startFrame: W("s6", 3), endFrame: W("s6", 14), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "heat.stress", startFrame: W("s6", 18), endFrame: W("s6", 24), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "tunic.xray", startFrame: W("s6", 9), endFrame: W("s6", 20), from: 0.34, to: 0.85, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "mosaic.cover", startFrame: W("s6", 20), endFrame: W("s6", 33), from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "spring", target: "tileCallout.scale", startFrame: W("s6", 25), endFrame: W("s6", 25) + 42, from: 0, to: 1, damping: 10, unit: "0-1" },
      { type: "interpolate", target: "tileCallout.scale", startFrame: end(5) - 28, endFrame: end(5) - 4, from: 1, to: 0, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "SOL E CHUVA TRINCAM", variant: "negative", subtitle: "Concreto exposto sofre dilatação", appearAt: W("s6", 3), disappearAt: W("s6", 17) },
      { text: "MOSAICO DE PEDRA-SABÃO", variant: "positive", subtitle: "Triângulos impermeáveis e flexíveis", appearAt: W("s6", 25), disappearAt: end(5) - 6 },
    ],
    highlights: ["SOL", "CHUVA", "TRINCAR", "TRIÂNGULOS", "PEDRA-SABÃO", "DILATA"],
    captions: [],
    audioCues: [
      narration("s6"),
      sfx("badge", W("s6", 3), 0.24),
      sfx("crack", W("s6", 12), 0.24),
      sfx("tile-shimmer", W("s6", 21), 0.28),
      sfx("badge", W("s6", 25), 0.26),
    ],
  },

  // CENA 7: Tempestades e coroa de para-raios + aterramento
  {
    id: "scene-07-para-raios",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration:
      "Mas ser o ponto mais alto do Rio atrai dezenas de raios por ano! Se a descarga bate direto na pedra, danifica as pontas das mãos e o topo da estátua. Então uma coroa de para-raios na cabeça e nos braços desvia a energia por cabos até a terra.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [
        key(0, P.s6End),
        key(W("s7", 20), orbit([0, 3.2, 0], 18.5, 16, 13), "inOut"),
        key(end(6), P.s7End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "soapstoneMosaic", type: "estatua-revestida", visible: true },
      { id: "stormClouds", type: "nuvens-tempestade", visible: true },
      { id: "lightningBolts", type: "raios-descarga", visible: true },
      { id: "lightningCrown", type: "coroa-para-raios-cabos", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "sky.storm", startFrame: 0, endFrame: 48, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "bolt1.flash", startFrame: W("s7", 15), endFrame: W("s7", 15) + 14, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "bolt1.flash", startFrame: W("s7", 15) + 14, endFrame: W("s7", 15) + 38, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "spring", target: "spda.install", startFrame: W("s7", 32), endFrame: W("s7", 32) + 46, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "bolt2.conduct", startFrame: W("s7", 41), endFrame: W("s7", 48), from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "bolt2.conduct", startFrame: W("s7", 48), endFrame: W("s7", 48) + 8, from: 1, to: 0, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "sky.storm", startFrame: end(6) - 34, endFrame: end(6), from: 1, to: 0.15, easing: "inOut", unit: "0-1" },
    ],
    badges: [
      { text: "DEZENAS DE RAIOS POR ANO", variant: "negative", subtitle: "Descarga direta danifica mãos e topo", appearAt: W("s7", 9), disappearAt: W("s7", 31) },
      { text: "COROA DE PARA-RAIOS", variant: "positive", subtitle: "Cabos desviam a energia até a rocha", appearAt: W("s7", 33), disappearAt: end(6) - 6 },
    ],
    highlights: ["ALTO", "RAIOS", "DESCARGA", "COROA", "PARA-RAIOS", "CABOS", "TERRA"],
    captions: [],
    audioCues: [
      narration("s7"),
      sfx("badge", W("s7", 9), 0.24),
      sfx("thunder-crack", W("s7", 15), 0.32),
      sfx("badge", W("s7", 33), 0.26),
      sfx("electric-zap", W("s7", 41), 0.28),
    ],
  },

  // CENA 8: Escadaria interna, coração no 8º nível e escotilhas técnicas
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
        key(W("s8", 11), orbit([0, 3.25, 0], 16, -6, 13), "inOut"),
        key(end(7), P.s8End, "soft"),
      ],
    },
    objects: [
      { id: "corcovadoPeak", type: "macico-granito", visible: true },
      { id: "cogRailway", type: "trilho-cremalheira", visible: true },
      { id: "pedestal", type: "pedestal-octogonal-8m", visible: true },
      { id: "fourPillars", type: "quatro-pilares-concreto", visible: true },
      { id: "twelveDecks", type: "escadaria-interna-coracao", visible: true },
      { id: "armCantileverTruss", type: "viga-trelica-28m", visible: true },
      { id: "soapstoneMosaic", type: "estatua-com-recorte-lateral", visible: true },
      { id: "lightningCrown", type: "coroa-para-raios-cabos", visible: true },
      { id: "shoulderHatch", type: "escotilha-tecnica-ombro", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "sky.storm", startFrame: 0, endFrame: 32, from: 0.15, to: 0, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "maint.cutaway", startFrame: W("s8", 8), endFrame: W("s8", 14), from: 0, to: 0.72, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "stairs.pathProgress", startFrame: W("s8", 11), endFrame: W("s8", 21), from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "spring", target: "hatch.open", startFrame: W("s8", 18), endFrame: W("s8", 18) + 42, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "repair.sparkle", startFrame: W("s8", 24), endFrame: W("s8", 28) + 12, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "maint.cutaway", startFrame: end(7) - 34, endFrame: end(7) - 4, from: 0.72, to: 0, easing: "inOut", unit: "0-1" },
    ],
    badges: [
      { text: "MANUTENÇÃO A 38 METROS", variant: "info", appearAt: W("s8", 3), disappearAt: W("s8", 10) },
      { text: "ESCADARIA + ESCOTILHAS", variant: "positive", subtitle: "Acesso interno seguro até os ombros", appearAt: W("s8", 11), disappearAt: end(7) - 6 },
    ],
    highlights: ["PASTILHA", "ESCADARIA", "DENTRO", "ESCOTILHAS", "OMBROS", "REPAROS"],
    captions: [],
    audioCues: [
      narration("s8"),
      sfx("badge", W("s8", 3), 0.24),
      sfx("badge", W("s8", 11), 0.26),
      sfx("hatch-click", W("s8", 18), 0.26),
    ],
  },

  // CENA 9: Síntese e recompensa visual (Cristo Redentor completo no entardecer dourado)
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
        key(W("s9", 17), orbit([0, 2.55, 0], 24, 6, 18), "inOut"),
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
    ],
    animations: [
      { type: "interpolate", target: "rock.cutaway", startFrame: 0, endFrame: 30, from: 0.25, to: 0, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "sun.goldenHour", startFrame: 0, endFrame: s(5.0), from: 0, to: 1, easing: "soft", unit: "0-1" },
      { type: "interpolate", target: "summary.pulse", startFrame: W("s9", 0), endFrame: W("s9", 16) + 12, from: 0, to: 5, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "finalLabels.opacity", startFrame: W("s9", 1), endFrame: W("s9", 5), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "finalLabels.opacity", startFrame: W("s9", 17) - 10, endFrame: W("s9", 17) + 8, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "fade", startFrame: end(8) - 20, endFrame: end(8), from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [
      {
        text: "CRISTO REDENTOR",
        subtitle: "Engenharia invisível",
        variant: "positive",
        size: "large",
        appearAt: W("s9", 17),
        disappearAt: end(8) - 22,
      },
    ],
    highlights: ["ROCHA", "CONCRETO", "BALANÇO", "PEDRA-SABÃO", "RAIOS", "CRISTO", "REDENTOR"],
    captions: [],
    audioCues: [
      narration("s9"),
      sfx("chime-final", W("s9", 17), 0.3),
    ],
  },
];

export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);

export const sceneAt = (frame: number) => {
  for (let i = scenes.length - 1; i >= 0; i--) {
    if (frame >= scenes[i].startFrame) return scenes[i];
  }
  return scenes[0];
};

export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);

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
