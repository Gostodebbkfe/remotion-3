// scene-plan.ts — Fase 1 (roteiro v1, 2026-12-04). Contrato de dados; src/data/scenes.ts é a cópia em sincronia
// (gere com `python3 scripts/sync-plan.py`). Vídeo 3 ("A Muralha da China à noite"). Os imports apontam para
// utils/ do projeto e utils/timing.ts deve ser configurado com TIMING_PLAN abaixo. Frames de animações/badges/
// câmera/áudio são LOCAIS à cena; startFrame é global.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "./src/utils/animation";
import { FPS, HEIGHT, WIDTH, s, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "./src/utils/timing";
import { CUT_TARGET, FIRE_TARGET, GATE_TARGET, SENTRY_TARGET, TODAY_TARGET } from "./src/components/wallConstants";

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 90 * FPS, theme: "low-poly-3d", language: "pt-BR" };

/** Valores a levar para utils/timing.ts: SECONDS, VO_KEYS, PLANNED_SECONDS, FIRST_VO, LEAD, GAPS. */
export const TIMING_PLAN = {
  seconds: 90,
  voKeys: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const,
  plannedSeconds: [11, 10.5, 8.5, 13, 11, 11, 11.5, 13.5], // soma 90 s → 330·315·255·390·330·330·345·405 = 2700 frames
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

/** Poses de câmera em comum entre cenas (a última chave de uma cena = primeira da seguinte). */
const P = {
  // s1 — gancho: diorama noturno → topo da torre da sentinela
  hookWide: orbit([-6, 10, 0], 95, 18, 16),
  hookWide2: orbit([2, 12, 0], 72, 16, 13), // aproximação lenta à crista (a horda surge à direita, no horizonte)
  hookMid: orbit([-4, 14, 0], 52, 10, 10),
  hookTower: orbit(SENTRY_TARGET, 24, 8, 5),
  // s2 — código de fogo: close do braseiro e do canhão no topo da torre
  fireTop: orbit(FIRE_TARGET, 13, 14, 8),
  // s3 — o aviso corre: cadeia de torres acendendo → plano geral com a capital
  relayWide: orbit([-8, 14, 0], 60, 62, 22), // ao longo da muralha para oeste: T2 → T1 → T0
  relayFar: orbit([20, 7, 18], 100, 28, 15), // plano geral: T2 (à esquerda), T3 e a capital embaixo
  // s4 — muitas muralhas: o muro vira terra socada (221 a.C.), de dia
  earthWall: orbit([-2, 13, 0], 34, -35, 8),
  qinWide: orbit([0, 12, 0], 60, -24, 14),
  // s5 — Ming: pedra e tijolo; régua Hushan → Jiayuguan
  mingWall: orbit([-4, 18, 0], 24, 16, 6),
  mingWide: orbit([-8, 12, 0], 72, 28, 16),
  // s6 — corte da muralha + lupa da argamassa
  cutAway: orbit(CUT_TARGET, 22, 72, 4),
  mortarClose: orbit(CUT_TARGET, 13, 66, 2),
  // s7 — mito: a câmera sobe até a "órbita" (esquemático)
  orbitRise: orbit([-4, 10, 0], 150, 30, 36),
  orbitFar: orbit([-4, 8, 0], 250, 36, 42),
  // s8 — 1644: o portão de Shanhaiguan, à noite; hoje: Badaling, de dia
  gateNight: orbit(GATE_TARGET, 32, 16, 9),
  gateOpen: orbit(GATE_TARGET, 24, 8, 3),
  todayWide: orbit(TODAY_TARGET, 28, 18, 10),
  endFar: orbit([-4, 10, 0], 120, 26, 20),
};

const OBJ = {
  ridge: { id: "ridge", type: "montanhas-low-poly-na-crista", visible: true },
  wall: { id: "wall", type: "muralha-herói-tijolo-ou-terra", visible: true },
  towers: { id: "towers", type: "torres-de-vigia-com-braseiros", visible: true },
  sky: { id: "sky", type: "céu-estrelas-e-lua", visible: true },
  sea: { id: "sea", type: "mar-a-leste", visible: true },
  horde: { id: "horde", type: "coluna-de-cavaleiros-no-horizonte", visible: true },
  capital: { id: "capital", type: "capital-low-poly-ao-sul", visible: true },
  gate: { id: "gate", type: "fortaleza-de-shanhaiguan-com-portão", visible: true },
};

// Verificação de integridade da timeline (executada ao importar): contígua, começa em 0, soma DURATION.
const scenes: ScenePlan[] = [
  // ---------------------------------------------------------------- 1 · gancho: a sentinela à noite
  {
    id: "scene-01-sentinela",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Você é um sentinela na Muralha da China, à noite. No horizonte, dez mil cavaleiros. Como avisar a capital, a centenas de quilômetros, sem telefone?",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookWide), key(W("s1", 12), P.hookWide2, "linear"), key(W("s1", 17) + 8, P.hookTower, "soft"), key(end(0), P.hookTower, "linear"),
      ],
    },
    objects: [
      OBJ.ridge, OBJ.wall, OBJ.towers, { ...OBJ.sky, state: { start: "noite fechada, lua alta", end: "noite fechada" } }, OBJ.sea, OBJ.horde, OBJ.capital,
      { id: "sentry", type: "sentinela-no-topo-da-torre", visible: true, state: { start: "parado, braseiro em brasa baixa", end: "aponta para o horizonte" } },
    ],
    animations: [
      lin("night.amount", 0, 2, 1, 1, "linear"),
      lin("beacon.on", 0, 2, 1, 1, "linear"),
      lin("horde.approach", 0, end(0), 0, 1, "linear"),
      lin("sentry.point", W("s1", 10) - 4, W("s1", 10) + 14, 0, 1, "inOut"),
      lin("clouds.drift", 0, end(0), 0, 1, "linear", "u3d"),
    ],
    badges: [
      { text: "COMO AVISAR A CAPITAL?", variant: "warning", icon: "?", appearAt: W("s1", 15), disappearAt: end(0) - 6 },
    ],
    highlights: ["SENTINELA", "MURALHA", "CHINA", "NOITE", "HORIZONTE", "DEZ", "MIL", "CAVALEIROS", "AVISAR", "CAPITAL", "CENTENAS", "QUILÔMETROS", "TELEFONE"],
    captions: [
      { text: "Você é um", from: W("s1", 0), to: W("s1", 3) },
      { text: "sentinela na", from: W("s1", 3), to: W("s1", 5) },
      { text: "Muralha da China,", from: W("s1", 5), to: W("s1", 8) },
      { text: "à noite. No", from: W("s1", 8), to: W("s1", 10) },
      { text: "horizonte,", from: W("s1", 10), to: W("s1", 12) },
      { text: "dez mil", from: W("s1", 12), to: W("s1", 14) },
      { text: "cavaleiros.", from: W("s1", 14), to: W("s1", 15) },
      { text: "Como avisar", from: W("s1", 15), to: W("s1", 17) },
      { text: "a capital,", from: W("s1", 17), to: W("s1", 19) },
      { text: "a centenas", from: W("s1", 19), to: W("s1", 20) },
      { text: "de quilômetros,", from: W("s1", 20), to: W("s1", 23) },
      { text: "sem telefone?", from: W("s1", 23), to: end(0) },
    ],
    audioCues: [
      narration("s1", "planned"), sfx("whoosh-soft", 0, 0.25), sfx("wind", s(1), 0.16), sfx("fire-low", s(2), 0.12), sfx("gallop", W("s1", 10), 0.2),
      sfx("badge", W("s1", 15), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 2 · o código de fogo (regra Ming)
  {
    id: "scene-02-codigo",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Com fogo. De dia, fumaça; de noite, chama. Na regra Ming, do século quinze, uma fogueira e um tiro avisavam: cem inimigos. Cinco fogueiras: dez mil.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookTower), key(14, P.fireTop, "soft"), key(end(1), P.fireTop, "linear"),
      ],
    },
    objects: [
      OBJ.towers, OBJ.wall, OBJ.ridge, OBJ.horde, { ...OBJ.sky, state: { start: "noite", end: "noite, fumaça iluminada pelo fogo" } },
      { id: "braziers", type: "5-braseiros-no-topo-da-torre", visible: true, state: { start: "1 em brasa", end: "5 acesos" } },
      { id: "cannon", type: "canhão-na-plataforma", visible: true, state: { start: "carregado", end: "disparado (recuo)" } },
      { id: "sentry", type: "sentinela-acendendo", visible: true, state: { start: "com a tocha", end: "junto ao 5º braseiro" } },
      { id: "codePanel", type: "tabela-do-código-Ming-2D", visible: true, state: { start: "oculta", end: "5 linhas: fogos → inimigos" } },
    ],
    animations: [
      lin("fire.count", W("s2", 1) - 2, W("s2", 1) + 10, 0, 1, "out", "count"),
      lin("smoke.amount", W("s2", 1) + 6, W("s2", 1) + 40, 0, 1, "linear"),
      lin("cannon.recoil", W("s2", 18) - 1, W("s2", 18) + 8, 0, 1, "out"),
      lin("cannon.flash", W("s2", 18) - 2, W("s2", 18) + 3, 0, 1, "out"),
      lin("cannon.flash", W("s2", 18) + 3, W("s2", 18) + 12, 1, 0, "linear"),
      lin("code.rows", W("s2", 14), W("s2", 14) + 8, 0, 1, "linear", "count"),
      lin("code.rows", W("s2", 22), W("s2", 22) + 18, 1, 5, "linear", "count"),
      lin("fire.count", W("s2", 22) - 2, W("s2", 22) + 20, 1, 5, "linear", "count"),
    ],
    badges: [
      { text: "1 FOGO + 1 TIRO = 100", variant: "info", subtitle: "Regra Ming · 1466 · de dia, fumaça", appearAt: W("s2", 14) + 4, disappearAt: W("s2", 22) - 4 },
      { text: "5 FOGOS = 10.000", variant: "warning", subtitle: "Código de alarme da dinastia Ming", appearAt: W("s2", 22), disappearAt: end(1) - 4 },
    ],
    highlights: ["FOGO", "DIA", "FUMAÇA", "NOITE", "CHAMA", "REGRA", "MING", "SÉCULO", "QUINZE", "FOGUEIRA", "TIRO", "CEM", "INIMIGOS", "CINCO", "FOGUEIRAS", "DEZ", "MIL"],
    captions: [
      { text: "Com fogo.", from: W("s2", 0), to: W("s2", 2) },
      { text: "De dia, fumaça;", from: W("s2", 2), to: W("s2", 5) },
      { text: "de noite, chama.", from: W("s2", 5), to: W("s2", 8) },
      { text: "Na regra Ming,", from: W("s2", 8), to: W("s2", 11) },
      { text: "do século quinze,", from: W("s2", 11), to: W("s2", 14) },
      { text: "uma fogueira", from: W("s2", 14), to: W("s2", 16) },
      { text: "e um tiro", from: W("s2", 16), to: W("s2", 19) },
      { text: "avisavam: cem", from: W("s2", 19), to: W("s2", 21) },
      { text: "inimigos.", from: W("s2", 21), to: W("s2", 22) },
      { text: "Cinco fogueiras:", from: W("s2", 22), to: W("s2", 24) },
      { text: "dez mil.", from: W("s2", 24), to: end(1) },
    ],
    audioCues: [
      narration("s2", "planned"), sfx("whoosh-soft", 0, 0.25), sfx("ignite", W("s2", 1), 0.3), sfx("crackle", W("s2", 1) + 4, 0.14),
      sfx("paper", W("s2", 14) + 4, 0.2), sfx("badge", W("s2", 14) + 4, 0.28), sfx("boom", W("s2", 18), 0.32),
      sfx("paper", W("s2", 22), 0.18), sfx("paper", W("s2", 22) + 5, 0.18), sfx("paper", W("s2", 22) + 10, 0.18), sfx("paper", W("s2", 22) + 15, 0.18),
      sfx("ignite", W("s2", 22) + 4, 0.2), sfx("ignite", W("s2", 22) + 10, 0.2), sfx("ignite", W("s2", 22) + 16, 0.2), sfx("badge", W("s2", 22), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 3 · o aviso corre de torre em torre
  {
    id: "scene-03-revezamento",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "De torre em torre, o aviso corria pelas montanhas, mais rápido que qualquer mensageiro. Centenas de quilômetros em poucas horas.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.fireTop), key(W("s3", 1) - 6, P.relayWide, "soft"), key(W("s3", 13) + 6, P.relayWide, "linear"), key(W("s3", 14) + 4, P.relayFar, "soft"), key(end(2), P.relayFar, "linear"),
      ],
    },
    objects: [
      OBJ.towers, OBJ.wall, OBJ.ridge, OBJ.sky, OBJ.horde, OBJ.capital, OBJ.sea,
      { id: "relayFires", type: "braseiros-das-outras-torres-acendendo", visible: true, state: { start: "só a torre da sentinela acesa", end: "cadeia completa acesa" } },
      { id: "relayLine", type: "linha-pontilhada-do-aviso-2D", visible: true, state: { start: "0 %", end: "torre a torre, até a capital" } },
      { id: "capitalAlert", type: "sino-e-luzes-na-capital", visible: true, state: { start: "adormecida", end: "alertada" } },
    ],
    animations: [
      lin("relay.progress", W("s3", 1), W("s3", 13), 0, 1, "linear"),
      lin("speedTag.reveal", W("s3", 9), W("s3", 9) + 8, 0, 1, "inOut"),
      lin("capital.alert", W("s3", 14), W("s3", 14) + 10, 0, 1, "out"),
      lin("smoke.amount", 0, 2, 1, 1, "linear"),
    ],
    badges: [
      { text: "DE TORRE EM TORRE", variant: "positive", subtitle: "Fogo à noite · fumaça de dia · canhão", appearAt: W("s3", 1) + 2, disappearAt: W("s3", 14) - 4 },
      { text: "CENTENAS DE KM EM HORAS", variant: "info", subtitle: "Mais rápido que um mensageiro a cavalo", appearAt: W("s3", 14), disappearAt: end(2) - 4 },
    ],
    highlights: ["TORRE", "AVISO", "CORRIA", "MONTANHAS", "RÁPIDO", "MENSAGEIRO", "CENTENAS", "QUILÔMETROS", "POUCAS", "HORAS"],
    captions: [
      { text: "De torre em", from: W("s3", 0), to: W("s3", 3) },
      { text: "torre, o aviso", from: W("s3", 3), to: W("s3", 6) },
      { text: "corria pelas", from: W("s3", 6), to: W("s3", 8) },
      { text: "montanhas, mais", from: W("s3", 8), to: W("s3", 10) },
      { text: "rápido que", from: W("s3", 10), to: W("s3", 12) },
      { text: "qualquer", from: W("s3", 12), to: W("s3", 13) },
      { text: "mensageiro.", from: W("s3", 13), to: W("s3", 14) },
      { text: "Centenas de", from: W("s3", 14), to: W("s3", 16) },
      { text: "quilômetros em", from: W("s3", 16), to: W("s3", 18) },
      { text: "poucas horas.", from: W("s3", 18), to: end(2) },
    ],
    audioCues: [
      narration("s3", "planned"), sfx("whoosh-soft", 0, 0.25), sfx("ignite", W("s3", 4), 0.22), sfx("boom", W("s3", 4) + 4, 0.2), sfx("ignite", W("s3", 8), 0.22),
      sfx("wind", W("s3", 9), 0.14), sfx("badge", W("s3", 1) + 2, 0.28), sfx("ding", W("s3", 14) + 6, 0.24), sfx("badge", W("s3", 14), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 4 · muitas muralhas: Qin Shi Huang e a terra socada
  {
    id: "scene-04-qin",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "Ela não é uma muralha só: são várias, de dois mil anos. Em 221 antes de Cristo, Qin Shi Huang ligou os muros do norte com 300 mil homens, em terra socada.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.relayFar), key(W("s4", 12) - 10, P.relayFar, "linear"), key(W("s4", 12) + 14, P.earthWall, "soft"), key(W("s4", 24), P.earthWall, "linear"), key(W("s4", 26), P.qinWide, "soft"), key(end(3), P.qinWide, "linear"),
      ],
    },
    objects: [
      OBJ.ridge, { ...OBJ.wall, state: { start: "muralha Ming de tijolo", end: "muro de terra socada (camadas visíveis)" } }, OBJ.towers, OBJ.sky, OBJ.horde,
      { id: "dynastyList", type: "lista-de-dinastias-2D", visible: true, state: { start: "oculta", end: "4 linhas (Qin · Han · Jin · Ming)" } },
      { id: "cardQin", type: "ficha-de-época-221-aC", visible: true, state: { start: "ausente", end: "ficha some; vira dia" } },
      { id: "workers", type: "trabalhadores-ao-longo-do-muro", visible: true, state: { start: "nenhum", end: "fileiras de figuras" } },
      { id: "earthLayers", type: "camadas-de-terra-socada", visible: true, state: { start: "lisas", end: "faixas destacadas" } },
    ],
    animations: [
      lin("dynasty.rows", W("s4", 6), W("s4", 11) + 6, 0, 4, "linear", "count"),
      lin("dynasty.hide", W("s4", 12) - 12, W("s4", 12) - 4, 1, 0, "inOut"),
      lin("card.qin", W("s4", 12) - 12, W("s4", 12) - 4, 0, 1, "out"),
      lin("card.qin", W("s4", 12) + 14, W("s4", 12) + 28, 1, 0, "inOut"),
      lin("night.amount", W("s4", 12) - 10, W("s4", 12) + 14, 1, 0, "inOut"),
      lin("wall.era", W("s4", 12) - 10, W("s4", 12) + 14, 1, 0, "inOut"),
      lin("beacon.on", W("s4", 12) - 10, W("s4", 12) - 2, 1, 0, "inOut"),
      lin("earth.layers", W("s4", 29), W("s4", 31) + 10, 0, 1, "inOut"),
      lin("workers.count", W("s4", 26) - 4, W("s4", 28) + 10, 0, 1, "linear"),
    ],
    badges: [
      { text: "NÃO É UMA MURALHA SÓ", variant: "warning", icon: "?", subtitle: "Várias dinastias · dois mil anos", appearAt: W("s4", 6), disappearAt: W("s4", 12) - 4 },
      { text: "300 MIL HOMENS", variant: "info", subtitle: "Qin Shi Huang · general Meng Tian · 221 a.C.", appearAt: W("s4", 26), disappearAt: W("s4", 30) - 3 },
      { text: "TERRA SOCADA", variant: "positive", subtitle: "Camada por camada · hangtu", appearAt: W("s4", 30), disappearAt: end(3) - 4 },
    ],
    highlights: ["MURALHA", "SÓ", "VÁRIAS", "DOIS", "MIL", "ANOS", "221", "ANTES", "CRISTO", "QIN", "SHI", "HUANG", "LIGOU", "MUROS", "NORTE", "300", "HOMENS", "TERRA", "SOCADA"],
    captions: [
      { text: "Ela não é uma", from: W("s4", 0), to: W("s4", 4) },
      { text: "muralha só:", from: W("s4", 4), to: W("s4", 6) },
      { text: "são várias,", from: W("s4", 6), to: W("s4", 8) },
      { text: "de dois mil anos.", from: W("s4", 8), to: W("s4", 12) },
      { text: "Em 221 antes", from: W("s4", 12), to: W("s4", 14) },
      { text: "de Cristo,", from: W("s4", 14), to: W("s4", 17) },
      { text: "Qin Shi Huang", from: W("s4", 17), to: W("s4", 20) },
      { text: "ligou os muros", from: W("s4", 20), to: W("s4", 23) },
      { text: "do norte com", from: W("s4", 23), to: W("s4", 26) },
      { text: "300 mil homens,", from: W("s4", 26), to: W("s4", 29) },
      { text: "em terra socada.", from: W("s4", 29), to: end(3) },
    ],
    audioCues: [
      narration("s4", "planned"), sfx("whoosh-soft", 0, 0.25), sfx("paper", W("s4", 6), 0.18), sfx("paper", W("s4", 6) + 6, 0.18), sfx("paper", W("s4", 6) + 12, 0.18),
      sfx("paper", W("s4", 6) + 18, 0.18), sfx("badge", W("s4", 6), 0.28), sfx("whoosh-big", W("s4", 12) - 10, 0.3), sfx("rumble-soft", W("s4", 12), 0.18),
      sfx("wind", W("s4", 20), 0.12), sfx("badge", W("s4", 26), 0.28), sfx("crowd", W("s4", 26) + 4, 0.14), sfx("crumble", W("s4", 30), 0.18), sfx("badge", W("s4", 30), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 5 · Ming: pedra e tijolo, 8.850 km
  {
    id: "scene-05-ming",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "Foi a dinastia Ming que a refez em pedra e tijolo, ao longo de quase 300 anos: 8.850 quilômetros, de Hushan a Jiayuguan. É essa que você reconhece.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.qinWide), key(W("s5", 3) - 6, P.qinWide, "linear"), key(W("s5", 3) + 10, P.mingWall, "soft"), key(W("s5", 11) - 4, P.mingWall, "linear"), key(W("s5", 11) + 10, P.mingWide, "soft"),
        key(W("s5", 23) - 4, P.mingWide, "linear"), key(W("s5", 23) + 10, P.mingWall, "soft"), key(end(4), P.mingWall, "linear"),
      ],
    },
    objects: [
      OBJ.ridge, { ...OBJ.wall, state: { start: "terra socada", end: "pedra e tijolo, ameias e parapeito" } }, { ...OBJ.towers, state: { start: "torres de terra", end: "torres de tijolo com cobertura" } }, OBJ.sky, OBJ.sea, OBJ.capital,
      { id: "mingStrip", type: "faixa-de-tempo-1368-1644-2D", visible: true, state: { start: "oculta", end: "cursor chega a 1644" } },
      { id: "ruler", type: "régua-Hushan-Jiayuguan-2D", visible: true, state: { start: "oculta", end: "8.850 km (Ming) · 21.196 km (todas)" } },
      { id: "brickDetail", type: "cotas-PEDRA-e-TIPOLO", visible: true, state: { start: "ocultas", end: "visíveis na base e no paramento" } },
    ],
    animations: [
      lin("wall.era", W("s5", 3), W("s5", 3) + 30, 0, 1, "inOut"),
      lin("beacon.on", W("s5", 3) + 16, W("s5", 3) + 30, 0, 1, "inOut"),
      lin("wall.detail", W("s5", 8) - 2, W("s5", 8) + 8, 0, 1, "inOut"),
      lin("wall.detail", W("s5", 11) - 6, W("s5", 11), 1, 0, "inOut"),
      lin("time.pos", W("s5", 11) + 10, W("s5", 16), 0, 1, "linear"),
      lin("ruler.reveal", W("s5", 17), W("s5", 22) + 6, 0, 1, "inOut"),
      lin("workers.count", 0, 2, 1, 0, "linear"),
    ],
    badges: [
      { text: "PEDRA E TIJOLO", variant: "positive", subtitle: "Dinastia Ming · 1368 – 1644", appearAt: W("s5", 8), disappearAt: W("s5", 17) - 4 },
      { text: "8.850 KM · MING", variant: "info", subtitle: "Hushan (leste) → Jiayuguan (oeste)", appearAt: W("s5", 17), disappearAt: W("s5", 23) - 4 },
      { text: "É ESSA QUE VOCÊ VÊ", variant: "positive", subtitle: "O trecho de tijolo que virou símbolo", appearAt: W("s5", 23), disappearAt: end(4) - 4 },
    ],
    highlights: ["DINASTIA", "MING", "REFEZ", "PEDRA", "TIJOLO", "QUASE", "300", "ANOS", "8850", "QUILÔMETROS", "HUSHAN", "JIAYUGUAN", "ESSA", "RECONHECE"],
    captions: [
      { text: "Foi a dinastia", from: W("s5", 0), to: W("s5", 3) },
      { text: "Ming que a refez", from: W("s5", 3), to: W("s5", 7) },
      { text: "em pedra e", from: W("s5", 7), to: W("s5", 10) },
      { text: "tijolo, ao longo", from: W("s5", 10), to: W("s5", 12) },
      { text: "de quase", from: W("s5", 12), to: W("s5", 14) },
      { text: "300 anos:", from: W("s5", 14), to: W("s5", 17) },
      { text: "8.850", from: W("s5", 17), to: W("s5", 18) },
      { text: "quilômetros, de", from: W("s5", 18), to: W("s5", 20) },
      { text: "Hushan a", from: W("s5", 20), to: W("s5", 21) },
      { text: "Jiayuguan.", from: W("s5", 21), to: W("s5", 23) },
      { text: "É essa que", from: W("s5", 23), to: W("s5", 25) },
      { text: "você", from: W("s5", 25), to: W("s5", 26) },
      { text: "reconhece.", from: W("s5", 26), to: end(4) },
    ],
    audioCues: [
      narration("s5", "planned"), sfx("whoosh-soft", 0, 0.25), sfx("rack", W("s5", 3) + 4, 0.2), sfx("rack", W("s5", 3) + 12, 0.2), sfx("rack", W("s5", 3) + 20, 0.2),
      sfx("clank", W("s5", 10), 0.2), sfx("badge", W("s5", 8), 0.28), sfx("tick", W("s5", 14), 0.16), sfx("paper", W("s5", 17), 0.2), sfx("badge", W("s5", 17), 0.28),
      sfx("shimmer", W("s5", 23), 0.24), sfx("badge", W("s5", 23), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 6 · o segredo da argamassa: arroz glutinoso
  {
    id: "scene-06-arroz",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "E um segredo na argamassa Ming: cal misturada com sopa de arroz glutinoso. O arroz forma cristais menores: o muro resiste à água e quase não racha.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.mingWall), key(12, P.cutAway, "soft"), key(W("s6", 13) - 6, P.cutAway, "linear"), key(W("s6", 13) + 4, P.mortarClose, "soft"), key(W("s6", 18) + 6, P.cutAway, "soft"), key(end(5), P.cutAway, "linear"),
      ],
    },
    objects: [
      OBJ.ridge, { ...OBJ.wall, state: { start: "muralha Ming inteira", end: "corte transversal: pedra, tijolo, miolo" } }, OBJ.sky,
      { id: "cut", type: "corte-transversal-da-muralha", visible: true, state: { start: "fechado", end: "aberto com cotas" } },
      { id: "dimLines", type: "cotas-7,5-m-6,5-m-5,8-m", visible: true, state: { start: "ocultas", end: "visíveis" } },
      { id: "loupe", type: "lupa-2D-da-argamassa", visible: true, state: { start: "fechada", end: "cal + sopa de arroz → cristais" } },
      { id: "crystals", type: "cristais-de-carbonato-de-cálcio-2D", visible: true, state: { start: "grandes (só cal)", end: "pequenos e compactos (com arroz)" } },
      { id: "rain", type: "chuva-sobre-o-corte", visible: true, state: { start: "sem chuva", end: "chuva escorre; sem rachadura" } },
    ],
    animations: [
      lin("cut.reveal", 0, s(1.2), 0, 1, "inOut"),
      lin("loupe.open", W("s6", 6) - 4, W("s6", 6) + 10, 0, 1, "out"),
      lin("crystals.shrink", W("s6", 16), W("s6", 17) + 8, 0, 1, "inOut"),
      lin("rain.amount", W("s6", 20) - 2, W("s6", 20) + 12, 0, 1, "inOut"),
      lin("rain.amount", W("s6", 24), W("s6", 24) + 10, 1, 0, "inOut"),
    ],
    badges: [
      { text: "ARGAMASSA DE ARROZ", variant: "positive", subtitle: "Cal + sopa de arroz glutinoso · estudo de 2010", appearAt: W("s6", 6), disappearAt: W("s6", 16) - 4 },
      { text: "CRISTAIS MENORES", variant: "info", subtitle: "Carbonato de cálcio em grãos pequenos e compactos", appearAt: W("s6", 16), disappearAt: W("s6", 20) - 4 },
      { text: "RESISTE À ÁGUA", variant: "positive", subtitle: "Menos retração · quase não racha", appearAt: W("s6", 20), disappearAt: end(5) - 4 },
    ],
    highlights: ["SEGREDO", "ARGAMASSA", "MING", "CAL", "MISTURADA", "SOPA", "ARROZ", "GLUTINOSO", "FORMA", "CRISTAIS", "MENORES", "MURO", "RESISTE", "ÁGUA", "QUASE", "RACHA"],
    captions: [
      { text: "E um segredo", from: W("s6", 0), to: W("s6", 3) },
      { text: "na argamassa", from: W("s6", 3), to: W("s6", 5) },
      { text: "Ming: cal", from: W("s6", 5), to: W("s6", 7) },
      { text: "misturada com", from: W("s6", 7), to: W("s6", 9) },
      { text: "sopa de arroz", from: W("s6", 9), to: W("s6", 12) },
      { text: "glutinoso.", from: W("s6", 12), to: W("s6", 13) },
      { text: "O arroz forma", from: W("s6", 13), to: W("s6", 16) },
      { text: "cristais menores:", from: W("s6", 16), to: W("s6", 18) },
      { text: "o muro resiste", from: W("s6", 18), to: W("s6", 21) },
      { text: "à água e quase", from: W("s6", 21), to: W("s6", 24) },
      { text: "não racha.", from: W("s6", 24), to: end(5) },
    ],
    audioCues: [
      narration("s6", "planned"), sfx("whoosh-soft", 0, 0.25), sfx("crumble", 0, 0.18), sfx("paper", W("s6", 6), 0.2), sfx("badge", W("s6", 6), 0.28),
      sfx("bubbles", W("s6", 8), 0.16), sfx("shimmer", W("s6", 16) + 4, 0.22), sfx("badge", W("s6", 16), 0.28), sfx("rain", W("s6", 20), 0.18), sfx("badge", W("s6", 20), 0.28),
      sfx("ding", W("s6", 24) + 4, 0.2),
    ],
  },
  // ---------------------------------------------------------------- 7 · mito: dá para ver do espaço?
  {
    id: "scene-07-espaco",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "E dá para ver do espaço? Não. Em 2003, o astronauta Yang Liwei voltou e disse: não vi a Muralha. Poucos metros de largura somem de lá.",
    camera: {
      projection: "perspective", movement: "vertical",
      keys: [
        key(0, P.cutAway), key(W("s7", 6), P.orbitRise, "soft"), key(W("s7", 13), P.orbitFar, "soft"), key(end(6), P.orbitFar, "linear"),
      ],
    },
    objects: [
      OBJ.ridge, { ...OBJ.wall, state: { start: "corte aberto", end: "muralha inteira, depois um fio fino visto de longe" } }, OBJ.towers, OBJ.sea, OBJ.capital,
      { id: "haze", type: "névoa-atmosférica-esquemática", visible: true, state: { start: "0 %", end: "diorama quase some" } },
      { id: "orbitFrame", type: "moldura-de-órbita-2D", visible: true, state: { start: "ausente", end: "moldura com 'ESQUEMÁTICO'" } },
      { id: "callout", type: "chamada-5,8-m-de-largura", visible: true, state: { start: "ausente", end: "círculo no fio da muralha" } },
    ],
    animations: [
      lin("cut.reveal", 0, 2, 1, 1, "linear"),
      lin("cut.reveal", W("s7", 4), W("s7", 6), 1, 0, "inOut"),
      lin("haze.amount", W("s7", 1), W("s7", 13), 0, 1, "linear"),
      lin("orbit.frame", W("s7", 6), W("s7", 6) + 10, 0, 1, "inOut"),
      lin("callout.width", W("s7", 20), W("s7", 20) + 10, 0, 1, "inOut"),
    ],
    badges: [
      { text: "VISÍVEL DO ESPAÇO?", variant: "warning", icon: "?", appearAt: W("s7", 1), disappearAt: W("s7", 7) - 2 },
      { text: "NÃO VI A MURALHA", variant: "negative", subtitle: "Yang Liwei · Shenzhou 5 · 2003", appearAt: W("s7", 7), disappearAt: W("s7", 20) - 4 },
      { text: "SÓ COM TELEOBJETIVA", variant: "info", subtitle: "Foto da ISS em 2004 · lente de 180 mm", appearAt: W("s7", 20), disappearAt: end(6) - 4 },
    ],
    highlights: ["DÁ", "PARA", "VER", "ESPAÇO", "NÃO", "2003", "ASTRONAUTA", "YANG", "LIWEI", "VOLTOU", "DISSE", "VI", "MURALHA", "POUCOS", "METROS", "LARGURA", "SOMEM", "LÁ"],
    captions: [
      { text: "E dá para ver", from: W("s7", 0), to: W("s7", 4) },
      { text: "do espaço? Não.", from: W("s7", 4), to: W("s7", 7) },
      { text: "Em 2003, o", from: W("s7", 7), to: W("s7", 10) },
      { text: "astronauta Yang", from: W("s7", 10), to: W("s7", 12) },
      { text: "Liwei voltou e", from: W("s7", 12), to: W("s7", 15) },
      { text: "disse: não vi", from: W("s7", 15), to: W("s7", 18) },
      { text: "a Muralha.", from: W("s7", 18), to: W("s7", 20) },
      { text: "Poucos metros", from: W("s7", 20), to: W("s7", 22) },
      { text: "de largura", from: W("s7", 22), to: W("s7", 24) },
      { text: "somem de lá.", from: W("s7", 24), to: end(6) },
    ],
    audioCues: [
      narration("s7", "planned"), sfx("whoosh-big", 0, 0.3), sfx("wind", W("s7", 2), 0.14), sfx("badge", W("s7", 1), 0.28), sfx("whoosh-soft", W("s7", 6), 0.2),
      sfx("radio-beep", W("s7", 8), 0.3), sfx("radio-beep", W("s7", 8) + 20, 0.3), sfx("badge", W("s7", 7), 0.28), sfx("paper", W("s7", 20), 0.2), sfx("badge", W("s7", 20), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 8 · 1644: o portão aberto; hoje: Badaling
  {
    id: "scene-08-portao",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "Em 1644, o general Wu Sangui abriu os portões de Shanhaiguan aos manchus. A muralha nunca caiu: foi aberta. Hoje, Badaling recebe dez milhões de visitantes por ano. Agora você sabe.",
    camera: {
      projection: "perspective", movement: "split",
      keys: [
        key(0, P.orbitFar), key(4, P.orbitFar, "linear"), key(26, P.gateNight, "soft"), key(W("s8", 6) - 4, P.gateNight, "linear"),
        key(W("s8", 6) + 10, P.gateOpen, "soft"), key(W("s8", 13) + 6, P.gateOpen, "linear"), key(W("s8", 18) + 6, P.gateNight, "soft"), key(W("s8", 19) - 2, P.gateNight, "linear"),
        key(W("s8", 19) + 10, P.todayWide, "soft"), key(W("s8", 28), P.todayWide, "linear"), key(end(7), P.endFar, "soft"),
      ],
    },
    objects: [
      OBJ.gate, { ...OBJ.wall, state: { start: "muralha Ming", end: "muralha Ming" } }, OBJ.ridge, { ...OBJ.sea, state: { start: "mar à noite", end: "mar de dia" } }, OBJ.sky, { ...OBJ.horde, state: { start: "ausente", end: "ausente" } },
      { id: "manchus", type: "cavaleiros-manchus-passando-pelo-portão", visible: true, state: { start: "fora, à espera", end: "dentro" } },
      { id: "cardGate", type: "ficha-de-época-1644", visible: true, state: { start: "ausente", end: "ficha some" } },
      { id: "tourists", type: "turistas-no-trecho-restaurado", visible: true, state: { start: "nenhum", end: "fileiras de figuras coloridas" } },
      { id: "visitorCounter", type: "contador-9,9-milhões-2018-2D", visible: true, state: { start: "0", end: "9,9 milhões" } },
      { id: "summary", type: "fecho-agora-você-sabe", visible: true, state: { start: "ausente", end: "badge grande" } },
    ],
    animations: [
      lin("haze.amount", 0, 10, 1, 0, "linear"),
      lin("night.amount", 0, 6, 0, 1, "linear"),
      lin("card.gate", 0, 6, 0, 1, "out"),
      lin("card.gate", 20, 34, 1, 0, "inOut"),
      lin("gate.open", W("s8", 6) - 2, W("s8", 6) + 24, 0, 1, "inOut"),
      lin("manchu.advance", W("s8", 6) + 6, W("s8", 13), 0, 1, "linear"),
      lin("beacon.on", W("s8", 19) - 4, W("s8", 19) + 6, 1, 0, "inOut"),
      lin("flash.today", W("s8", 19) - 3, W("s8", 19), 0, 1, "inOut"),
      lin("flash.today", W("s8", 19), W("s8", 19) + 6, 1, 0, "inOut"),
      lin("night.amount", W("s8", 19), W("s8", 19) + 10, 1, 0, "inOut"),
      lin("tourists.count", W("s8", 19) + 10, W("s8", 22), 0, 1, "linear"),
      lin("visitor.counter", W("s8", 22), W("s8", 23) + 10, 0, 1, "linear"),
      lin("final.glow", W("s8", 28), W("s8", 28) + 20, 0, 1, "inOut"),
      lin("fade", end(7) - 18, end(7), 0, 1, "linear"),
    ],
    badges: [
      { text: "1644 · SHANHAIGUAN", variant: "info", subtitle: "O portão do leste, onde a muralha encontra o mar", appearAt: W("s8", 1) + 2, disappearAt: W("s8", 13) - 4 },
      { text: "NUNCA CAIU: FOI ABERTA", variant: "negative", subtitle: "Wu Sangui deixou os manchus passar", appearAt: W("s8", 13), disappearAt: W("s8", 19) - 4 },
      { text: "9,9 MILHÕES EM 2018", variant: "info", subtitle: "Badaling · limite de 65 mil por dia desde 2019", appearAt: W("s8", 22), disappearAt: W("s8", 28) - 6 },
      { text: "AGORA VOCÊ SABE", variant: "positive", size: "large", appearAt: W("s8", 28) },
    ],
    highlights: ["1644", "GENERAL", "WU", "SANGUI", "ABRIU", "PORTÕES", "SHANHAIGUAN", "MANCHUS", "MURALHA", "NUNCA", "CAIU", "FOI", "ABERTA", "HOJE", "BADALING", "RECEBE", "DEZ", "MILHÕES", "VISITANTES", "ANO", "AGORA", "SABE"],
    captions: [
      { text: "Em 1644,", from: W("s8", 0), to: W("s8", 2) },
      { text: "o general Wu", from: W("s8", 2), to: W("s8", 5) },
      { text: "Sangui abriu", from: W("s8", 5), to: W("s8", 7) },
      { text: "os portões de", from: W("s8", 7), to: W("s8", 10) },
      { text: "Shanhaiguan", from: W("s8", 10), to: W("s8", 11) },
      { text: "aos manchus.", from: W("s8", 11), to: W("s8", 13) },
      { text: "A muralha", from: W("s8", 13), to: W("s8", 15) },
      { text: "nunca caiu:", from: W("s8", 15), to: W("s8", 17) },
      { text: "foi aberta.", from: W("s8", 17), to: W("s8", 19) },
      { text: "Hoje, Badaling", from: W("s8", 19), to: W("s8", 21) },
      { text: "recebe dez", from: W("s8", 21), to: W("s8", 23) },
      { text: "milhões de", from: W("s8", 23), to: W("s8", 25) },
      { text: "visitantes", from: W("s8", 25), to: W("s8", 26) },
      { text: "por ano.", from: W("s8", 26), to: W("s8", 28) },
      { text: "Agora você sabe.", from: W("s8", 28), to: end(7) },
    ],
    audioCues: [
      narration("s8", "planned"), sfx("whoosh-big", 0, 0.3), sfx("badge", W("s8", 1) + 2, 0.28), sfx("gate", W("s8", 6), 0.3), sfx("gallop", W("s8", 6) + 8, 0.24),
      sfx("badge", W("s8", 13), 0.28), sfx("ding", W("s8", 19) + 2, 0.2), sfx("crowd", W("s8", 21), 0.14), sfx("badge", W("s8", 22), 0.28),
      sfx("tick", W("s8", 22) + 4, 0.16), sfx("tick", W("s8", 22) + 8, 0.16), sfx("tick", W("s8", 22) + 12, 0.16), sfx("shimmer", W("s8", 28), 0.24), sfx("badge", W("s8", 28), 0.28),
      sfx("final", end(7) - 30, 0.3),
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
