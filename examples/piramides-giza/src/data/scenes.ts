import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { FPS, s, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "../utils/timing";
import { NILE, pathPoint } from "../utils/world";

// Roteiro do vídeo como dados: as 12 cenas do storyboard, com câmera, objetos visíveis,
// trilhas de animação, badges, palavras-chave da legenda e áudio.
// Frames de animações, badges, câmera e efeitos são LOCAIS à cena; startFrame é global.
// Os cortes vêm de utils/timing.ts (derivados da duração real da narração).

export type BadgeVariant = "positive" | "negative" | "info" | "warning";

export type CameraPreset = {
  position: Vec3;
  target: Vec3;
  zoom: number;
  movement: "dolly-in" | "dolly-out" | "vertical" | "orbit" | "tracking" | "split";
};

/** Pontos de passagem da câmera dentro da cena (a trilha global é uma spline monotônica
 *  em coordenadas orbitais, ver utils/camera-motion.ts). */
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };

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

export type SfxCue = { src: string; at: number; volume: number };

export type SceneConfig = {
  id: string;
  startFrame: number;
  durationInFrames: number;
  narration: string;
  camera: CameraPreset;
  cameraKeys: CameraKey[];
  visibleObjects: string[];
  animations: TrackAnimation[];
  badges: SceneBadge[];
  highlights: string[];
  audio: { voKey: VoKey; narrationSrc: string; narrationAt: number; sfx: SfxCue[] };
};

const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const preset = (k: CameraKey, movement: CameraPreset["movement"]): CameraPreset => ({ position: k.position, target: k.target, zoom: k.zoom ?? 1, movement });

const W = wordLocal;
const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;
const vo = (k: VoKey) => ({ voKey: k, narrationSrc: `audio/vo/${k}.wav`, narrationAt: voLocal(k) });

const WORLD = ["plateau", "nile", "pyramids"];

/** Posição do trenó no frame local (mesma fórmula da trilha "sled.roll", linear). */
const sledAt = (localFrame: number): Vec3 => {
  const a = W("s5", 2);
  const b = W("s5", 10);
  const k = Math.min(1, Math.max(0, (localFrame - a) / Math.max(1, b - a)));
  return pathPoint(0.08 + (0.1 + 0.56 * k) * 0.62, 0.5);
};

/** Posição do barco no frame local (mesma fórmula da trilha "nile.boat", linear). */
const boatAt = (localFrame: number): Vec3 => {
  const k = Math.min(1, Math.max(0, localFrame / end(3)));
  return [-7.6 + 15.2 * (0.12 + 0.66 * k), 0.25, NILE.z + 0.1];
};

// Poses-chave reaproveitadas (continuidade espacial entre cenas).
// FOV 24°: a altura visível é ≈ 0,425 × distância. Com 1080×1920, o assunto de cada
// plano fica entre os badges (topo) e as legendas (~1360–1480 px).
const P = {
  wideOpen: orbit([-0.6, 1.5, 1.6], 33, 22, 19),
  wideMid: orbit([0.0, 1.45, 1.2], 27, 18, 18),
  khufuHero: orbit([0.8, 1.25, 0.9], 19, 14, 17),
  profileWide: orbit([0.9, 1.3, 0.9], 26, 58, 22),
  profileClose: orbit([0.9, 1.35, 0.9], 22, 70, 24),
  blockClose: orbit([5.2, 0.45, 1.4], 4.4, 28, 14),
  quarryWide: orbit([6.0, 0.8, -3.2], 9.5, 30, 20),
  nileWide: orbit([boatAt(0)[0], 0.2, boatAt(0)[2]], 10.5, 4, 26),
  nileBoat: orbit([boatAt(s(2.9))[0], 0.45, boatAt(s(2.9))[2]], 8.4, 4, 23),
  sledHero: orbit(sledAt(0), 5.0, 104, 16),
  sledFollow: orbit(sledAt(s(3.4)), 4.6, 116, 20),
  rampSide: orbit([2.0, 1.35, 1.2], 22, 4, 18),
  rampWide: orbit([2.4, 1.45, 1.3], 21, -8, 22),
  hypothesisWide: orbit([2.1, 1.5, 1.3], 23, -4, 25),
  hypothesisSpiral: orbit([0.8, 1.2, 0.9], 18, 88, 20),
  hypothesisInternal: orbit([0.8, 1.35, 0.9], 9, 34, 15),
  basin: orbit([4.15, 0.35, 4.05], 7.6, 22, 20),
  basinWide: orbit([3.9, 0.6, 3.8], 9.2, 14, 21),
  skyUp: orbit([0.4, 4.6, 1.6], 17, 14, -16),
  interiorCut: orbit([0.8, 1.45, 0.9], 7.0, 36, 15),
  interiorIn: orbit([0.8, 1.5, 0.9], 6.2, 44, 17),
  casingWide: orbit([0.8, 1.25, 0.9], 15.5, -24, 18),
  casingOrbit: orbit([0.8, 1.35, 0.9], 13.5, -38, 22),
  crew: orbit([-1.1, 0.42, 4.2], 6.2, 11, 20),
  crewIn: orbit([-1.3, 0.46, 4.2], 5.4, 22, 23),
  finalWide: orbit([-1.8, 1.6, 0.8], 30, 19, 22),
  finalOut: orbit([-2.2, 1.8, 0.6], 37, 24, 25),
};

