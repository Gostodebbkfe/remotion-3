// scene-plan.ts — Fase 1 (roteiro, 2026-12-05). Contrato de dados; src/data/scenes.ts é a cópia em sincronia
// (gere com `python3 scripts/sync-plan.py`). Vídeo 5 ("Chichén Itzá: como foi construída — e por que ainda está lá").
// Os imports apontam para utils/ do projeto e utils/timing.ts deve ser configurado com TIMING_PLAN abaixo. Frames de animações/badges/
// câmera/áudio são LOCAIS à cena; startFrame é global.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "./src/utils/animation";
import { FPS, HEIGHT, WIDTH, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "./src/utils/timing";
import { CENOTE_CENTER, CENOTE_INNER, PYRAMID_HALF, QUARRY_TARGET } from "./src/components/siteConstants";

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 90 * FPS, theme: "low-poly-3d", language: "pt-BR" };

/** Valores a levar para utils/timing.ts: SECONDS, VO_KEYS, PLANNED_SECONDS, FIRST_VO, LEAD, GAPS. */
export const TIMING_PLAN = {
  seconds: 90,
  voKeys: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const,
  plannedSeconds: [10.5, 11, 12, 12, 9, 11, 12, 12.5], // soma 90 s → 315·330·360·360·270·330·360·375 = 2700 frames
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
 *  Mundo: centro da base de El Castillo na origem; 1 u3d = 1 m (pirâmide 24 m + templo 6 m; base ±27,5). NORTE = −z
 *  (escada norte com as cabeças de serpente; cenote sagrado a z = −300, ligado pelo sacbe); pedreira a LESTE (+x);
 *  cidade de palha ao SUL (+z); mata ao redor. Azimute 180° = câmera no norte olhando a face norte (convensão orbit:
 *  az 0 = câmera no SUL olhando para o norte, az 90 = LESTE). */
const P = {
  // FOV 24° vertical em 9:16 → largura visível ≈ 0,24 × dist, altura ≈ 0,43 × dist (pirâmide: 30 m de alta, 55 de base).
  // s1 — gancho: a pirâmide completa (como hoje) vista da praça norte; dolly-in
  hookFar: orbit([0, 14, 0], 270, 160, 8),
  hookTilt: orbit([0, 15, 0], 235, 172, 5),
  // s2 — por quê: água — do lado nordeste do cenote (câmera a NE olhando o poço, o sacbe e a cidade ao fundo); depois dentro do poço (corte)
  cenoteFar: orbit(CENOTE_CENTER, 200, 135, 26), // el 26°: sem isso a borda próxima esconde toda a água (poço de 60 m × 20 m)
  cenoteInner: orbit(CENOTE_INNER, 26, 30, 9), // câmera a meia-profundidade olhando ~9° para baixo: água embaixo, parede com lajes em cima
  // s3 — como (1): a pedra — pedreira a leste; timelapse da pirâmide subindo pela rampa; close do reboco na face norte
  cuttersClose: orbit([65.9, 0.9, 2.5], 9.5, 270, 8), // close lateral (câmera a oeste) da dupla que aparelha um bloco: cinzel na face, martelo de pedra
  quarryView: orbit(QUARRY_TARGET, 60, 78, 9),
  buildWide: orbit([0, 12, 0], 250, 40, 9),
  plasterLow: orbit([18.3, 1.0, -PYRAMID_HALF - 0.3], 9, 100, 5), // perfil a leste olhando oeste ao longo da face norte: parede à esquerda, rebocadores de lado com a tábua de cal
  // s4 — como (2): calendário — frontal da face norte; depois 3/4
  calendarFront: orbit([0, 13, 0], 260, 180, 2),
  calendarThreeQ: orbit([0, 13, 0], 220, 145, 10),
  // s5 — como (3): equinócio — a escada norte e a alfarda com o sol baixo a oeste; close das cabeças
  serpentView: orbit([0, 11, -14], 100, 215, 5),
  serpentClose: orbit([-1.5, 6, -23], 55, 222, 5),
  // s6 — como (4): pirâmide dentro de pirâmide (fantasma); corte do solo mostrando o cenote embaixo
  nestedView: orbit([0, 12, 0], 190, 205, 8),
  cenoteBelow: orbit([0, 0, 0], 240, 200, 12),
  // s7 — por que ainda está lá (1): a selva cobre tudo (1843) → restauração nos anos 1920
  jungleWide: orbit([0, 14, 0], 260, 160, 10),
  restoreWide: orbit([0, 12, 0], 200, 150, 8),
  // s8 — por que ainda está lá (2): hoje — turistas, cordão; recuo final
  todayFar: orbit([0, 12, 0], 240, 168, 8),
  endFar: orbit([0, 14, 0], 280, 160, 6),
};

const OBJ = {
  ground: { id: "ground", type: "planície-de-calcário-do-yucatán-base-do-diorama", visible: true },
  plaza: { id: "plaza", type: "praça-grande-grama-e-saibro-branco", visible: true },
  jungle: { id: "jungle", type: "mata-low-poly-ao-redor-cresce-sobre-a-pirâmide-na-cena-7", visible: true },
  city: { id: "city", type: "casas-de-palha-da-cidade-maia", visible: true },
  pyramid: { id: "pyramid", type: "el-castillo-9-terraços-4-escadas-templo-no-topo", visible: true },
  serpentHeads: { id: "serpentHeads", type: "cabeças-de-serpente-na-base-da-escada-norte", visible: true },
  cenote: { id: "cenote", type: "cenote-sagrado-poço-cilíndrico-com-água-a-−20-m", visible: true },
  sacbe: { id: "sacbe", type: "sacbe-caminho-branco-elevado-pirâmide-ao-cenote", visible: true },
  quarry: { id: "quarry", type: "pedreira-de-sascab-a-leste-com-blocos-cortados", visible: true },
  ramp: { id: "ramp", type: "rampa-de-terra-contra-a-face-leste", visible: true },
  kiln: { id: "kiln", type: "forno-de-cal-queima-calcário", visible: true },
  workers: { id: "workers", type: "operários-maias-corte-transporte-reboco", visible: true },
  offerings: { id: "offerings", type: "oferendas-jade-ouro-copal-caindo-no-cenote", visible: true },
  sun: { id: "sun", type: "sol-baixo-a-oeste-triângulos-de-sombra-na-alfarda-norte", visible: true },
  innerPyramid: { id: "innerPyramid", type: "pirâmide-interior-revelada-trono-do-jaguar-vermelho", visible: true },
  scaffold: { id: "scaffold", type: "andaimes-e-arqueólogos-da-restauração-anos-1920", visible: true },
  today: { id: "today", type: "turistas-cordão-de-isolamento-caminhos-de-hoje", visible: true },
};

const scenes: ScenePlan[] = [
  // ---------------------------------------------------------------- 1 · gancho: uma pirâmide de 30 metros, há mil anos, sem metal, sem roda, sem rio
  {
    id: "scene-01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Há mil anos, os maias ergueram no Yucatán uma pirâmide de 30 metros. Sem metal, sem roda, sem rio. Como? E por que ainda está lá?",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookFar), key(W("s1", 2) + 6, P.hookTilt, "soft"), key(end(0), P.hookTilt, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.plaza,
      OBJ.jungle,
      OBJ.pyramid,
      OBJ.serpentHeads,
      OBJ.cenote,
      OBJ.sacbe,
      OBJ.today,
      { id: "ruler", type: "régua-vertical-30-m-2D", visible: true, state: { start: "oculta", end: "30 m desenhados ao lado da pirâmide" } },
    ],
    animations: [
      lin("pyramid.build", 0, 2, 1, 1, "linear"),
      lin("plaster.on", 0, 2, 0, 0, "linear"),
      lin("jungle.amount", 0, 2, 0.35, 0.35, "linear"),
      lin("city.on", 0, 2, 0, 0, "linear"),
      lin("cenote.cut", 0, 2, 0, 0, "linear"),
      lin("sun.low", 0, 2, 0, 0, "linear"),
      lin("serpent.shadow", 0, 2, 0, 0, "linear"),
      lin("ghost.outer", 0, 2, 0, 0, "linear"),
      lin("scaffold.on", 0, 2, 0, 0, "linear"),
      lin("today.on", 0, 2, 0.6, 0.6, "linear"),
      lin("ruler.reveal", W("s1", 11), W("s1", 13), 0, 1, "inOut"),
    ],
    badges: [
      { text: "EL CASTILLO · 30 M", variant: "info", subtitle: "Templo de Kukulcán · erguido ~900–1000 d.C.", appearAt: W("s1", 11) + 4, disappearAt: end(0) - 4 },
    ],
    highlights: ["MIL", "ANOS", "MAIAS", "YUCATÁN", "PIRÂMIDE", "30", "METROS", "METAL", "RODA", "RIO", "COMO", "AINDA", "LÁ"],
    captions: [
      { text: "Há mil anos,", from: W("s1", 0), to: W("s1", 3) },
      { text: "os maias ergueram", from: W("s1", 3), to: W("s1", 6) },
      { text: "no Yucatán uma", from: W("s1", 6), to: W("s1", 9) },
      { text: "pirâmide de", from: W("s1", 9), to: W("s1", 11) },
      { text: "30 metros.", from: W("s1", 11), to: W("s1", 13) },
      { text: "Sem metal,", from: W("s1", 13), to: W("s1", 15) },
      { text: "sem roda,", from: W("s1", 15), to: W("s1", 17) },
      { text: "sem rio. Como?", from: W("s1", 17), to: W("s1", 20) },
      { text: "E por que ainda", from: W("s1", 20), to: W("s1", 24) },
      { text: "está lá?", from: W("s1", 24), to: end(0) },
    ],
    audioCues: [
      narration("s1", "planned"),
      sfx("whoosh", 0, 0.3),
      sfx("jungle-birds", W("s1", 0), 0.18),
      sfx("ruler-rise", W("s1", 11), 0.26),
      sfx("badge", W("s1", 15), 0.28),
      sfx("question", W("s1", 19), 0.3),
      sfx("question", W("s1", 21), 0.24),
    ],
  },
  // ---------------------------------------------------------------- 2 · por quê: sem rios, a água dos cenotes — a cidade nasce no poço sagrado
  {
    id: "scene-02-agua",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Sem rios, a água vinha dos cenotes, buracos naturais no calcário. Chichén Itzá: na boca do poço dos Itzá. Ao redor do poço sagrado, a cidade nasceu.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.hookTilt), key(6, P.cenoteFar, "soft"), key(W("s2", 3), P.cenoteFar, "linear"), key(W("s2", 6), P.cenoteInner, "soft"), key(W("s2", 13), P.cenoteInner, "linear"), key(W("s2", 15), P.cenoteFar, "soft"), key(end(1), P.cenoteFar, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.plaza,
      OBJ.jungle,
      { ...OBJ.pyramid, state: { start: "sem pirâmide (antes da cidade)", end: "sem pirâmide" } },
      { ...OBJ.cenote, state: { start: "poço fechado", end: "corte aberto: paredes verticais e água a −20 m" } },
      OBJ.sacbe,
      { ...OBJ.city, state: { start: "sem cidade", end: "casas de palha ao redor do poço e da praça" } },
      OBJ.offerings,
      { id: "nameCard", type: "ficha-2D-CHICHÉN-ITZÁ-=-NA-BOCA-DO-POÇO-DOS-ITZÁ", visible: true, state: { start: "oculta", end: "nome traduzido" } },
      { id: "cutDims", type: "cotas-2D-do-corte-60-m-de-largura", visible: true, state: { start: "ocultas", end: "largura ≈ 60 m" } },
    ],
    animations: [
      lin("pyramid.build", 0, 2, 0, 0, "linear"),
      lin("plaster.on", 0, 2, 0, 0, "linear"),
      lin("jungle.amount", 0, 2, 0.35, 0.35, "linear"),
      lin("sun.low", 0, 2, 0, 0, "linear"),
      lin("serpent.shadow", 0, 2, 0, 0, "linear"),
      lin("ghost.outer", 0, 2, 0, 0, "linear"),
      lin("scaffold.on", 0, 2, 0, 0, "linear"),
      lin("today.on", 0, 2, 0, 0, "linear"),
      lin("sacbe.on", 0, 2, 1, 1, "linear"),
      lin("cenote.cut", W("s2", 1), W("s2", 4), 1, 0, "inOut"),
      lin("nameCard.on", W("s2", 11), W("s2", 12), 0, 1, "inOut"),
      lin("city.on", W("s2", 19), W("s2", 25), 0, 1, "linear"),
      lin("offerings.drop", W("s2", 7), W("s2", 12), 0, 1, "linear"),
    ],
    badges: [
      { text: "SEM RIOS NO YUCATÁN", variant: "warning", subtitle: "Água só dos cenotes, poços naturais", appearAt: W("s2", 5) + 2, disappearAt: W("s2", 11) },
      { text: "CENOTE SAGRADO · 60 M", variant: "info", subtitle: "Oferendas a Chaac, deus da chuva", appearAt: W("s2", 23) + 2, disappearAt: end(1) - 4 },
    ],
    highlights: ["RIOS", "ÁGUA", "CENOTES", "CALCÁRIO", "CHICHÉN", "ITZÁ", "POÇO", "SAGRADO", "CIDADE"],
    captions: [
      { text: "Sem rios, a água", from: W("s2", 0), to: W("s2", 4) },
      { text: "vinha dos", from: W("s2", 4), to: W("s2", 6) },
      { text: "cenotes, buracos", from: W("s2", 6), to: W("s2", 8) },
      { text: "naturais no", from: W("s2", 8), to: W("s2", 10) },
      { text: "calcário.", from: W("s2", 10), to: W("s2", 11) },
      { text: "Chichén Itzá: na", from: W("s2", 11), to: W("s2", 14) },
      { text: "boca do poço", from: W("s2", 14), to: W("s2", 17) },
      { text: "dos Itzá.", from: W("s2", 17), to: W("s2", 19) },
      { text: "Ao redor do poço", from: W("s2", 19), to: W("s2", 23) },
      { text: "sagrado, a cidade", from: W("s2", 23), to: W("s2", 26) },
      { text: "nasceu.", from: W("s2", 26), to: end(1) },
    ],
    audioCues: [
      narration("s2", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("water-drop", W("s2", 3), 0.3),
      sfx("badge", W("s2", 7), 0.28),
      sfx("card", W("s2", 11), 0.26),
      sfx("crowd-murmur", W("s2", 19), 0.18),
      sfx("offering-drop", W("s2", 22), 0.26),
      sfx("splash", W("s2", 24), 0.3),
      sfx("badge", W("s2", 25), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 3 · como (1): calcário local, pedra contra pedra, rampas e cal
  {
    id: "scene-03-pedra",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "Tudo é calcário local, cortado com pedra mais dura. Sem roda, sem animais: rampas, cordas e gente. Por dentro, entulho; por fora, blocos; por cima, cal branca.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.cenoteFar), key(6, P.cuttersClose, "soft"), key(W("s3", 6), P.cuttersClose, "linear"), key(W("s3", 9), P.quarryView, "soft"), key(W("s3", 9) + 2, P.buildWide, "soft"), key(W("s3", 19) + 2, P.buildWide, "linear"), key(W("s3", 21), P.plasterLow, "soft"), key(end(2), P.plasterLow, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.plaza,
      OBJ.jungle,
      { ...OBJ.pyramid, state: { start: "base apenas (build 0)", end: "9 terraços + templo (build 1)" } },
      { ...OBJ.quarry, state: { start: "pedreira parada", end: "blocos saindo" } },
      OBJ.ramp,
      OBJ.kiln,
      OBJ.workers,
      OBJ.city,
      { id: "plaster", type: "reboco-de-cal-branco-sobre-a-pirâmide", visible: true, state: { start: "cinza (pedra exposta)", end: "branco (cal)" } },
      { id: "limePanel", type: "painel-2D-CAL-=-CALCÁRIO-QUEIMADO", visible: true, state: { start: "oculto", end: "explica a cal" } },
    ],
    animations: [
      lin("crew.on", 0, 2, 1, 1, "linear"),
      lin("quarry.cut", W("s3", 9) + 1, W("s3", 9) + 2, 1, 0, "linear"),
      lin("pyramid.build", 0, 2, 0, 0, "linear"),
      lin("plaster.on", 0, 2, 0, 0, "linear"),
      lin("jungle.amount", 0, 2, 0.35, 0.35, "linear"),
      lin("city.on", 0, 2, 1, 1, "linear"),
      lin("sun.low", 0, 2, 0, 0, "linear"),
      lin("serpent.shadow", 0, 2, 0, 0, "linear"),
      lin("ghost.outer", 0, 2, 0, 0, "linear"),
      lin("scaffold.on", 0, 2, 0, 0, "linear"),
      lin("today.on", 0, 2, 0, 0, "linear"),
      lin("quarry.cut", 0, 2, 0.2, 0.2, "linear"),
      lin("quarry.cut", W("s3", 1), W("s3", 8), 0.2, 1, "linear"),
      lin("ramp.on", W("s3", 9), W("s3", 16), 0, 1, "inOut"),
      lin("pyramid.build", W("s3", 9), W("s3", 19), 0, 1, "inOut"),
      lin("plaster.on", W("s3", 23), W("s3", 26), 0, 1, "inOut"),
      lin("limePanel.on", W("s3", 24), W("s3", 25), 0, 1, "inOut"),
    ],
    badges: [
      { text: "CALCÁRIO LOCAL", variant: "info", subtitle: "Cortado com pedra mais dura", appearAt: W("s3", 2) + 2, disappearAt: W("s3", 9) },
      { text: "SEM RODA, SEM ANIMAIS", variant: "negative", subtitle: "Rampas, cordas e gente", appearAt: W("s3", 12) + 2, disappearAt: W("s3", 17) },
      { text: "REBOCO DE CAL", variant: "positive", subtitle: "Calcário queimado vira cal branca", appearAt: W("s3", 24) + 2, disappearAt: end(2) - 4 },
    ],
    highlights: ["CALCÁRIO", "PEDRA", "DURA", "RODA", "ANIMAIS", "RAMPAS", "CORDAS", "GENTE", "ENTULHO", "BLOCOS", "CAL", "BRANCA"],
    captions: [
      { text: "Tudo é calcário", from: W("s3", 0), to: W("s3", 3) },
      { text: "local, cortado", from: W("s3", 3), to: W("s3", 5) },
      { text: "com pedra mais", from: W("s3", 5), to: W("s3", 8) },
      { text: "dura. Sem roda,", from: W("s3", 8), to: W("s3", 11) },
      { text: "sem animais:", from: W("s3", 11), to: W("s3", 13) },
      { text: "rampas, cordas e", from: W("s3", 13), to: W("s3", 16) },
      { text: "gente.", from: W("s3", 16), to: W("s3", 17) },
      { text: "Por dentro,", from: W("s3", 17), to: W("s3", 19) },
      { text: "entulho; por", from: W("s3", 19), to: W("s3", 21) },
      { text: "fora, blocos;", from: W("s3", 21), to: W("s3", 23) },
      { text: "por cima, cal", from: W("s3", 23), to: W("s3", 26) },
      { text: "branca.", from: W("s3", 26), to: end(2) },
    ],
    audioCues: [
      narration("s3", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("chisel", W("s3", 2), 0.3),
      sfx("chisel", W("s3", 4), 0.26),
      sfx("stone-drop", W("s3", 6), 0.3),
      sfx("badge", W("s3", 4), 0.28),
      sfx("rope-creak", W("s3", 10), 0.26),
      sfx("build-rumble", W("s3", 9), 0.3),
      sfx("badge", W("s3", 14), 0.28),
      sfx("plaster-sweep", W("s3", 23), 0.3),
      sfx("badge", W("s3", 26), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 4 · como (2): El Castillo é um calendário — 365 degraus, 18 seções, 52 painéis
  {
    id: "scene-04-calendario",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "El Castillo é um calendário: nove terraços, quatro escadas de 91 degraus. Com a plataforma do topo, 365: os dias do ano. Dezoito seções, cinquenta e dois painéis.",
    camera: {
      projection: "perspective", movement: "orbit",
      keys: [
        key(0, P.plasterLow), key(W("s4", 2) + 4, P.calendarFront, "soft"), key(W("s4", 12) + 2, P.calendarFront, "linear"), key(W("s4", 22), P.calendarThreeQ, "soft"), key(end(3), P.calendarThreeQ, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.plaza,
      OBJ.jungle,
      OBJ.pyramid,
      OBJ.serpentHeads,
      OBJ.city,
      { id: "calDims", type: "cotas-2D-9-terraços-91-degraus-18-seções-52-painéis", visible: true, state: { start: "ocultas", end: "desenhadas na face norte" } },
    ],
    animations: [
      lin("crew.on", 0, 2, 1, 1, "linear"),
      lin("crew.on", W("s4", 2) - 10, W("s4", 2) + 3, 1, 0, "linear"),
      lin("plaster.on", 0, 2, 1, 1, "linear"),
      lin("jungle.amount", 0, 2, 0.35, 0.35, "linear"),
      lin("city.on", 0, 2, 1, 1, "linear"),
      lin("sun.low", 0, 2, 0, 0, "linear"),
      lin("serpent.shadow", 0, 2, 0, 0, "linear"),
      lin("ghost.outer", 0, 2, 0, 0, "linear"),
      lin("cal.tiers", W("s4", 5), W("s4", 7), 0, 1, "inOut"),
      lin("cal.steps", W("s4", 9), W("s4", 12), 0, 1, "inOut"),
      lin("cal.top", W("s4", 16), W("s4", 17), 0, 1, "inOut"),
      lin("cal.sections", W("s4", 22), W("s4", 24), 0, 1, "inOut"),
      lin("cal.panels", W("s4", 24), W("s4", 27), 0, 1, "inOut"),
    ],
    badges: [
      { text: "365 DEGRAUS", variant: "positive", subtitle: "4 × 91 + a plataforma do topo", appearAt: W("s4", 17) + 2, disappearAt: W("s4", 22) },
      { text: "18 SEÇÕES · 52 PAINÉIS", variant: "info", subtitle: "Meses do Haab' · ciclo de 52 anos", appearAt: W("s4", 24) + 2, disappearAt: end(3) - 4 },
    ],
    highlights: ["CASTILLO", "CALENDÁRIO", "TERRAÇOS", "ESCADAS", "91", "DEGRAUS", "365", "DIAS", "ANO", "DEZOITO", "SEÇÕES", "PAINÉIS"],
    captions: [
      { text: "El Castillo é um", from: W("s4", 0), to: W("s4", 4) },
      { text: "calendário: nove", from: W("s4", 4), to: W("s4", 6) },
      { text: "terraços, quatro", from: W("s4", 6), to: W("s4", 8) },
      { text: "escadas de 91", from: W("s4", 8), to: W("s4", 11) },
      { text: "degraus. Com a", from: W("s4", 11), to: W("s4", 14) },
      { text: "plataforma do", from: W("s4", 14), to: W("s4", 16) },
      { text: "topo, 365: os", from: W("s4", 16), to: W("s4", 19) },
      { text: "dias do ano.", from: W("s4", 19), to: W("s4", 22) },
      { text: "Dezoito seções,", from: W("s4", 22), to: W("s4", 24) },
      { text: "cinquenta e dois", from: W("s4", 24), to: W("s4", 27) },
      { text: "painéis.", from: W("s4", 27), to: end(3) },
    ],
    audioCues: [
      narration("s4", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("tick", W("s4", 5), 0.22),
      sfx("tick", W("s4", 6), 0.22),
      sfx("tick", W("s4", 9), 0.22),
      sfx("tick", W("s4", 10), 0.22),
      sfx("chime", W("s4", 17), 0.32),
      sfx("badge", W("s4", 19), 0.28),
      sfx("tick", W("s4", 22), 0.22),
      sfx("badge", W("s4", 26), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 5 · como (3): o equinócio — a serpente de luz desce a escada norte
  {
    id: "scene-05-equinocio",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "No equinócio, o sol da tarde desenha na escada norte uma serpente de luz, que desce até as cabeças de pedra de Kukulcán.",
    camera: {
      projection: "perspective", movement: "dolly-in",
      keys: [
        key(0, P.calendarThreeQ), key(4, P.serpentView, "soft"), key(W("s5", 14), P.serpentView, "linear"), key(W("s5", 17), P.serpentClose, "soft"), key(end(4), P.serpentClose, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.plaza,
      OBJ.jungle,
      OBJ.pyramid,
      OBJ.serpentHeads,
      { ...OBJ.sun, state: { start: "sol alto", end: "sol baixo a oeste" } },
      OBJ.city,
      { id: "serpentShadow", type: "triângulos-de-luz-e-sombra-na-alfarda-norte", visible: true, state: { start: "ocultos", end: "7 triângulos até as cabeças" } },
      { id: "equinoxCards", type: "fichas-2D-20-MAR-·-22-SET", visible: true, state: { start: "ocultas", end: "datas do equinócio" } },
    ],
    animations: [
      lin("plaster.on", 0, 2, 1, 1, "linear"),
      lin("jungle.amount", 0, 2, 0.35, 0.35, "linear"),
      lin("city.on", 0, 2, 1, 1, "linear"),
      lin("ghost.outer", 0, 2, 0, 0, "linear"),
      lin("sun.low", W("s5", 2), W("s5", 6), 0, 1, "inOut"),
      lin("serpent.shadow", W("s5", 6), W("s5", 16), 0, 1, "linear"),
      lin("serpent.glow", W("s5", 17), W("s5", 20), 0, 1, "inOut"),
      lin("serpent.shadow", end(4) - 26, end(4) - 6, 1, 0, "linear"),
      lin("serpent.glow", end(4) - 26, end(4) - 6, 1, 0, "linear"),
      lin("sun.low", end(4) - 26, end(4) - 6, 1, 0, "linear"),
    ],
    badges: [
      { text: "EQUINÓCIO · MAR / SET", variant: "warning", subtitle: "Serpente de luz na escada norte", appearAt: W("s5", 5) + 2, disappearAt: end(4) - 4 },
    ],
    highlights: ["EQUINÓCIO", "SOL", "TARDE", "ESCADA", "NORTE", "SERPENTE", "LUZ", "CABEÇAS", "PEDRA", "KUKULCÁN"],
    captions: [
      { text: "No equinócio, o", from: W("s5", 0), to: W("s5", 3) },
      { text: "sol da tarde", from: W("s5", 3), to: W("s5", 6) },
      { text: "desenha na escada", from: W("s5", 6), to: W("s5", 9) },
      { text: "norte uma", from: W("s5", 9), to: W("s5", 11) },
      { text: "serpente de luz,", from: W("s5", 11), to: W("s5", 14) },
      { text: "que desce até as", from: W("s5", 14), to: W("s5", 18) },
      { text: "cabeças de pedra", from: W("s5", 18), to: W("s5", 21) },
      { text: "de Kukulcán.", from: W("s5", 21), to: end(4) },
    ],
    audioCues: [
      narration("s5", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("sun-shimmer", W("s5", 3), 0.24),
      sfx("badge", W("s5", 7), 0.28),
      sfx("shadow-tick", W("s5", 8), 0.2),
      sfx("shadow-tick", W("s5", 10), 0.2),
      sfx("shadow-tick", W("s5", 12), 0.2),
      sfx("shadow-tick", W("s5", 14), 0.2),
      sfx("shadow-tick", W("s5", 16), 0.2),
      sfx("serpent-glow", W("s5", 17), 0.32),
    ],
  },
  // ---------------------------------------------------------------- 6 · como (4): pirâmide dentro de pirâmide — e um cenote embaixo
  {
    id: "scene-06-encaixada",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "Ela esconde outra pirâmide: cada geração ergueu um templo maior por cima do anterior. Lá dentro, um trono de jaguar vermelho. Embaixo, um cenote.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.serpentClose), key(6, P.nestedView, "soft"), key(W("s6", 17), P.nestedView, "linear"), key(W("s6", 21), P.cenoteBelow, "soft"), key(end(5), P.cenoteBelow, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.plaza,
      OBJ.jungle,
      { ...OBJ.pyramid, state: { start: "opaca", end: "fantasma translúcida" } },
      { ...OBJ.innerPyramid, state: { start: "oculta", end: "pirâmide interior + trono do jaguar" } },
      { ...OBJ.cenote, state: { start: "só o sagrado, ao norte", end: "corte sob a pirâmide mostra o cenote embaixo" } },
      { id: "nestedLabels", type: "rótulos-2D-TEMPLO-ANTERIOR-·-TRONO-DO-JAGUAR-·-CENOTE", visible: true, state: { start: "ocultos", end: "apontam para as camadas" } },
    ],
    animations: [
      lin("plaster.on", 0, 2, 1, 1, "linear"),
      lin("jungle.amount", 0, 2, 0.35, 0.35, "linear"),
      lin("city.on", 0, 2, 1, 1, "linear"),
      lin("sun.low", 0, 2, 1, 1, "linear"),
      lin("serpent.shadow", 0, 2, 1, 1, "linear"),
      lin("ghost.outer", W("s6", 1), W("s6", 4), 0, 1, "inOut"),
      lin("inner.reveal", W("s6", 4), W("s6", 9), 0, 1, "inOut"),
      lin("throne.glow", W("s6", 17), W("s6", 19), 0, 1, "inOut"),
      lin("cenote.below", W("s6", 21), W("s6", 23), 0, 1, "inOut"),
      lin("ghost.outer", W("s6", 23), end(5) - 2, 1, 0, "inOut"),
    ],
    badges: [
      { text: "PIRÂMIDES ENCAIXADAS", variant: "info", subtitle: "Cada geração cobriu o templo anterior", appearAt: W("s6", 4) + 2, disappearAt: W("s6", 14) },
      { text: "CENOTE ABAIXO", variant: "info", subtitle: "Detectado em 2015 por tomografia", appearAt: W("s6", 22) + 2, disappearAt: end(5) - 4 },
    ],
    highlights: ["PIRÂMIDE", "TEMPLO", "DENTRO", "TRONO", "JAGUAR", "VERMELHO", "EMBAIXO", "CENOTE"],
    captions: [
      { text: "Ela esconde outra", from: W("s6", 0), to: W("s6", 3) },
      { text: "pirâmide: cada", from: W("s6", 3), to: W("s6", 5) },
      { text: "geração ergueu um", from: W("s6", 5), to: W("s6", 8) },
      { text: "templo maior por", from: W("s6", 8), to: W("s6", 11) },
      { text: "cima do anterior.", from: W("s6", 11), to: W("s6", 14) },
      { text: "Lá dentro, um", from: W("s6", 14), to: W("s6", 17) },
      { text: "trono de jaguar", from: W("s6", 17), to: W("s6", 20) },
      { text: "vermelho.", from: W("s6", 20), to: W("s6", 21) },
      { text: "Embaixo, um", from: W("s6", 21), to: W("s6", 23) },
      { text: "cenote.", from: W("s6", 23), to: end(5) },
    ],
    audioCues: [
      narration("s6", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("ghost", W("s6", 1), 0.3),
      sfx("badge", W("s6", 6), 0.28),
      sfx("inner-rise", W("s6", 6), 0.26),
      sfx("throne-shimmer", W("s6", 17), 0.3),
      sfx("deep-rumble", W("s6", 21), 0.34),
      sfx("badge", W("s6", 24), 0.28),
    ],
  },
  // ---------------------------------------------------------------- 7 · por que ainda está lá (1): abandonada ~1200, a selva, 1843 e a restauração
  {
    id: "scene-07-selva",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Por volta de 1200, a cidade foi abandonada. A selva cobriu tudo; o morro maciço aguentou. Em 1843, desenhos a mostraram ao mundo; nos anos 1920, começou a restauração.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.cenoteBelow), key(6, P.jungleWide, "soft"), key(W("s7", 23), P.jungleWide, "linear"), key(W("s7", 28), P.restoreWide, "soft"), key(end(6), P.restoreWide, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.plaza,
      { ...OBJ.jungle, state: { start: "mata rala ao redor", end: "mata sobre a pirâmide" } },
      OBJ.pyramid,
      OBJ.serpentHeads,
      { ...OBJ.city, state: { start: "cidade viva", end: "cidade vazia" } },
      OBJ.scaffold,
      { id: "lithograph", type: "lito-gravura-2D-de-1843-Catherwood", visible: true, state: { start: "oculta", end: "El Castillo coberto de mata" } },
      { id: "cards1843", type: "fichas-2D-1843-·-1920", visible: true, state: { start: "ocultas", end: "Stephens & Catherwood · Carnegie/INAH" } },
    ],
    animations: [
      lin("plaster.on", 0, 2, 1, 1, "linear"),
      lin("jungle.amount", 0, 2, 0.35, 0.35, "linear"),
      lin("city.on", 0, 2, 1, 1, "linear"),
      lin("sun.low", 0, W("s7", 2), 1, 0, "linear"),
      lin("serpent.shadow", 0, 2, 0, 0, "linear"),
      lin("ghost.outer", 0, 2, 0, 0, "linear"),
      lin("scaffold.on", 0, 2, 0, 0, "linear"),
      lin("today.on", 0, 2, 0, 0, "linear"),
      lin("city.on", W("s7", 2), W("s7", 7), 1, 0, "linear"),
      lin("plaster.on", W("s7", 8), W("s7", 12), 1, 0, "linear"),
      lin("jungle.amount", W("s7", 8), W("s7", 15), 0.35, 1, "inOut"),
      lin("lithograph.on", W("s7", 16), W("s7", 19), 0, 1, "inOut"),
      lin("lithograph.on", W("s7", 22), W("s7", 23), 1, 0, "inOut"),
      lin("jungle.amount", W("s7", 23), W("s7", 27), 1, 0.35, "inOut"),
      lin("scaffold.on", W("s7", 23), W("s7", 27), 0, 1, "linear"),
    ],
    badges: [
      { text: "ABANDONADA ~1200", variant: "negative", subtitle: "O poder mudou para Mayapán", appearAt: W("s7", 3) + 2, disappearAt: W("s7", 8) },
      { text: "DESENHOS DE 1843", variant: "info", subtitle: "Stephens & Catherwood · Incidents of Travel", appearAt: W("s7", 18) + 2, disappearAt: W("s7", 23) },
      { text: "RESTAURAÇÃO ANOS 1920", variant: "positive", subtitle: "Carnegie + governo mexicano", appearAt: W("s7", 28) + 2, disappearAt: end(6) - 4 },
    ],
    highlights: ["1200", "ABANDONADA", "SELVA", "MORRO", "MACIÇO", "1843", "DESENHOS", "MUNDO", "1920", "RESTAURAÇÃO"],
    captions: [
      { text: "Por volta de", from: W("s7", 0), to: W("s7", 3) },
      { text: "1200, a cidade", from: W("s7", 3), to: W("s7", 6) },
      { text: "foi abandonada.", from: W("s7", 6), to: W("s7", 8) },
      { text: "A selva cobriu", from: W("s7", 8), to: W("s7", 11) },
      { text: "tudo; o morro", from: W("s7", 11), to: W("s7", 14) },
      { text: "maciço aguentou.", from: W("s7", 14), to: W("s7", 16) },
      { text: "Em 1843, desenhos", from: W("s7", 16), to: W("s7", 19) },
      { text: "a mostraram", from: W("s7", 19), to: W("s7", 21) },
      { text: "ao mundo;", from: W("s7", 21), to: W("s7", 23) },
      { text: "nos anos 1920,", from: W("s7", 23), to: W("s7", 26) },
      { text: "começou a", from: W("s7", 26), to: W("s7", 28) },
      { text: "restauração.", from: W("s7", 28), to: end(6) },
    ],
    audioCues: [
      narration("s7", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("wind-dry", W("s7", 2), 0.22),
      sfx("badge", W("s7", 5), 0.28),
      sfx("leaves", W("s7", 8), 0.26),
      sfx("page", W("s7", 16), 0.3),
      sfx("badge", W("s7", 20), 0.28),
      sfx("hammer", W("s7", 23), 0.28),
      sfx("hammer", W("s7", 25), 0.24),
    ],
  },
  // ---------------------------------------------------------------- 8 · por que ainda está lá (2): hoje — 1988, 2007, 2 milhões de visitas, ninguém sobe
  {
    id: "scene-08-fecho",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "Hoje é Patrimônio da Humanidade e Maravilha do Mundo: 2 milhões de visitas por ano. E ninguém mais sobe, desde 2006. Ela aguentou mil anos. Agora você sabe.",
    camera: {
      projection: "perspective", movement: "dolly-out",
      keys: [
        key(0, P.restoreWide), key(W("s8", 2) + 4, P.todayFar, "soft"), key(W("s8", 18), P.todayFar, "linear"), key(Math.min(W("s8", 21) + 6, end(7) - 14), P.endFar, "soft"), key(end(7), P.endFar, "linear"),
      ],
    },
    objects: [
      OBJ.ground,
      OBJ.plaza,
      { ...OBJ.jungle, state: { start: "mata sobre a pirâmide", end: "mata só ao redor" } },
      OBJ.pyramid,
      OBJ.serpentHeads,
      OBJ.cenote,
      { ...OBJ.today, state: { start: "sem turistas", end: "turistas atrás do cordão, caminhos" } },
      { id: "fade", type: "fade-para-preto", visible: true, state: { start: "0", end: "1 no fim" } },
    ],
    animations: [
      lin("plaster.on", 0, 2, 0, 0, "linear"),
      lin("jungle.amount", 0, 2, 0.35, 0.35, "linear"),
      lin("city.on", 0, 2, 0, 0, "linear"),
      lin("sun.low", 0, 2, 0, 0, "linear"),
      lin("serpent.shadow", 0, 2, 0, 0, "linear"),
      lin("ghost.outer", 0, 2, 0, 0, "linear"),
      lin("scaffold.on", W("s8", 0), W("s8", 3), 1, 0, "linear"),
      lin("today.on", W("s8", 0), W("s8", 4), 0, 1, "linear"),
      lin("final.glow", W("s8", 21), W("s8", 24), 0, 1, "inOut"),
      lin("fade", end(7) - 14, end(7) - 2, 0, 1, "inOut"),
    ],
    badges: [
      { text: "PATRIMÔNIO DA HUMANIDADE", variant: "positive", subtitle: "UNESCO · 1988", appearAt: W("s8", 2) + 2, disappearAt: W("s8", 6) },
      { text: "MARAVILHA MUNDIAL · 2007", variant: "positive", subtitle: "Voto global · New7Wonders", appearAt: W("s8", 6) + 2, disappearAt: W("s8", 9) },
      { text: "2 MILHÕES DE VISITAS/ANO", variant: "info", subtitle: "O sítio arqueológico mais visitado do México", appearAt: W("s8", 9) + 2, disappearAt: W("s8", 15) },
      { text: "NINGUÉM MAIS SOBE", variant: "negative", subtitle: "Desde 2006 · preservação", appearAt: W("s8", 16) + 2, disappearAt: end(7) - 12 },
    ],
    highlights: ["HOJE", "PATRIMÔNIO", "HUMANIDADE", "MARAVILHA", "MUNDO", "2", "MILHÕES", "VISITAS", "ANO", "SOBE", "2006", "MIL", "ANOS", "AGORA", "SABE"],
    captions: [
      { text: "Hoje é Patrimônio", from: W("s8", 0), to: W("s8", 3) },
      { text: "da Humanidade", from: W("s8", 3), to: W("s8", 5) },
      { text: "e Maravilha", from: W("s8", 5), to: W("s8", 7) },
      { text: "do Mundo:", from: W("s8", 7), to: W("s8", 9) },
      { text: "2 milhões de", from: W("s8", 9), to: W("s8", 12) },
      { text: "visitas por ano.", from: W("s8", 12), to: W("s8", 15) },
      { text: "E ninguém mais", from: W("s8", 15), to: W("s8", 18) },
      { text: "sobe, desde 2006.", from: W("s8", 18), to: W("s8", 21) },
      { text: "Ela aguentou", from: W("s8", 21), to: W("s8", 23) },
      { text: "mil anos.", from: W("s8", 23), to: W("s8", 25) },
      { text: "Agora você sabe.", from: W("s8", 25), to: end(7) },
    ],
    audioCues: [
      narration("s8", "planned"),
      sfx("whoosh-soft", 0, 0.25),
      sfx("crowd-today", W("s8", 0), 0.2),
      sfx("badge", W("s8", 4), 0.28),
      sfx("badge", W("s8", 8), 0.28),
      sfx("badge", W("s8", 11), 0.28),
      sfx("camera-click", W("s8", 16), 0.26),
      sfx("badge", W("s8", 18), 0.28),
      sfx("final", W("s8", 25), 0.4),
      sfx("shimmer", W("s8", 21), 0.2),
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
