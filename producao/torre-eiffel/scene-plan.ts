// scene-plan.ts — Fase 1 (roteiro, 2026-12-05). Contrato de dados; src/data/scenes.ts é a cópia em sincronia
// (gere com `python3 scripts/sync-plan.py`). Vídeo 4 ("A Torre Eiffel: como foi construída — e por que ainda está lá").
// Os imports apontam para utils/ do projeto e utils/timing.ts deve ser configurado com TIMING_PLAN abaixo. Frames de animações/badges/
// câmera/áudio são LOCAIS à cena; startFrame é global.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "./src/utils/animation";
import { FPS, HEIGHT, WIDTH, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "./src/utils/timing";
import { RIVET_TARGET, TOWER_TOP, YARD_TARGET } from "./src/components/towerConstants";

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 90 * FPS, theme: "low-poly-3d", language: "pt-BR" };

/** Valores a levar para utils/timing.ts: SECONDS, VO_KEYS, PLANNED_SECONDS, FIRST_VO, LEAD, GAPS. */
export const TIMING_PLAN = {
  seconds: 90,
  voKeys: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const,
  plannedSeconds: [10, 10.5, 11, 11.5, 10.5, 13, 11.5, 12], // soma 90 s → 300·315·330·345·315·390·345·360 = 2700 frames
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

/** Poses de câmera em comum entre cenas (a última chave de uma cena = primeira da seguinte). Tudo de DIA.
 *  Mundo: centro da base da torre na origem; 1 u3d = 2,5 m (torre 120 u3d; base ±25). Sena ao NORTE (−z), Trocadéro
 *  além do rio, Champ de Mars ao SUL (+z, pavilhões da Exposição de 1889). Azimute 180° = câmera no lado do Sena. */
const P = {
  // s1 — gancho: a torre completa em 1889, do Trocadéro (norte); dolly-in e o olhar sobe até o topo
  hookFar: orbit([0, 58, 0], 350, 168, 6),
  hookTilt: orbit([0, 64, 0], 330, 176, 3),
  // s2 — por quê (1): do Champ de Mars (sul), a torre como arco de entrada da Exposição; depois por baixo do arco
  fairWide: orbit([0, 42, 24], 300, 38, 8),
  underArch: orbit([0, 14, 4], 95, 180, -7),
  // s3 — por quê (2): o protesto — do lado do Sena, a torre volta a ser só as 4 bases (janeiro de 1887) sob o jornal
  protestView: orbit([0, 8, 0], 220, 172, 16),
  // s4 — como (1): as bases — os pilares do lado do rio; corte do solo com a cápsula de ar comprimido
  foundWide: orbit([-8, 1, 8], 220, 170, 16),
  caissonClose: orbit([-19, -1.2, -19], 50, 40, 12),
  caissonInner: orbit([-19.5, -3.0, -18.5], 15, 77, 4),
  // s5 — como (2): as peças — pátio a sul da torre (pilhas de peças, desenhos); close com a planta
  yardWide: orbit(YARD_TARGET, 48, 6, 16),
  yardClose: orbit([-6, 0.5, 85.5], 16, 12, 6),
  // s6 — como (3): a montagem — a torre sobe vista do Trocadéro; close da turma de rebites na viga do 1º andar
  assemblyWide: orbit([0, 36, 0], 300, 206, 8),
  assemblyHigh: orbit([0, 70, 0], 330, 214, 7),
  rivetClose: orbit(RIVET_TARGET, 16, 84, 5),
  // s7 — como (4): o topo em março de 1889; depois a torre inteira de lado, com o vento
  topView: orbit(TOWER_TOP, 74, 150, 5),
  windView: orbit([0, 64, 0], 360, 96, 3),
  // s8 — por que ainda está lá: 1909 → hoje; a antena cresce, a Exposição some, Paris moderna
  todayFar: orbit([0, 70, 0], 360, 166, 6),
  endFar: orbit([0, 54, 0], 300, 158, 5),
};

const OBJ = {
  ground: { id: "ground", type: "champ-de-mars-sena-trocadero-base-do-diorama", visible: true },
  city: { id: "city", type: "paris-low-poly-blocos-haussmannianos", visible: true },
  river: { id: "river", type: "sena-com-pont-diena", visible: true },
  tower: { id: "tower", type: "torre-eiffel-herói-treliça-3-andares", visible: true },
  fair: { id: "fair", type: "pavilhões-da-exposição-universal-1889", visible: true },
  foundations: { id: "foundations", type: "4-bases-de-alvenaria-corte-do-solo-com-cápsula", visible: true },
  factory: { id: "factory", type: "fábrica-de-levallois-perret-esquemática", visible: true },
  yard: { id: "yard", type: "pátio-de-peças-pré-fabricadas-e-desenhos", visible: true },
  cranes: { id: "cranes", type: "guindastes-trepadores-nas-pernas", visible: true },
  scaffold: { id: "scaffold", type: "andaimes-de-madeira-do-1º-andar", visible: true },
  crew: { id: "crew", type: "turma-de-rebites-4-homens-e-fornalha", visible: true },
  wind: { id: "wind", type: "linhas-de-vento-esquemáticas", visible: true },
  flag: { id: "flag", type: "bandeira-francesa-no-topo-1889", visible: true },
  haze: { id: "haze", type: "névoa-de-altitude-esquemática", visible: true },
};

// Verificação de integridade da timeline (executada ao importar): contígua, começa em 0, soma DURATION.
const scenes: ScenePlan[] = [
  // ---------------------------------------------------------------- 1 · gancho: 300 metros em 1889, com 20 anos de prazo
  {
    id: "scene-01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Em 1889, Paris ergueu uma torre de 300 metros. Tinha 20 anos para ser desmontada. Como foi construída? E por que ainda está lá?",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookFar), key(W("s1", 5) + 6, P.hookTilt, "soft"), key(end(0), P.hookTilt, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.city,
      OBJ.river,
      OBJ.tower,
      OBJ.fair,
      { id: "ruler", type: "régua-vertical-300-m-2D", visible: true, state: { start: "oculta", end: "300 m · 1889 desenhados ao lado da torre" } },
    ],
    animations: [
      lin("tower.build", 0, 2, 1, 1, "linear"),
      lin("fair.on", 0, 2, 1, 1, "linear"),
      lin("antenna.on", 0, 2, 0, 0, "linear"),
      lin("wind.amount", 0, 2, 0, 0, "linear"),
      lin("haze.amount", 0, 2, 0, 0, "linear"),
      lin("ruler.reveal", W("s1", 7), W("s1", 10), 0, 1, "inOut"),
    ],
    badges: [
      { text: "300 METROS · 1889", variant: "info", subtitle: "A estrutura mais alta do mundo até 1930", appearAt: W("s1", 7), disappearAt: end(0) - 4 },
    ],
    highlights: ["1889", "PARIS", "TORRE", "300", "METROS", "20", "DESMONTADA", "COMO", "AINDA", "LÁ"],
    captions: [
      { text: "Em 1889, Paris", from: W("s1", 0), to: W("s1", 3) },
      { text: "ergueu uma torre", from: W("s1", 3), to: W("s1", 6) },
      { text: "de 300 metros.", from: W("s1", 6), to: W("s1", 9) },
      { text: "Tinha 20 anos", from: W("s1", 9), to: W("s1", 12) },
      { text: "para ser", from: W("s1", 12), to: W("s1", 14) },
      { text: "desmontada. Como", from: W("s1", 14), to: W("s1", 16) },
      { text: "foi construída? E", from: W("s1", 16), to: W("s1", 19) },
      { text: "por que ainda", from: W("s1", 19), to: W("s1", 22) },
      { text: "está lá?", from: W("s1", 22), to: end(0) },
    ],
    audioCues: [
      narration("s1", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("wind", 0, 0.14),
      sfx("crowd", W("s1", 2), 0.12),
      sfx("paper", W("s1", 7), 0.2),
      sfx("badge", W("s1", 7), 0.28),
    ],
  },

  // ---------------------------------------------------------------- 2 · por quê (1): a Exposição Universal e o concurso
  {
    id: "scene-02-exposicao",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Foi para a Exposição Universal, cem anos da Revolução Francesa. O concurso escolheu a entrada: um arco de ferro de 300 metros, de Gustave Eiffel.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookTilt), key(W("s2", 3) + 6, P.fairWide, "soft"), key(W("s2", 10), P.fairWide, "linear"), key(W("s2", 15) + 8, P.underArch, "soft"), key(end(1), P.underArch, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.city,
      OBJ.river,
      OBJ.tower,
      OBJ.fair,
      { id: "card1889", type: "ficha-1889-EXPOSIÇÃO-UNIVERSAL-2D", visible: true, state: { start: "oculta", end: "visível no início da cena" } },
      { id: "contest", type: "painel-do-concurso-2D", visible: true, state: { start: "oculto", end: "107 projetos → 1 vencedor: Gustave Eiffel" } },
    ],
    animations: [
      lin("tower.build", 0, 2, 1, 1, "linear"),
      lin("fair.on", 0, 2, 1, 1, "linear"),
      lin("ruler.reveal", 0, 2, 0, 0, "linear"),
      lin("card.1889", 0, 6, 0, 1, "linear"),
      lin("card.1889", W("s2", 10), W("s2", 10) + 12, 1, 0, "inOut"),
      lin("panel.contest", W("s2", 11), W("s2", 15), 0, 1, "inOut"),
      lin("panel.contest", end(1) - 12, end(1) - 2, 1, 0, "inOut"),
    ],
    badges: [
      { text: "EXPOSIÇÃO UNIVERSAL 1889", variant: "info", subtitle: "Cem anos da Revolução Francesa · 107 projetos", appearAt: W("s2", 3), disappearAt: W("s2", 11) - 4 },
      { text: "107 PROJETOS, 1 VENCEDOR", variant: "positive", subtitle: "O arco de entrada de Gustave Eiffel", appearAt: W("s2", 11), disappearAt: end(1) - 4 },
    ],
    highlights: ["EXPOSIÇÃO", "UNIVERSAL", "REVOLUÇÃO", "FRANCESA", "CONCURSO", "ENTRADA", "ARCO", "FERRO", "300", "GUSTAVE", "EIFFEL"],
    captions: [
      { text: "Foi para a", from: W("s2", 0), to: W("s2", 3) },
      { text: "Exposição", from: W("s2", 3), to: W("s2", 4) },
      { text: "Universal, cem", from: W("s2", 4), to: W("s2", 6) },
      { text: "anos da Revolução", from: W("s2", 6), to: W("s2", 9) },
      { text: "Francesa. O", from: W("s2", 9), to: W("s2", 11) },
      { text: "concurso escolheu", from: W("s2", 11), to: W("s2", 13) },
      { text: "a entrada: um", from: W("s2", 13), to: W("s2", 16) },
      { text: "arco de ferro de", from: W("s2", 16), to: W("s2", 20) },
      { text: "300 metros, de", from: W("s2", 20), to: W("s2", 23) },
      { text: "Gustave Eiffel.", from: W("s2", 23), to: end(1) },
    ],
    audioCues: [
      narration("s2", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("paper", 0, 0.18),
      sfx("badge", W("s2", 3), 0.28),
      sfx("crowd", W("s2", 2), 0.18),
      sfx("whoosh-big", W("s2", 3) + 6, 0.3),
      sfx("paper", W("s2", 11), 0.2),
      sfx("badge", W("s2", 11), 0.28),
      sfx("whoosh-soft", W("s2", 15) + 8, 0.22),
    ],
  },

  // ---------------------------------------------------------------- 3 · por quê (2): o protesto dos artistas e o contrato de 20 anos
  {
    id: "scene-03-protesto",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "Artistas de Paris protestaram: inútil e monstruosa. Eiffel respondeu: a torre terá sua própria beleza. E o contrato dizia: vinte anos. Depois, seria desmontada.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.underArch), key(W("s3", 1) + 8, P.protestView, "soft"), key(end(2), P.protestView, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.city,
      OBJ.river,
      { ...OBJ.tower, state: { start: "torre completa (1889)", end: "só as 4 bases de alvenaria (jan. 1887)" } },
      { ...OBJ.fair, state: { start: "pavilhões da Exposição", end: "Champ de Mars vazio" } },
      { id: "paper", type: "painel-jornal-LE-TEMPS-1887-2D", visible: true, state: { start: "oculto", end: "inútil e monstruosa (Le Temps) · assinaturas" } },
      { id: "contract", type: "ficha-contrato-20-ANOS-2D", visible: true, state: { start: "oculta", end: "20 anos · depois, desmontada" } },
    ],
    animations: [
      lin("fair.on", 0, W("s3", 3), 1, 0, "inOut"),
      lin("tower.build", 0, W("s3", 3) + 8, 1, 0.04, "inOut"),
      lin("paper.protest", W("s3", 3), W("s3", 7), 0, 1, "inOut"),
      lin("paper.protest", W("s3", 15), W("s3", 15) + 8, 1, 0, "inOut"),
      lin("card.contract", W("s3", 19), W("s3", 21), 0, 1, "inOut"),
      lin("card.contract", end(2) - 14, end(2) - 4, 1, 0, "inOut"),
    ],
    badges: [
      { text: "INÚTIL E MONSTRUOSA", variant: "negative", subtitle: "Artistas de Paris, Le Temps, 14 de fev. de 1887", appearAt: W("s3", 3), disappearAt: W("s3", 19) - 4 },
      { text: "20 ANOS DE PRAZO", variant: "negative", subtitle: "Depois disso, a torre seria desmontada", appearAt: W("s3", 19), disappearAt: end(2) - 4 },
    ],
    highlights: ["ARTISTAS", "PARIS", "PROTESTARAM", "INÚTIL", "MONSTRUOSA", "EIFFEL", "BELEZA", "CONTRATO", "VINTE", "ANOS", "DESMONTADA"],
    captions: [
      { text: "Artistas de Paris", from: W("s3", 0), to: W("s3", 3) },
      { text: "protestaram:", from: W("s3", 3), to: W("s3", 4) },
      { text: "inútil e", from: W("s3", 4), to: W("s3", 6) },
      { text: "monstruosa.", from: W("s3", 6), to: W("s3", 7) },
      { text: "Eiffel respondeu:", from: W("s3", 7), to: W("s3", 9) },
      { text: "a torre terá sua", from: W("s3", 9), to: W("s3", 13) },
      { text: "própria beleza. E", from: W("s3", 13), to: W("s3", 16) },
      { text: "o contrato dizia:", from: W("s3", 16), to: W("s3", 19) },
      { text: "vinte anos.", from: W("s3", 19), to: W("s3", 21) },
      { text: "Depois, seria", from: W("s3", 21), to: W("s3", 23) },
      { text: "desmontada.", from: W("s3", 23), to: end(2) },
    ],
    audioCues: [
      narration("s3", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("crumble", 10, 0.16),
      sfx("paper", W("s3", 3), 0.22),
      sfx("badge", W("s3", 3), 0.28),
      sfx("ding", W("s3", 19), 0.18),
      sfx("badge", W("s3", 19), 0.28),
    ],
  },

  // ---------------------------------------------------------------- 4 · como (1): as bases — cápsulas de ar comprimido sob o Sena
  {
    id: "scene-04-bases",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "Primeiro, as bases: quatro pilares de pedra. Os dois perto do Sena desceram abaixo do rio, em cápsulas de ar comprimido. Tudo no mesmo nível.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.protestView), key(W("s4", 1) + 6, P.foundWide, "soft"), key(W("s4", 9) + 8, P.foundWide, "linear"), key(W("s4", 12) + 4, P.caissonClose, "soft"), key(W("s4", 17) + 6, P.caissonInner, "soft"), key(end(3), P.caissonInner, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.city,
      OBJ.river,
      { ...OBJ.tower, state: { start: "bases enterradas", end: "4 pilares de alvenaria no mesmo nível" } },
      { ...OBJ.foundations, state: { start: "valas", end: "corte do solo: laje de concreto, cápsula, argila" } },
      { id: "dimsFound", type: "cotas-do-corte-2D", visible: true, state: { start: "ocultas", end: "ABAIXO DO RIO · CÁPSULA DE AR COMPRIMIDO · ARGILA FIRME" } },
    ],
    animations: [
      lin("tower.build", 0, W("s4", 1), 0.04, 0.04, "linear"),
      lin("tower.build", W("s4", 1), W("s4", 6), 0.04, 0.08, "inOut"),
      lin("found.cut", 4, 18, 0, 1, "inOut"),
      lin("caisson.sink", W("s4", 12), W("s4", 20), 0, 1, "inOut"),
      lin("dims.found", W("s4", 13), W("s4", 17), 0, 1, "inOut"),
    ],
    badges: [
      { text: "AR COMPRIMIDO", variant: "positive", subtitle: "Cápsulas estanques abaixo do nível do Sena", appearAt: W("s4", 17), disappearAt: end(3) - 4 },
    ],
    highlights: ["BASES", "QUATRO", "PILARES", "PEDRA", "SENA", "CÁPSULAS", "AR", "COMPRIMIDO", "NÍVEL"],
    captions: [
      { text: "Primeiro, as", from: W("s4", 0), to: W("s4", 2) },
      { text: "bases: quatro", from: W("s4", 2), to: W("s4", 4) },
      { text: "pilares de pedra.", from: W("s4", 4), to: W("s4", 7) },
      { text: "Os dois perto do", from: W("s4", 7), to: W("s4", 11) },
      { text: "Sena desceram", from: W("s4", 11), to: W("s4", 13) },
      { text: "abaixo do rio, em", from: W("s4", 13), to: W("s4", 17) },
      { text: "cápsulas de ar", from: W("s4", 17), to: W("s4", 20) },
      { text: "comprimido. Tudo", from: W("s4", 20), to: W("s4", 22) },
      { text: "no mesmo nível.", from: W("s4", 22), to: end(3) },
    ],
    audioCues: [
      narration("s4", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("rack", W("s4", 2), 0.2),
      sfx("thud", W("s4", 6), 0.2),
      sfx("whoosh-soft", W("s4", 12) + 4, 0.22),
      sfx("hiss", W("s4", 14), 0.22),
      sfx("pressure", W("s4", 17), 0.18),
      sfx("badge", W("s4", 17), 0.28),
      sfx("thud", W("s4", 21), 0.2),
    ],
  },

  // ---------------------------------------------------------------- 5 · como (2): 18.038 peças prontas da fábrica
  {
    id: "scene-05-pecas",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "O ferro veio pronto da fábrica: dezoito mil peças, dois milhões e meio de rebites. Cada furo já vinha perfurado, com precisão de décimos de milímetro.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.caissonInner), key(W("s5", 1) + 8, P.yardWide, "soft"), key(W("s5", 12), P.yardWide, "linear"), key(W("s5", 15) + 6, P.yardClose, "soft"), key(end(4), P.yardClose, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.city,
      OBJ.tower,
      { ...OBJ.yard, state: { start: "pátio vazio", end: "pilhas de peças + rolos de desenho" } },
      { ...OBJ.factory, state: { start: "ao fundo", end: "fábrica com fumaça e guindaste" } },
      { id: "blueprint", type: "planta-dos-furos-2D", visible: true, state: { start: "oculta", end: "18.038 peças · 5.300 desenhos · furos com 0,1 mm" } },
    ],
    animations: [
      lin("tower.build", 0, 2, 0.08, 0.08, "linear"),
      lin("found.cut", 10, 26, 1, 0, "inOut"),
      lin("yard.pieces", W("s5", 6), W("s5", 14), 0, 1, "inOut"),
      lin("blueprint.open", W("s5", 15), W("s5", 19), 0, 1, "inOut"),
    ],
    badges: [
      { text: "TUDO PRÉ-FABRICADO", variant: "positive", subtitle: "18.038 peças · 2,5 milhões de rebites · 0,1 mm", appearAt: W("s5", 6), disappearAt: end(4) - 4 },
    ],
    highlights: ["FERRO", "FÁBRICA", "DEZOITO", "MIL", "PEÇAS", "DOIS", "MILHÕES", "MEIO", "REBITES", "FURO", "DÉCIMOS", "MILÍMETRO"],
    captions: [
      { text: "O ferro veio", from: W("s5", 0), to: W("s5", 3) },
      { text: "pronto da", from: W("s5", 3), to: W("s5", 5) },
      { text: "fábrica: dezoito", from: W("s5", 5), to: W("s5", 7) },
      { text: "mil peças, dois", from: W("s5", 7), to: W("s5", 10) },
      { text: "milhões e meio de", from: W("s5", 10), to: W("s5", 14) },
      { text: "rebites. Cada", from: W("s5", 14), to: W("s5", 16) },
      { text: "furo já vinha", from: W("s5", 16), to: W("s5", 19) },
      { text: "perfurado, com", from: W("s5", 19), to: W("s5", 21) },
      { text: "precisão de", from: W("s5", 21), to: W("s5", 23) },
      { text: "décimos de", from: W("s5", 23), to: W("s5", 25) },
      { text: "milímetro.", from: W("s5", 25), to: end(4) },
    ],
    audioCues: [
      narration("s5", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("steam", W("s5", 4), 0.2),
      sfx("clank", W("s5", 6), 0.22),
      sfx("badge", W("s5", 6), 0.28),
      sfx("rack", W("s5", 8), 0.2),
      sfx("paper", W("s5", 15), 0.2),
      sfx("tick", W("s5", 19), 0.2),
      sfx("tick", W("s5", 23), 0.2),
    ],
  },

  // ---------------------------------------------------------------- 6 · como (3): dois anos de montagem, guindastes e rebites
  {
    id: "scene-06-montagem",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "A montagem levou dois anos, dois meses e cinco dias, com 300 operários. Guindastes pequenos subiam junto com a torre. Cada rebite pedia quatro homens: um aquecia, um segurava, dois martelavam.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.yardClose), key(6, P.assemblyWide, "soft"), key(W("s6", 9) + 6, P.assemblyHigh, "soft"), key(W("s6", 17), P.assemblyHigh, "linear"), key(W("s6", 20), P.rivetClose, "soft"), key(end(5), P.rivetClose, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.city,
      OBJ.river,
      { ...OBJ.tower, state: { start: "bases", end: "torre completa: pernas → 1º → 2º → topo" } },
      { ...OBJ.cranes, state: { start: "ausentes", end: "guindastes sobem junto" } },
      { ...OBJ.scaffold, state: { start: "ausente", end: "andaime no 1º andar, some no fim" } },
      { ...OBJ.yard, state: { start: "pátio cheio de peças", end: "pilhas baixam: as peças sobem para a torre" } },
      OBJ.crew,
      { id: "timeline", type: "linha-do-tempo-1887→1889-2D", visible: true, state: { start: "vazia", end: "preenchida: 2 anos, 2 meses e 5 dias" } },
      { id: "diagram", type: "esquema-da-turma-de-rebites-2D", visible: true, state: { start: "oculto", end: "um aquece · um segura · dois martelam" } },
    ],
    animations: [
      lin("tower.build", W("s6", 1), W("s6", 9), 0.08, 1, "inOut"),
      lin("cranes.on", W("s6", 1), W("s6", 3), 0, 1, "inOut"),
      lin("cranes.on", W("s6", 9), W("s6", 11), 1, 0, "inOut"),
      lin("scaffold.on", W("s6", 3), W("s6", 7), 0, 1, "inOut"),
      lin("scaffold.on", W("s6", 7), W("s6", 9), 1, 0, "inOut"),
      lin("timeline.fill", W("s6", 3), W("s6", 10), 0, 1, "linear"),
      lin("yard.pieces", W("s6", 0), W("s6", 19), 1, 0.3, "linear"),
      lin("rivet.diagram", W("s6", 24), W("s6", 26), 0, 1, "inOut"),
      lin("rivet.glow", W("s6", 26), W("s6", 26) + 2, 0, 1, "linear"),
      lin("rivet.glow", W("s6", 26) + 2, W("s6", 26) + 10, 1, 0, "linear"),
    ],
    badges: [
      { text: "2 ANOS, 2 MESES E 5 DIAS", variant: "positive", subtitle: "Janeiro de 1887 a março de 1889 · 300 operários", appearAt: W("s6", 9), disappearAt: W("s6", 23) - 4 },
      { text: "QUATRO HOMENS POR REBITE", variant: "warning", subtitle: "Um aquecia · um segurava · dois martelavam", appearAt: W("s6", 23), disappearAt: end(5) - 4 },
    ],
    highlights: ["DOIS", "ANOS", "MESES", "CINCO", "DIAS", "300", "OPERÁRIOS", "GUINDASTES", "REBITE", "QUATRO", "AQUECIA", "SEGURAVA", "MARTELAVAM"],
    captions: [
      { text: "A montagem levou", from: W("s6", 0), to: W("s6", 3) },
      { text: "dois anos, dois", from: W("s6", 3), to: W("s6", 6) },
      { text: "meses e cinco", from: W("s6", 6), to: W("s6", 9) },
      { text: "dias, com 300", from: W("s6", 9), to: W("s6", 12) },
      { text: "operários.", from: W("s6", 12), to: W("s6", 13) },
      { text: "Guindastes", from: W("s6", 13), to: W("s6", 14) },
      { text: "pequenos subiam", from: W("s6", 14), to: W("s6", 16) },
      { text: "junto com a", from: W("s6", 16), to: W("s6", 19) },
      { text: "torre. Cada", from: W("s6", 19), to: W("s6", 21) },
      { text: "rebite pedia", from: W("s6", 21), to: W("s6", 23) },
      { text: "quatro homens: um", from: W("s6", 23), to: W("s6", 26) },
      { text: "aquecia, um", from: W("s6", 26), to: W("s6", 28) },
      { text: "segurava, dois", from: W("s6", 28), to: W("s6", 30) },
      { text: "martelavam.", from: W("s6", 30), to: end(5) },
    ],
    audioCues: [
      narration("s6", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("whoosh-big", 6, 0.3),
      sfx("crane", W("s6", 1) + 2, 0.2),
      sfx("rack", W("s6", 5), 0.18),
      sfx("crane", W("s6", 7), 0.2),
      sfx("badge", W("s6", 9), 0.28),
      sfx("clank", W("s6", 13), 0.2),
      sfx("crane", W("s6", 13) + 6, 0.18),
      sfx("badge", W("s6", 23), 0.28),
      sfx("hammer", W("s6", 26), 0.26),
      sfx("hiss", W("s6", 26), 0.14),
      sfx("hammer", W("s6", 28), 0.26),
      sfx("hammer", W("s6", 30), 0.26),
    ],
  },

  // ---------------------------------------------------------------- 7 · como (4): o topo — as curvas calculadas para o vento
  {
    id: "scene-07-topo",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Em março de 1889, o topo: 300 metros, a estrutura mais alta do mundo. E o vento? As curvas das pernas são cálculo: o topo balança poucos centímetros.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.rivetClose), key(6, P.topView, "soft"), key(W("s7", 5), P.topView, "linear"), key(W("s7", 7), P.windView, "soft"), key(end(6), P.windView, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.city,
      OBJ.river,
      OBJ.tower,
      { ...OBJ.fair, state: { start: "sem pavilhões", end: "pavilhões prontos (mar. 1889)" } },
      { ...OBJ.flag, state: { start: "sem bandeira", end: "bandeira sobe no topo" } },
      { ...OBJ.wind, state: { start: "sem vento", end: "linhas de vento na torre inteira" } },
      { id: "dimsHeight", type: "cota-300-m-2D", visible: true, state: { start: "oculta", end: "300 m · a mais alta do mundo" } },
      { id: "calloutSway", type: "chamada-do-balanço-2D", visible: true, state: { start: "oculta", end: "6–9 cm de balanço no topo (exagerado)" } },
    ],
    animations: [
      lin("tower.build", 0, 2, 1, 1, "linear"),
      lin("haze.amount", W("s7", 3), W("s7", 12), 0, 0.3, "inOut"),
      lin("flag.rise", W("s7", 2), W("s7", 5), 0, 1, "inOut"),
      lin("fair.on", W("s7", 3), W("s7", 9), 0, 1, "inOut"),
      lin("dims.height", W("s7", 6), W("s7", 9), 0, 1, "inOut"),
      lin("wind.amount", W("s7", 16), W("s7", 20), 0, 1, "inOut"),
      lin("callout.sway", W("s7", 25), W("s7", 27), 0, 1, "inOut"),
    ],
    badges: [
      { text: "A MAIS ALTA DO MUNDO", variant: "info", subtitle: "300 m · recorde mantido até 1930", appearAt: W("s7", 9), disappearAt: W("s7", 18) - 4 },
      { text: "AS CURVAS SÃO CÁLCULO", variant: "info", subtitle: "Forma desenhada pelo vento · o topo balança 6–9 cm", appearAt: W("s7", 18), disappearAt: end(6) - 4 },
    ],
    highlights: ["1889", "TOPO", "300", "METROS", "ALTA", "MUNDO", "VENTO", "CURVAS", "PERNAS", "CÁLCULO", "CENTÍMETROS"],
    captions: [
      { text: "Em março de 1889,", from: W("s7", 0), to: W("s7", 4) },
      { text: "o topo: 300", from: W("s7", 4), to: W("s7", 7) },
      { text: "metros, a", from: W("s7", 7), to: W("s7", 9) },
      { text: "estrutura mais", from: W("s7", 9), to: W("s7", 11) },
      { text: "alta do mundo. E", from: W("s7", 11), to: W("s7", 15) },
      { text: "o vento? As", from: W("s7", 15), to: W("s7", 18) },
      { text: "curvas das pernas", from: W("s7", 18), to: W("s7", 21) },
      { text: "são cálculo: o", from: W("s7", 21), to: W("s7", 24) },
      { text: "topo balança", from: W("s7", 24), to: W("s7", 26) },
      { text: "poucos", from: W("s7", 26), to: W("s7", 27) },
      { text: "centímetros.", from: W("s7", 27), to: end(6) },
    ],
    audioCues: [
      narration("s7", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("whoosh-big", 6, 0.3),
      sfx("wind", W("s7", 1), 0.2),
      sfx("badge", W("s7", 9), 0.28),
      sfx("paper", W("s7", 9), 0.2),
      sfx("wind", W("s7", 16) + 4, 0.26),
      sfx("badge", W("s7", 18), 0.28),
      sfx("shimmer", W("s7", 25), 0.18),
    ],
  },

  // ---------------------------------------------------------------- 8 · por que ainda está lá: 1909, telégrafo sem fio → hoje
  {
    id: "scene-08-fecho",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "Em 1909, o prazo venceu. Só não foi desmontada porque virou antena para o telégrafo sem fio. Hoje, seis milhões de visitas por ano. Agora você sabe.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.windView), key(W("s8", 2) + 6, P.todayFar, "soft"), key(W("s8", 17), P.todayFar, "linear"), key(Math.min(W("s8", 18) + 8, end(7) - 12), P.endFar, "soft"), key(end(7), P.endFar, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      { ...OBJ.city, state: { start: "Paris de 1889", end: "Paris de hoje" } },
      OBJ.river,
      OBJ.tower,
      { ...OBJ.fair, state: { start: "pavilhões da Exposição", end: "Champ de Mars vazio" } },
      { ...OBJ.flag, state: { start: "bandeira de 1889", end: "sem bandeira" } },
      { id: "antenna", type: "antena-no-topo", visible: true, state: { start: "ausente", end: "antena de 330 m" } },
      { id: "waves", type: "ondas-de-rádio-2D", visible: true, state: { start: "ocultas", end: "arcos concêntricos a partir da antena" } },
      { id: "glow", type: "brilho-do-fecho", visible: true, state: { start: "sem brilho", end: "dourado suave" } },
    ],
    animations: [
      lin("tower.build", 0, 2, 1, 1, "linear"),
      lin("wind.amount", 0, 4, 1, 0, "inOut"),
      lin("fair.on", W("s8", 1), W("s8", 5), 1, 0, "inOut"),
      lin("antenna.on", W("s8", 10), W("s8", 14), 0, 1, "inOut"),
      lin("radio.waves", W("s8", 14), W("s8", 18), 0, 1, "inOut"),
      lin("city.modern", W("s8", 17), W("s8", 22), 0, 1, "inOut"),
      lin("final.glow", W("s8", 24), Math.min(W("s8", 24) + 16, end(7) - 1), 0, 1, "inOut"),
      lin("fade", end(7) - 18, end(7), 0, 1, "linear"),
    ],
    badges: [
      { text: "SALVA PELO TELÉGRAFO", variant: "positive", subtitle: "Antena militar · concessão renovada em 1910", appearAt: W("s8", 11), disappearAt: W("s8", 17) - 12 },
      { text: "6 MILHÕES DE VISITAS/ANO", variant: "info", subtitle: "Símbolo de Paris · 330 m com as antenas", appearAt: W("s8", 17) + 4, disappearAt: end(7) - 4 },
    ],
    highlights: ["1909", "PRAZO", "VENCEU", "DESMONTADA", "ANTENA", "TELÉGRAFO", "FIO", "SEIS", "MILHÕES", "VISITAS", "ANO", "AGORA", "SABE"],
    captions: [
      { text: "Em 1909, o prazo", from: W("s8", 0), to: W("s8", 4) },
      { text: "venceu. Só não", from: W("s8", 4), to: W("s8", 7) },
      { text: "foi desmontada", from: W("s8", 7), to: W("s8", 9) },
      { text: "porque virou", from: W("s8", 9), to: W("s8", 11) },
      { text: "antena para o", from: W("s8", 11), to: W("s8", 14) },
      { text: "telégrafo sem", from: W("s8", 14), to: W("s8", 16) },
      { text: "fio. Hoje, seis", from: W("s8", 16), to: W("s8", 19) },
      { text: "milhões de", from: W("s8", 19), to: W("s8", 21) },
      { text: "visitas por ano.", from: W("s8", 21), to: W("s8", 24) },
      { text: "Agora você sabe.", from: W("s8", 24), to: end(7) },
    ],
    audioCues: [
      narration("s8", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("crumble", W("s8", 1) + 6, 0.16),
      sfx("rack", W("s8", 10), 0.2),
      sfx("badge", W("s8", 11), 0.28),
      sfx("radio-beep", W("s8", 14), 0.24),
      sfx("radio-beep", W("s8", 14) + 10, 0.2),
      sfx("badge", W("s8", 17), 0.28),
      sfx("shimmer", W("s8", 17), 0.2),
      sfx("final", W("s8", 24), 0.4),
      sfx("shimmer", W("s8", 24), 0.2),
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

/** Valor de uma trilha de animação (ex., "wall.era") no frame global. */
export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);

/** Cena ativa no frame global. */
export const sceneAt = (frame: number) => {
  for (let i = scenes.length - 1; i >= 0; i--) if (frame >= scenes[i].startFrame) return scenes[i];
  return scenes[0];
};
export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);