/** Bloco-herói da cena 3 (a pedra de 2,5 t ao lado de um trabalhador). */
export const HERO_BLOCK: Vec3 = [5.2, 0, 1.4];

export const scenes: SceneConfig[] = [
  {
    id: "scene-01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    narration: "Como empilhar dois milhões de blocos e formar a maior pirâmide do Egito, sem guindastes?",
    camera: preset(key(0, P.wideOpen), "dolly-in"),
    cameraKeys: [key(0, P.wideOpen), key(s(3.1), P.wideMid), key(s(6.1), P.khufuHero)],
    visibleObjects: [...WORLD],
    animations: [
      { type: "interpolate", target: "quarry.glow", startFrame: 0, endFrame: s(1), from: 0, to: 0 },
      { type: "interpolate", target: "final.glow", startFrame: s(5.4), endFrame: end(0), from: 0, to: 0.18, easing: "out" },
    ],
    badges: [
      { text: "2,3 MILHÕES DE BLOCOS", variant: "info", subtitle: "Sem guindastes", appearAt: s(0.35) },
      { text: "COMO FOI FEITO?", variant: "warning", icon: "?", appearAt: W("s1", 13), disappearAt: end(0) - 4, size: "large" },
    ],
    highlights: ["MILHÕES", "BLOCOS", "PIRÂMIDE", "GUINDASTES"],
    audio: {
      ...vo("s1"),
      sfx: [
        { src: "whoosh-big", at: 0, volume: 0.34 },
        { src: "badge", at: s(0.35), volume: 0.28 },
        { src: "rumble-soft", at: s(0.6), volume: 0.22 },
        { src: "badge", at: W("s1", 13), volume: 0.3 },
        { src: "shimmer", at: W("s1", 14) + 4, volume: 0.2 },
      ],
    },
  },
  {
    id: "scene-02-escala",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    narration: "A Grande Pirâmide de Quéops tem cento e quarenta e sete metros de altura e uma base de duzentos e trinta metros.",
    camera: preset(key(0, P.profileWide), "orbit"),
    cameraKeys: [key(0, P.profileWide), key(s(3.4), P.profileClose), key(s(6.9), orbit([0.9, 1.4, 0.9], 20, 78, 26))],
    visibleObjects: [...WORLD],
    animations: [
      { type: "interpolate", target: "pyramid.glow", startFrame: W("s2", 13), endFrame: W("s2", 13) + 16, from: 0, to: 0.5, easing: "out" },
      { type: "interpolate", target: "pyramid.glow", startFrame: W("s2", 16), endFrame: W("s2", 16) + 14, from: 0.5, to: 0, easing: "out" },
    ],
    badges: [{ text: "147 m DE ALTURA", subtitle: "Base de 230 m · 2,3 milhões de blocos", variant: "positive", appearAt: W("s2", 11) }],
    highlights: ["ALTURA", "BASE", "QUÉOPS", "METROS"],
    audio: {
      ...vo("s2"),
      sfx: [
        { src: "whoosh-soft", at: s(0.05), volume: 0.24 },
        { src: "pop", at: W("s2", 6) - 4, volume: 0.2 },
        { src: "badge", at: W("s2", 11), volume: 0.28 },
        { src: "shimmer", at: W("s2", 13), volume: 0.22 },
      ],
    },
  },
  {
    id: "scene-03-peso",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    narration: "Cada bloco pesa duas toneladas e meia. Sozinho, ninguém levanta. E a pedra nem estava perto da obra.",
    camera: preset(key(0, P.blockClose), "dolly-out"),
    cameraKeys: [key(0, P.blockClose), key(s(3.6), orbit([5.2, 0.48, 1.4], 4.8, 18, 16)), key(s(6.3), P.quarryWide)],
    visibleObjects: [...WORLD, "heroBlock", "quarry"],
    animations: [
      { type: "interpolate", target: "block.strain", startFrame: W("s3", 7), endFrame: W("s3", 9) + 6, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "block.strain", startFrame: W("s3", 10), endFrame: W("s3", 10) + 10, from: 1, to: 0.2 },
      { type: "interpolate", target: "quarry.glow", startFrame: W("s3", 12), endFrame: W("s3", 12) + 18, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "2,5 TONELADAS", variant: "warning", subtitle: "por bloco", appearAt: W("s3", 4) },
      { text: "PEDRA LONGE DA OBRA", variant: "negative", appearAt: W("s3", 12), disappearAt: end(2) - 3 },
    ],
    highlights: ["BLOCO", "TONELADAS", "PEDRA", "OBRA", "SOZINHO"],
    audio: {
      ...vo("s3"),
      sfx: [
        { src: "whoosh", at: 0, volume: 0.3 },
        { src: "badge", at: W("s3", 4), volume: 0.28 },
        { src: "crumble", at: W("s3", 7), volume: 0.24 },
        { src: "clunk", at: W("s3", 9), volume: 0.22 },
        { src: "badge", at: W("s3", 12), volume: 0.28 },
        { src: "whoosh-soft", at: s(4.6), volume: 0.24 },
        { src: "crumble", at: W("s3", 14), volume: 0.18 },
      ],
    },
  },
  {
    id: "scene-04-nilo",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    narration: "A solução começava no rio Nilo. Barcos levavam os blocos das pedreiras até perto de Gizé.",
    camera: preset(key(0, P.nileWide), "tracking"),
    cameraKeys: [key(0, P.nileWide), key(s(2.9), P.nileBoat), key(s(5.4), orbit([boatAt(s(5.4))[0], 0.5, boatAt(s(5.4))[2]], 11, 8, 34))],
    visibleObjects: [...WORLD, "boat", "quarry"],
    animations: [
      { type: "interpolate", target: "nile.boat", startFrame: 0, endFrame: end(3), from: 0.12, to: 0.78, easing: "linear" },
      { type: "interpolate", target: "nile.cargo", startFrame: W("s4", 8), endFrame: W("s4", 9) + 12, from: 0.3, to: 1, easing: "out" },
      { type: "interpolate", target: "quarry.glow", startFrame: W("s4", 10), endFrame: W("s4", 11) + 10, from: 0.6, to: 0, easing: "out" },
    ],
    badges: [{ text: "RIO NILO", subtitle: "Transporte fluvial dos blocos", variant: "positive", appearAt: W("s4", 4) }],
    highlights: ["NILO", "BARCOS", "BLOCOS", "PEDREIRAS", "GIZÉ"],
    audio: {
      ...vo("s4"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.26 },
        { src: "flow", at: s(0.1), volume: 0.2 },
        { src: "badge", at: W("s4", 4), volume: 0.28 },
        { src: "clunk", at: W("s4", 9), volume: 0.2 },
        { src: "flow", at: s(3.4), volume: 0.16 },
      ],
    },
  },
  {
    id: "scene-05-treno",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    narration: "No canteiro, equipes arrastavam os blocos em trenós de madeira sobre areia molhada. A água reduzia o atrito.",
    camera: preset(key(0, P.sledHero), "tracking"),
    cameraKeys: [key(0, P.sledHero), key(s(3.3), P.sledFollow), key(s(6.4), orbit(sledAt(s(6.4)), 4.8, 132, 22))],
    visibleObjects: [...WORLD, "sled"],
    animations: [
      { type: "interpolate", target: "sled.roll", startFrame: W("s5", 2), endFrame: W("s5", 10), from: 0.1, to: 0.66, easing: "linear" },
      { type: "interpolate", target: "sand.wet", startFrame: W("s5", 11), endFrame: W("s5", 12) + 8, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "wet.glow", startFrame: W("s5", 14), endFrame: W("s5", 15) + 12, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "TRENÓ + AREIA MOLHADA", variant: "positive", subtitle: "Atrito até 50% menor", appearAt: W("s5", 11) },
      { text: "EQUIPES", variant: "info", subtitle: "Trabalho em times", appearAt: W("s5", 2), disappearAt: W("s5", 10) },
    ],
    highlights: ["TRENÓS", "AREIA", "MOLHADA", "ÁGUA", "ATRITO", "EQUIPES"],
    audio: {
      ...vo("s5"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.24 },
        { src: "badge", at: W("s5", 2), volume: 0.24 },
        { src: "rumble-soft", at: W("s5", 3), volume: 0.22 },
        { src: "crumble", at: W("s5", 6), volume: 0.18 },
        { src: "water-rise", at: W("s5", 11), volume: 0.2 },
        { src: "badge", at: W("s5", 11), volume: 0.3 },
        { src: "ding", at: W("s5", 15), volume: 0.2 },
      ],
    },
  },
  {
    id: "scene-06-rampa-reta",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    narration: "Mas como subir até o topo? Uma hipótese forte é uma rampa reta de terra e tijolos que crescia junto.",
    camera: preset(key(0, P.rampSide), "orbit"),
    cameraKeys: [key(0, P.rampSide), key(s(3.2), P.rampWide), key(s(6.2), orbit([3.2, 1.5, 1.5], 20, -14, 26))],
    visibleObjects: [...WORLD, "straightRamp"],
    animations: [
      { type: "interpolate", target: "ramp.straight", startFrame: W("s6", 6), endFrame: W("s6", 18) + 6, from: 0.18, to: 1, easing: "out" },
      { type: "interpolate", target: "ramp.block", startFrame: W("s6", 13), endFrame: W("s6", 18) + 12, from: 0, to: 0.92, easing: "linear" },
    ],
    badges: [
      { text: "RAMPA RETA", variant: "info", subtitle: "Hipótese 1: terra e tijolos", appearAt: W("s6", 7) },
      { text: "TOPO A 147 m", variant: "warning", appearAt: W("s6", 4), disappearAt: W("s6", 6) },
    ],
    highlights: ["RAMPA", "RETA", "TOPO", "TIJOLOS", "TERRA"],
    audio: {
      ...vo("s6"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.26 },
        { src: "badge", at: W("s6", 4), volume: 0.22 },
        { src: "crumble", at: W("s6", 9), volume: 0.28 },
        { src: "badge", at: W("s6", 9), volume: 0.26 },
        { src: "clunk", at: W("s6", 14), volume: 0.18 },
        { src: "crumble", at: s(4.6), volume: 0.18 },
      ],
    },
  },
  {
    id: "scene-07-hipoteses",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    narration: "Com a pirâmide alta, a rampa ficava gigante. Por isso há outras teorias: rampa em espiral e rampa interna.",
    camera: preset(key(0, P.hypothesisWide), "orbit"),
    cameraKeys: [key(0, P.hypothesisWide), key(s(3.4), P.hypothesisSpiral), key(s(6.2), P.hypothesisInternal)],
    visibleObjects: [...WORLD, "straightRamp", "spiralRamp", "internalRamp", "cutKhufu"],
    animations: [
      { type: "interpolate", target: "ramp.straight", startFrame: 0, endFrame: end(6), from: 1, to: 1 },
      { type: "interpolate", target: "ramp.spiral", startFrame: W("s7", 11), endFrame: W("s7", 15) + 6, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "ramp.internal", startFrame: W("s7", 16), endFrame: W("s7", 18) + 4, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "cut.open", startFrame: W("s7", 16), endFrame: W("s7", 18) + 4, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "RAMPA RETA", subtitle: "Ficaria gigante", variant: "warning", appearAt: W("s7", 7), disappearAt: W("s7", 13) },
      { text: "ESPIRAL", subtitle: "Voltas em torno da obra", variant: "info", appearAt: W("s7", 13), disappearAt: W("s7", 16) },
      { text: "INTERNA", subtitle: "Corredor que sobe por dentro", variant: "positive", appearAt: W("s7", 16) },
    ],
    highlights: ["RAMPA", "ESPIRAL", "INTERNA", "GIGANTE", "TEORIAS"],
    audio: {
      ...vo("s7"),
      sfx: [
        { src: "whoosh", at: 0, volume: 0.3 },
        { src: "pop", at: s(0.1), volume: 0.2 },
        { src: "badge", at: W("s7", 7), volume: 0.24 },
        { src: "badge", at: W("s7", 13), volume: 0.28 },
        { src: "crumble", at: W("s7", 13) + 6, volume: 0.2 },
        { src: "badge", at: W("s7", 16), volume: 0.28 },
        { src: "ding", at: W("s7", 18), volume: 0.22 },
      ],
    },
  },
  {
    id: "scene-08-alinhamento",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    narration: "E o alinhamento perfeito? Mediam com água parada, cordas esticadas e as estrelas, seguindo os pontos cardeais.",
    camera: preset(key(0, P.basin), "dolly-out"),
    cameraKeys: [key(0, P.basin), key(s(2.6), P.basinWide), key(s(4.6), orbit([1.6, 2.4, 1.4], 15, 20, -4)), key(s(7.6), P.skyUp)],
    visibleObjects: [...WORLD, "alignment", "stars"],
    animations: [
      { type: "interpolate", target: "align.level", startFrame: W("s8", 5), endFrame: W("s8", 7) + 10, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "align.ropes", startFrame: W("s8", 8), endFrame: W("s8", 9) + 10, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "stars.opacity", startFrame: W("s8", 11), endFrame: W("s8", 12) + 18, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "stars.glow", startFrame: W("s8", 12), endFrame: W("s8", 13) + 16, from: 0, to: 0.8, easing: "out" },
      { type: "interpolate", target: "align.marks", startFrame: W("s8", 15), endFrame: W("s8", 16) + 12, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "ÁGUA PARADA", subtitle: "A horizontal exata", variant: "info", appearAt: W("s8", 5), disappearAt: W("s8", 8) },
      { text: "CORDAS + ESTRELAS", subtitle: "Norte verdadeiro", variant: "positive", appearAt: W("s8", 10) },
    ],
    highlights: ["ALINHAMENTO", "ÁGUA", "CORDAS", "ESTRELAS", "CARDEAIS"],
    audio: {
      ...vo("s8"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.24 },
        { src: "badge", at: W("s8", 5), volume: 0.24 },
        { src: "fill", at: W("s8", 6), volume: 0.24 },
        { src: "tick", at: W("s8", 8), volume: 0.2 },
        { src: "tick", at: W("s8", 9), volume: 0.2 },
        { src: "badge", at: W("s8", 10), volume: 0.28 },
        { src: "shimmer", at: W("s8", 12), volume: 0.26 },
        { src: "glow", at: W("s8", 15), volume: 0.24 },
      ],
    },
  },
  {
    id: "scene-09-interior",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    narration: "Por dentro, a câmara do rei usava granito de Assuã, trazido de oitocentos quilômetros. O teto tinha vigas enormes.",
    camera: preset(key(0, P.interiorCut), "dolly-in"),
    cameraKeys: [key(0, P.interiorCut), key(s(3.5), P.interiorIn), key(s(6.9), orbit([0.8, 1.6, 0.9], 5.8, 50, 19))],
    visibleObjects: [...WORLD, "interior", "cutKhufu"],
    animations: [
      { type: "interpolate", target: "cut.open", startFrame: W("s9", 1), endFrame: W("s9", 2) + 14, from: 0.15, to: 1, easing: "out" },
      { type: "interpolate", target: "interior.glow", startFrame: W("s9", 6), endFrame: W("s9", 9) + 8, from: 0, to: 0.75, easing: "out" },
      { type: "interpolate", target: "beams.glow", startFrame: W("s9", 16), endFrame: W("s9", 18) + 10, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "GRANITO DE ASSUÃ", subtitle: "800 km rio acima", variant: "info", appearAt: W("s9", 7) },
      { text: "5 VIGAS DE TETO", variant: "warning", appearAt: W("s9", 17) },
    ],
    highlights: ["CÂMARA", "GRANITO", "ASSUÃ", "VIGAS", "QUILÔMETROS"],
    audio: {
      ...vo("s9"),
      sfx: [
        { src: "whoosh", at: 0, volume: 0.28 },
        { src: "rumble-soft", at: W("s9", 1), volume: 0.26 },
        { src: "badge", at: W("s9", 7), volume: 0.28 },
        { src: "shimmer", at: W("s9", 8), volume: 0.2 },
        { src: "badge", at: W("s9", 17), volume: 0.26 },
        { src: "clunk", at: W("s9", 17) + 4, volume: 0.22 },
      ],
    },
  },
  {
    id: "scene-10-revestimento",
    startFrame: sc(9).from,
    durationInFrames: sc(9).durationInFrames,
    narration: "Por fora, um revestimento branco de calcário de Tura cobria tudo. Era uma pirâmide brilhante, lisa como espelho.",
    camera: preset(key(0, P.casingWide), "orbit"),
    cameraKeys: [key(0, P.casingWide), key(s(3.6), P.casingOrbit), key(s(7.2), orbit([0.8, 1.4, 0.9], 12.5, -50, 25))],
    visibleObjects: [...WORLD, "casing"],
    animations: [
      { type: "interpolate", target: "casing.grow", startFrame: W("s10", 3), endFrame: W("s10", 10) + 10, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "casing.shine", startFrame: W("s10", 13), endFrame: W("s10", 14) + 12, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "final.glow", startFrame: W("s10", 14), endFrame: end(9), from: 0, to: 0.35, easing: "out" },
    ],
    badges: [
      { text: "CALCÁRIO DE TURA", variant: "info", subtitle: "Revestimento branco polido", appearAt: W("s10", 5) },
      { text: "LISA COMO ESPELHO", variant: "positive", appearAt: W("s10", 15), disappearAt: end(9) - 4 },
    ],
    highlights: ["REVESTIMENTO", "CALCÁRIO", "TURA", "ESPELHO", "BRILHANTE"],
    audio: {
      ...vo("s10"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.26 },
        { src: "crumble", at: W("s10", 3), volume: 0.22 },
        { src: "badge", at: W("s10", 5), volume: 0.28 },
        { src: "shimmer", at: W("s10", 13), volume: 0.3 },
        { src: "badge", at: W("s10", 15), volume: 0.26 },
        { src: "glow", at: W("s10", 16), volume: 0.24 },
      ],
    },
  },
  {
    id: "scene-11-trabalhadores",
    startFrame: sc(10).from,
    durationInFrames: sc(10).durationInFrames,
    narration: "Não foram escravos nem alienígenas. Eram trabalhadores pagos, em equipes organizadas, com comida, ferramentas e engenharia.",
    camera: preset(key(0, P.crew), "orbit"),
    cameraKeys: [key(0, P.crew), key(s(4.1), P.crewIn), key(s(8.2), orbit([-1.4, 0.5, 4.3], 6.6, 32, 26))],
    visibleObjects: [...WORLD, "workers", "village"],
    animations: [
      { type: "interpolate", target: "workers.count", startFrame: W("s11", 5), endFrame: W("s11", 10) + 16, from: 0.15, to: 1, easing: "out" },
      { type: "interpolate", target: "village.scale", startFrame: 0, endFrame: s(1.4), from: 0.7, to: 1, easing: "out" },
      { type: "interpolate", target: "final.glow", startFrame: W("s11", 7), endFrame: end(10), from: 0.2, to: 0.45, easing: "out" },
    ],
    badges: [
      { text: "NÃO ERAM ESCRAVOS", variant: "negative", appearAt: W("s11", 2) - 4, disappearAt: W("s11", 5) - 2 },
      { text: "TRABALHADORES PAGOS", variant: "positive", subtitle: "Comida, ferramentas e engenharia", appearAt: W("s11", 6) },
    ],
    highlights: ["ESCRAVOS", "TRABALHADORES", "PAGOS", "EQUIPES", "ENGENHARIA"],
    audio: {
      ...vo("s11"),
      sfx: [
        { src: "whoosh", at: 0, volume: 0.3 },
        { src: "buzz", at: W("s11", 2), volume: 0.2 },
        { src: "badge", at: W("s11", 2) - 2, volume: 0.24 },
        { src: "badge", at: W("s11", 6), volume: 0.3 },
        { src: "pop", at: W("s11", 8), volume: 0.16 },
        { src: "pop", at: W("s11", 9) + 2, volume: 0.16 },
        { src: "pop", at: W("s11", 10) + 2, volume: 0.16 },
        { src: "crumble", at: W("s11", 13), volume: 0.16 },
        { src: "ding", at: W("s11", 15), volume: 0.2 },
      ],
    },
  },
  {
    id: "scene-12-final",
    startFrame: sc(11).from,
    durationInFrames: sc(11).durationInFrames,
    narration: "E assim, bloco por bloco, com rio, trenó e rampa, nasceu a maior pirâmide da história. Agora você entende como!",
    camera: preset(key(0, P.finalWide), "dolly-out"),
    cameraKeys: [key(0, P.finalWide), key(s(4.3), P.finalOut), key(s(9.3), orbit([-2.4, 1.9, 0.5], 40, 27, 26))],
    visibleObjects: [...WORLD, "casing", "workers", "village", "boat"],
    animations: [
      { type: "interpolate", target: "final.glow", startFrame: W("s12", 10), endFrame: W("s12", 15) + 10, from: 0.45, to: 1, easing: "out" },
      { type: "interpolate", target: "workers.count", startFrame: 0, endFrame: s(0.8), from: 1, to: 0.55, easing: "out" },
      { type: "interpolate", target: "nile.boat", startFrame: 0, endFrame: end(11), from: 0.1, to: 0.9, easing: "linear" },
      { type: "interpolate", target: "nile.cargo", startFrame: 0, endFrame: s(0.4), from: 1, to: 1 },
      { type: "interpolate", target: "fade", startFrame: end(11) - 26, endFrame: end(11) - 6, from: 0, to: 1, easing: "linear" },
    ],
    badges: [
      { text: "4.500 ANOS DE PÉ", variant: "positive", subtitle: "A maior pirâmide da história", appearAt: W("s12", 13), size: "large" },
    ],
    highlights: ["BLOCO", "RIO", "TRENÓ", "RAMPA", "PIRÂMIDE", "HISTÓRIA"],
    audio: {
      ...vo("s12"),
      sfx: [
        { src: "whoosh-big", at: 0, volume: 0.3 },
        { src: "pop", at: W("s12", 2), volume: 0.12 },
        { src: "pop", at: W("s12", 4), volume: 0.12 },
        { src: "flow", at: W("s12", 6), volume: 0.16 },
        { src: "badge", at: W("s12", 13), volume: 0.32 },
        { src: "final", at: W("s12", 15), volume: 0.34 },
        { src: "shimmer", at: W("s12", 17), volume: 0.24 },
      ],
    },
  },
];

/** Valor de uma trilha de animação (ex.: "casing.grow") no frame global. */
export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);

/** Cena ativa no frame global. */
export const sceneAt = (frame: number) => {
  for (let i = scenes.length - 1; i >= 0; i--) {
    if (frame >= scenes[i].startFrame) return scenes[i];
  }
  return scenes[0];
};

export const isVisible = (name: string, frame: number) => sceneAt(frame).visibleObjects.includes(name);

/** Verificação de integridade da timeline (executada ao importar). */
const total = scenes.reduce((acc, sc2) => acc + sc2.durationInFrames, 0);
scenes.forEach((sc2, i) => {
  const prev = scenes[i - 1];
  if (prev && prev.startFrame + prev.durationInFrames !== sc2.startFrame) {
    throw new Error(`Buraco/sobreposição entre ${prev.id} e ${sc2.id}`);
  }
});
if (total !== 2700 || scenes[0].startFrame !== 0) {
  throw new Error(`As cenas somam ${total} frames (esperado 2700)`);
}
