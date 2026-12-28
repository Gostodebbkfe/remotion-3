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
  const b = W("s5", 6);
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
  // cena 2: o planalto ainda vazio, só com a base demarcada (a pirâmide não existe)
  siteWide: orbit([1.3, 0.72, 1.7], 8.5, 26, 5),
  siteClose: orbit([2.4, 0.64, 2.6], 5.6, 40, 4),
  siteOrbit: orbit([0.9, 0.35, 1.0], 13.5, 66, 24),
  blockClose: orbit([5.2, 0.45, 1.4], 4.4, 28, 14),
  quarryWide: orbit([6.0, 0.8, -3.2], 9.5, 30, 20),
  nileWide: orbit([boatAt(0)[0], 0.2, boatAt(0)[2]], 10.5, 4, 26),
  nileBoat: orbit([boatAt(s(2.9))[0], 0.45, boatAt(s(2.9))[2]], 8.4, 4, 23),
  sledHero: orbit(sledAt(0), 5.0, 104, 16),
  sledFollow: orbit(sledAt(s(3.4)), 4.6, 116, 20),
  // a rampa é a protagonista da cena 6: primeiro do pé dela, olhando ao longo da subida,
  // depois um plano largo que mostra a obra começando atrás
  rampSide: orbit([3.0, 0.55, 1.0], 9.5, 55, 9),
  rampWide: orbit([4.2, 0.8, 0.95], 12.5, 30, 12),
  hypothesisWide: orbit([1.6, 1.0, 1.0], 30, -34, 16),
  hypothesisSpiral: orbit([0.9, 0.9, 0.9], 27, -108, 20),
  hypothesisInternal: orbit([0.7, 0.78, 0.9], 9.5, -128, 12),
  basin: orbit([4.15, 0.5, 4.05], 10.5, 22, 20),
  basinWide: orbit([3.9, 0.7, 3.8], 12.5, 14, 21),
  skyUp: orbit([0.4, 3.2, 1.5], 14, 14, -8),
  interiorCut: orbit([0.9, 0.78, 0.95], 5.6, 32, 7),
  interiorIn: orbit([0.88, 0.76, 0.95], 4.1, 42, 9),
  casingWide: orbit([0.8, 1.45, 0.9], 26, -26, 11),
  casingOrbit: orbit([0.8, 1.45, 0.9], 30, -34, 14),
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
    narration: "Dois milhões de blocos, sem guindastes: como erguer a maior pirâmide do Egito?",
    camera: preset(key(0, P.wideOpen), "dolly-in"),
    cameraKeys: [key(0, P.wideOpen), key(s(3.1), P.wideMid), key(s(6.1), P.khufuHero)],
    visibleObjects: [...WORLD],
    animations: [
      { type: "interpolate", target: "build.khufu", startFrame: 0, endFrame: end(0), from: 1, to: 1 },
      { type: "interpolate", target: "quarry.glow", startFrame: 0, endFrame: s(1), from: 0, to: 0 },
      { type: "interpolate", target: "final.glow", startFrame: s(5.4), endFrame: end(0), from: 0, to: 0.18, easing: "out" },
    ],
    badges: [
      { text: "2,3 MILHÕES DE BLOCOS", variant: "info", subtitle: "Sem guindastes", appearAt: s(0.35), disappearAt: W("s1", 10) - 4 },
      { text: "COMO FOI FEITO?", variant: "warning", icon: "?", appearAt: W("s1", 11), disappearAt: end(0) - 4, size: "large" },
    ],
    highlights: ["MILHÕES", "BLOCOS", "PIRÂMIDE", "GUINDASTES"],
    audio: {
      ...vo("s1"),
      sfx: [
        { src: "whoosh-big", at: 0, volume: 0.34 },
        { src: "badge", at: s(0.35), volume: 0.28 },
        { src: "rumble-soft", at: s(0.6), volume: 0.22 },
        { src: "badge", at: W("s1", 11), volume: 0.3 },
        { src: "shimmer", at: W("s1", 12) + 4, volume: 0.2 },
      ],
    },
  },
  {
    id: "scene-02-escala",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    narration: "Quéops tem cento e quarenta e sete metros de altura e duzentos e trinta de base.",
    camera: preset(key(0, P.siteWide), "orbit"),
    cameraKeys: [key(0, P.siteWide), key(s(2.6), P.siteClose), key(s(4.2), P.siteOrbit), key(s(6.0), orbit([0.9, 0.62, 1.0], 12.5, 82, 18))],
    visibleObjects: [...WORLD, "siteMark"],
    animations: [
      // construção: no gancho a pirâmide está pronta; o corte a tira de cena e o planalto
      // fica vazio (só o canteiro demarcado). Ela só volta a existir depois da rampa.
      { type: "interpolate", target: "build.khufu", startFrame: 0, endFrame: end(1), from: 0, to: 0, easing: "linear" },
      { type: "interpolate", target: "pyramid.glow", startFrame: W("s2", 9), endFrame: W("s2", 9) + 16, from: 0, to: 0.5, easing: "out" },
      { type: "interpolate", target: "pyramid.glow", startFrame: W("s2", 11), endFrame: W("s2", 11) + 14, from: 0.5, to: 0, easing: "out" },
    ],
    badges: [{ text: "147 m DE ALTURA", subtitle: "Base de 230 m · 2,3 milhões de blocos", variant: "positive", appearAt: W("s2", 7) }],
    highlights: ["ALTURA", "BASE", "QUÉOPS", "METROS"],
    audio: {
      ...vo("s2"),
      sfx: [
        { src: "whoosh-soft", at: s(0.05), volume: 0.24 },
        { src: "pop", at: W("s2", 2) - 4, volume: 0.2 },
        { src: "badge", at: W("s2", 7), volume: 0.28 },
        { src: "shimmer", at: W("s2", 9), volume: 0.22 },
      ],
    },
  },
  {
    id: "scene-03-peso",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    narration: "Cada bloco pesa duas toneladas e meia, e a pedra nem estava perto da obra.",
    camera: preset(key(0, P.blockClose), "dolly-out"),
    cameraKeys: [key(0, P.blockClose), key(s(3.6), orbit([5.2, 0.48, 1.4], 4.8, 18, 16)), key(s(6.3), P.quarryWide)],
    visibleObjects: [...WORLD, "heroBlock", "quarry", "straightRamp", "siteMark"],
    animations: [
      { type: "interpolate", target: "build.khufu", startFrame: 0, endFrame: end(2), from: 0, to: 0, easing: "linear" },
      { type: "interpolate", target: "block.strain", startFrame: W("s3", 6), endFrame: W("s3", 7) + 6, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "block.strain", startFrame: W("s3", 7), endFrame: W("s3", 7) + 10, from: 1, to: 0.2 },
      { type: "interpolate", target: "quarry.glow", startFrame: W("s3", 9), endFrame: W("s3", 9) + 18, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "2,5 TONELADAS", variant: "warning", subtitle: "por bloco", appearAt: W("s3", 4), disappearAt: W("s3", 8) },
      { text: "PEDRA LONGE DA OBRA", variant: "negative", appearAt: W("s3", 9), disappearAt: end(2) - 3 },
    ],
    highlights: ["BLOCO", "TONELADAS", "PEDRA", "OBRA", "SOZINHO"],
    audio: {
      ...vo("s3"),
      sfx: [
        { src: "whoosh", at: 0, volume: 0.3 },
        { src: "badge", at: W("s3", 4), volume: 0.28 },
        { src: "crumble", at: W("s3", 6), volume: 0.24 },
        { src: "clunk", at: W("s3", 7), volume: 0.22 },
        { src: "badge", at: W("s3", 9), volume: 0.28 },
        { src: "whoosh-soft", at: s(4.6), volume: 0.24 },
        { src: "crumble", at: W("s3", 11), volume: 0.18 },
      ],
    },
  },
  {
    id: "scene-04-nilo",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    narration: "A solução vinha do Nilo: barcos traziam os blocos das pedreiras até Gizé.",
    camera: preset(key(0, P.nileWide), "tracking"),
    cameraKeys: [key(0, P.nileWide), key(s(2.9), P.nileBoat), key(s(5.2), orbit([3.4, 0.0, -8.6], 12, 12, 28))],
    visibleObjects: [...WORLD, "boat", "quarry", "siteMark"],
    animations: [
      { type: "interpolate", target: "build.khufu", startFrame: 0, endFrame: end(3), from: 0, to: 0, easing: "linear" },
      { type: "interpolate", target: "nile.boat", startFrame: 0, endFrame: end(3), from: 0.12, to: 0.78, easing: "linear" },
      { type: "interpolate", target: "nile.cargo", startFrame: W("s4", 7), endFrame: W("s4", 8) + 12, from: 0.3, to: 1, easing: "out" },
      { type: "interpolate", target: "quarry.glow", startFrame: W("s4", 9), endFrame: W("s4", 10) + 10, from: 0.6, to: 0, easing: "out" },
    ],
    badges: [{ text: "RIO NILO", subtitle: "Transporte fluvial dos blocos", variant: "positive", appearAt: W("s4", 3) }],
    highlights: ["NILO", "BARCOS", "BLOCOS", "PEDREIRAS", "GIZÉ"],
    audio: {
      ...vo("s4"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.26 },
        { src: "flow", at: s(0.1), volume: 0.2 },
        { src: "badge", at: W("s4", 3), volume: 0.28 },
        { src: "clunk", at: W("s4", 8), volume: 0.2 },
        { src: "flow", at: s(3.4), volume: 0.16 },
      ],
    },
  },
  {
    id: "scene-05-treno",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    narration: "No canteiro, trenós de madeira deslizavam sobre areia molhada: a água cortava o atrito.",
    camera: preset(key(0, P.sledHero), "tracking"),
    cameraKeys: [key(0, orbit(sledAt(0), 6.8, 118, 24)), key(s(3.3), P.sledFollow), key(s(6.4), orbit(sledAt(s(6.4)), 4.8, 132, 22))],
    visibleObjects: [...WORLD, "sled", "straightRamp", "siteMark"],
    animations: [
      // as pedras chegam (trenó) e a obra começa: daqui em diante a rampa sobe com ela
      { type: "interpolate", target: "build.khufu", startFrame: W("s5", 4), endFrame: end(4), from: 0, to: 0.1, easing: "linear" },
      { type: "interpolate", target: "sled.roll", startFrame: W("s5", 2), endFrame: W("s5", 6), from: 0.1, to: 0.66, easing: "linear" },
      { type: "interpolate", target: "sand.wet", startFrame: W("s5", 7), endFrame: W("s5", 8) + 8, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "wet.glow", startFrame: W("s5", 10), endFrame: W("s5", 11) + 12, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "TRENÓ + AREIA MOLHADA", variant: "positive", subtitle: "Atrito até 50% menor", appearAt: W("s5", 7) },
      { text: "EQUIPES", variant: "info", subtitle: "Trabalho em times", appearAt: W("s5", 2), disappearAt: W("s5", 6) },
    ],
    highlights: ["TRENÓS", "AREIA", "MOLHADA", "ÁGUA", "ATRITO", "EQUIPES"],
    audio: {
      ...vo("s5"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.24 },
        { src: "badge", at: W("s5", 2), volume: 0.24 },
        { src: "rumble-soft", at: W("s5", 2), volume: 0.22 },
        { src: "crumble", at: W("s5", 5), volume: 0.18 },
        { src: "water-rise", at: W("s5", 7), volume: 0.2 },
        { src: "badge", at: W("s5", 7), volume: 0.3 },
        { src: "ding", at: W("s5", 11), volume: 0.2 },
      ],
    },
  },
  {
    id: "scene-06-rampa-reta",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    narration: "E como subir? Uma hipótese é uma rampa reta de terra e tijolos, que crescia junto.",
    camera: preset(key(0, P.rampSide), "orbit"),
    // a rampa e a obra crescem juntas: os planos têm de caber as duas (largura visível ≈ 0,24 × distância)
    cameraKeys: [
      key(0, orbit([2.8, 0.8, 0.9], 13, 40, 14)),
      key(s(2.6), orbit([2.8, 0.9, 0.9], 15, 26, 14)),
      key(s(5.2), orbit([3.0, 1.0, 0.95], 16, 8, 15)),
      key(s(7.4), orbit([2.8, 1.1, 1.0], 18, -12, 16)),
    ],
    visibleObjects: [...WORLD, "straightRamp", "siteMark"],
    animations: [
      { type: "interpolate", target: "build.khufu", startFrame: 0, endFrame: end(5), from: 0.1, to: 0.55, easing: "linear" },
      { type: "interpolate", target: "ramp.block", startFrame: W("s6", 9), endFrame: W("s6", 14) + 12, from: 0, to: 0.92, easing: "linear" },
    ],
    badges: [
      { text: "RAMPA RETA", variant: "info", subtitle: "Hipótese 1: terra e tijolos", appearAt: W("s6", 4) },
      { text: "TOPO A 147 m", variant: "warning", appearAt: W("s6", 3), disappearAt: W("s6", 6) },
    ],
    highlights: ["RAMPA", "RETA", "TOPO", "TIJOLOS", "TERRA"],
    audio: {
      ...vo("s6"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.26 },
        { src: "badge", at: W("s6", 3), volume: 0.22 },
        { src: "crumble", at: W("s6", 5), volume: 0.28 },
        { src: "badge", at: W("s6", 5), volume: 0.26 },
        { src: "clunk", at: W("s6", 10), volume: 0.18 },
        { src: "crumble", at: s(4.6), volume: 0.18 },
      ],
    },
  },
  {
    id: "scene-07-hipoteses",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    narration: "Alta, a rampa ficava gigante. Daí outras teorias: espiral e rampa interna.",
    camera: preset(key(0, P.hypothesisWide), "orbit"),
    // a câmera contorna a obra pelo oeste: no leste fica a rampa reta, que gigante tapava
    // o quadro inteiro. O corte da rampa interna abre as faces de -z/-x, que é o lado de onde
    // a câmera chega no fim da cena.
    cameraKeys: [key(0, P.hypothesisWide), key(s(2.6), orbit([1.4, 1.0, 1.0], 23, -78, 18)), key(s(4.6), P.hypothesisSpiral), key(s(6.6), P.hypothesisInternal), key(end(6) - 34, P.hypothesisInternal), key(end(6) - 10, orbit([2.2, 0.9, 1.8], 13, -54, 15))],
    visibleObjects: [...WORLD, "straightRamp", "spiralRamp", "internalRamp", "cutKhufu", "cutBack"],
    animations: [
      { type: "interpolate", target: "build.khufu", startFrame: 0, endFrame: end(6), from: 0.55, to: 0.72, easing: "linear" },
      // a rampa reta "ficaria gigante": recolhe quando a espiral entra em cena (o resto do
      // tempo ela é automática: a mesma fração da obra, ver rampAuto em World.tsx)
      { type: "interpolate", target: "ramp.collapse", startFrame: W("s7", 4), endFrame: W("s7", 7), from: 0, to: 1, easing: "in" },
      { type: "interpolate", target: "ramp.spiral", startFrame: W("s7", 6), endFrame: W("s7", 8) + 6, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "ramp.internal", startFrame: W("s7", 9), endFrame: W("s7", 11) + 4, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "cut.open", startFrame: W("s7", 9), endFrame: W("s7", 11) + 4, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "RAMPA RETA", subtitle: "Ficaria gigante", variant: "warning", appearAt: W("s7", 4), disappearAt: W("s7", 10) },
      { text: "ESPIRAL", subtitle: "Voltas em torno da obra", variant: "info", appearAt: W("s7", 7), disappearAt: W("s7", 10) },
      { text: "INTERNA", subtitle: "Corredor que sobe por dentro", variant: "positive", appearAt: W("s7", 9) },
    ],
    highlights: ["RAMPA", "ESPIRAL", "INTERNA", "GIGANTE", "TEORIAS"],
    audio: {
      ...vo("s7"),
      sfx: [
        { src: "whoosh", at: 0, volume: 0.3 },
        { src: "pop", at: s(0.1), volume: 0.2 },
        { src: "badge", at: W("s7", 4), volume: 0.24 },
        { src: "badge", at: W("s7", 10), volume: 0.28 },
        { src: "crumble", at: W("s7", 10) + 6, volume: 0.2 },
        { src: "badge", at: W("s7", 9), volume: 0.28 },
        { src: "ding", at: W("s7", 11), volume: 0.22 },
      ],
    },
  },
  {
    id: "scene-08-alinhamento",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    narration: "E o alinhamento? Usavam água parada, cordas e estrelas para achar os cardeais.",
    camera: preset(key(0, P.basin), "dolly-out"),
    // cuidado: as chaves precisam cair DENTRO da cena — a antiga key(s(7.6)) caía em 1755,
    // já na cena 9, e puxava a câmera para o céu em cima do corte do interior
    cameraKeys: [key(0, P.basin), key(s(2.6), P.basinWide), key(s(4.4), orbit([1.6, 2.4, 1.4], 15, 20, -4)), key(end(7) - 26, P.skyUp), key(end(7) - 8, orbit([0.9, 1.1, 0.95], 11, 28, 11))],
    visibleObjects: [...WORLD, "alignment", "stars"],
    animations: [
      { type: "interpolate", target: "build.khufu", startFrame: 0, endFrame: end(7), from: 0.72, to: 0.86, easing: "linear" },
      { type: "interpolate", target: "align.level", startFrame: W("s8", 4), endFrame: W("s8", 5) + 10, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "align.ropes", startFrame: W("s8", 6), endFrame: W("s8", 7) + 10, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "stars.opacity", startFrame: W("s8", 8), endFrame: W("s8", 8) + 18, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "stars.glow", startFrame: W("s8", 8), endFrame: W("s8", 10) + 16, from: 0, to: 0.8, easing: "out" },
      { type: "interpolate", target: "align.marks", startFrame: W("s8", 11), endFrame: W("s8", 12) + 12, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "ÁGUA PARADA", subtitle: "A horizontal exata", variant: "info", appearAt: W("s8", 4), disappearAt: W("s8", 6) },
      { text: "CORDAS + ESTRELAS", subtitle: "Norte verdadeiro", variant: "positive", appearAt: W("s8", 7) },
    ],
    highlights: ["ALINHAMENTO", "ÁGUA", "CORDAS", "ESTRELAS", "CARDEAIS"],
    audio: {
      ...vo("s8"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.24 },
        { src: "badge", at: W("s8", 4), volume: 0.24 },
        { src: "fill", at: W("s8", 4), volume: 0.24 },
        { src: "tick", at: W("s8", 6), volume: 0.2 },
        { src: "tick", at: W("s8", 7), volume: 0.2 },
        { src: "badge", at: W("s8", 7), volume: 0.28 },
        { src: "shimmer", at: W("s8", 8), volume: 0.26 },
        { src: "glow", at: W("s8", 11), volume: 0.24 },
      ],
    },
  },
  {
    id: "scene-09-interior",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    narration: "Dentro, a câmara do rei tem granito de Assuã, trazido de oitocentos quilômetros, e vigas enormes.",
    camera: preset(key(0, P.interiorCut), "dolly-in"),
    cameraKeys: [key(0, P.interiorCut), key(s(3.5), P.interiorIn), key(s(6.9), orbit([0.8, 0.95, 0.9], 4.6, 52, 13))],
    visibleObjects: [...WORLD, "interior", "cutKhufu"],
    animations: [
      { type: "interpolate", target: "build.khufu", startFrame: 0, endFrame: end(8), from: 0.86, to: 0.95, easing: "linear" },
      { type: "interpolate", target: "cut.open", startFrame: W("s9", 0), endFrame: W("s9", 1) + 14, from: 0.15, to: 1, easing: "out" },
      { type: "interpolate", target: "interior.glow", startFrame: W("s9", 5), endFrame: W("s9", 8) + 8, from: 0, to: 0.75, easing: "out" },
      { type: "interpolate", target: "beams.glow", startFrame: W("s9", 13), endFrame: W("s9", 15) + 10, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "GRANITO DE ASSUÃ", subtitle: "800 km rio acima", variant: "info", appearAt: W("s9", 6) },
      { text: "5 VIGAS DE TETO", variant: "warning", appearAt: W("s9", 14) },
    ],
    highlights: ["CÂMARA", "GRANITO", "ASSUÃ", "VIGAS", "QUILÔMETROS"],
    audio: {
      ...vo("s9"),
      sfx: [
        { src: "whoosh", at: 0, volume: 0.28 },
        { src: "rumble-soft", at: W("s9", 0), volume: 0.26 },
        { src: "badge", at: W("s9", 6), volume: 0.28 },
        { src: "shimmer", at: W("s9", 7), volume: 0.2 },
        { src: "badge", at: W("s9", 14), volume: 0.26 },
        { src: "clunk", at: W("s9", 14) + 4, volume: 0.22 },
      ],
    },
  },
  {
    id: "scene-10-revestimento",
    startFrame: sc(9).from,
    durationInFrames: sc(9).durationInFrames,
    narration: "Fora, calcário branco de Tura cobria tudo: uma pirâmide lisa como espelho.",
    camera: preset(key(0, P.casingWide), "orbit"),
    // revelação em dois tempos: primeiro a pirâmide branca inteira (o "uau"), depois um
    // push-in na face polida. Na versão anterior a câmera já abria colada e o plano era
    // uma parede branca sem forma.
    cameraKeys: [key(0, P.casingWide), key(s(4.6), P.casingOrbit), key(s(7.4), orbit([0.9, 1.7, 1.0], 19, -52, 24))],
    visibleObjects: [...WORLD, "casing"],
    animations: [
      { type: "interpolate", target: "build.khufu", startFrame: 0, endFrame: end(9), from: 0.95, to: 1, easing: "linear" },
      { type: "interpolate", target: "casing.grow", startFrame: W("s10", 2), endFrame: W("s10", 6) + 10, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "casing.shine", startFrame: W("s10", 8), endFrame: W("s10", 9) + 12, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "final.glow", startFrame: W("s10", 9), endFrame: end(9), from: 0, to: 0.35, easing: "out" },
    ],
    badges: [
      { text: "CALCÁRIO DE TURA", variant: "info", subtitle: "Revestimento branco polido", appearAt: W("s10", 3) },
      { text: "LISA COMO ESPELHO", variant: "positive", appearAt: W("s10", 9), disappearAt: end(9) - 4 },
    ],
    highlights: ["REVESTIMENTO", "CALCÁRIO", "TURA", "ESPELHO", "BRILHANTE"],
    audio: {
      ...vo("s10"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.26 },
        { src: "crumble", at: W("s10", 2), volume: 0.22 },
        { src: "badge", at: W("s10", 3), volume: 0.28 },
        { src: "shimmer", at: W("s10", 8), volume: 0.3 },
        { src: "badge", at: W("s10", 9), volume: 0.26 },
        { src: "glow", at: W("s10", 10), volume: 0.24 },
      ],
    },
  },
  {
    id: "scene-11-trabalhadores",
    startFrame: sc(10).from,
    durationInFrames: sc(10).durationInFrames,
    narration: "Não foram escravos: eram trabalhadores pagos, com comida, ferramentas e engenharia.",
    camera: preset(key(0, P.crew), "orbit"),
    cameraKeys: [key(0, P.crew), key(s(4.1), P.crewIn), key(s(6.4), orbit([-1.4, 0.5, 4.3], 6.6, 32, 26)), key(end(10) - 10, orbit([-0.6, 0.9, 3.6], 11, 26, 20))],
    visibleObjects: [...WORLD, "workers", "village"],
    animations: [
      { type: "interpolate", target: "build.khufu", startFrame: 0, endFrame: end(10), from: 1, to: 1, easing: "linear" },
      { type: "interpolate", target: "workers.count", startFrame: W("s11", 3), endFrame: W("s11", 7) + 16, from: 0.15, to: 1, easing: "out" },
      { type: "interpolate", target: "village.scale", startFrame: 0, endFrame: s(1.4), from: 0.7, to: 1, easing: "out" },
      { type: "interpolate", target: "final.glow", startFrame: W("s11", 5), endFrame: end(10), from: 0.2, to: 0.45, easing: "out" },
    ],
    badges: [
      { text: "NÃO ERAM ESCRAVOS", variant: "negative", appearAt: W("s11", 2) - 4, disappearAt: W("s11", 3) - 2 },
      { text: "TRABALHADORES PAGOS", variant: "positive", subtitle: "Comida, ferramentas e engenharia", appearAt: W("s11", 4) },
    ],
    highlights: ["ESCRAVOS", "TRABALHADORES", "PAGOS", "EQUIPES", "ENGENHARIA"],
    audio: {
      ...vo("s11"),
      sfx: [
        { src: "whoosh", at: 0, volume: 0.3 },
        { src: "buzz", at: W("s11", 2), volume: 0.2 },
        { src: "badge", at: W("s11", 2) - 2, volume: 0.24 },
        { src: "badge", at: W("s11", 4), volume: 0.3 },
        { src: "pop", at: W("s11", 5), volume: 0.16 },
        { src: "pop", at: W("s11", 6) + 2, volume: 0.16 },
        { src: "pop", at: W("s11", 7) + 2, volume: 0.16 },
        { src: "crumble", at: W("s11", 8), volume: 0.16 },
        { src: "ding", at: W("s11", 10), volume: 0.2 },
      ],
    },
  },
  {
    id: "scene-12-final",
    startFrame: sc(11).from,
    durationInFrames: sc(11).durationInFrames,
    narration: "Bloco por bloco, com rio, trenó e rampa, nasceu a maior pirâmide da história.",
    camera: preset(key(0, P.finalWide), "dolly-out"),
    // a recapitulação segue a fala: cada elemento entra quando o narrador o nomeia
    cameraKeys: [
      // alvos sempre FORA do volume da pirâmide: mirar dentro dela enche o quadro de
      // revestimento e apaga o canteiro
      // FOV 24° ⇒ largura visível ≈ 0,24 × distância: abaixo de ~18 só se vê a pedra
      key(0, orbit([1.2, 1.3, 2.2], 17, -20, 16)),
      key(W("s12", 2) - 6, orbit([1.3, 1.35, 2.0], 15.5, -14, 18)),
      key(W("s12", 4) - 8, orbit([1.5, 0.1, -8.8], 20, 10, 22)),
      key(W("s12", 5) + 8, orbit([4.6, 0.5, -1.5], 10, 50, 22)),
      key(W("s12", 7) + 12, orbit([7.0, 1.2, 0.9], 24, 45, 16)),
      key(W("s12", 9), P.finalWide),
      key(end(11) - 3, orbit([-2.4, 1.9, 0.5], 40, 27, 26)),
    ],
    visibleObjects: [...WORLD, "casing", "workers", "village", "boat", "sled", "straightRamp"],
    animations: [
      // "bloco por bloco": a última fiada é assentada em cena, e a rampa sobe junto
      { type: "interpolate", target: "build.khufu", startFrame: W("s12", 0), endFrame: W("s12", 2) + 8, from: 0.86, to: 1, easing: "out" },
      { type: "interpolate", target: "recap.blocks", startFrame: W("s12", 0) - 2, endFrame: W("s12", 2) + 6, from: 0, to: 1, easing: "linear" },
      // "com rio": o barco atravessa; "trenó": o trenó desliza no canteiro
      // a rampa reta foi recolhida na cena 7 e a trilha ficou em 1 (evaluateTrack devolve o
      // último valor): reabre aqui para o trenó e a rampa aparecerem na recapitulação
      { type: "interpolate", target: "ramp.collapse", startFrame: 0, endFrame: 1, from: 0, to: 0, easing: "linear" },
      { type: "interpolate", target: "sled.roll", startFrame: W("s12", 5) - 4, endFrame: W("s12", 7) + 6, from: 0.12, to: 0.92, easing: "linear" },
      { type: "interpolate", target: "sand.wet", startFrame: 0, endFrame: s(0.6), from: 1, to: 1 },
      { type: "interpolate", target: "final.glow", startFrame: W("s12", 8), endFrame: W("s12", 13) + 10, from: 0.45, to: 1, easing: "out" },
      { type: "interpolate", target: "workers.count", startFrame: 0, endFrame: s(0.8), from: 1, to: 0.55, easing: "out" },
      { type: "interpolate", target: "nile.boat", startFrame: W("s12", 3), endFrame: W("s12", 9), from: 0.45, to: 0.85, easing: "linear" },
      { type: "interpolate", target: "nile.cargo", startFrame: 0, endFrame: s(0.4), from: 1, to: 1 },
      { type: "interpolate", target: "fade", startFrame: end(11) - 44, endFrame: end(11) - 8, from: 0, to: 1, easing: "in" },
    ],
    // o badge final é o cartão de encerramento (src/components/EndCard.tsx), desenhado
    // acima do fade — aqui a cena não tem badge para não duplicar.
    badges: [],
    highlights: ["BLOCO", "RIO", "TRENÓ", "RAMPA", "PIRÂMIDE", "HISTÓRIA"],
    audio: {
      ...vo("s12"),
      sfx: [
        { src: "whoosh-big", at: 0, volume: 0.3 },
        { src: "pop", at: W("s12", 2), volume: 0.12 },
        { src: "pop", at: W("s12", 2), volume: 0.12 },
        { src: "flow", at: W("s12", 4), volume: 0.16 },
        { src: "badge", at: W("s12", 11), volume: 0.32 },
        { src: "final", at: W("s12", 13), volume: 0.34 },
        { src: "shimmer", at: W("s12", 12), volume: 0.24 },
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
