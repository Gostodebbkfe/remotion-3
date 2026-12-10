#!/usr/bin/env python3
"""Gera scene-plan.ts do vídeo 9 (Machu Picchu). Fonte da verdade: este arquivo.
Fluxo: python3 scripts/gen-plan-machu.py && python3 scripts/validate_plan.py && python3 scripts/sync-plan.py
Mundo (1 u3d = 1 m): x = leste, z = sul, y = cima; y = 0 no platô do sítio (2.430 m reais), rio Urubamba a y -450.
Crista N-S: Huayna Picchu ao norte (z -260, +260), montanha Machu ao sul (z +420, +620). Setor urbano x -90..90 /
z -110..70; praça central x -18..18; Intihuatana (-45,-95); Templo do Sol (45,-70); pedreira (70..120, -60..10);
terraços agrícolas z 70..230 (sul) e z -230..-110 (norte); nascente (-10, +80, +260); canal desce por x -20 até a
escadaria de 16 fontes (x -25, z +50..-70). orbit(alvo, dist, az, elev): az 0 = câmera ao SUL olhando p/ norte."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
VO = json.loads((ROOT / "src" / "data" / "vo.json").read_text(encoding="utf-8"))

header = '''// scene-plan.ts — vídeo 9 (Machu Picchu, roteiro de 2026-12-09). Gere com scripts/gen-plan-machu.py.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "./src/utils/animation";
import { FPS, HEIGHT, WIDTH, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "./src/utils/timing";
import { QUARRY, SPRING } from "./src/components/siteConstants";

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 90 * FPS, theme: "low-poly-3d", language: "pt-BR" };

/** Valores espelhados em utils/timing.ts. */
export const TIMING_PLAN = {
  seconds: 90,
  voKeys: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const,
  plannedSeconds: [11, 10.5, 12, 11.5, 12, 11, 11, 11],
  firstVo: 0.45,
  lead: 0.25,
  gaps: [0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45],
};

export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };
export type CameraPlan = { projection: "perspective" | "orthographic"; movement: string; keys: CameraKey[] };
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
const Wp = (k: VoKey, i: number, d: number) => W(k, i) + d;
const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const narration = (k: VoKey, status: AudioCue["status"]): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "planned" });
const lin = (target: string, startFrame: number, endFrame: number, from: number, to: number, easing: EaseName = "linear"): TrackAnimation =>
  ({ type: "interpolate", target, startFrame, endFrame, from, to, easing, unit: "0-1" });

/** Objetos nomeados do mundo (ids usados pelo motor em src/components/). */
const OBJ = {
  ridge: { id: "ridge", type: "terrain", visible: true },
  river: { id: "river", type: "water", visible: true },
  mist: { id: "mist", type: "atmosphere", visible: true },
  faults: { id: "faults", type: "overlay", visible: true },
  route: { id: "route", type: "overlay", visible: true },
  city: { id: "city", type: "buildings", visible: true },
  roofs: { id: "roofs", type: "buildings", visible: true },
  underground: { id: "underground", type: "cutaway", visible: true },
  terraces: { id: "terraces", type: "terrain", visible: true },
  quarry: { id: "quarry", type: "terrain", visible: true },
  water: { id: "water", type: "water", visible: true },
  forest: { id: "forest", type: "vegetation", visible: true },
  people: { id: "people", type: "figures", visible: true },
  rain: { id: "rain", type: "atmosphere", visible: true },
};
'''

# ---------------------------------------------------------------- poses
poses = '''
/** Poses compartilhadas (a última chave de uma cena = primeira da seguinte). DIA claro com névoa de crista. */
const P = {
  hookWide: orbit([0, 14, -15], 300, 75, 13),      // do N (lado do Huayna): a cidade na crista, os dois picos, o cânion
  ridgeHigh: orbit([0, 40, 0], 760, 270, 20),   // mais alto e afastado: a crista inteira e a curva do Urubamba
  flyOver: orbit([0, 40, 0], 740, 10, 60),      // v3.1: varredura s1 PASSA SOBRE o cume (az -90->75 linear mergulhava no cone do Machu em f~334)
  mapTop: orbit([0, 0, 20], 1350, 190, 52),       // quase de topo: mapa da crista (rota Cusco-selva, picos)
  cutEast: orbit([80, -6, -20], 260, 60, 10),     // do leste: o testemunho do subsolo ao lado da cidade
  terrSide: orbit([0, -4, 150], 260, 130, 22),    // sobre os terraços agrícolas do sul
  quarryClose: orbit([QUARRY[0], 6, QUARRY[1]], 95, 55, 10),  // dentro da pedreira na encosta leste
  wallClose: orbit([-40, 4, -55], 48, 25, 6),     // close de um muro do setor urbano (pedras trapezoidais)
  springView: orbit([SPRING[0], 45, SPRING[2] - 90], 230, 80, 12),// a nascente e o canal descendo a encosta
  fountClose: orbit([-25, 2, -10], 55, 15, 8),    // a escadaria de fontes em close
  cityFull: orbit([0, 26, -20], 380, 300, 16),    // a cidade completa com telhados, do noroeste
  todayWide: orbit([0, 24, -10], 420, 275, 14),     // o cartão final de hoje
  ghostCut: orbit([95, 2, -20], 300, 62, 12),     // corte fantasmas: o que há debaixo das pedras
};
'''

titles = ["1 · gancho", "2 · Pachacuti", "3 · subsolo", "4 · terraços", "5 · pedras", "6 · água", "7 · abandono", "8 · hoje"]
ids = ["01-gancho", "02-pachacuti", "03-subsolo", "04-terracos", "05-pedras", "06-agua", "07-abandono", "08-hoje"]
movements = ["orbit", "orbit", "dolly-in", "tracking", "orbit", "tracking", "dolly-out", "orbit"]

cams = [
    # s1: névoa abre no hookWide; sobe p/ ridgeHigh em "falhas"; volta a hookWide no "Como?"
    'key(0, P.hookWide), key(%s, P.hookWide, "linear"), key(%s, P.ridgeHigh, "inOut"), key(%s, P.ridgeHigh, "linear"), key(%s, P.flyOver, "inOut"), key(%s, P.hookWide, "soft"), key(end(0) - 1, P.hookWide, "linear")'
    % ('W("s1", 2)', 'W("s1", 9)', 'W("s1", 20)', 'W("s1", 26)', 'W("s1", 30)'),
    # s2: mapTop (rota/picos) desce p/ cityFull quando a cidade "nasce"
    'key(0, P.hookWide), key(4, P.mapTop, "inOut"), key(%s, P.mapTop, "linear"), key(%s, P.cityFull, "inOut"), key(end(1) - 1, P.cityFull, "linear")'
    % ('W("s2", 16)', 'W("s2", 19)'),
    # s3: cityFull -> cutEast (corte) em "por baixo"; segura no corte; sobe p/ terrSide no fim
    'key(0, P.cityFull), key(%s, P.cutEast, "inOut"), key(%s, P.cutEast, "linear"), key(%s, P.cutEast, "soft"), key(end(2) - 1, P.cutEast, "linear")'
    % ('W("s3", 8)', 'W("s3", 23)', 'W("s3", 26)'),
    # s4: terrSide acompanha os terraços subindo; close no corte em "por dentro"; abre em "seguram"
    'key(0, P.cutEast), key(%s, P.cutEast, "linear"), key(%s, P.terrSide, "inOut"), key(end(3) - 1, P.terrSide, "linear")'
    % ('W("s4", 12)', 'W("s4", 21)'),
    # s5: terrSide -> quarryClose em "pedreira"; wallClose em "sem argamassa"; segura p/ o sismo
    'key(0, P.terrSide), key(%s, P.quarryClose, "inOut"), key(%s, P.wallClose, "inOut"), key(end(4) - 1, P.wallClose, "linear")'
    % ('W("s5", 6)', 'W("s5", 13)'),
    # s6: wallClose -> springView em "nascente"; desce a escadaria até fountClose em "fontes"; abre em "tormenta"
    'key(0, P.wallClose), key(%s, P.springView, "inOut"), key(%s, P.fountClose, "inOut"), key(%s, P.cityFull, "soft"), key(end(5) - 1, P.cityFull, "linear")'
    % ('W("s6", 1)', 'W("s6", 9)', 'W("s6", 24)'),
    # s7: cityFull segura (cidade cheia); abre em "floresta" p/ ridgeHigh
    'key(0, P.cityFull), key(%s, P.cityFull, "linear"), key(%s, P.ridgeHigh, "inOut"), key(end(6) - 1, P.ridgeHigh, "linear")'
    % ('W("s7", 12)', 'W("s7", 14)'),
    # s8: ridgeHigh -> todayWide em "1911"; ghostCut em "debaixo"; volta a todayWide no fecho
    'key(0, P.ridgeHigh), key(%s, P.todayWide, "inOut"), key(%s, P.ghostCut, "inOut"), key(%s, P.ghostCut, "linear"), key(%s, P.todayWide, "soft"), key(end(7) - 1, P.todayWide, "linear")'
    % ('W(\"s8\", 3)', 'W(\"s8\", 15)', 'W(\"s8\", 21)', 'W(\"s8\", 24)'),
]

objects = [
    [("ridge",), ("river",), ("mist", ("mist.on", "mist.part")), ("faults", ("faults", "faults")), ("city",), ("rain", ("rain", "rain"))],
    [("ridge",), ("river",), ("route", ("route", "route")), ("city", ("city.rise", "city.rise")), ("people",)],
    [("ridge",), ("river",), ("city",), ("underground", ("cut.open", "cut.open")), ("rain", ("rain", "rain")), ("people",)],
    [("ridge",), ("river",), ("terraces",), ("underground", ("cut.layers", "cut.off")), ("rain", ("rain", "rain")), ("city",), ("people",)],
    [("ridge",), ("quarry", ("quarry.on", "quarry.on")), ("city",), ("terraces",), ("people",)],
    [("ridge",), ("river",), ("city",), ("terraces",), ("water", ("water.on", "water.on")), ("rain", ("rain", "rain")), ("people",)],
    [("ridge",), ("river",), ("city",), ("roofs", ("roofs.on", "roofs.off")), ("forest", ("forest.none", "forest.full")), ("people",), ("mist", ("mist.low", "mist.low"))],
    [("ridge",), ("river",), ("city",), ("forest",), ("underground", ("ghost.on", "ghost.on")), ("mist", ("mist.low", "mist.low")), ("people",)],
]

anims = [
    [("mist.on", 0, "W(\"s1\", 4)", 0.35, 0, "inOut"), ("faults", "W(\"s1\", 9)", "W(\"s1\", 12)", 0, 1, "inOut"),
     ("faults", "W(\"s1\", 18)", "W(\"s1\", 20)", 1, 0), ("rain", "W(\"s1\", 21)", "W(\"s1\", 23)", 0, 0.5),
     ("rain", "W(\"s1\", 27)", "W(\"s1\", 29)", 0.5, 0), ("quake.flash", "W(\"s1\", 25)", "W(\"s1\", 26)", 0, 1),
     ("quake.flash", "W(\"s1\", 26)", "W(\"s1\", 28)", 1, 0),
     ("terraces.on", 0, "end(0) - 1", 1, 1), ("city.rise", 0, "end(0) - 1", 1, 1), ("roofs.on", 0, "end(0) - 1", 1, 1),
     ("forest.on", 0, "end(0) - 1", 1, 1), ("water.on", 0, "end(0) - 1", 1, 1), ("people.today", 0, "end(0) - 1", 1, 1),
     ("people.build", 0, "end(0) - 1", 0, 0)],
    [("city.rise", 0, 3, 1, 0), ("terraces.on", 0, 2, 1, 0), ("roofs.on", 0, 2, 1, 0), ("water.on", 0, 2, 1, 0), ("people.today", 0, 2, 1, 0),
     ("forest.on", 0, 4, 1, 0.2, "inOut"), ("route", "W(\"s2\", 7)", "W(\"s2\", 10)", 0, 1, "inOut"),
     ("route", "W(\"s2\", 16)", "W(\"s2\", 18)", 1, 0), ("city.rise", "W(\"s2\", 19)", "W(\"s2\", 28)", 0, 1, "inOut"),
     ("roofs.on", "W(\"s2\", 21)", "W(\"s2\", 28)", 0, 1), ("people.build", "W(\"s2\", 19)", "W(\"s2\", 28)", 0, 0.5)],
    [("cut.open", "W(\"s3\", 8)", "W(\"s3\", 11)", 0, 1, "inOut"), ("drains.build", "W(\"s3\", 10)", "W(\"s3\", 16)", 0, 1),
     ("cut.layers", "W(\"s3\", 16)", "W(\"s3\", 18)", 0, 0.55), ("slide.ghost", "W(\"s3\", 26)", "W(\"s3\", 28)", 0, 1, "inOut"),
     ("slide.ghost", "W(\"s3\", 28)", "end(2) - 1", 1, 0, "inOut"), ("people.build", 0, "end(2) - 1", 1, 1)],
    [("terraces.on", 0, "W(\"s4\", 4)", 0, 1, "inOut"), ("cut.layers", "W(\"s4\", 6)", "W(\"s4\", 8)", 0.55, 1, "inOut"),
     ("filter.flow", "W(\"s4\", 17)", "W(\"s4\", 20)", 0, 1), ("cut.off", "W(\"s4\", 20)", "W(\"s4\", 22)", 1, 0),
     ("crops.on", "W(\"s4\", 27)", "W(\"s4\", 29)", 0, 1), ("people.build", 0, "end(3) - 1", 1, 1)],
    [("quarry.on", 0, "W(\"s5\", 7)", 0, 1, "inOut"), ("walls.fit", "W(\"s5\", 12)", "W(\"s5\", 16)", 0, 1),
     ("quake.on", "W(\"s5\", 22)", "W(\"s5\", 24)", 0, 1, "inOut"), ("quake.on", "W(\"s5\", 28)", "W(\"s5\", 31)", 1, 0, "inOut"),
     ("stones.dance", "W(\"s5\", 25)", "W(\"s5\", 29)", 0, 1), ("people.build", 0, "end(4) - 1", 1, 1)],
    [("water.on", "W(\"s6\", 1)", "W(\"s6\", 3)", 0, 1, "inOut"), ("canal.draw", "W(\"s6\", 3)", "W(\"s6\", 8)", 0, 1),
     ("fountains.on", "W(\"s6\", 9)", "W(\"s6\", 13)", 0, 1), ("drains.on", "W(\"s6\", 18)", "W(\"s6\", 23)", 0, 1),
     ("rain", "W(\"s6\", 25)", "W(\"s6\", 27)", 0, 1), ("rain", "end(5) - 6", "end(5) - 1", 1, 0),
     ("people.build", 0, "end(5) - 1", 1, 1)],
    [("people.leave", "W(\"s7\", 9)", "W(\"s7\", 13)", 0, 1), ("people.build", 0, "W(\"s7\", 12)", 1, 0),
     ("roofs.on", "W(\"s7\", 13)", "W(\"s7\", 17)", 1, 0, "inOut"), ("forest.on", "W(\"s7\", 14)", "W(\"s7\", 20)", 0.2, 1, "inOut"),
     ("mist.low", "W(\"s7\", 16)", "W(\"s7\", 20)", 0, 1)],
    [("ghost.on", "W(\"s8\", 16)", "W(\"s8\", 19)", 0, 1, "inOut"), ("ghost.on", "W(\"s8\", 21)", "W(\"s8\", 23)", 1, 0.35, "inOut"),
     ("mist.low", 0, "end(7) - 1", 1, 0.35), ("people.today", 0, 4, 0, 1)],
]

badges = [
    [("2.430 M DE ALTITUDE", "info", 'W("s1", 3)', None, "entre dois picos", "center"),
     ("DUAS FALHAS GEOLÓGICAS", "negative", 'W("s1", 11)', None, "o sítio fica sobre um graben", "center"),
     ("5 SÉCULOS DE CHUVA", "warning", 'W("s1", 21)', None, "e terremotos · 2.000 mm/ano", "center"),
     ("COMO?", "warning", 'W("s1", 31)', None, None, "center")],
    [("PACHACUTI · NONO INCA", "info", 'W("s2", 0)', None, "~1450", "center"),
     ("ROTA CUSCO–SELVA", "info", 'W("s2", 9)', None, "crista entre os picos", "center"),
     ("RETIRO REAL E SANTUÁRIO", "positive", 'W("s2", 20)', None, "praças, templos, jardins", "center")],
    [("60% DA OBRA: SUBSOLO", "positive", 'W("s3", 16)', None, "fundações + drenos (Wright)", "center"),
     ("DRENOS DE CASCALHO", "info", 'W("s3", 12)', None, "sobra da pedreira vira dreno", "left"),
     ("A MONTANHA DESLIZARIA", "negative", 'W("s3", 26)', None, "sem fundações e drenos", "center")],
    [("~700 TERRAÇOS", "positive", 'W("s4", 0)', None, "seguram a encosta", "center"),
     ("CAMADAS-FILTRO", "info", 'W("s4", 7)', None, "pedra · cascalho · areia · solo", "left"),
     ("SEGURAM + ALIMENTAM", "positive", 'W("s4", 22)', None, "4,9 ha de plantio", "center")],
    [("PEDREIRA NA MONTANHA", "info", 'W("s5", 6)', None, "granito do próprio sítio", "center"),
     ("SEM ARGAMASSA", "positive", 'W("s5", 14)', None, "trapezoidais, p/ dentro", "center"),
     ("OS MUROS DANÇAM E VOLTAM", "positive", 'W("s5", 26)', None, "alvenaria seca anti-sismo", "center")],
    [("CANAL: 749 M · 3%", "info", 'W("s6", 3)', None, "da nascente, por gravidade", "center"),
     ("16 FONTES EM ESCADA", "positive", 'W("s6", 9)', None, "a 1ª é do imperador", "center"),
     ("129 DRENOS URBANOS", "positive", 'W("s6", 18)', None, "a tormenta vai embora", "center")],
    [("~1550: CIDADE ESVAZIADA", "warning", 'W("s7", 3)', None, "o império em guerra", "center"),
     ("NUNCA A ENCONTRAM", "positive", 'W("s7", 19)', None, "espanhóis: nenhum saque/reforma", "center")],
    [("1911: REVELADA AO MUNDO", "info", 'W("s8", 4)', None, None, "center"),
     ("PATRIMÔNIO DA HUMANIDADE", "positive", 'W("s8", 9)', None, "UNESCO · 1983", "center"),
     ("O SEGREDO: DEBAIXO DELAS", "positive", 'W("s8", 18)', None, "60% da obra, no subsolo", "center")],
]

captions = [
    [("NENHUM MURO CAIU", 'W("s1", 28)', 'W("s1", 31)'), ("COMO?", 'W("s1", 31)', "end(0) - 2")],
    [("A CIDADE NASCE", 'W("s2", 19)', 'W("s2", 26)'), ("JARDINS SUSPENSOS", 'W("s2", 26)', "end(1) - 2")],
    [("O QUE NINGUÉM VÊ", 'W("s3", 4)', 'W("s3", 16)'), ("60% NO SUBSOLO", 'W("s3", 16)', 'W("s3", 24)'), ("DESLIZARIA", 'W("s3", 24)', "end(2) - 2")],
    [("FILTRO DE CHUVA", 'W("s4", 15)', 'W("s4", 21)'), ("SEGURAM A ENCOSTA", 'W("s4", 21)', "end(3) - 2")],
    [("A TERRA TREME", 'W("s5", 21)', 'W("s5", 26)'), ("OS MUROS DANÇAM", 'W("s5", 26)', "end(4) - 2")],
    [("A 1ª: O IMPERADOR", 'W("s6", 13)', 'W("s6", 24)'), ("ADEUS, TORMENTA", 'W("s6", 24)', "end(5) - 2")],
    [("A FLORESTA COBRE", 'W("s7", 14)', 'W("s7", 23)'), ("NENHUM SAQUE", 'W("s7", 23)', "end(6) - 2")],
    [("SEGREDO: SUBSOLO", 'W("s8", 16)', 'W("s8", 22)'), ("AGORA VOCÊ SABE", 'W("s8", 22)', "end(7) - 2")],
]

def narration(k):
    return 'narration("%s", "planned")' % k


def sfx(name, at, volume):
    return 'sfx("%s", %s, %s)' % (name, at, volume)


audios = [
    [narration("s1"), sfx("whoosh-soft", 0, 0.25), sfx("wind", 0, 0.16), sfx("badge", 'Wp("s1", 3, 1)', 0.28),
     sfx("rumble-low", 'W("s1", 11)', 0.3), sfx("badge", 'Wp("s1", 11, 1)', 0.28), sfx("rain", 'W("s1", 22)', 0.2),
     sfx("quake", 'W("s1", 25)', 0.34), sfx("badge", 'Wp("s1", 21, 1)', 0.28), sfx("badge", 'Wp("s1", 31, 1)', 0.3)],
    [narration("s2"), sfx("whoosh-soft", 0, 0.25), sfx("badge", 'Wp("s2", 0, 1)', 0.28), sfx("wind", 0, 0.14),
     sfx("badge", 'Wp("s2", 9, 1)', 0.28), sfx("stone-set", 'W("s2", 20)', 0.24), sfx("badge", 'Wp("s2", 20, 1)', 0.28),
     sfx("shimmer", 'W("s2", 28)', 0.2)],
    [narration("s3"), sfx("whoosh-soft", 0, 0.25), sfx("dig", 'W("s3", 9)', 0.26), sfx("stone-set", 'W("s3", 11)', 0.24),
     sfx("badge", 'Wp("s3", 12, 1)', 0.28), sfx("badge", 'Wp("s3", 16, 1)', 0.28), sfx("shimmer", 'W("s3", 18)', 0.2),
     sfx("slide", 'W("s3", 27)', 0.3), sfx("badge", 'Wp("s3", 26, 1)', 0.28)],
    [narration("s4"), sfx("whoosh-soft", 0, 0.25), sfx("stone-set", 'W("s4", 1)', 0.24), sfx("badge", 'Wp("s4", 0, 1)', 0.28),
     sfx("dig", 'W("s4", 7)', 0.22), sfx("badge", 'Wp("s4", 7, 1)', 0.28), sfx("water-flow", 'W("s4", 18)', 0.2),
     sfx("badge", 'Wp("s4", 22, 1)', 0.28), sfx("shimmer", 'W("s4", 28)', 0.2)],
    [narration("s5"), sfx("whoosh-soft", 0, 0.25), sfx("chisel", 'W("s5", 6)', 0.24), sfx("badge", 'Wp("s5", 6, 1)', 0.28),
     sfx("chisel", 'W("s5", 9)', 0.22), sfx("stone-set", 'W("s5", 13)', 0.26), sfx("badge", 'Wp("s5", 14, 1)', 0.28),
     sfx("quake", 'W("s5", 23)', 0.36), sfx("stone-set", 'W("s5", 29)', 0.24), sfx("badge", 'Wp("s5", 26, 1)', 0.28)],
    [narration("s6"), sfx("whoosh-soft", 0, 0.25), sfx("water-flow", 'W("s6", 1)', 0.24), sfx("badge", 'Wp("s6", 3, 1)', 0.28),
     sfx("fountain", 'W("s6", 10)', 0.24), sfx("badge", 'Wp("s6", 9, 1)', 0.28), sfx("fountain", 'W("s6", 14)', 0.2),
     sfx("drain", 'W("s6", 23)', 0.26), sfx("badge", 'Wp("s6", 18, 1)', 0.28), sfx("storm", 'W("s6", 26)', 0.3)],
    [narration("s7"), sfx("whoosh-soft", 0, 0.25), sfx("badge", 'Wp("s7", 3, 1)', 0.28), sfx("steps-away", 'W("s7", 10)', 0.2),
     sfx("birds", 'W("s7", 15)', 0.18), sfx("leaves", 'W("s7", 16)', 0.2), sfx("badge", 'Wp("s7", 19, 1)', 0.28),
     sfx("wind", 'W("s7", 23)', 0.16)],
    [narration("s8"), sfx("whoosh-soft", 0, 0.25), sfx("camera-click", 'W("s8", 4)', 0.22), sfx("badge", 'Wp("s8", 4, 1)', 0.28),
     sfx("badge", 'Wp("s8", 9, 1)', 0.28), sfx("shimmer", 'W("s8", 17)', 0.22), sfx("badge", 'Wp("s8", 18, 1)', 0.28),
     sfx("crowd", 'W("s8", 20)', 0.14), sfx("final", 'W("s8", 22)', 0.3)],
]

highlights = [
    ["FALHAS", "CHUVA", "MURO", "COMO"],
    ["CRISTA", "SELVA", "RETIRO", "JARDINS"],
    ["BAIXO", "DRENOS", "SUBSOLO", "MONTANHA"],
    ["TERRAÇOS", "CAMADAS", "CHUVA", "CIDADE"],
    ["MONTANHA", "PEDRAS", "ARGAMASSA", "TREME"],
    ["NASCENTE", "CANAL", "FONTES", "DRENOS"],
    ["GUERRA", "FLORESTA", "ESPANHÓIS", "SAQUE"],
    ["MUNDO", "PATRIMÔNIO", "PEDRAS", "DEBAIXO"],
]

out = [header, poses, "const scenes: ScenePlan[] = [\n"]
for i in range(8):
    k = "s%d" % (i + 1)
    out.append("  // ---------------------------------------------------------------- %s\n" % titles[i])
    out.append("  {\n    id: \"%s\",\n    startFrame: sc(%d).from,\n    durationInFrames: sc(%d).durationInFrames,\n    voKey: \"%s\",\n    narration: %s,\n" % (ids[i], i, i, k, json.dumps(VO[k]["text"], ensure_ascii=False)))
    out.append("    camera: {\n      projection: \"perspective\", movement: \"%s\",\n      keys: [\n        %s,\n      ],\n    },\n" % (movements[i], cams[i]))
    objs = []
    for o in objects[i]:
        if len(o) == 1:
            objs.append("OBJ.%s" % o[0])
        else:
            objs.append('{ ...OBJ.%s, state: { start: "%s", end: "%s" } }' % (o[0], o[1][0], o[1][1]))
    out.append("    objects: [\n      %s,\n    ],\n" % ",\n      ".join(objs))
    lines = []
    for a in anims[i]:
        t, s0, s1, f0, f1 = a[:5]
        e = a[5] if len(a) > 5 else "linear"
        lines.append("lin(%s, %s, %s, %s, %s, \"%s\")" % (json.dumps(t), s0, s1, f0, f1, e))
    out.append("    animations: [\n      %s,\n    ],\n" % ",\n      ".join(lines))
    bl = []
    for b in badges[i]:
        text, var, at, dis, sub, slot = b
        dis_s = ", disappearAt: %s" % dis if dis else ""
        sub_s = ", subtitle: %s" % json.dumps(sub, ensure_ascii=False) if sub else ""
        bl.append('{ text: %s, variant: "%s", appearAt: %s%s%s, slot: "%s" }' % (json.dumps(text, ensure_ascii=False), var, at, dis_s, sub_s, slot))
    out.append("    badges: [\n      %s,\n    ],\n" % ",\n      ".join(bl))
    out.append("    highlights: %s,\n" % json.dumps(highlights[i], ensure_ascii=False))
    cp = []
    for c in captions[i]:
        cp.append('{ text: %s, from: %s, to: %s }' % (json.dumps(c[0], ensure_ascii=False), c[1], c[2]))
    out.append("    captions: [\n      %s,\n    ],\n" % ",\n      ".join(cp))
    au = []
    for a in audios[i]:
        if a.startswith("narration(") or a.startswith("sfx("):
            au.append(a)
    out.append("    audioCues: [\n      %s,\n    ],\n  },\n" % ",\n      ".join(audios[i]))
out.append("];\n\nexport const SCENES = scenes;\nexport default SCENES;\n")
out.append(
    'export const ALL_AUDIO_CUES = scenes.flatMap((sc) => sc.audioCues.map((c) => ({ ...c, at: c.at + sc.startFrame })));\n\n'
    '/** Valor de uma trilha de animação (ex., "terraces.build") no frame global. */\n'
    "export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);\n\n"
    "/** Cena ativa no frame global. */\n"
    "export const sceneAt = (frame: number) => {\n"
    "  for (let i = scenes.length - 1; i >= 0; i--) if (frame >= scenes[i].startFrame) return scenes[i];\n"
    "  return scenes[0];\n"
    "};\n"
    "export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);\n"
)

(ROOT / "scene-plan.ts").write_text("".join(out), encoding="utf-8")
print("scene-plan.ts ok:", sum(len(a) for a in audios), "cues")
