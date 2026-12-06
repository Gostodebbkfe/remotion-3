// scene-plan.ts — Fase 1 (roteiro v2, 2026-12-04). Contrato de dados; src/data/scenes.ts é a cópia em sincronia
// (gere com `python3 scripts/sync-plan.py`). Vídeo 3 v2 ("A Muralha da China: como e por que foi construída" — reformulação pedida pelo usuário após a v1, "muito aleatória"). Os imports apontam para
// utils/ do projeto e utils/timing.ts deve ser configurado com TIMING_PLAN abaixo. Frames de animações/badges/
// câmera/áudio são LOCAIS à cena; startFrame é global.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "./src/utils/animation";
import { FPS, HEIGHT, WIDTH, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "./src/utils/timing";
import { CUT_TARGET, GATE_TARGET } from "./src/components/wallConstants";

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 90 * FPS, theme: "low-poly-3d", language: "pt-BR" };

/** Valores a levar para utils/timing.ts: SECONDS, VO_KEYS, PLANNED_SECONDS, FIRST_VO, LEAD, GAPS. */
export const TIMING_PLAN = {
  seconds: 90,
  voKeys: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const,
  plannedSeconds: [10, 9, 10, 12.5, 10.5, 13, 12, 13], // soma 90 s → 300·270·300·375·315·390·360·390 = 2700 frames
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

/** Poses de câmera em comum entre cenas (a última chave de uma cena = primeira da seguinte). Tudo de DIA. */
const P = {
  // s1 — gancho: plano geral da cordilheira com a muralha correndo na crista → ao longo da crista (tijolo Ming)
  hookFar: orbit([4, 11, 0], 100, 110, 24),
  hookRidge: orbit([-6, 12, 0], 62, 118, 14),
  // s2 — por quê (1): do NORTE, a estepe e a horda diante da face norte da muralha; depois entre os cavaleiros
  steppeSide: orbit([2, 9, -14], 78, 196, 14),
  steppeClose: orbit([1, 7.5, -18], 86, 184, 15),
  // s3 — por quê (2): o portão fortificado (Shanhaiguan), de dia, abrindo — fronteira, comércio, impostos
  gateDay: orbit(GATE_TARGET, 36, 18, 12),
  gateClose: orbit(GATE_TARGET, 30, 12, 14),
  // s4 — quem: 221 a.C., Qin: o tijolo vira terra socada; trabalhadores na crista
  qinWide: orbit([0, 12, 0], 60, -24, 14),
  earthWall: orbit([-6, 13.5, 0], 38, -35, 13),
  // s5 — como (1): close da terra socada em camadas, com os trabalhadores socando
  hangtuClose: orbit([-12.3, 17.1, 0], 14, 325, 22), // 3/4 de sudoeste (mesmo lado de earthWall → só dolly): bloco com camadas à esquerda, formas + turma à direita
  // s6 — como (2): corte transversal da muralha Ming (pedra · tijolo · miolo) + lupa da argamassa de arroz
  cutAway: orbit(CUT_TARGET, 22, 72, 4),
  mortarClose: orbit(CUT_TARGET, 13, 66, 2),
  // s7 — como (3): do lado sul, em baixo, a muralha no alto da crista; carregadores, burros, torre, fogueira
  slopeUp: orbit([-4, 15, 6], 70, 18, 3),
  // s8 — resultado: plano geral (a muralha serpenteando nas montanhas) → fecho
  resultFar: orbit([0, 11, 0], 90, 115, 20),
  endFar: orbit([4, 11, 0], 100, 110, 24),
};

const OBJ = {
ridge: { id: "ridge", type: "montanhas-low-poly-na-crista", visible: true },
  wall: { id: "wall", type: "muralha-herói-tijolo-ou-terra", visible: true },
  towers: { id: "towers", type: "torres-de-vigia-com-braseiros", visible: true },
  sky: { id: "sky", type: "céu-dia", visible: true },
  sea: { id: "sea", type: "mar-a-leste", visible: true },
  horde: { id: "horde", type: "coluna-de-cavaleiros-na-estepe", visible: true },
  capital: { id: "capital", type: "capital-low-poly-ao-sul", visible: true },
  gate: { id: "gate", type: "fortaleza-de-shanhaiguan-com-portão", visible: true },
  crew: { id: "crew", type: "turma-de-pilões-detalhada-nas-formas", visible: true },
};

// Verificação de integridade da timeline (executada ao importar): contígua, começa em 0, soma DURATION.
const scenes: ScenePlan[] = [
  // ---------------------------------------------------------------- 1 · gancho: a mesma parede por dois mil anos
  {
    id: "scene-01-pergunta",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Durante dois mil anos, a China construiu a mesma parede: vinte e um mil quilômetros de muralha. Por quê? E como?",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookFar), key(W("s1", 9) + 6, P.hookRidge, "soft"), key(end(0), P.hookRidge, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.wall,
      OBJ.towers,
      OBJ.sky,
      OBJ.sea,
      OBJ.gate,
      OBJ.capital,
      { id: "ruler", type: "régua-21.196-km-2D", visible: true, state: { start: "oculta", end: "21.196 km · todas as dinastias" } },
    ],
    animations: [
      lin("night.amount", 0, 2, 0, 0, "linear"),
      lin("wall.era", 0, 2, 1, 1, "linear"),
      lin("beacon.on", 0, 2, 0, 0, "linear"),
      lin("ruler.reveal", W("s1", 14), W("s1", 17), 0, 1, "inOut"),
    ],
    badges: [
      { text: "21.196 KM DE MURALHA", variant: "info", subtitle: "Somando todas as dinastias (medição de 2012)", appearAt: W("s1", 14), disappearAt: end(0) - 4 },
    ],
    highlights: ["DOIS", "MIL", "ANOS", "VINTE", "UM", "QUILÔMETROS", "MURALHA", "QUÊ", "COMO"],
    captions: [
      { text: "Durante dois mil", from: W("s1", 0), to: W("s1", 3) },
      { text: "anos, a China", from: W("s1", 3), to: W("s1", 6) },
      { text: "construiu a mesma", from: W("s1", 6), to: W("s1", 9) },
      { text: "parede: vinte e", from: W("s1", 9), to: W("s1", 12) },
      { text: "um mil", from: W("s1", 12), to: W("s1", 14) },
      { text: "quilômetros de", from: W("s1", 14), to: W("s1", 16) },
      { text: "muralha. Por quê?", from: W("s1", 16), to: W("s1", 19) },
      { text: "E como?", from: W("s1", 19), to: end(0) },
    ],
    audioCues: [
      narration("s1", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("wind", 0, 0.16),
      sfx("paper", W("s1", 14), 0.2),
      sfx("badge", W("s1", 14), 0.28),
    ],
  },

  // ---------------------------------------------------------------- 2 · por quê (1): a estepe e os cavaleiros
  {
    id: "scene-02-estepe",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Ao norte, a estepe: cavaleiros nômades, como os mongóis. Atacavam, saqueavam e sumiam. A muralha nasceu para parar esses cavaleiros.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.hookRidge), key(W("s2", 2) + 4, P.steppeSide, "soft"), key(W("s2", 12) + 2, P.steppeClose, "soft"), key(end(1), P.steppeClose, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.wall,
      OBJ.towers,
      OBJ.sky,
      OBJ.horde,
      { id: "steppeLabels", type: "rótulos-A-ESTEPE-e-CAVALEIROS-NÔMADES-2D", visible: true, state: { start: "ocultos", end: "legíveis" } },
    ],
    animations: [
      lin("night.amount", 0, 2, 0, 0, "linear"),
      lin("beacon.on", 0, 2, 0, 0, "linear"),
      lin("horde.approach", W("s2", 9), W("s2", 13), 0, 1, "inOut"),
    ],
    badges: [
      { text: "FRONTEIRA DA ESTEPE", variant: "negative", subtitle: "Cavaleiros nômades: xiongnu, depois mongóis", appearAt: W("s2", 4), disappearAt: end(1) - 4 },
    ],
    highlights: ["NORTE", "ESTEPE", "CAVALEIROS", "NÔMADES", "MONGÓIS", "PARAR"],
    captions: [
      { text: "Ao norte, a", from: W("s2", 0), to: W("s2", 3) },
      { text: "estepe:", from: W("s2", 3), to: W("s2", 4) },
      { text: "cavaleiros", from: W("s2", 4), to: W("s2", 5) },
      { text: "nômades, como os", from: W("s2", 5), to: W("s2", 8) },
      { text: "mongóis.", from: W("s2", 8), to: W("s2", 9) },
      { text: "Atacavam,", from: W("s2", 9), to: W("s2", 10) },
      { text: "saqueavam e", from: W("s2", 10), to: W("s2", 12) },
      { text: "sumiam. A muralha", from: W("s2", 12), to: W("s2", 15) },
      { text: "nasceu para parar", from: W("s2", 15), to: W("s2", 18) },
      { text: "esses cavaleiros.", from: W("s2", 18), to: end(1) },
    ],
    audioCues: [
      narration("s2", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("whoosh-big", W("s2", 2) + 4, 0.3),
      sfx("gallop", W("s2", 4), 0.26),
      sfx("badge", W("s2", 4), 0.28),
      sfx("gallop", W("s2", 9) + 6, 0.22),
    ],
  },

  // ---------------------------------------------------------------- 3 · por quê (2): fronteira, comércio, impostos
  {
    id: "scene-03-fronteira",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "Mas não era só defesa: os portões controlavam o comércio da Rota da Seda, cobravam impostos e decidiam quem entrava e quem saía.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.steppeClose), key(W("s3", 3) + 6, P.gateDay, "soft"), key(W("s3", 14) + 4, P.gateClose, "soft"), key(end(2), P.gateClose, "linear"),
      ],
    },
    objects: [
      OBJ.gate,
      OBJ.ridge,
      OBJ.wall,
      OBJ.sky,
      OBJ.sea,
      { id: "borderPanel", type: "painel-FRONTEIRA-VIVA-2D", visible: true, state: { start: "oculto", end: "defesa · comércio/impostos · quem entra e sai" } },
      { id: "caravan", type: "caravana-esquemática-4-camelos-no-portão", visible: true, state: { start: "esperando as portas", end: "atravessando para o norte a passo" } },
    ],
    animations: [
      lin("beacon.on", 0, 2, 0, 0, "linear"),
      lin("gate.open", W("s3", 6), W("s3", 13), 0, 1, "inOut"),
    ],
    badges: [
      { text: "MAIS QUE DEFESA", variant: "info", subtitle: "Rota da Seda · impostos · quem entra e sai", appearAt: W("s3", 6), disappearAt: end(2) - 4 },
    ],
    highlights: ["DEFESA", "PORTÕES", "ROTA", "SEDA", "IMPOSTOS", "ENTRAVA", "SAÍA"],
    captions: [
      { text: "Mas não era só", from: W("s3", 0), to: W("s3", 4) },
      { text: "defesa: os", from: W("s3", 4), to: W("s3", 6) },
      { text: "portões", from: W("s3", 6), to: W("s3", 7) },
      { text: "controlavam o", from: W("s3", 7), to: W("s3", 9) },
      { text: "comércio da Rota", from: W("s3", 9), to: W("s3", 12) },
      { text: "da Seda, cobravam", from: W("s3", 12), to: W("s3", 15) },
      { text: "impostos e", from: W("s3", 15), to: W("s3", 17) },
      { text: "decidiam quem", from: W("s3", 17), to: W("s3", 19) },
      { text: "entrava e quem", from: W("s3", 19), to: W("s3", 22) },
      { text: "saía.", from: W("s3", 22), to: end(2) },
    ],
    audioCues: [
      narration("s3", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("gate", W("s3", 6), 0.3),
      sfx("badge", W("s3", 6), 0.28),
      sfx("ding", W("s3", 13), 0.2),
      sfx("paper", W("s3", 15), 0.18),
    ],
  },

  // ---------------------------------------------------------------- 4 · quem: Qin Shi Huang, 221 a.C., 300 mil homens
  {
    id: "scene-04-qin",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "Em 221 antes de Cristo, Qin Shi Huang unificou a China e mandou ligar os muros antigos do norte. Quem fez foram 300 mil homens: soldados, camponeses e condenados.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.gateClose), key(W("s4", 4) + 8, P.qinWide, "soft"), key(W("s4", 19) + 10, P.earthWall, "soft"), key(end(3), P.earthWall, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      { ...OBJ.wall, state: { start: "tijolo Ming", end: "terra socada (Qin)" } },
      { ...OBJ.towers, state: { start: "torres de tijolo", end: "torres de terra" } },
      OBJ.sky,
      OBJ.sea,
      { id: "workers", type: "trabalhadores-na-crista", visible: true, state: { start: "ausentes", end: "centenas de figuras ao longo do muro" } },
      { id: "cardQin", type: "ficha-221-a.C.-QIN-SHI-HUANG", visible: true, state: { start: "oculta", end: "visível no início da cena" } },
    ],
    animations: [
      lin("beacon.on", 0, 2, 0, 0, "linear"),
      lin("gate.open", 0, 2, 1, 1, "linear"),
      lin("card.qin", 0, 6, 0, 1, "linear"),
      lin("card.qin", W("s4", 6), W("s4", 6) + 12, 1, 0, "inOut"),
      lin("wall.era", W("s4", 4), W("s4", 4) + 26, 1, 0, "inOut"),
      lin("workers.count", W("s4", 12), W("s4", 16), 0, 1, "inOut"),
    ],
    badges: [
      { text: "300 MIL HOMENS", variant: "warning", subtitle: "Soldados, camponeses e condenados", appearAt: W("s4", 22), disappearAt: end(3) - 4 },
    ],
    highlights: ["221", "CRISTO", "QIN", "SHI", "HUANG", "UNIFICOU", "NORTE", "300", "MIL", "SOLDADOS", "CAMPONESES", "CONDENADOS"],
    captions: [
      { text: "Em 221 antes de", from: W("s4", 0), to: W("s4", 4) },
      { text: "Cristo, Qin Shi", from: W("s4", 4), to: W("s4", 7) },
      { text: "Huang unificou a", from: W("s4", 7), to: W("s4", 10) },
      { text: "China e mandou", from: W("s4", 10), to: W("s4", 13) },
      { text: "ligar os muros", from: W("s4", 13), to: W("s4", 16) },
      { text: "antigos do norte.", from: W("s4", 16), to: W("s4", 19) },
      { text: "Quem fez foram", from: W("s4", 19), to: W("s4", 22) },
      { text: "300 mil homens:", from: W("s4", 22), to: W("s4", 25) },
      { text: "soldados,", from: W("s4", 25), to: W("s4", 26) },
      { text: "camponeses e", from: W("s4", 26), to: W("s4", 28) },
      { text: "condenados.", from: W("s4", 28), to: end(3) },
    ],
    audioCues: [
      narration("s4", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("crumble", W("s4", 4) + 10, 0.2),
      sfx("rack", W("s4", 12) + 4, 0.2),
      sfx("rack", W("s4", 12) + 12, 0.2),
      sfx("badge", W("s4", 22), 0.28),
      sfx("thud", W("s4", 26), 0.18),
    ],
  },

  // ---------------------------------------------------------------- 5 · como (1): terra socada (hangtu)
  {
    id: "scene-05-hangtu",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "A técnica era a terra socada: terra e brita prensadas com pilões, camada por camada, dentro de formas de madeira. Ficava dura como pedra.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.earthWall), key(W("s5", 4) + 8, P.hangtuClose, "soft"), key(end(4), P.hangtuClose, "linear"),
        // (câmera segurando no close das formas: pilões, camadas, formas — os três passos do hangtu)
      ],
    },
    objects: [
      { ...OBJ.wall, state: { start: "terra socada lisa", end: "camadas de terra socada visíveis" } },
      OBJ.ridge,
      OBJ.crew,
      { id: "workers", type: "trabalhadores-socando-a-terra", visible: true, state: { start: "parados", end: "pilões sobem e descem" } },
      { id: "hangtuPanel", type: "painel-TERRA-SOCADA-HANGTU-2D", visible: true, state: { start: "oculto", end: "formas · pilões · camadas" } },
    ],
    animations: [
      lin("beacon.on", 0, 2, 0, 0, "linear"),
      lin("workers.count", 0, 2, 1, 1, "linear"),
      lin("wall.era", 0, 2, 0, 0, "linear"),
      lin("earth.layers", W("s5", 5), W("s5", 9), 0, 1, "inOut"),
    ],
    badges: [
      { text: "TERRA SOCADA · HANGTU", variant: "positive", subtitle: "Formas de madeira · pilões · camada por camada", appearAt: W("s5", 4), disappearAt: end(4) - 4 },
    ],
    highlights: ["TERRA", "SOCADA", "BRITA", "PILÕES", "CAMADA", "FORMAS", "MADEIRA", "DURA", "PEDRA"],
    captions: [
      { text: "A técnica era a", from: W("s5", 0), to: W("s5", 4) },
      { text: "terra socada:", from: W("s5", 4), to: W("s5", 6) },
      { text: "terra e brita", from: W("s5", 6), to: W("s5", 9) },
      { text: "prensadas com", from: W("s5", 9), to: W("s5", 11) },
      { text: "pilões, camada", from: W("s5", 11), to: W("s5", 13) },
      { text: "por camada,", from: W("s5", 13), to: W("s5", 15) },
      { text: "dentro de formas", from: W("s5", 15), to: W("s5", 18) },
      { text: "de madeira.", from: W("s5", 18), to: W("s5", 20) },
      { text: "Ficava dura como", from: W("s5", 20), to: W("s5", 23) },
      { text: "pedra.", from: W("s5", 23), to: end(4) },
    ],
    audioCues: [
      narration("s5", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", W("s5", 4), 0.28),
      sfx("crumble", W("s5", 9), 0.16),
      sfx("thud", W("s5", 11), 0.24),
      sfx("thud", W("s5", 13), 0.24),
      sfx("thud", W("s5", 15), 0.24),
    ],
  },

  // ---------------------------------------------------------------- 6 · como (2): pedra, tijolo e argamassa de arroz
  {
    id: "scene-06-ming",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "Os Ming refizeram tudo em pedra e tijolo: base de pedra, miolo de terra e pedra, tijolo cozido por fora, unidos por argamassa de cal com sopa de arroz glutinoso.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hangtuClose), key(W("s6", 1) + 6, P.cutAway, "soft"), key(W("s6", 22) + 6, P.mortarClose, "soft"), key(end(5), P.mortarClose, "linear"),
      ],
    },
    objects: [
      { ...OBJ.wall, state: { start: "terra socada", end: "corte transversal Ming: pedra · tijolo · miolo" } },
      OBJ.ridge,
      OBJ.towers,
      OBJ.sky,
      { id: "loupe", type: "lupa-argamassa-de-arroz-2D", visible: true, state: { start: "fechada", end: "cristais pequenos e compactos" } },
      { id: "dims", type: "cotas-do-corte-2D", visible: true, state: { start: "ocultas", end: "PEDRA · BASE / TIJOLO / TERRA E PEDRA · MIOLO" } },
      OBJ.crew, // a turma continua na cena 6 e some junto com as camadas (earth.layers → 0) — sem pulo no corte
    ],
    animations: [
      lin("beacon.on", 0, 2, 0, 0, "linear"),
      lin("workers.count", 0, 2, 1, 1, "linear"),
      lin("earth.layers", 0, W("s6", 1), 1, 0, "inOut"),
      lin("wall.era", W("s6", 1), W("s6", 1) + 24, 0, 1, "inOut"),
      lin("cut.reveal", W("s6", 8), W("s6", 14), 0, 1, "inOut"),
      lin("loupe.open", W("s6", 22), W("s6", 24), 0, 1, "inOut"),
      lin("crystals.shrink", W("s6", 26), W("s6", 26) + 14, 0, 1, "inOut"),
      lin("loupe.open", Math.min(W("s6", 28) + 14, end(5) - 14), end(5) - 2, 1, 0, "inOut"),
    ],
    badges: [
      { text: "PEDRA E TIJOLO · MING", variant: "positive", subtitle: "Argamassa de cal + sopa de arroz glutinoso", appearAt: W("s6", 1), disappearAt: end(5) - 4 },
    ],
    highlights: ["MING", "PEDRA", "TIJOLO", "ARGAMASSA", "CAL", "ARROZ", "GLUTINOSO"],
    captions: [
      { text: "Os Ming refizeram", from: W("s6", 0), to: W("s6", 3) },
      { text: "tudo em pedra e", from: W("s6", 3), to: W("s6", 7) },
      { text: "tijolo: base de", from: W("s6", 7), to: W("s6", 10) },
      { text: "pedra, miolo de", from: W("s6", 10), to: W("s6", 13) },
      { text: "terra e pedra,", from: W("s6", 13), to: W("s6", 16) },
      { text: "tijolo cozido por", from: W("s6", 16), to: W("s6", 19) },
      { text: "fora, unidos por", from: W("s6", 19), to: W("s6", 22) },
      { text: "argamassa de cal", from: W("s6", 22), to: W("s6", 25) },
      { text: "com sopa de arroz", from: W("s6", 25), to: W("s6", 29) },
      { text: "glutinoso.", from: W("s6", 29), to: end(5) },
    ],
    audioCues: [
      narration("s6", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", W("s6", 1), 0.28),
      sfx("clank", W("s6", 8), 0.2),
      sfx("rack", W("s6", 16) + 4, 0.2),
      sfx("paper", W("s6", 22), 0.2),
      sfx("shimmer", W("s6", 26), 0.26),
      sfx("bubbles", W("s6", 28), 0.16),
    ],
  },

  // ---------------------------------------------------------------- 7 · como (3): tudo nas cristas — costas, cestas, burros, torres
  {
    id: "scene-07-serra",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "E tudo nas cristas das montanhas: tijolo, pedra e cal subiam nas costas e em cestas, de mão em mão; burros ajudavam. Torres de vigia e fogueiras avisavam.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.mortarClose), key(W("s7", 3) + 6, P.slopeUp, "soft"), key(end(6), P.slopeUp, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.wall,
      OBJ.towers,
      OBJ.sky,
      OBJ.capital,
      { id: "carriers", type: "carregadores-com-cestas-e-burros-na-encosta", visible: true, state: { start: "ausentes", end: "fila subindo a trilha até a crista" } },
      { id: "beacon", type: "fogueira-na-torre-acendendo", visible: true, state: { start: "apagada", end: "acesa, fumaça" } },
    ],
    animations: [
      lin("beacon.on", 0, 2, 0, 0, "linear"),
      lin("workers.count", 0, 2, 1, 1, "linear"),
      lin("wall.era", 0, 2, 1, 1, "linear"),
      lin("cut.reveal", 2, 14, 1, 0, "inOut"),
      lin("carriers.walk", 0, end(6), 0, 1, "linear"),
      lin("beacon.on", W("s7", 26) - 6, W("s7", 26) + 8, 0, 1, "inOut"),
      lin("smoke.amount", W("s7", 26) - 2, W("s7", 26) + 22, 0, 1, "inOut"),
    ],
    badges: [
      { text: "TUDO NAS CRISTAS", variant: "warning", subtitle: "Costas, cestas, burros · torres de vigia e fogueiras", appearAt: W("s7", 3), disappearAt: end(6) - 4 },
    ],
    highlights: ["CRISTAS", "MONTANHAS", "TIJOLO", "PEDRA", "CAL", "COSTAS", "CESTAS", "MÃO", "BURROS", "TORRES", "VIGIA", "FOGUEIRAS"],
    captions: [
      { text: "E tudo nas", from: W("s7", 0), to: W("s7", 3) },
      { text: "cristas das", from: W("s7", 3), to: W("s7", 5) },
      { text: "montanhas:", from: W("s7", 5), to: W("s7", 6) },
      { text: "tijolo, pedra e", from: W("s7", 6), to: W("s7", 9) },
      { text: "cal subiam nas", from: W("s7", 9), to: W("s7", 12) },
      { text: "costas e em", from: W("s7", 12), to: W("s7", 15) },
      { text: "cestas, de mão em", from: W("s7", 15), to: W("s7", 19) },
      { text: "mão; burros", from: W("s7", 19), to: W("s7", 21) },
      { text: "ajudavam. Torres", from: W("s7", 21), to: W("s7", 23) },
      { text: "de vigia e", from: W("s7", 23), to: W("s7", 26) },
      { text: "fogueiras", from: W("s7", 26), to: W("s7", 27) },
      { text: "avisavam.", from: W("s7", 27), to: end(6) },
    ],
    audioCues: [
      narration("s7", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("wind", 0, 0.14),
      sfx("badge", W("s7", 3), 0.28),
      sfx("rack", W("s7", 10), 0.2),
      sfx("rack", W("s7", 14), 0.2),
      sfx("ignite", W("s7", 26), 0.26),
      sfx("crackle", W("s7", 26) + 8, 0.14),
    ],
  },

  // ---------------------------------------------------------------- 8 · resultado: 8.850 km no Ming, 21.196 km no total
  {
    id: "scene-08-fecho",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "Foram dois mil anos de obra: 8.850 quilômetros só no Ming, 21 mil somando todas as dinastias. Para defender a China e controlar a fronteira. Agora você sabe.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.slopeUp), key(W("s8", 3) + 8, P.resultFar, "soft"), key(Math.min(W("s8", 25) + 4, end(7) - 8), P.endFar, "soft"), key(end(7), P.endFar, "linear"),
      ],
    },
    objects: [
      OBJ.ridge,
      OBJ.wall,
      OBJ.towers,
      OBJ.sky,
      OBJ.sea,
      OBJ.gate,
      OBJ.capital,
      { id: "haze", type: "névoa-esquemática", visible: true, state: { start: "sem névoa", end: "leve" } },
      { id: "ruler", type: "régua-8.850-km-Ming-2D", visible: true, state: { start: "oculta", end: "8.850 km · Ming (21.196 km no total)" } },
      { id: "glow", type: "brilho-do-fecho", visible: true, state: { start: "sem brilho", end: "dourado suave" } },
    ],
    animations: [
      lin("wall.era", 0, 2, 1, 1, "linear"),
      lin("workers.count", 0, 2, 1, 1, "linear"),
      lin("haze.amount", W("s8", 3), W("s8", 10), 0, 0.5, "inOut"),
      lin("ruler.reveal", 0, 2, 0, 0, "linear"),
      lin("ruler.reveal", W("s8", 6), W("s8", 11), 0, 1, "inOut"),
      lin("final.glow", W("s8", 25), Math.min(W("s8", 25) + 16, end(7) - 1), 0, 1, "inOut"),
      lin("fade", end(7) - 18, end(7), 0, 1, "linear"),
    ],
    badges: [
      { text: "8.850 KM · MING", variant: "info", subtitle: "Hushan → Jiayuguan · 21.196 km no total", appearAt: W("s8", 6), disappearAt: W("s8", 17) - 4 },
      { text: "DEFENDER E CONTROLAR", variant: "positive", subtitle: "A fronteira norte da China, por dois mil anos", appearAt: W("s8", 17), disappearAt: end(7) - 4 },
    ],
    highlights: ["DOIS", "MIL", "ANOS", "OBRA", "8850", "QUILÔMETROS", "MING", "DINASTIAS", "DEFENDER", "CHINA", "CONTROLAR", "FRONTEIRA", "SABE"],
    captions: [
      { text: "Foram dois mil", from: W("s8", 0), to: W("s8", 3) },
      { text: "anos de obra:", from: W("s8", 3), to: W("s8", 6) },
      { text: "8.850 quilômetros", from: W("s8", 6), to: W("s8", 8) },
      { text: "só no Ming, 21", from: W("s8", 8), to: W("s8", 12) },
      { text: "mil somando todas", from: W("s8", 12), to: W("s8", 15) },
      { text: "as dinastias.", from: W("s8", 15), to: W("s8", 17) },
      { text: "Para defender a", from: W("s8", 17), to: W("s8", 20) },
      { text: "China e controlar", from: W("s8", 20), to: W("s8", 23) },
      { text: "a fronteira.", from: W("s8", 23), to: W("s8", 25) },
      { text: "Agora você sabe.", from: W("s8", 25), to: end(7) },
    ],
    audioCues: [
      narration("s8", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("badge", W("s8", 6), 0.28),
      sfx("paper", W("s8", 11), 0.2),
      sfx("badge", W("s8", 17), 0.28),
      sfx("shimmer", W("s8", 17), 0.22),
      sfx("final", W("s8", 25), 0.4),
      sfx("shimmer", W("s8", 25), 0.2),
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
